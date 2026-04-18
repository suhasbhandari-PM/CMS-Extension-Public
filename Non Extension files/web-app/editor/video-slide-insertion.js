(function initEditorVideoSlideInsertion(global) {
  function deepClone(value) {
    try {
      return JSON.parse(JSON.stringify(value));
    } catch (_) {
      return null;
    }
  }

  function canInsertAfter(slide) {
    const type = String(slide?.type || "").toLowerCase();
    return Boolean(type) && type !== "outro";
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

  function buildGenericVideoSlideCopy(baseSlide) {
    const type = String(baseSlide?.type || "").toLowerCase();
    if (type === "listicle-item") {
      return {
        title: compactWhitespace(baseSlide?.title || baseSlide?.sourceTitle || "New video slide"),
        body: compactWhitespace(baseSlide?.body || baseSlide?.sourceBody || ""),
      };
    }

    if (type === "cover") {
      return {
        title: compactWhitespace(baseSlide?.headline || "New video slide"),
        body: compactWhitespace(baseSlide?.summary || ""),
      };
    }

    if (type === "comparison") {
      const points = Array.isArray(baseSlide?.points) ? baseSlide.points : [];
      return {
        title: joinNonEmpty([baseSlide?.leftTitle, baseSlide?.rightTitle], " vs ") || "New video slide",
        body: points
          .map((point) => joinNonEmpty([point?.title, point?.detail], " - "))
          .filter(Boolean)
          .join("\n"),
      };
    }

    if (type === "stats") {
      const stats = Array.isArray(baseSlide?.stats) ? baseSlide.stats : [];
      return {
        title: compactWhitespace(baseSlide?.title || "Key statistics"),
        body: stats
          .map((stat) => joinNonEmpty([stat?.value, stat?.label], " - "))
          .filter(Boolean)
          .join("\n"),
      };
    }

    const points = Array.isArray(baseSlide?.points) ? baseSlide.points : [];
    return {
      title: compactWhitespace(baseSlide?.title || baseSlide?.headline || "New video slide"),
      body: points
        .map((point, index) => {
          const prefix = Number.isFinite(point?.stepIndex)
            ? `${point.stepIndex}. `
            : `${index + 1}. `;
          const content = joinNonEmpty([point?.title, point?.detail], " - ");
          return content ? `${prefix}${content}` : "";
        })
        .filter(Boolean)
        .join("\n"),
    };
  }

  function buildGenericVideoSlide(baseSlide) {
    const copy = buildGenericVideoSlideCopy(baseSlide);
    return {
      type: "listicle-item",
      sourceTitle: copy.title || "New video slide",
      title: copy.title || "New video slide",
      body: copy.body || "",
      sourceBody: copy.body || "",
      itemNumber: null,
      heroUrl: compactWhitespace(baseSlide?.heroUrl),
      heroImage: null,
      heroFitMode: String(baseSlide?.heroFitMode || "").toLowerCase() === "contain" ? "contain" : "cover",
      heroOffsetX: Number.isFinite(baseSlide?.heroOffsetX) ? baseSlide.heroOffsetX : 0,
      heroOffsetY: Number.isFinite(baseSlide?.heroOffsetY) ? baseSlide.heroOffsetY : 0,
      heroScale: Number.isFinite(baseSlide?.heroScale) ? baseSlide.heroScale : 1,
      offsetY: Number.isFinite(baseSlide?.offsetY) ? baseSlide.offsetY : 0,
      nonCoverTitleScale: Number.isFinite(baseSlide?.nonCoverTitleScale) ? baseSlide.nonCoverTitleScale : 1,
      nonCoverBodyScale: Number.isFinite(baseSlide?.nonCoverBodyScale) ? baseSlide.nonCoverBodyScale : 1,
    };
  }

  function isVideoBackgroundSlide(slide) {
    const media = slide?.backgroundMedia;
    return String(media?.type || "").toLowerCase() === "video";
  }

  function shouldShowBodyField(article, slide) {
    if (String(slide?.type || "").toLowerCase() !== "listicle-item") {
      return false;
    }
    if (isVideoBackgroundSlide(slide)) {
      return true;
    }
    return (
      Object.prototype.hasOwnProperty.call(slide || {}, "body") &&
      Boolean(article?.data?.includeItemBodyText)
    );
  }

  function shouldUseGenericVideoLayout(baseSlide) {
    const type = String(baseSlide?.type || "").toLowerCase();
    return type !== "listicle-item";
  }

  function buildInsertedVideoSlide(baseSlide) {
    const cloned = shouldUseGenericVideoLayout(baseSlide)
      ? buildGenericVideoSlide(baseSlide)
      : deepClone(baseSlide);
    if (!cloned || typeof cloned !== "object") {
      return null;
    }

    if (global.EditorVideoBackground?.ensureSlideMedia) {
      const media = global.EditorVideoBackground.ensureSlideMedia(cloned);
      media.type = "video";
      media.url = "";
      media.previewUrl = "";
      media.fileName = "";
      media.offsetX = 0;
      media.offsetY = 0;
      media.scale = 1;
      media.trimStartMs = 0;
      media.trimDurationMs = 0;
      media.settingsExpanded = true;
    } else {
      cloned.backgroundMedia = {
        type: "video",
        url: "",
        previewUrl: "",
        fileName: "",
        fit: "contain",
        offsetX: 0,
        offsetY: 0,
        scale: 1,
        trimStartMs: 0,
        trimDurationMs: 0,
        muted: true,
        posterUrl: "",
        settingsExpanded: true,
      };
    }

    return cloned;
  }

  function insertVideoSlideAfter(article, slideIndex) {
    if (!Array.isArray(article?.slides) || !article.slides.length) {
      return { ok: false, error: "missing-slides" };
    }
    const normalizedIndex = Math.max(
      0,
      Math.min(article.slides.length - 1, Number.isFinite(slideIndex) ? slideIndex : 0)
    );
    const baseSlide = article.slides[normalizedIndex];
    if (!canInsertAfter(baseSlide)) {
      return { ok: false, error: "invalid-slide-type" };
    }

    const inserted = buildInsertedVideoSlide(baseSlide);
    if (!inserted) {
      return { ok: false, error: "clone-failed" };
    }

    article.slides.splice(normalizedIndex + 1, 0, inserted);
    return {
      ok: true,
      nextSlideIndex: normalizedIndex + 1,
    };
  }

  function canDeleteSlide(article, slideIndex) {
    if (!Array.isArray(article?.slides) || article.slides.length <= 1) {
      return false;
    }
    const normalizedIndex = Math.max(
      0,
      Math.min(article.slides.length - 1, Number.isFinite(slideIndex) ? slideIndex : 0)
    );
    const targetSlide = article.slides[normalizedIndex];
    const type = String(targetSlide?.type || "").toLowerCase();
    if (!isVideoBackgroundSlide(targetSlide)) return false;
    return Boolean(type) && type !== "outro";
  }

  function deleteSlide(article, slideIndex) {
    if (!Array.isArray(article?.slides) || !article.slides.length) {
      return { ok: false, error: "missing-slides" };
    }
    if (!canDeleteSlide(article, slideIndex)) {
      return { ok: false, error: "cannot-delete-slide" };
    }

    const normalizedIndex = Math.max(
      0,
      Math.min(article.slides.length - 1, Number.isFinite(slideIndex) ? slideIndex : 0)
    );
    article.slides.splice(normalizedIndex, 1);
    return {
      ok: true,
      nextSlideIndex: Math.max(0, Math.min(article.slides.length - 1, normalizedIndex)),
    };
  }

  global.EditorVideoSlideInsertion = {
    buildGenericVideoSlide,
    canInsertAfter,
    canDeleteSlide,
    deleteSlide,
    insertVideoSlideAfter,
    shouldShowBodyField,
  };
})(window);
