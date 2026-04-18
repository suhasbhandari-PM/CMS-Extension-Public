(() => {
  const instagramOgImageCache = new Map();

  function getCardElements(card) {
    return Array.isArray(card?.["story-elements"]) ? card["story-elements"] : [];
  }

  function resolveElementsFromCardTree(card, storyElementsMap) {
    const tree = Array.isArray(card?.tree) ? card.tree : [];
    if (!tree.length || !storyElementsMap || typeof storyElementsMap !== "object") return [];
    return tree
      .map((id) => storyElementsMap?.[String(id || "")])
      .filter((el) => el && typeof el === "object");
  }

  function getStoryCards(story) {
    if (Array.isArray(story?.cards)) return story.cards;
    const cardsMap = story?.cards;
    if (!cardsMap || typeof cardsMap !== "object") return [];

    const storyElementsMap =
      story?.["story-elements"] && !Array.isArray(story["story-elements"])
        ? story["story-elements"]
        : null;

    const ordered = [];
    const seen = new Set();
    const tree = Array.isArray(story?.tree) ? story.tree : [];
    tree.forEach((node) => {
      if (String(node?.["content-type"] || "").toLowerCase() !== "card") return;
      const cardId = String(node?.["content-id"] || "");
      if (!cardId || seen.has(cardId)) return;
      const card = cardsMap?.[cardId];
      if (!card || typeof card !== "object") return;
      const resolvedElements = getCardElements(card).length
        ? getCardElements(card)
        : resolveElementsFromCardTree(card, storyElementsMap);
      ordered.push({
        ...card,
        id: card?.id || cardId,
        "story-elements": resolvedElements,
      });
      seen.add(cardId);
    });

    if (ordered.length) return ordered;

    return Object.entries(cardsMap)
      .map(([cardId, card]) => {
        if (!card || typeof card !== "object") return null;
        const resolvedElements = getCardElements(card).length
          ? getCardElements(card)
          : resolveElementsFromCardTree(card, storyElementsMap);
        return {
          ...card,
          id: card?.id || cardId,
          "story-elements": resolvedElements,
        };
      })
      .filter(Boolean);
  }

  function decodeHtmlEntities(value) {
    if (!value) return "";
    const temp = document.createElement("textarea");
    temp.innerHTML = String(value);
    return temp.value || "";
  }

  function defaultNormalizeAssetUrl(raw, origin, cdnBase) {
    if (!raw) return "";
    if (/^https?:\/\//i.test(raw)) return raw;
    if (raw.startsWith("//")) return `https:${raw}`;
    const base = cdnBase || origin || "";
    if (!base) return raw;
    return `${base.replace(/\/+$/, "")}/${raw.replace(/^\/+/, "")}`;
  }

  function defaultExtractTitle(elements, index) {
    const titleElement = elements.find((el) => String(el?.type || "").toLowerCase() === "title");
    const text = String(titleElement?.text || titleElement?.title || "").trim();
    return text || `Item ${index + 1}`;
  }

  function normalizeElementImageUrl(el, origin, cdnBase, normalizeAssetUrl) {
    if (!el) return "";
    const raw =
      el["image-url"] ||
      el["hero-image-url"] ||
      el["image-s3-key"] ||
      el["hero-image-s3-key"] ||
      el?.metadata?.["image-url"] ||
      el?.metadata?.["hero-image-url"] ||
      el?.metadata?.["image-s3-key"] ||
      "";
    return normalizeAssetUrl(raw, origin, cdnBase);
  }

  function extractYouTubeVideoId(element) {
    const directCandidates = [
      element?.["youtube-video-id"],
      element?.metadata?.["youtube-video-id"],
      element?.metadata?.["youtube-id"],
      element?.["youtube-id"],
    ];
    for (const candidate of directCandidates) {
      const raw = String(candidate || "").trim();
      if (/^[A-Za-z0-9_-]{6,}$/.test(raw)) return raw;
    }

    const urlCandidates = [
      element?.url,
      element?.["youtube-url"],
      element?.["embed-url"],
      element?.metadata?.url,
      element?.metadata?.["youtube-url"],
      element?.metadata?.["embed-url"],
    ];
    for (const candidate of urlCandidates) {
      const url = String(candidate || "").trim();
      if (!url) continue;
      const match = url.match(
        /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i
      );
      if (match?.[1]) return match[1];
      try {
        const parsed = new URL(url);
        const host = String(parsed.hostname || "").toLowerCase();
        if (host.endsWith("youtu.be")) {
          const id = parsed.pathname.replace(/^\/+/, "").split("/")[0];
          if (id) return id;
        }
        if (host.includes("youtube.com")) {
          const id = parsed.searchParams.get("v");
          if (id) return id;
        }
      } catch (_) {}
    }
    return "";
  }

  function pickYouTubeThumbnailUrl(element) {
    const videoId = extractYouTubeVideoId(element);
    if (!videoId) return "";
    return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
  }

  function extractInstagramPermalink(element) {
    const candidates = [
      element?.["instagram-url"],
      element?.url,
      element?.["embed-url"],
      element?.metadata?.["instagram-url"],
      element?.metadata?.url,
      element?.metadata?.["embed-url"],
    ];
    for (const candidate of candidates) {
      const raw = decodeHtmlEntities(String(candidate || "").trim());
      if (!raw) continue;
      if (/instagram\.com\//i.test(raw)) return raw;
    }
    return "";
  }

  async function fetchInstagramOgImage(permalink) {
    const cleanPermalink = decodeHtmlEntities(String(permalink || "").trim());
    if (!cleanPermalink) return "";
    if (instagramOgImageCache.has(cleanPermalink)) {
      return instagramOgImageCache.get(cleanPermalink);
    }

    let imageUrl = "";
    try {
      const response = await fetch(cleanPermalink, { method: "GET" });
      if (response.ok) {
        const html = await response.text();
        let match = html.match(
          /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i
        );
        if (!match) {
          match = html.match(
            /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i
          );
        }
        imageUrl = decodeHtmlEntities(match?.[1] || "");
      }
    } catch (_) {}

    instagramOgImageCache.set(cleanPermalink, imageUrl);
    return imageUrl;
  }

  async function pickCardImageUrl(card, origin, cdnBase, normalizeAssetUrl) {
    const elements = getCardElements(card);
    const imageElement = elements.find((el) => {
      const type = String(el?.type || "").toLowerCase();
      return (
        type === "image" ||
        Boolean(el?.["image-s3-key"]) ||
        Boolean(el?.["hero-image-s3-key"]) ||
        Boolean(el?.["image-url"]) ||
        Boolean(el?.["hero-image-url"])
      );
    });
    const elementImage = normalizeElementImageUrl(imageElement, origin, cdnBase, normalizeAssetUrl);
    if (elementImage) return elementImage;

    for (const element of elements) {
      const type = String(element?.type || "").toLowerCase();
      if (type === "youtube-video" || type === "jsembed") {
        const ytThumb = pickYouTubeThumbnailUrl(element);
        if (ytThumb) return ytThumb;
      }
    }

    for (const element of elements) {
      const type = String(element?.type || "").toLowerCase();
      if (type !== "jsembed") continue;
      const instaPermalink = extractInstagramPermalink(element);
      if (!instaPermalink) continue;
      const instaImage = await fetchInstagramOgImage(instaPermalink);
      if (instaImage) return instaImage;
    }

    const cardLevel = card?.["hero-image-url"] || card?.["hero-image-s3-key"] || "";
    return normalizeAssetUrl(cardLevel, origin, cdnBase);
  }

  async function buildListicleItemsFromStory(story, options = {}) {
    const cards = getStoryCards(story);
    const origin = options.origin || "";
    const cdnBase = options.cdnBase || "";
    const normalizeAssetUrl = options.normalizeAssetUrl || defaultNormalizeAssetUrl;
    const extractTitle = options.extractTitle || defaultExtractTitle;
    const extractBody =
      typeof options.extractBody === "function" ? options.extractBody : () => "";
    const storyTemplate = String(story?.["story-template"] || "").toLowerCase();

    const items = [];
    for (let idx = 0; idx < cards.length; idx += 1) {
      const card = cards[idx];
      const elements = getCardElements(card);
      const imageUrl = await pickCardImageUrl(card, origin, cdnBase, normalizeAssetUrl);
      if (!elements.length && !imageUrl) continue;
      const title = extractTitle(elements, idx, card, storyTemplate) || `Item ${idx + 1}`;
      const body = String(extractBody(elements, idx, card, storyTemplate) || "").trim();
      items.push({
        itemNumber: idx + 1,
        title,
        ...(body ? { body } : {}),
        imageUrl,
        cardId: card?.id || "",
      });
    }
    return items;
  }

  window.ListicleMediaExtractor = {
    buildListicleItemsFromStory,
  };
})();
