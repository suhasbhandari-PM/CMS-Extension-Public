(function initEditorSlideModel(global) {
  const DEFAULT_LABELS = {
    keyPoints: "Key points",
    keyStatistics: "Key statistics",
    timeline: "Timeline",
    stepByStep: "Step-by-step",
  };

  function resolveLabels(options) {
    if (typeof options.getLabels === "function") {
      const labels = options.getLabels();
      if (labels && typeof labels === "object") return labels;
    }
    if (options.labels && typeof options.labels === "object") {
      return options.labels;
    }
    return DEFAULT_LABELS;
  }

  function cloneBackgroundMedia(media) {
    if (!media || typeof media !== "object") return undefined;
    return JSON.parse(JSON.stringify(media));
  }

  function buildSlides(data, options = {}) {
    const article = data.article || {};
    const headline = article.headline || data.headline || "Untitled";
    const section =
      data.section ||
      article.section ||
      article?.["section-name"] ||
      "";
    const summary = data.summary || "";
    const keyPoints = data.keyPoints || [];
    const stats = data.statistics || [];
    const sectionTitles = data.sectionTitles || [];
    const listicleItems = Array.isArray(data.listicleItems) ? data.listicleItems : [];
    const listicleMaxItems = Number(options.listicleMaxItems) || 20;
    let type = (data.articleType || "general").toLowerCase();
    const labels = resolveLabels(options);

    if (type === "brief" || type === "general") {
      type = "explainer";
    }

    if (type === "listicle" && listicleItems.length) {
      const includeBodyForSlides = Boolean(
        data?.includeItemBodyText ||
          listicleItems.some((item) => typeof item?.body === "string" && item.body.trim())
      );
      const slides = [
        {
          type: "cover",
          section,
          headline,
          summary: "",
          offsetY: 0,
        },
      ];
      listicleItems.slice(0, listicleMaxItems).forEach((item, idx) => {
        const sourceTitle = item?.sourceTitle || item?.title || `Item ${idx + 1}`;
        const sourceBody = item?.sourceBody || item?.body || "";
        slides.push({
          type: "listicle-item",
          sourceTitle,
          title: item?.title || sourceTitle,
          itemNumber: Number(item?.itemNumber) || idx + 1,
          ...(includeBodyForSlides ? { sourceBody, body: item?.body || sourceBody } : {}),
          heroUrl: item?.imageUrl || "",
          heroImage: null,
          heroFitMode: item?.heroFitMode === "contain" ? "contain" : "cover",
          heroOffsetX: Number.isFinite(item?.heroOffsetX) ? item.heroOffsetX : 0,
          heroOffsetY: Number.isFinite(item?.heroOffsetY) ? item.heroOffsetY : 0,
          heroScale: Number.isFinite(item?.heroScale) ? item.heroScale : 1,
          offsetY: Number.isFinite(item?.offsetY) ? item.offsetY : 0,
          nonCoverTitleScale: Number.isFinite(item?.nonCoverTitleScale)
            ? item.nonCoverTitleScale
            : 1,
          nonCoverBodyScale: Number.isFinite(item?.nonCoverBodyScale)
            ? item.nonCoverBodyScale
            : 1,
          ...(item?.backgroundMedia ? { backgroundMedia: cloneBackgroundMedia(item.backgroundMedia) } : {}),
        });
      });
      slides.push({
        type: "outro",
        offsetY: 0,
      });
      return slides;
    }

    const slides = [
      {
        type: "cover",
        section,
        headline,
        summary,
        offsetY: 0,
      },
    ];

    if (type === "comparison") {
      const leftTitle = sectionTitles[0] || "Side A";
      const rightTitle = sectionTitles[1] || "Side B";
      const limitedPoints = keyPoints.slice(0, 8);
      for (let i = 0; i < limitedPoints.length; i += 2) {
        const chunk = limitedPoints.slice(i, i + 2).map((kp, idx) => ({
          ...kp,
          pointIndex: i + idx + 1,
        }));
        slides.push({
          type: "comparison",
          leftTitle,
          rightTitle,
          points: chunk,
          hasPrev: i > 0,
          hasNext: i + 2 < limitedPoints.length,
          offsetY: 0,
        });
      }
    } else if (type === "timeline") {
      const limitedPoints = keyPoints.slice(0, 8);
      for (let i = 0; i < limitedPoints.length; i += 2) {
        const chunk = limitedPoints.slice(i, i + 2).map((kp, idx) => ({
          ...kp,
          stepIndex: i + idx + 1,
        }));
        slides.push({
          type: "timeline",
          title: labels.timeline,
          points: chunk,
          hasPrev: i > 0,
          hasNext: i + 2 < limitedPoints.length,
          offsetY: 0,
        });
      }
    } else if (type === "explainer") {
      const chunks = [];
      const limitedPoints = keyPoints.slice(0, 6);
      for (let i = 0; i < limitedPoints.length; i += 2) {
        chunks.push(limitedPoints.slice(i, i + 2));
      }
      chunks.forEach((chunk) => {
        slides.push({
          type: "explainer",
          title: labels.keyPoints,
          points: chunk,
          centerSingle: chunk.length === 1,
          offsetY: 0,
        });
      });
    } else if (type === "howto") {
      const limitedPoints = keyPoints.slice(0, 8);
      for (let i = 0; i < limitedPoints.length; i += 2) {
        const chunk = limitedPoints.slice(i, i + 2).map((kp, idx) => ({
          ...kp,
          stepIndex: i + idx + 1,
        }));
        slides.push({
          type: "steps",
          title: labels.stepByStep,
          points: chunk,
          hasPrev: i > 0,
          hasNext: i + 2 < limitedPoints.length,
          offsetY: 0,
        });
      }
    } else {
      const chunks = [];
      const chunkSize = type === "brief" || type === "general" ? 2 : 3;
      const limit = type === "brief" ? 6 : type === "general" ? 7 : keyPoints.length;
      const limitedPoints = keyPoints.slice(0, limit);
      for (let i = 0; i < limitedPoints.length; i += chunkSize) {
        chunks.push(limitedPoints.slice(i, i + chunkSize));
      }
      chunks.slice(0, 2).forEach((chunk) => {
        const useExplainer = type === "brief" || type === "general";
        slides.push({
          type: useExplainer ? "explainer" : "bullets",
          title: labels.keyPoints,
          points: chunk,
          centerSingle: useExplainer && chunk.length === 1,
          offsetY: 0,
        });
      });
    }

    if (stats && stats.length) {
      slides.push({
        type: "stats",
        title: labels.keyStatistics,
        stats: stats.slice(0, 5),
        offsetY: 0,
      });
    }

    if (slides.length === 1) {
      const useExplainer = type === "brief" || type === "general";
      const limit = type === "brief" ? 6 : type === "general" ? 7 : 3;
      slides.push({
        type: useExplainer ? "explainer" : "bullets",
        title: labels.keyPoints,
        points: keyPoints.slice(0, limit),
        centerSingle: useExplainer && keyPoints.slice(0, limit).length === 1,
        offsetY: 0,
      });
    }

    slides.push({
      type: "outro",
      offsetY: 0,
    });

    return slides;
  }

  global.EditorSlideModel = {
    buildSlides,
  };
})(window);
