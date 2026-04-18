(function initInfographicCreator(global) {
  async function buildListicleArticleFromStory(storyData, options = {}) {
    const story = storyData?.story;
    if (!story) throw new Error("Missing story payload");

    const buildItems = options.buildListicleItemsFromStory;
    if (typeof buildItems !== "function") {
      throw new Error("buildListicleItemsFromStory helper is required");
    }
    const loadHeroImageCached = options.loadHeroImageCached;
    if (typeof loadHeroImageCached !== "function") {
      throw new Error("loadHeroImageCached helper is required");
    }

    const origin = storyData.origin || (new URL(storyData.url || window.location.href)).origin;
    const includeItemBodyText = Boolean(options.includeItemBodyText);
    const requestedHideItemNumbering = Boolean(options.hideItemNumbering);
    const fallbackHeroOpacity = Number.isFinite(Number(options.fallbackHeroOpacity))
      ? Math.max(0, Math.min(255, Math.round(Number(options.fallbackHeroOpacity))))
      : 255;
    const titleWords = Number(options.titleWords) || 4;
    const bodyWords = Number(options.bodyWords) || 3;
    const listicleMaxItems = Number(options.listicleMaxItems) || 20;
    const storyTemplate = String(storyData.storyTemplate || "").toLowerCase();
    const hideItemNumbering =
      storyTemplate === "horoscope" || storyTemplate === "visual-story"
        ? true
        : requestedHideItemNumbering;

    const items = (
      await buildItems(story, {
        origin,
        cdnBase: storyData.cdnBase,
        includeItemBodyText,
      })
    ).slice(0, listicleMaxItems);

    if (!items.length) {
      throw new Error("No carousel items found in the story payload");
    }

    const headline = storyData.headline || story?.headline || "Untitled";
    const section =
      storyData.sectionTitle ||
      story?.["section-name"] ||
      story?.section?.["display-name"] ||
      story?.section?.name ||
      "";
    const heroUrl = storyData.heroUrl || "";
    const heroImage = await loadHeroImageCached(heroUrl);

    const slides = [
      {
        type: "cover",
        section,
        headline,
        summary: "",
        offsetY: 0,
      },
    ];

    for (const item of items) {
      const bgUrl = item.imageUrl || heroUrl;
      const bgImage = await loadHeroImageCached(bgUrl);
      slides.push({
        type: "listicle-item",
        sourceTitle: item.title || `Item ${item.itemNumber}`,
        title: item.title || `Item ${item.itemNumber}`,
        itemNumber: item.itemNumber,
        sourceBody: item.body || "",
        body: item.body || "",
        heroUrl: bgUrl,
        heroImage: bgImage || heroImage || null,
        useStoryHeroFallback: !item.imageUrl,
        heroFitMode: item?.heroFitMode === "contain" ? "contain" : "cover",
        heroOffsetX: 0,
        heroOffsetY: 0,
        heroScale: 1,
        offsetY: 0,
      });
    }

    slides.push({
      type: "outro",
      offsetY: 0,
    });

    const articlePayload = {
      title: headline,
      data: {
        articleType: "listicle",
        sourceStoryTemplate: storyData.storyTemplate || "listicle",
        includeItemBodyText,
        hideItemNumbering,
        loadSource: "story-url",
        storyUrlTitleWords: titleWords,
        storyUrlBodyWords: bodyWords,
        storyUrlFallbackHeroOpacity: fallbackHeroOpacity,
        horoscopeHeroFillKey: "story-hero",
        horoscopeCardFillColor: "#ffffff",
        section,
        headline,
        article: {
          id: storyData.storyId || "",
          headline,
          heroImageUrl: heroUrl,
          slug: storyData.slug || "",
          url: storyData.url || "",
        },
        listicleItems: items.map((item) => ({
          itemNumber: item.itemNumber,
          sourceTitle: item.title,
          title: item.title,
          sourceBody: item.body || "",
          body: item.body || "",
          imageUrl: item.imageUrl || heroUrl,
          useStoryHeroFallback: !item.imageUrl,
          heroFitMode: item?.heroFitMode === "contain" ? "contain" : "cover",
        })),
      },
      slides,
      heroImage: heroImage || null,
      heroUrl: heroUrl || "",
      heroOverride: null,
      heroOffsetX: 0,
      heroOffsetY: 0,
      heroScale: 1,
      url: storyData.url || "",
    };

    if (typeof options.applyStoryUrlEllipsisLimits === "function") {
      options.applyStoryUrlEllipsisLimits(articlePayload);
    }
    return articlePayload;
  }

  global.EditorInfographicCreator = {
    buildListicleArticleFromStory,
  };
})(window);
