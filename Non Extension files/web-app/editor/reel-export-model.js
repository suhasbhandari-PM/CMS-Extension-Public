(function initEditorReelExportModel(global) {
  function isBlobUrl(value) {
    return String(value || "").trim().startsWith("blob:");
  }

  function normalizePublication(publication) {
    return String(publication || "").toLowerCase() === "prajavani" ? "prajavani" : "dh";
  }

  function compactWhitespace(value) {
    return String(value || "").replace(/\s+/g, " ").trim();
  }

  function joinNonEmpty(parts, separator = "\n") {
    return parts
      .map((part) => compactWhitespace(part))
      .filter(Boolean)
      .join(separator);
  }

  function toLineList(values, formatter) {
    return (Array.isArray(values) ? values : [])
      .map((value, index) => {
        try {
          return compactWhitespace(formatter(value, index));
        } catch (_) {
          return "";
        }
      })
      .filter(Boolean);
  }

  function wordCount(text) {
    return compactWhitespace(text)
      .split(/\s+/)
      .filter(Boolean).length;
  }

  function estimateSceneDurationMs(copy, timingHints = {}) {
    const titleWords = Math.max(1, wordCount(copy?.headline));
    const bodyWords = wordCount(copy?.body);
    const titleRevealMs = Number(timingHints?.titleRevealSpeed || 220) * titleWords;
    const bodyRevealMs = Number(timingHints?.bodyRevealSpeed || 95) * bodyWords;
    const holdMs = Number(timingHints?.sceneHoldMs || 900);
    return Math.max(2600, titleRevealMs + bodyRevealMs + holdMs);
  }

  function buildSceneCopy(slide, article, publication) {
    const publicationName = publication === "prajavani" ? "Prajavani" : "Deccan Herald";
    switch (String(slide?.type || "").toLowerCase()) {
      case "cover":
        return {
          headline: slide?.headline || article?.title || article?.headline || "Untitled",
          body: slide?.summary || article?.summary || "",
        };
      case "listicle-item":
        return {
          headline:
            slide?.title ||
            slide?.sourceTitle ||
            `Item ${Number.isFinite(slide?.itemNumber) ? slide.itemNumber : ""}`.trim(),
          body: slide?.body || slide?.sourceBody || "",
        };
      case "explainer":
      case "bullets":
      case "steps":
      case "timeline":
        return {
          headline: slide?.title || article?.headline || "Key points",
          body: toLineList(slide?.points, (point, index) => {
            const prefix = Number.isFinite(point?.stepIndex)
              ? `${point.stepIndex}. `
              : `${index + 1}. `;
            const detail = point?.detail ? ` - ${point.detail}` : "";
            return `${prefix}${point?.title || ""}${detail}`;
          }).join("\n"),
        };
      case "comparison":
        return {
          headline: joinNonEmpty([slide?.leftTitle, slide?.rightTitle], " vs "),
          body: toLineList(slide?.points, (point, index) => {
            const prefix = `Point ${point?.pointIndex || index + 1}: `;
            const detail = point?.detail ? ` - ${point.detail}` : "";
            return `${prefix}${point?.title || ""}${detail}`;
          }).join("\n"),
        };
      case "stats":
        return {
          headline: slide?.title || "Key statistics",
          body: toLineList(slide?.stats, (stat) => `${stat?.value || ""} - ${stat?.label || ""}`).join("\n"),
        };
      case "outro":
        return {
          headline:
            publication === "prajavani"
              ? "Full story at prajavani.net"
              : "Full story at deccanherald.com",
          body: `Follow ${publicationName} for more stories, explainers, and visual updates.`,
        };
      default:
        return {
          headline: slide?.headline || slide?.title || article?.headline || "Untitled",
          body: slide?.body || slide?.summary || "",
        };
    }
  }

  function getSceneImageCandidate(slide, article) {
    const slideHeroUrl = compactWhitespace(slide?.heroUrl);
    if (slideHeroUrl) return slideHeroUrl;
    const overrideUrl = compactWhitespace(article?.heroOverride);
    if (overrideUrl) return overrideUrl;
    const articleHeroUrl = compactWhitespace(article?.heroUrl);
    if (articleHeroUrl) return articleHeroUrl;
    return "";
  }

  async function resolveAssetUrl(sourceUrl, options = {}) {
    const url = compactWhitespace(sourceUrl);
    if (!url) return "";
    if (!isBlobUrl(url)) return url;
    if (typeof options.uploadLocalAsset !== "function") {
      throw new Error("Local media upload helper unavailable for Reel export");
    }

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to read local media (${response.status})`);
    }
    const blob = await response.blob();
    const fallbackExtension = String(options.fallbackExtension || "bin").replace(/^\./, "");
    const filename = String(options.filename || `asset.${fallbackExtension}`);
    return options.uploadLocalAsset(blob, filename);
  }

  async function normalizeBackgroundMedia(slide, article, options = {}) {
    const input = slide?.backgroundMedia && typeof slide.backgroundMedia === "object"
      ? slide.backgroundMedia
      : null;
    if (!input || String(input.type || "").toLowerCase() === "none") {
      return {
        type: "none",
        url: "",
      };
    }

    const rawType = String(input.type || "").toLowerCase();
    const fallbackSource =
      compactWhitespace(input.previewUrl) ||
      compactWhitespace(input.url) ||
      getSceneImageCandidate(slide, article);
    const fallbackExtension = rawType === "video" ? "mp4" : "jpg";
    const resolvedUrl = await resolveAssetUrl(fallbackSource, {
      uploadLocalAsset: options.uploadLocalAsset,
      filename: options.filename,
      fallbackExtension,
    });

    return {
      type: rawType === "video" ? "video" : "image",
      url: resolvedUrl,
      fit: String(input.fit || "").toLowerCase() === "contain" ? "contain" : "cover",
      offsetX: Number.isFinite(input.offsetX) ? input.offsetX : 0,
      offsetY: Number.isFinite(input.offsetY) ? input.offsetY : 0,
      scale: Number.isFinite(input.scale) ? input.scale : 1,
      trimStartMs: Number.isFinite(input.trimStartMs) ? input.trimStartMs : 0,
      trimDurationMs: Number.isFinite(input.trimDurationMs) ? input.trimDurationMs : 0,
    };
  }

  async function buildScenes(article, publication, options = {}) {
    const slides = Array.isArray(article?.slides) ? article.slides : [];
    const scenes = [];

    for (let index = 0; index < slides.length; index += 1) {
      const slide = slides[index];
      const copy = buildSceneCopy(slide, article, publication);
      const imageUrl = await resolveAssetUrl(getSceneImageCandidate(slide, article), {
        uploadLocalAsset: options.uploadLocalAsset,
        filename: `scene-${String(index + 1).padStart(2, "0")}.jpg`,
        fallbackExtension: "jpg",
      });
      const renderedAsset =
        typeof options.buildRenderedSceneAsset === "function"
          ? await options.buildRenderedSceneAsset({
              article,
              slide,
              slideIndex: index,
              copy,
              estimatedDurationMs: estimateSceneDurationMs(copy, options.timingHints),
            })
          : null;
      const renderedLayers =
        typeof options.buildRenderedSceneLayers === "function"
          ? await options.buildRenderedSceneLayers({
              article,
              slide,
              slideIndex: index,
              copy,
              estimatedDurationMs: estimateSceneDurationMs(copy, options.timingHints),
            })
          : [];
      const hasRenderedSceneSource =
        Boolean(renderedAsset && renderedAsset.url && renderedAsset.type) ||
        (Array.isArray(renderedLayers) && renderedLayers.some((layer) => layer && layer.url && layer.type));
      const backgroundMedia = hasRenderedSceneSource
        ? {
            type: "none",
            url: "",
          }
        : await normalizeBackgroundMedia(slide, article, {
            uploadLocalAsset: options.uploadLocalAsset,
            filename: `scene-${String(index + 1).padStart(2, "0")}.${String(slide?.backgroundMedia?.type || "").toLowerCase() === "video" ? "mp4" : "jpg"}`,
          });

      scenes.push({
        type: String(slide?.type || "scene"),
        headline: copy.headline,
        body: copy.body,
        imageUrl,
        heroFitMode: String(slide?.heroFitMode || "").toLowerCase() === "contain" ? "contain" : "cover",
        heroOffsetX: Number.isFinite(slide?.heroOffsetX) ? slide.heroOffsetX : 0,
        heroOffsetY: Number.isFinite(slide?.heroOffsetY) ? slide.heroOffsetY : 0,
        heroScale: Number.isFinite(slide?.heroScale) ? slide.heroScale : 1,
        titleScale: Number.isFinite(slide?.coverTitleScale)
          ? slide.coverTitleScale
          : Number.isFinite(slide?.nonCoverTitleScale)
            ? slide.nonCoverTitleScale
            : 1,
        bodyScale: Number.isFinite(slide?.coverSummaryScale)
          ? slide.coverSummaryScale
          : Number.isFinite(slide?.nonCoverBodyScale)
            ? slide.nonCoverBodyScale
            : 1,
        offsetY: Number.isFinite(slide?.offsetY) ? slide.offsetY : 0,
        renderedAsset:
          renderedAsset && renderedAsset.url && renderedAsset.type
            ? {
                type: renderedAsset.type,
                url: renderedAsset.url,
              }
            : undefined,
        renderedLayers: Array.isArray(renderedLayers)
          ? renderedLayers
              .filter((layer) => layer && layer.id && layer.type && layer.url)
              .map((layer) => ({
                id: String(layer.id),
                type: String(layer.type),
                url: String(layer.url),
              }))
          : undefined,
        backgroundMedia,
      });
    }

    return scenes;
  }

  async function buildPayload(options = {}) {
    const article = options.article;
    if (!article || !Array.isArray(article.slides) || !article.slides.length) {
      throw new Error("No slides available for Reel export");
    }

    const publication = normalizePublication(options.publication);
    const scenes = await buildScenes(article, publication, options);
    return {
      payloadVersion: 1,
      publication,
      format: "reel",
      storyId: article?.id ? String(article.id) : undefined,
      sourceUrl:
        compactWhitespace(article?.url) ||
        compactWhitespace(article?.data?.source_url) ||
        compactWhitespace(article?.data?.article?.url) ||
        undefined,
      aspectRatio: "9:16",
      scenes,
    };
  }

  global.EditorReelExportModel = {
    buildPayload,
  };
})(window);
