(function initHoroscopeIcons(global) {
  const SIGN_ORDER = [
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

  const SIGN_ICON_URLS = {
    aries: "https://images.assettype.com/deccanherald/2026-02-26/dv83nwzc/aries-img.svg",
    taurus: "https://images.assettype.com/deccanherald/2026-02-26/hg6jhkrh/taurus-img.svg",
    gemini: "https://images.assettype.com/deccanherald/2026-02-26/u5k414f4/gemini-img.svg",
    cancer: "https://images.assettype.com/deccanherald/2026-02-26/os6u1esd/cancer-img.svg",
    leo: "https://images.assettype.com/deccanherald/2026-02-26/fk2yp2gn/leo-img.svg",
    virgo: "https://images.assettype.com/deccanherald/2026-02-26/y85jw7yk/virgo-img.svg",
    libra: "https://images.assettype.com/deccanherald/2026-02-26/fpovi3n0/libra-img.svg",
    scorpio: "https://images.assettype.com/deccanherald/2026-02-26/sgszlaz4/scorpio-img.svg",
    sagittarius: "https://images.assettype.com/deccanherald/2026-02-26/qreyz09z/sagittarius-img.svg",
    capricorn: "https://images.assettype.com/deccanherald/2026-02-26/nzhq7uln/capricorn-img.svg",
    aquarius: "https://images.assettype.com/deccanherald/2026-02-26/xersw1po/aquarius-img.svg",
    pisces: "https://images.assettype.com/deccanherald/2026-02-26/jpm3p35q/Pisces-img.svg",
  };

  const SIGN_LABELS = {
    en: {
      aries: "Aries",
      taurus: "Taurus",
      gemini: "Gemini",
      cancer: "Cancer",
      leo: "Leo",
      virgo: "Virgo",
      libra: "Libra",
      scorpio: "Scorpio",
      sagittarius: "Sagittarius",
      capricorn: "Capricorn",
      aquarius: "Aquarius",
      pisces: "Pisces",
    },
    kn: {
      aries: "ಮೇಷ",
      taurus: "ವೃಷಭ",
      gemini: "ಮಿಥುನ",
      cancer: "ಕರ್ಕಾಟಕ",
      leo: "ಸಿಂಹ",
      virgo: "ಕನ್ಯಾ",
      libra: "ತುಲಾ",
      scorpio: "ವೃಶ್ಚಿಕ",
      sagittarius: "ಧನು",
      capricorn: "ಮಕರ",
      aquarius: "ಕುಂಭ",
      pisces: "ಮೀನ",
    },
  };

  const SIGN_ALIASES = {
    aries: ["aries", "mesh", "mesha", "ಮೇಷ", "aries:", "mar 21", "apr 19"],
    taurus: ["taurus", "vrishab", "rishab", "ವೃಷಭ", "bull", "apr 20", "may 20"],
    gemini: ["gemini", "mithun", "ಮಿಥುನ", "twins", "may 21", "jun 20"],
    cancer: ["cancer", "karka", "kark", "ಕರ್ಕಾಟಕ", "jun 21", "jul 22"],
    leo: ["leo", "simha", "singh", "ಸಿಂಹ", "lion", "jul 23", "aug 22"],
    virgo: ["virgo", "kanya", "ಕನ್ಯಾ", "aug 23", "sep 22"],
    libra: ["libra", "tula", "ತುಲಾ", "sep 23", "oct 22"],
    scorpio: ["scorpio", "vrisch", "ವೃಶ್ಚಿಕ", "scorpion", "oct 23", "nov 21"],
    sagittarius: ["sagittarius", "dhanu", "ಧನು", "archer", "nov 22", "dec 21"],
    capricorn: ["capricorn", "makar", "ಮಕರ", "dec 22", "jan 19"],
    aquarius: ["aquarius", "kumbh", "ಕುಂಭ", "jan 20", "feb 18"],
    pisces: ["pisces", "meen", "ಮೀನ", "feb 19", "mar 20"],
  };

  function normalizeText(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();
  }

  function resolveSignByText(text) {
    const normalized = normalizeText(text);
    if (!normalized) return "";
    for (const sign of SIGN_ORDER) {
      const aliases = SIGN_ALIASES[sign] || [];
      if (aliases.some((alias) => normalized.includes(alias))) {
        return sign;
      }
    }
    return "";
  }

  function getIconUrlForSign(sign) {
    return SIGN_ICON_URLS[sign] || "";
  }

  function resolveSignLabelLanguage(options = {}) {
    const publication = String(
      options.publication || options.activePublication || options.sourcePublication || ""
    )
      .toLowerCase()
      .trim();
    if (publication === "prajavani" || publication === "pv") return "kn";

    const origin = String(options.origin || options.storyUrl || options.url || "")
      .toLowerCase()
      .trim();
    if (origin.includes("prajavani.net")) return "kn";

    return "en";
  }

  function formatSignLabel(sign, options = {}) {
    const normalized = String(sign || "").toLowerCase();
    if (!normalized) return "";
    const language = resolveSignLabelLanguage(options);
    const languageLabels = SIGN_LABELS[language] || SIGN_LABELS.en;
    return languageLabels[normalized] || SIGN_LABELS.en[normalized] || normalized;
  }

  function applyIconsToItems(items, options = {}) {
    const storyTemplate = String(options.storyTemplate || "").toLowerCase();
    if (storyTemplate !== "horoscope") return items;
    if (!Array.isArray(items) || !items.length) return [];

    const signByIndex = [];
    for (let i = 0; i < items.length; i += 1) {
      const item = items[i] || {};
      const sign = resolveSignByText(`${item.title || ""} ${item.body || ""}`);
      signByIndex.push(sign);
    }

    if (items.length === SIGN_ORDER.length) {
      for (let i = 0; i < signByIndex.length; i += 1) {
        if (!signByIndex[i]) signByIndex[i] = SIGN_ORDER[i];
      }
    }

    return items.map((item, idx) => {
      const sign = signByIndex[idx];
      const iconUrl = getIconUrlForSign(sign);
      if (!iconUrl) return item;
      return {
        ...item,
        imageUrl: iconUrl,
        zodiacSign: sign,
        heroFitMode: "contain",
      };
    });
  }

  global.EditorHoroscopeIcons = {
    applyIconsToItems,
    resolveSignByText,
    formatSignLabel,
    signOrder: SIGN_ORDER.slice(),
  };
})(window);
