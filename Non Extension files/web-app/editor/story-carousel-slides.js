(function initEditorStoryCarouselSlides(global) {
  function toFiniteNumber(value, fallback = 0) {
    const numeric = Number(value);
    return Number.isFinite(numeric) ? numeric : fallback;
  }

  function normalizeFitMode(value, fallback = "cover") {
    const mode = String(value || "").toLowerCase();
    if (mode === "contain") return "contain";
    return fallback === "contain" ? "contain" : "cover";
  }

  function isStoryUrlArticle(article) {
    return String(article?.data?.loadSource || "").toLowerCase() === "story-url";
  }

  function isStoryUrlItemSlide(article, slide) {
    if (!isStoryUrlArticle(article)) return false;
    return String(slide?.type || "").toLowerCase() === "listicle-item";
  }

  function getItemPositionForSlideIndex(article, slideIndex) {
    if (!Array.isArray(article?.slides)) return -1;
    let itemPosition = 0;
    for (let i = 0; i < article.slides.length; i += 1) {
      const slide = article.slides[i];
      if (String(slide?.type || "").toLowerCase() !== "listicle-item") continue;
      if (i === slideIndex) return itemPosition;
      itemPosition += 1;
    }
    return -1;
  }

  function pickNearestItemSlideIndex(article, preferredIndex) {
    if (!Array.isArray(article?.slides) || !article.slides.length) return 0;
    const slides = article.slides;
    const clamped = Math.max(0, Math.min(slides.length - 1, toFiniteNumber(preferredIndex, 0)));
    if (String(slides[clamped]?.type || "").toLowerCase() === "listicle-item") return clamped;
    for (let step = 1; step < slides.length; step += 1) {
      const left = clamped - step;
      if (left >= 0 && String(slides[left]?.type || "").toLowerCase() === "listicle-item") {
        return left;
      }
      const right = clamped + step;
      if (
        right < slides.length &&
        String(slides[right]?.type || "").toLowerCase() === "listicle-item"
      ) {
        return right;
      }
    }
    return clamped;
  }

  function normalizeSlideItem(slide, itemNumber) {
    const fallbackTitle = `Item ${itemNumber}`;
    const hasExplicitSourceTitle = typeof slide?.sourceTitle === "string";
    const hasExplicitTitle = typeof slide?.title === "string";
    const hasExplicitSourceBody = typeof slide?.sourceBody === "string";
    const hasExplicitBody = typeof slide?.body === "string";
    const sourceTitle = hasExplicitSourceTitle
      ? String(slide.sourceTitle).trim()
      : String(hasExplicitTitle ? slide.title : fallbackTitle).trim() || fallbackTitle;
    const title = hasExplicitTitle ? String(slide.title).trim() : sourceTitle;
    const sourceBody = hasExplicitSourceBody
      ? String(slide.sourceBody).trim()
      : String(hasExplicitBody ? slide.body : "").trim();
    const body = hasExplicitBody ? String(slide.body).trim() : sourceBody;

    slide.itemNumber = itemNumber;
    slide.sourceTitle = sourceTitle;
    slide.title = title;
    slide.sourceBody = sourceBody;
    slide.body = body;
    slide.heroUrl = String(slide?.heroUrl || "").trim();
    slide.heroFitMode = normalizeFitMode(slide?.heroFitMode, "cover");
    slide.heroOffsetX = toFiniteNumber(slide?.heroOffsetX, 0);
    slide.heroOffsetY = toFiniteNumber(slide?.heroOffsetY, 0);
    slide.heroScale = toFiniteNumber(slide?.heroScale, 1);
    slide.offsetY = toFiniteNumber(slide?.offsetY, 0);
    slide.useStoryHeroFallback = Boolean(slide?.useStoryHeroFallback);
    if (global.EditorVideoBackground?.ensureSlideMedia) {
      global.EditorVideoBackground.ensureSlideMedia(slide);
    }

    return {
      itemNumber,
      sourceTitle,
      title,
      sourceBody,
      body,
      imageUrl: slide.heroUrl,
      useStoryHeroFallback: slide.useStoryHeroFallback,
      heroFitMode: slide.heroFitMode,
      heroOffsetX: slide.heroOffsetX,
      heroOffsetY: slide.heroOffsetY,
      heroScale: slide.heroScale,
      offsetY: slide.offsetY,
      nonCoverTitleScale: slide.nonCoverTitleScale,
      nonCoverBodyScale: slide.nonCoverBodyScale,
      backgroundMedia: slide.backgroundMedia
        ? JSON.parse(JSON.stringify(slide.backgroundMedia))
        : undefined,
    };
  }

  function syncStoryUrlItemNumbers(article) {
    if (!isStoryUrlArticle(article) || !Array.isArray(article?.slides)) return 0;
    const data = article.data && typeof article.data === "object" ? article.data : (article.data = {});
    const previousItems = Array.isArray(data.listicleItems) ? data.listicleItems : [];
    const nextItems = [];
    let itemNumber = 0;

    article.slides.forEach((slide) => {
      if (String(slide?.type || "").toLowerCase() !== "listicle-item") return;
      itemNumber += 1;
      const normalized = normalizeSlideItem(slide, itemNumber);
      const previous = previousItems[itemNumber - 1];
      nextItems.push(
        previous && typeof previous === "object"
          ? { ...previous, ...normalized }
          : normalized
      );
    });

    data.listicleItems = nextItems;
    return itemNumber;
  }

  function buildInsertedSlide(baseSlide, itemNumber) {
    const fallbackTitle = `Item ${itemNumber}`;
    const fitMode = normalizeFitMode(baseSlide?.heroFitMode, "cover");
    return {
      type: "listicle-item",
      sourceTitle: fallbackTitle,
      title: fallbackTitle,
      itemNumber,
      sourceBody: "",
      body: "",
      heroUrl: String(baseSlide?.heroUrl || "").trim(),
      heroImage: baseSlide?.heroImage || null,
      useStoryHeroFallback: Boolean(baseSlide?.useStoryHeroFallback),
      heroFitMode: fitMode,
      heroOffsetX: toFiniteNumber(baseSlide?.heroOffsetX, 0),
      heroOffsetY: toFiniteNumber(baseSlide?.heroOffsetY, 0),
      heroScale: toFiniteNumber(baseSlide?.heroScale, 1),
      offsetY: toFiniteNumber(baseSlide?.offsetY, 0),
    };
  }

  function buildInsertedVideoSlide(baseSlide, itemNumber) {
    const genericBuilder = global.EditorVideoSlideInsertion?.buildGenericVideoSlide;
    const slide =
      typeof genericBuilder === "function"
        ? genericBuilder(baseSlide)
        : buildInsertedSlide(baseSlide, itemNumber);
    slide.type = "listicle-item";
    slide.itemNumber = itemNumber;
    slide.sourceTitle = String(slide?.sourceTitle || slide?.title || `Item ${itemNumber}`).trim() || `Item ${itemNumber}`;
    slide.title = String(slide?.title || slide?.sourceTitle || `Item ${itemNumber}`).trim() || `Item ${itemNumber}`;
    slide.sourceBody = String(slide?.sourceBody || slide?.body || "").trim();
    slide.body = String(slide?.body || slide?.sourceBody || "").trim();
    slide.useStoryHeroFallback = Boolean(baseSlide?.useStoryHeroFallback);
    if (global.EditorVideoBackground?.ensureSlideMedia) {
      const media = global.EditorVideoBackground.ensureSlideMedia(slide);
      media.type = "video";
      media.settingsExpanded = true;
    } else {
      slide.backgroundMedia = {
        type: "video",
        url: "",
        previewUrl: "",
        fileName: "",
        fit: "contain",
        trimStartMs: 0,
        trimDurationMs: 0,
        muted: true,
        posterUrl: "",
        settingsExpanded: true,
      };
    }
    return slide;
  }

  function insertStoryUrlItemSlideAfter(article, slideIndex) {
    if (!isStoryUrlArticle(article)) {
      return { ok: false, error: "not-story-url" };
    }
    if (!Array.isArray(article?.slides) || !article.slides.length) {
      return { ok: false, error: "missing-slides" };
    }
    const normalizedIndex = Math.max(
      0,
      Math.min(article.slides.length - 1, toFiniteNumber(slideIndex, 0))
    );
    const baseSlide = article.slides[normalizedIndex];
    if (!isStoryUrlItemSlide(article, baseSlide)) {
      return { ok: false, error: "invalid-slide-type" };
    }

    const itemPosition = getItemPositionForSlideIndex(article, normalizedIndex);
    if (itemPosition < 0) {
      return { ok: false, error: "invalid-item-position" };
    }

    const inserted = buildInsertedSlide(baseSlide, itemPosition + 2);
    article.slides.splice(normalizedIndex + 1, 0, inserted);
    syncStoryUrlItemNumbers(article);

    return {
      ok: true,
      nextSlideIndex: pickNearestItemSlideIndex(article, normalizedIndex + 1),
    };
  }

  function insertStoryUrlVideoSlideAfter(article, slideIndex) {
    if (!isStoryUrlArticle(article)) {
      return { ok: false, error: "not-story-url" };
    }
    if (!Array.isArray(article?.slides) || !article.slides.length) {
      return { ok: false, error: "missing-slides" };
    }
    const normalizedIndex = Math.max(
      0,
      Math.min(article.slides.length - 1, toFiniteNumber(slideIndex, 0))
    );
    const baseSlide = article.slides[normalizedIndex];
    if (!isStoryUrlItemSlide(article, baseSlide)) {
      return { ok: false, error: "invalid-slide-type" };
    }

    const itemPosition = getItemPositionForSlideIndex(article, normalizedIndex);
    if (itemPosition < 0) {
      return { ok: false, error: "invalid-item-position" };
    }

    const inserted = buildInsertedVideoSlide(baseSlide, itemPosition + 2);
    article.slides.splice(normalizedIndex + 1, 0, inserted);
    syncStoryUrlItemNumbers(article);

    return {
      ok: true,
      nextSlideIndex: pickNearestItemSlideIndex(article, normalizedIndex + 1),
    };
  }

  function deleteStoryUrlItemSlide(article, slideIndex) {
    if (!isStoryUrlArticle(article)) {
      return { ok: false, error: "not-story-url" };
    }
    if (!Array.isArray(article?.slides) || !article.slides.length) {
      return { ok: false, error: "missing-slides" };
    }
    const normalizedIndex = Math.max(
      0,
      Math.min(article.slides.length - 1, toFiniteNumber(slideIndex, 0))
    );
    const targetSlide = article.slides[normalizedIndex];
    if (!isStoryUrlItemSlide(article, targetSlide)) {
      return { ok: false, error: "invalid-slide-type" };
    }

    const itemCount = article.slides.filter(
      (slide) => String(slide?.type || "").toLowerCase() === "listicle-item"
    ).length;
    if (itemCount <= 1) {
      return { ok: false, error: "last-item" };
    }

    article.slides.splice(normalizedIndex, 1);
    syncStoryUrlItemNumbers(article);

    return {
      ok: true,
      nextSlideIndex: pickNearestItemSlideIndex(article, normalizedIndex),
    };
  }

  global.EditorStoryCarouselSlides = {
    isStoryUrlItemSlide,
    syncStoryUrlItemNumbers,
    insertStoryUrlItemSlideAfter,
    insertStoryUrlVideoSlideAfter,
    deleteStoryUrlItemSlide,
  };
})(window);
