(function initStoryExtractor(global) {
  function sanitizeText(text) {
    if (!text) return "";
    return String(text).replace(/\u0019/g, "'");
  }

  function toPlainText(value) {
    if (!value) return "";
    const temp = document.createElement("div");
    temp.innerHTML = String(value);
    return sanitizeText(temp.textContent || temp.innerText || "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function isPhotoLikeTemplate(storyTemplate = "") {
    const template = String(storyTemplate || "").toLowerCase();
    return template === "photo" || template === "visual-story";
  }

  function escapeRegExp(value) {
    return String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function parseVisualStoryRichText(rawValue) {
    const raw = String(rawValue || "");
    if (!raw.trim()) return { full: "", lead: "", body: "" };

    const full = toPlainText(raw);
    if (!full) return { full: "", lead: "", body: "" };

    const temp = document.createElement("div");
    temp.innerHTML = raw;
    const lead = toPlainText(
      temp.querySelector("strong, b, h1, h2, h3, h4, h5, h6")?.textContent || ""
    );

    let body = full;
    if (lead) {
      const prefixRegex = new RegExp(`^\\s*${escapeRegExp(lead)}\\s*[:\\-–—]?\\s*`, "i");
      body = full.replace(prefixRegex, "").trim();
    }
    return {
      full,
      lead,
      body: body || full,
    };
  }

  function extractVisualStoryTextPair(elements, card) {
    const imageElement = elements.find((el) => {
      const type = String(el?.type || "").toLowerCase();
      return type === "image" || type === "composite";
    });
    if (!imageElement && !card) return { title: "", body: "" };

    const richCandidates = [
      imageElement?.title,
      imageElement?.caption,
      imageElement?.description,
      imageElement?.["alt-text"],
      card?.["card-title"],
      card?.title,
    ]
      .map(parseVisualStoryRichText)
      .filter((entry) => entry.full);

    if (!richCandidates.length) return { title: "", body: "" };

    const leadCandidate = richCandidates.find((entry) => entry.lead)?.lead || "";
    const uniqueFull = Array.from(new Set(richCandidates.map((entry) => entry.full))).filter(Boolean);
    const shortestFull = uniqueFull.slice().sort((a, b) => a.length - b.length)[0] || "";
    const longestFull = uniqueFull.slice().sort((a, b) => b.length - a.length)[0] || "";

    const title = leadCandidate || shortestFull;

    let body = "";
    const explicitBody = richCandidates.find(
      (entry) =>
        entry.body &&
        entry.body !== title &&
        entry.body.length >= Math.max(20, Math.floor(title.length * 0.9))
    );
    if (explicitBody) {
      body = explicitBody.body;
    } else if (longestFull && longestFull !== title) {
      body = longestFull;
    }

    return { title, body };
  }

  function extractVisualStoryHeading(elements, card) {
    const titleElement = elements.find((el) => String(el?.type || "").toLowerCase() === "title");
    const fromTitle = toPlainText(titleElement?.text || titleElement?.title || "");
    if (fromTitle) return fromTitle;

    const textElement = elements.find((el) => String(el?.type || "").toLowerCase() === "text");
    if (textElement) {
      const parsed = parseVisualStoryRichText(textElement?.text || textElement?.title || "");
      if (parsed.lead) return parsed.lead;
      if (parsed.full) return parsed.full;
    }

    const fromCard = toPlainText(card?.["card-title"] || card?.title || "");
    if (fromCard) return fromCard;
    return "";
  }

  function extractListicleTitle(elements, index, card, storyTemplate = "") {
    if (String(storyTemplate || "").toLowerCase() === "visual-story") {
      const visualHeading = extractVisualStoryHeading(elements, card);
      if (visualHeading) return visualHeading;
      const visual = extractVisualStoryTextPair(elements, card);
      if (visual.title) return visual.title;
      if (visual.body) return visual.body;
    }

    const titleElement = elements.find((el) => String(el?.type || "").toLowerCase() === "title");
    const fromTitle = toPlainText(titleElement?.text || titleElement?.title || "");
    if (fromTitle) return fromTitle;

    const imageElement = elements.find((el) => {
      const type = String(el?.type || "").toLowerCase();
      return type === "image" || type === "composite";
    });
    const fromImage = toPlainText(
      imageElement?.title ||
        imageElement?.caption ||
        imageElement?.["alt-text"] ||
        imageElement?.description ||
        ""
    );
    if (fromImage) return fromImage;

    const textElement = elements.find((el) => String(el?.type || "").toLowerCase() === "text");
    const fromBody = toPlainText(textElement?.text || textElement?.title || "");
    if (fromBody) return fromBody;

    const fromCard = toPlainText(card?.["card-title"] || card?.title || "");
    if (fromCard) return fromCard;

    if (isPhotoLikeTemplate(storyTemplate)) {
      return `Photo ${index + 1}`;
    }
    return `Item ${index + 1}`;
  }

  function extractListicleBody(elements, _index, card, storyTemplate = "") {
    if (String(storyTemplate || "").toLowerCase() === "visual-story") {
      const visualHeading = extractVisualStoryHeading(elements, card);
      const visual = extractVisualStoryTextPair(elements, card);
      const visualBodyCandidate = String(visual.body || visual.title || "").trim();
      if (visualBodyCandidate && visualBodyCandidate !== visualHeading) return visualBodyCandidate;

      const textCandidates = elements
        .filter((el) => String(el?.type || "").toLowerCase() === "text")
        .map((el) => parseVisualStoryRichText(el?.text || el?.title || "").full)
        .map((text) => String(text || "").trim())
        .filter((text) => text && text !== visualHeading);
      if (textCandidates.length) {
        return textCandidates.sort((a, b) => b.length - a.length)[0];
      }
    }

    const textParts = elements
      .filter((el) => {
        const type = String(el?.type || "").toLowerCase();
        return type === "text" || type === "summary" || type === "quote" || type === "blockquote";
      })
      .map((el) => toPlainText(el?.text || el?.description || el?.title || ""))
      .filter(Boolean);
    if (textParts.length) {
      const joinedText = textParts.join(" ");
      const titleCandidate = extractListicleTitle(elements, _index, card, storyTemplate);
      if (textParts.length === 1 && joinedText === String(titleCandidate || "").trim()) {
        return "";
      }
      return joinedText;
    }

    if (isPhotoLikeTemplate(storyTemplate)) {
      const imageElement = elements.find((el) => {
        const type = String(el?.type || "").toLowerCase();
        return type === "image" || type === "composite";
      });
      const fromImage = toPlainText(
        imageElement?.description ||
          imageElement?.caption ||
          imageElement?.title ||
          imageElement?.["alt-text"] ||
          card?.["card-title"] ||
          card?.title ||
          ""
      );
      if (fromImage) return fromImage;
    }
    return "";
  }

  function buildHoroscopeItemsFromMetadata(story, options = {}) {
    const metadata = story?.metadata;
    if (!metadata || typeof metadata !== "object") return [];

    const signOrder = Array.isArray(global.EditorHoroscopeIcons?.signOrder)
      ? global.EditorHoroscopeIcons.signOrder
      : [
          "aries",
          "taurus",
          "gemini",
          "cancer",
          "leo",
          "virgo",
          "libra",
          "scorpio",
          "sagittarius",
          "capricorn",
          "aquarius",
          "pisces",
        ];
    const resolveSign = global.EditorHoroscopeIcons?.resolveSignByText;
    const formatLabel = global.EditorHoroscopeIcons?.formatSignLabel;
    const labelOptions = {
      publication: options.publication || options.activePublication || "",
      origin: options.origin || "",
      storyUrl: options.storyUrl || options.url || "",
    };

    const ordered = [];
    signOrder.forEach((sign) => {
      const rawValue = metadata?.[sign];
      const body = toPlainText(rawValue || "");
      if (!body) return;
      ordered.push({
        sign,
        title: typeof formatLabel === "function" ? formatLabel(sign, labelOptions) : sign,
        body,
      });
    });

    if (ordered.length) {
      return ordered.map((item, idx) => ({
        itemNumber: idx + 1,
        title: item.title || `Item ${idx + 1}`,
        body: item.body || "",
        imageUrl: "",
      }));
    }

    if (typeof resolveSign !== "function") return [];
    const discovered = [];
    Object.entries(metadata).forEach(([key, rawValue]) => {
      const body = toPlainText(rawValue || "");
      if (!body) return;
      const sign = resolveSign(key);
      if (!sign) return;
      discovered.push({
        sign,
        body,
      });
    });
    discovered.sort((a, b) => signOrder.indexOf(a.sign) - signOrder.indexOf(b.sign));

    return discovered.map((item, idx) => ({
      itemNumber: idx + 1,
      title: typeof formatLabel === "function" ? formatLabel(item.sign, labelOptions) : item.sign,
      body: item.body || "",
      imageUrl: "",
    }));
  }

  async function buildListicleItemsFromStory(story, options = {}) {
    if (!global.ListicleMediaExtractor?.buildListicleItemsFromStory) {
      throw new Error("Listicle media extractor is not loaded");
    }
    const normalizeAssetUrl = options.normalizeAssetUrl;
    if (typeof normalizeAssetUrl !== "function") {
      throw new Error("normalizeAssetUrl helper is required");
    }
    const storyTemplate = String(story?.["story-template"] || "").toLowerCase();
    if (storyTemplate === "horoscope") {
      const metadataItems = buildHoroscopeItemsFromMetadata(story, options);
      if (metadataItems.length) {
        if (global.EditorHoroscopeIcons?.applyIconsToItems) {
          return global.EditorHoroscopeIcons.applyIconsToItems(metadataItems, { storyTemplate });
        }
        return metadataItems;
      }
    }
    const items = await global.ListicleMediaExtractor.buildListicleItemsFromStory(story, {
      origin: options.origin,
      cdnBase: options.cdnBase,
      extractTitle: options.extractTitle || extractListicleTitle,
      extractBody: options.extractBody || extractListicleBody,
      normalizeAssetUrl,
    });
    if (global.EditorHoroscopeIcons?.applyIconsToItems) {
      return global.EditorHoroscopeIcons.applyIconsToItems(items, { storyTemplate });
    }
    return items;
  }

  global.EditorStoryExtractor = {
    toPlainText,
    extractListicleTitle,
    extractListicleBody,
    buildListicleItemsFromStory,
  };
})(window);
