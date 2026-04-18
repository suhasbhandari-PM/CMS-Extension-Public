const WIDTH = 1080;
const HEIGHT = 1350;
const MARGIN = 80;

const COLOR_THEMES = {
  dh: {
    teal: "#0091ac",
    tealLight: "#33a9bf",
    tealDark: "#006a7e",
    tealDeep: "#004b5f",
    tealMuted: "#005f73",
    lightTeal: "#e6f7fa",
    lime: "#9ACD32",
    card: "#f5f5f5",
    labelGrey: "#666666",
    textDark: "#1c1c1c",
  },
  prajavani: {
    teal: "#b82831",
    tealLight: "#e0767d",
    tealDark: "#8f1f25",
    tealDeep: "#6f161b",
    tealMuted: "#a43a41",
    lightTeal: "#fbecee",
    lime: "#d9a2a6",
    card: "#fff3f4",
    labelGrey: "#6b6163",
    textDark: "#2b0d0f",
  },
};
let COLORS = COLOR_THEMES.dh;

const LOGO_LIGHT_BG_URL =
  "https://images.assettype.com/deccanherald/2025-08-20/h9a4ohs5/DH-Logo";
const LOGO_DARK_BG_URL =
  "https://images.assettype.com/deccanherald/2026-01-16/5f6twdzo/DH-White-Logo.png";
const LOGO_PV_URL =
  "https://images.assettype.com/prajavani/2026-02-12/qt6ym7br/PV-White.svg";
const LOGO_WIDTH = 180;
const DH_BADGE_PADDING = 14;
const DH_OUTRO_LOGO_SCALE = 1.3;
const PV_LOGO_BADGE_SCALE = 0.55;
const PV_REFERENCE_HEIGHT_RATIO = 1341 / 1316;
const PV_LOGO_WIDTH_COMPRESS = 0.86;
const PV_BADGE_HORIZONTAL_PADDING = 26;
const PV_BADGE_VERTICAL_PADDING = 12;
const PV_BADGE_RADIUS = 12;
const PV_BADGE_Y_OFFSET = 12;
const OUTRO_CONTENT = {
  dh: {
    headline: "Full story at\ndeccanherald.com",
    subhead: "Follow our Instagram and Facebook pages for more stories, explainers, and visual updates",
    url: "deccanherald.com",
  },
  prajavani: {
    headline: "ಪೂರ್ಣ ಸುದ್ದಿಗಾಗಿ\nಭೇಟಿ ನೀಡಿ\nprajavani.net",
    subhead: "\u0c87\u0ca8\u0ccd\u0ca8\u0cb7\u0ccd\u0c9f\u0cc1\u0020\u0cb8\u0cc1\u0ca6\u0ccd\u0ca6\u0cbf\u0c97\u0cb3\u0cc1\u002c\u0020\u0cb5\u0cbf\u0cb5\u0cb0\u0c97\u0cb3\u0cc1\u0020\u0cae\u0ca4\u0ccd\u0ca4\u0cc1\u0020\u0ca6\u0cc3\u0cb6\u0ccd\u0caf\u0020\u0cae\u0cbe\u0cb9\u0cbf\u0ca4\u0cbf\u0c97\u0cbe\u0c97\u0cbf\u0020\u0ca8\u0cae\u0ccd\u0cae\u0020\u0c87\u0ca8\u0ccd\u200c\u0cb8\u0ccd\u0c9f\u0cbe\u0c97\u0ccd\u0cb0\u0cbe\u0c82\u0020\u0cae\u0ca4\u0ccd\u0ca4\u0cc1\u0020\u0cab\u0cc7\u0cb8\u0ccd\u200c\u0cac\u0cc1\u0c95\u0ccd\u0020\u0caa\u0cc1\u0c9f\u0c97\u0cb3\u0ca8\u0ccd\u0ca8\u0cc1\u0020\u0c85\u0ca8\u0cc1\u0cb8\u0cb0\u0cbf\u0cb8\u0cbf",
    url: "prajavani.net",
  },
};
const LISTICLE_MAX_ITEMS = 20;
const CAROUSEL_SUPPORTED_STORY_TEMPLATES = new Set(["listicle", "photo", "visual-story", "horoscope"]);
const STORY_TEMPLATE_LABELS = {
  listicle: "Listicle",
  photo: "Photo story",
  "visual-story": "Visual story",
  horoscope: "Horoscope",
};
const HOROSCOPE_HERO_FILL_DEFAULT_KEY = "story-hero";
const HOROSCOPE_CARD_FILL_DEFAULT = "#ffffff";
const HOROSCOPE_HERO_FILL_OPTIONS = [
  { key: HOROSCOPE_HERO_FILL_DEFAULT_KEY, label: "Story Hero (Default)", url: "" },
  {
    key: "space-galaxy",
    label: "Space Galaxy",
    url: "https://images.assettype.com/deccanherald/2026-02-26/po6bybtv/space-galaxy-background.jpg",
  },
  {
    key: "colorful-nebulosa",
    label: "Colorful Nebulosa",
    url: "https://images.assettype.com/deccanherald/2026-02-26/us2f66j1/colorful-nebulosa.jpg",
  },
  {
    key: "starry-night",
    label: "Starry Night",
    url: "https://images.assettype.com/deccanherald/2026-02-26/ngsv80vd/blue-white-starry-night-sky.jpg",
  },
  {
    key: "universe-water",
    label: "Universe Reflection",
    url: "https://images.assettype.com/deccanherald/2026-02-26/mausqqk2/colorful-universe-reflected-water.jpg",
  },
];
const EDITOR_INCLUDE_ITEM_BODY_TEXT_KEY = "editor_include_item_body_text";
const EDITOR_SWAP_TITLE_BODY_TEXT_KEY = "editor_swap_title_body_text";
const EDITOR_STORY_URL_TITLE_WORDS_KEY = "editor_story_url_title_words";
const EDITOR_STORY_URL_BODY_WORDS_KEY = "editor_story_url_body_words";
const STORY_URL_TITLE_WORDS_DEFAULT = 4;
const STORY_URL_BODY_WORDS_DEFAULT = 3;
const STORY_URL_TITLE_WORDS_MIN = 1;
const STORY_URL_TITLE_WORDS_MAX = 10;
const STORY_URL_BODY_WORDS_MIN = 1;
const STORY_URL_BODY_WORDS_MAX = 15;
const STORY_URL_FALLBACK_HERO_OPACITY_DEFAULT = 255;
const COVER_GRADIENT_ALPHA_DEFAULT = 220;
const COVER_GRADIENT_HEIGHT_DEFAULT = 180;
const NON_COVER_OVERLAY_ALPHA_DEFAULT = 220;
const OUTRO_OVERLAY_ALPHA_DEFAULT = 220;
const COVER_INSET_MIN_RADIUS = 50;
const COVER_INSET_MAX_RADIUS = 420;
const COVER_INSET_MIN_SCALE = 0.2;
const COVER_INSET_MAX_SCALE = 3.5;

const state = {
  articles: [],
  currentArticle: 0,
  currentSlide: 0,
  coverGradientAlpha: COVER_GRADIENT_ALPHA_DEFAULT,
  coverGradientHeight: COVER_GRADIENT_HEIGHT_DEFAULT,
  nonCoverOverlayAlpha: NON_COVER_OVERLAY_ALPHA_DEFAULT,
  outroOverlayAlpha: OUTRO_OVERLAY_ALPHA_DEFAULT,
  heroOffsetX: 0,
  heroOffsetY: 0,
  heroScale: 1,
  logoLight: null,
  logoDark: null,
  logoPV: null,
  logoBoxSize: null,
};
const {
  canAccessTesterOnlyFeatures,
  canAccessReelExport,
  getInfographicLabels,
  getInstagramPostingPermissions,
  getInstagramRoleErrorMessage,
  getReelAccessErrorMessage,
  getSupabaseConfig,
  loadActivePublication,
  saveActivePublication,
  normalizeInstagramPostingRole,
  refreshSupabaseSessionWithToken,
} = self.SeoExtensionShared;

function sanitizeFolderName(name) {
  return String(name || "article")
    .replace(/[<>:"/\\|?*\u0000-\u001F]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80) || "article";
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.download = filename;
  link.href = url;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

const canvas = document.getElementById("canvas");
const canvasPrev = document.getElementById("canvasPrev");
const canvasNext = document.getElementById("canvasNext");
const canvasVideoPreview = document.getElementById("canvasVideoPreview");
const canvasStrip = document.querySelector(".canvas-strip");
const mainCtx = canvas.getContext("2d");
const prevCtx = canvasPrev.getContext("2d");
const nextCtx = canvasNext.getContext("2d");
let ctx = mainCtx;
const REEL_RENDER_LAYER_ORDER = Object.freeze(["background", "chrome", "heading", "title", "body", "arrow"]);
const REEL_LAYERED_RENDER_TYPES = new Set([
  "cover",
  "listicle-item",
  "outro",
  "bullets",
  "explainer",
  "steps",
  "timeline",
  "comparison",
  "stats",
]);
let activeRenderLayerSet = null;
const REEL_POINT_LAYER_PATTERN = /^point-(\d+)$/;
const articleSelect = document.getElementById("articleSelect");
const slideSelect = document.getElementById("slideSelect");
const previewPrev = document.getElementById("previewPrev");
const previewNext = document.getElementById("previewNext");
const imageInput = document.getElementById("imageInput");
const clearImage = document.getElementById("clearImage");
const slideBgUrlInput = document.getElementById("slideBgUrlInput");
const slideBgApply = document.getElementById("slideBgApply");
const slideBgStatus = document.getElementById("slideBgStatus");
const heroOffsetXRange = document.getElementById("heroOffsetXRange");
const heroOffsetYRange = document.getElementById("heroOffsetYRange");
const heroScaleRange = document.getElementById("heroScaleRange");
const offsetRange = document.getElementById("offsetRange");
const offsetRangeValue = document.getElementById("offsetRangeValue");
const coverGradientRange = document.getElementById("coverGradientRange");
const coverGradientRangeValue = document.getElementById("coverGradientRangeValue");
const coverGradientHeightRange = document.getElementById("coverGradientHeightRange");
const coverGradientHeightRangeValue = document.getElementById("coverGradientHeightRangeValue");
const nonCoverOverlayRange = document.getElementById("nonCoverOverlayRange");
const nonCoverOverlayRangeValue = document.getElementById("nonCoverOverlayRangeValue");
const outroOverlayRange = document.getElementById("outroOverlayRange");
const editorFields = document.getElementById("editorFields");
const exportAllPng = document.getElementById("exportAllPng");
const exportAllPngFloating = document.getElementById("exportAllPngFloating");
const exportReelVideo = document.getElementById("exportReelVideo");
const postToPublicationInstagram = document.getElementById("postToPublicationInstagram");
const testPostToInstagram = document.getElementById("testPostToInstagram");
const cleanupInstagram = document.getElementById("cleanupInstagram");
const storageUsageField = document.getElementById("storageUsageField");
const storageUsageRefresh = document.getElementById("storageUsageRefresh");
const storageUsageStatus = document.getElementById("storageUsageStatus");
const storageUsageDetail = document.getElementById("storageUsageDetail");
const instagramPostingRoleStatus = document.getElementById("instagramPostingRoleStatus");
const postStatus = document.getElementById("postStatus");
const postProgressShell = document.getElementById("postProgressShell");
const postProgressFill = document.getElementById("postProgressFill");
const postProgressPercent = document.getElementById("postProgressPercent");
const postProgressDetail = document.getElementById("postProgressDetail");
const carouselPolicyModal = document.getElementById("carouselPolicyModal");
const carouselPolicyModalClose = document.getElementById("carouselPolicyModalClose");
const carouselPolicyModalMessage = document.getElementById("carouselPolicyModalMessage");
const carouselPolicyModalStatus = document.getElementById("carouselPolicyModalStatus");
const carouselPolicyModalUpload = document.getElementById("carouselPolicyModalUpload");
const carouselPolicyModalDismiss = document.getElementById("carouselPolicyModalDismiss");
const carouselPolicySharePanel = document.getElementById("carouselPolicySharePanel");
const carouselPolicyShareLink = document.getElementById("carouselPolicyShareLink");
const carouselPolicyShareQr = document.getElementById("carouselPolicyShareQr");
const postConfirmationModal = document.getElementById("postConfirmationModal");
const postConfirmationModalClose = document.getElementById("postConfirmationModalClose");
const postConfirmationModalMessage = document.getElementById("postConfirmationModalMessage");
const postConfirmationModalPreview = document.getElementById("postConfirmationModalPreview");
const postConfirmationModalMeta = document.getElementById("postConfirmationModalMeta");
const postConfirmationModalPreviewText = document.getElementById("postConfirmationModalPreviewText");
const postConfirmationModalCaptionInput = document.getElementById("postConfirmationModalCaptionInput");
const postConfirmationModalHashtagsInput = document.getElementById("postConfirmationModalHashtagsInput");
const postConfirmationModalConfirm = document.getElementById("postConfirmationModalConfirm");
const postConfirmationModalCancel = document.getElementById("postConfirmationModalCancel");
const reelPreviewModal = document.getElementById("reelPreviewModal");
const reelPreviewModalClose = document.getElementById("reelPreviewModalClose");
const reelPreviewVideo = document.getElementById("reelPreviewVideo");
const reelPreviewMeta = document.getElementById("reelPreviewMeta");
const reelPreviewStatus = document.getElementById("reelPreviewStatus");
const reelPreviewProgress = document.getElementById("reelPreviewProgress");
const reelPreviewOpenLink = document.getElementById("reelPreviewOpenLink");
const reelPreviewDownload = document.getElementById("reelPreviewDownload");
const reelPreviewDismiss = document.getElementById("reelPreviewDismiss");
const dragHandle = document.getElementById("dragHandle");
const dbStatus = document.getElementById("dbStatus");
const dbRefresh = document.getElementById("dbRefresh");
const dbInfographicSelect = document.getElementById("dbInfographicSelect");
const dbLoadInfographic = document.getElementById("dbLoadInfographic");
const openInfographicModalButton = document.getElementById("openInfographicModal");
const infographicModal = document.getElementById("infographicModal");
const infographicModalClose = document.getElementById("infographicModalClose");
const infographicModalStatus = document.getElementById("infographicModalStatus");
const infographicSearch = document.getElementById("infographicSearch");
const infographicList = document.getElementById("infographicList");
const loadTabButtons = Array.from(document.querySelectorAll("[data-load-tab-target]"));
const loadTabPanels = Array.from(document.querySelectorAll("[data-load-tab]"));
const storyUrlInput = document.getElementById("storyUrlInput");
const storyFetchHero = document.getElementById("storyFetchHero");
const storyFetchStatus = document.getElementById("storyFetchStatus");
const coverInsetField = document.getElementById("coverInsetField");
const coverInsetUrlInput = document.getElementById("coverInsetUrlInput");
const coverInsetFetchButton = document.getElementById("coverInsetFetchButton");
const coverInsetStatus = document.getElementById("coverInsetStatus");
const coverInsetEnabled = document.getElementById("coverInsetEnabled");
const coverInsetClearButton = document.getElementById("coverInsetClearButton");
const includeItemBodyTextField = document.getElementById("includeItemBodyTextField");
const swapTitleBodyTextField = document.getElementById("swapTitleBodyTextField");
const hideItemNumberingField = document.getElementById("hideItemNumberingField");
const storyUrlEllipsisSettingsField = document.getElementById("storyUrlEllipsisSettingsField");
const storyFallbackHeroOpacityField = document.getElementById("storyFallbackHeroOpacityField");
const storyFallbackHeroOpacityRange = document.getElementById("storyFallbackHeroOpacityRange");
const storyFallbackHeroOpacityValue = document.getElementById("storyFallbackHeroOpacityValue");
const storyUrlTitleWordsRange = document.getElementById("storyUrlTitleWordsRange");
const storyUrlBodyWordsRange = document.getElementById("storyUrlBodyWordsRange");
const storyUrlTitleWordsValue = document.getElementById("storyUrlTitleWordsValue");
const storyUrlBodyWordsValue = document.getElementById("storyUrlBodyWordsValue");
const horoscopeHeroFillField = document.getElementById("horoscopeHeroFillField");
const horoscopeHeroFillSelect = document.getElementById("horoscopeHeroFillSelect");
const horoscopeCardFillField = document.getElementById("horoscopeCardFillField");
const horoscopeCardFillInput = document.getElementById("horoscopeCardFillInput");
const listicleUrlInput = document.getElementById("listicleUrlInput");
const listicleLoadButton = document.getElementById("listicleLoadButton");
const listicleFetchStatus = document.getElementById("listicleFetchStatus");
const includeItemBodyText = document.getElementById("includeItemBodyText");
const swapTitleBodyText = document.getElementById("swapTitleBodyText");
const hideItemNumbering = document.getElementById("hideItemNumbering");
const carouselArrow = document.getElementById("carouselArrow");
let liveImageEditor = null;
let videoBackgroundEditor = null;
let coverInsetEditor = null;
let slideBackgroundOverrideController = null;
let storyUrlTitleWordsSetting = STORY_URL_TITLE_WORDS_DEFAULT;
let storyUrlBodyWordsSetting = STORY_URL_BODY_WORDS_DEFAULT;

let carouselArrowReady = false;
let carouselArrowTemplate = null;
const CAROUSEL_ARROW_SRC = "./Arrow for carousel.svg";

function getCarouselArrowColor() {
  return activePublication === "prajavani" ? "#c45a61" : "#0091ac";
}

function updateCarouselArrowColor() {
  if (!carouselArrow || !carouselArrowTemplate) return;
  const color = getCarouselArrowColor();
  const svg = carouselArrowTemplate.replace(/fill="#000000"/gi, `fill="${color}"`);
  carouselArrowReady = false;
  carouselArrow.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

async function loadCarouselArrowTemplate() {
  if (!carouselArrow) return;
  try {
    const res = await fetch(CAROUSEL_ARROW_SRC);
    if (!res.ok) throw new Error("arrow svg fetch failed");
    carouselArrowTemplate = await res.text();
    updateCarouselArrowColor();
  } catch (_) {
    carouselArrow.src = CAROUSEL_ARROW_SRC;
  }
}

if (carouselArrow) {
  carouselArrow.addEventListener("load", () => {
    carouselArrowReady = true;
    renderCurrent();
  });
  if (carouselArrow.complete && carouselArrow.naturalWidth > 0) {
    carouselArrowReady = true;
  }
  loadCarouselArrowTemplate();
}

let loadModalController = null;
let uiControlsController = null;
let carouselPolicyModalController = null;
let postConfirmationModalController = null;
let reelPreviewModalController = null;
let storageUsageController = null;
let instagramPostProgressController = null;

let activePublication = "dh";
let publicationReady = false;
const publicationFontLoadPromises = { dh: null, prajavani: null };
let publicationThemeRenderToken = 0;
let instagramPostingRole = "";
let instagramDirectPostInFlight = false;
let activeInstagramPostProgressRequestId = "";
let latestRenderedReel = {
  outputUrl: "",
  downloadName: "reel.mp4",
};

function setInstagramDirectPostInFlight(nextValue) {
  instagramDirectPostInFlight = Boolean(nextValue);
}

window.addEventListener("beforeunload", (event) => {
  if (!instagramDirectPostInFlight) return;
  event.preventDefault();
  event.returnValue = "";
});

function getPublicationFontSpecs(publication) {
  if (publication === "prajavani") {
    return ['600 84px "PvHeadlineSemibold3"', '400 54px "PrajavaniTextRegular"'];
  }
  return ['700 84px "Montserrat"', '400 54px "Montserrat"'];
}

function getStoryTemplateLabel(template) {
  const key = String(template || "").toLowerCase();
  return STORY_TEMPLATE_LABELS[key] || (key ? key[0].toUpperCase() + key.slice(1) : "Story");
}

async function ensurePublicationFontsReady(publication) {
  if (!document.fonts || typeof document.fonts.load !== "function") return;
  const pub = publication === "prajavani" ? "prajavani" : "dh";
  if (!publicationFontLoadPromises[pub]) {
    const specs = getPublicationFontSpecs(pub);
    publicationFontLoadPromises[pub] = Promise.all(
      specs.map((spec) => document.fonts.load(spec).catch(() => []))
    ).catch(() => undefined);
  }
  await publicationFontLoadPromises[pub];
}

function getHeadingFontFamily() {
  return activePublication === "prajavani"
    ? "PvHeadlineSemibold3"
    : '"Montserrat"';
}

function getBodyFontFamily() {
  return activePublication === "prajavani"
    ? "PrajavaniTextRegular"
    : '"Montserrat"';
}

function getActiveLabels() {
  return getInfographicLabels(activePublication);
}

function getOutroContent() {
  return activePublication === "prajavani" ? OUTRO_CONTENT.prajavani : OUTRO_CONTENT.dh;
}

function getPublicationInstagramButtonLabel(publication = activePublication) {
  return publication === "prajavani" ? "Post to PV Insta" : "Post to DH Insta";
}

function getPublicationInstagramStatusLabel(publication = activePublication) {
  return publication === "prajavani" ? "PV Instagram" : "DH Instagram";
}

function getInstagramPostTargetLabel({ publication = activePublication, target } = {}) {
  return target === "testing"
    ? "Instagram test account"
    : `${getPublicationInstagramStatusLabel(publication)} account`;
}

function setInstagramPostingRoleStatus(message, type = "") {
  if (!instagramPostingRoleStatus) return;
  instagramPostingRoleStatus.textContent = message;
  instagramPostingRoleStatus.className = `status-line${type ? ` ${type}` : ""}`;
}

async function fetchInstagramPostingRole() {
  const { url, key, ok } = getSupabaseConfig();
  if (!ok) throw new Error("Missing Supabase config");

  let session = await getSupabaseSession();
  let token = session?.access_token || "";
  if (!token && session?.refresh_token) {
    session = await refreshSupabaseSession().catch(() => null);
    token = session?.access_token || "";
  }
  const userId = String(session?.user?.id || "");
  if (!token || !userId) {
    throw new Error("Login required in popup");
  }

  const roleUrl =
    `${url}/rest/v1/user_roles?select=role&user_id=eq.${encodeURIComponent(userId)}&limit=1`;
  let response = await fetch(roleUrl, {
    method: "GET",
    headers: {
      apikey: key,
      Authorization: `Bearer ${token}`,
    },
  });

  if ((response.status === 401 || response.status === 403) && session?.refresh_token) {
    const refreshed = await refreshSupabaseSession().catch(() => null);
    token = refreshed?.access_token || "";
    response = token
      ? await fetch(roleUrl, {
          method: "GET",
          headers: {
            apikey: key,
            Authorization: `Bearer ${token}`,
          },
        })
      : response;
  }

  const rows = await response.json().catch(() => []);
  if (!response.ok) {
    const message = Array.isArray(rows) ? "" : rows?.message || rows?.error || "";
    throw new Error(message || `Failed to load Instagram role (${response.status})`);
  }

  const role = normalizeInstagramPostingRole(Array.isArray(rows) ? rows?.[0]?.role : "");
  instagramPostingRole = role;
  return role;
}

function updateInstagramPostingAccessUi() {
  const permissions = getInstagramPostingPermissions(instagramPostingRole, activePublication);
  const canUseReelExport = canAccessReelExport(instagramPostingRole);
  if (testPostToInstagram) {
    testPostToInstagram.hidden = !permissions.canTest;
    testPostToInstagram.disabled = !permissions.canTest;
  }
  if (postToPublicationInstagram) {
    const canLiveForPublication = permissions.canLive && permissions.canPostToPublication;
    postToPublicationInstagram.hidden = !canLiveForPublication;
    postToPublicationInstagram.disabled = !canLiveForPublication;
  }
  if (exportReelVideo) {
    exportReelVideo.hidden = !canUseReelExport;
    exportReelVideo.disabled = !canUseReelExport;
  }
  if (storageUsageController) {
    const canViewStorageUsage = Boolean(normalizeInstagramPostingRole(instagramPostingRole));
    storageUsageController.setVisibility(canViewStorageUsage);
    if (canViewStorageUsage) {
      storageUsageController.ensureLoaded().catch(() => {});
    }
  }

  if (!instagramPostingRole) {
    setInstagramPostingRoleStatus("No Instagram posting role assigned.", "error");
    return;
  }

  if (instagramPostingRole === "test") {
    setInstagramPostingRoleStatus("Role: test. Testing account only.", "warning");
    return;
  }

  const publicationLabel = activePublication === "prajavani" ? "Prajavani" : "Deccan Herald";
  if (!permissions.canPostToPublication) {
    setInstagramPostingRoleStatus(
      `Role: ${instagramPostingRole}. Live posting is not allowed for ${publicationLabel}.`,
      "warning"
    );
    return;
  }

  setInstagramPostingRoleStatus(`Role: ${instagramPostingRole}. Live and test posting enabled.`, "ok");
}

async function refreshInstagramPostingRoleUi(options = {}) {
  try {
    if (options?.skipFetch !== true) {
      await fetchInstagramPostingRole();
    }
  } catch (error) {
    instagramPostingRole = "";
    setInstagramPostingRoleStatus(error?.message || "Could not load Instagram posting role.", "error");
  }
  updateInstagramPostingAccessUi();
}

function ensureInstagramPostingAllowed(target, publication = activePublication) {
  const permissions = getInstagramPostingPermissions(instagramPostingRole, publication);
  if (String(target || "").toLowerCase() === "testing") {
    if (permissions.canTest) return true;
    throw new Error(getInstagramRoleErrorMessage(instagramPostingRole, publication, "testing"));
  }
  if (permissions.canLive && permissions.canPostToPublication) return true;
  throw new Error(getInstagramRoleErrorMessage(instagramPostingRole, publication, publication));
}

function ensureReelExportAllowed() {
  if (canAccessReelExport(instagramPostingRole)) {
    return true;
  }
  throw new Error(getReelAccessErrorMessage(instagramPostingRole));
}

function normalizeHeroTransformTarget(target) {
  if (!target) return;
  if (!Number.isFinite(target.heroOffsetX)) target.heroOffsetX = 0;
  if (!Number.isFinite(target.heroOffsetY)) target.heroOffsetY = 0;
  if (!Number.isFinite(target.heroScale)) target.heroScale = 1;
}

function isHoroscopeNonCoverSlide(article, slide) {
  if (!article || !slide) return false;
  if (String(slide?.type || "").toLowerCase() !== "listicle-item") return false;
  const template = String(
    article?.data?.sourceStoryTemplate || article?.data?.storyTemplate || ""
  ).toLowerCase();
  if (template !== "horoscope") return false;
  return String(slide?.heroFitMode || "").toLowerCase() === "contain";
}

function ensureHoroscopeNonCoverTransform(article) {
  if (!article) return null;
  if (!article.horoscopeNonCoverTransform || typeof article.horoscopeNonCoverTransform !== "object") {
    article.horoscopeNonCoverTransform = {};
  }
  normalizeHeroTransformTarget(article.horoscopeNonCoverTransform);
  return article.horoscopeNonCoverTransform;
}

function isListicleHeroPerSlide(article, slide) {
  if (!article || !slide) return false;
  const articleType = String(article?.data?.articleType || "").toLowerCase();
  const isListicleArticle =
    articleType === "listicle" ||
    (Array.isArray(article?.slides) && article.slides.some((item) => item?.type === "listicle-item"));
  return isListicleArticle && slide.type === "listicle-item";
}

function getEditableHeroTransformTarget(article = getCurrentArticle(), slide = getCurrentSlide()) {
  if (!article || !slide) return null;
  if (slide.type === "cover") {
    normalizeHeroTransformTarget(article);
    return { kind: "article", target: article };
  }
  if (isHoroscopeNonCoverSlide(article, slide)) {
    const target = ensureHoroscopeNonCoverTransform(article);
    return { kind: "horoscope-non-cover", target };
  }
  if (isListicleHeroPerSlide(article, slide)) {
    normalizeHeroTransformTarget(slide);
    return { kind: "slide", target: slide };
  }
  return null;
}

function getHeroTransform(slide = getCurrentSlide(), article = getCurrentArticle()) {
  if (article && slide && isHoroscopeNonCoverSlide(article, slide)) {
    const shared = ensureHoroscopeNonCoverTransform(article);
    return {
      x: shared.heroOffsetX,
      y: shared.heroOffsetY,
      scale: shared.heroScale,
    };
  }
  if (article && slide && isListicleHeroPerSlide(article, slide)) {
    normalizeHeroTransformTarget(slide);
    return {
      x: slide.heroOffsetX,
      y: slide.heroOffsetY,
      scale: slide.heroScale,
    };
  }
  if (article) {
    normalizeHeroTransformTarget(article);
    return {
      x: article.heroOffsetX,
      y: article.heroOffsetY,
      scale: article.heroScale,
    };
  }
  return { x: state.heroOffsetX || 0, y: state.heroOffsetY || 0, scale: state.heroScale || 1 };
}

function setCurrentHeroTransform(next) {
  const targetInfo = getEditableHeroTransformTarget();
  if (!targetInfo?.target) return false;
  const target = targetInfo.target;
  normalizeHeroTransformTarget(target);
  if (Number.isFinite(next?.x)) target.heroOffsetX = next.x;
  if (Number.isFinite(next?.y)) target.heroOffsetY = next.y;
  if (Number.isFinite(next?.scale)) target.heroScale = next.scale;
  state.heroOffsetX = target.heroOffsetX;
  state.heroOffsetY = target.heroOffsetY;
  state.heroScale = target.heroScale;
  return true;
}

const LOGIN_STATUS_PATTERN = /(login required|login expired|log in again)/i;

function isLoginStatusMessage(message) {
  return LOGIN_STATUS_PATTERN.test(String(message || ""));
}

function buildHostedLoginUrlForEditor() {
  const next =
    `${window.location.pathname}${window.location.search || ""}${window.location.hash || ""}`;
  const url = new URL("/login/", window.location.origin);
  url.searchParams.set("next", next);
  url.searchParams.set("reason", "editor");
  url.searchParams.set("source", "editor");
  const publication = String(activePublication || "").trim().toLowerCase();
  if (publication === "dh" || publication === "prajavani") {
    url.searchParams.set("publication", publication);
  }
  return url.toString();
}

function getEditorLoginLinkHref() {
  const protocol = String(window.location.protocol || "").toLowerCase();
  if (protocol === "http:" || protocol === "https:") {
    try {
      return buildHostedLoginUrlForEditor();
    } catch (_) {
      return "/login/";
    }
  }
  return "#";
}

function triggerEditorLoginFromStatusLink() {
  try {
    if (window.CmsToolsWebAuth?.redirectToLogin) {
      window.CmsToolsWebAuth.redirectToLogin({
        reason: "editor",
        source: "editor",
      });
      return;
    }
  } catch (_) {}

  try {
    if (chrome?.runtime?.sendMessage) {
      chrome.runtime.sendMessage({
        action: "openLoginPopup",
        reason: "editor",
      }, () => {});
      return;
    }
  } catch (_) {}

  const fallbackUrl = getEditorLoginLinkHref();
  if (fallbackUrl && fallbackUrl !== "#") {
    window.location.href = fallbackUrl;
  }
}

function renderStatusLine(element, message, type = "") {
  if (!element) return;
  const text = String(message || "");
  element.className = `status-line${type ? ` ${type}` : ""}`;
  element.textContent = text;

  if (!isLoginStatusMessage(text)) return;

  element.textContent = "";
  const messageText = text.endsWith(" ") ? text : `${text} `;
  const textNode = document.createTextNode(messageText);
  const link = document.createElement("a");
  link.href = getEditorLoginLinkHref();
  link.className = "status-login-link";
  link.textContent = "Log in";
  link.addEventListener("click", (event) => {
    event.preventDefault();
    triggerEditorLoginFromStatusLink();
  });

  element.append(textNode, link);
}

function setDbStatus(message, type = "") {
  renderStatusLine(dbStatus, message, type);
}

function setModalStatus(message, type = "") {
  renderStatusLine(infographicModalStatus, message, type);
}

function setStoryStatus(message, type = "") {
  renderStatusLine(storyFetchStatus, message, type);
}

function setCoverInsetStatus(message, type = "") {
  renderStatusLine(coverInsetStatus, message, type);
}

function setListicleStatus(message, type = "") {
  renderStatusLine(listicleFetchStatus, message, type);
}

function ensureCoverInsetState(article = getCurrentArticle()) {
  if (!article) return null;
  const coverInsetApi = getCoverInsetApi();
  return coverInsetApi.ensureInArticle(article, {
    width: WIDTH,
    height: HEIGHT,
    minRadius: COVER_INSET_MIN_RADIUS,
    maxRadius: COVER_INSET_MAX_RADIUS,
    minScale: COVER_INSET_MIN_SCALE,
    maxScale: COVER_INSET_MAX_SCALE,
  });
}

function syncCoverInsetControls(article = getCurrentArticle(), slide = getCurrentSlide()) {
  const inset = ensureCoverInsetState(article);
  if (!inset) return;
  if (
    coverInsetUrlInput &&
    document.activeElement !== coverInsetUrlInput
  ) {
    const nextUrl = String(inset.url || "");
    if (coverInsetUrlInput.value !== nextUrl) {
      coverInsetUrlInput.value = nextUrl;
    }
  }
  const isCover = slide?.type === "cover";
  if (coverInsetEnabled) {
    coverInsetEnabled.checked = Boolean(inset.enabled);
    coverInsetEnabled.disabled = !inset.image || !isCover;
  }
  if (coverInsetClearButton) {
    coverInsetClearButton.disabled = !inset.image;
  }
}

function updateCoverInsetFieldVisibility(article = getCurrentArticle(), slide = getCurrentSlide()) {
  if (!coverInsetField) return;
  const isCover = Boolean(article && slide?.type === "cover");
  coverInsetField.style.display = isCover ? "" : "none";
  syncCoverInsetControls(article, slide);
}

function isCoverInsetInteractiveEnabled(article = getCurrentArticle(), slide = getCurrentSlide()) {
  if (!article || !slide || slide.type !== "cover") return false;
  const inset = ensureCoverInsetState(article);
  if (!inset) return false;
  return getCoverInsetApi().isEnabledForCover(inset);
}

function isCoverInsetEditingEnabled(article = getCurrentArticle(), slide = getCurrentSlide()) {
  if (!isCoverInsetInteractiveEnabled(article, slide)) return false;
  const inset = ensureCoverInsetState(article);
  return getCoverInsetApi().normalizeMode(inset?.mode) !== "off";
}

function updateCurrentArticleCoverInset(mutator, options = {}) {
  const article = getCurrentArticle();
  if (!article) return null;
  const inset = ensureCoverInsetState(article);
  if (!inset) return null;
  if (typeof mutator === "function") mutator(inset, article);
  getCoverInsetApi().syncToData(article);
  syncCoverInsetControls(article, getCurrentSlide());
  if (options.render !== false) renderCurrent();
  return inset;
}

let activeLoadTab = "database";

function setLoadModalTab(tabName) {
  const requested = tabName === "story" ? "story" : "database";
  activeLoadTab = requested;
  loadTabButtons.forEach((button) => {
    const target = button.getAttribute("data-load-tab-target");
    const isActive = target === requested;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-selected", isActive ? "true" : "false");
  });
  loadTabPanels.forEach((panel) => {
    const panelName = panel.getAttribute("data-load-tab");
    const isActive = panelName === requested;
    panel.classList.toggle("is-active", isActive);
    if (isActive) {
      panel.removeAttribute("hidden");
    } else {
      panel.setAttribute("hidden", "");
    }
  });
}

function getIncludeItemBodyTextEnabled() {
  return Boolean(includeItemBodyText?.checked);
}

function getSwapTitleBodyTextEnabled() {
  return Boolean(swapTitleBodyText?.checked);
}

function getHideItemNumberingEnabled() {
  return Boolean(hideItemNumbering?.checked);
}

function setStoryUrlWordValueLabels(titleWords, bodyWords) {
  if (storyUrlTitleWordsValue) storyUrlTitleWordsValue.textContent = String(titleWords);
  if (storyUrlBodyWordsValue) storyUrlBodyWordsValue.textContent = String(bodyWords);
}

function normalizeStoryUrlFallbackHeroOpacity(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return STORY_URL_FALLBACK_HERO_OPACITY_DEFAULT;
  return Math.max(0, Math.min(255, Math.round(numeric)));
}

function setStoryFallbackHeroOpacityValueLabel(value) {
  if (!storyFallbackHeroOpacityValue) return;
  storyFallbackHeroOpacityValue.textContent = String(normalizeStoryUrlFallbackHeroOpacity(value));
}

function isStoryUrlFallbackHeroSlide(slide, article = getCurrentArticle()) {
  if (!slide || String(slide?.type || "").toLowerCase() !== "listicle-item") return false;
  if (slide?.useStoryHeroFallback === true) return true;
  const slideHeroUrl = String(slide?.heroUrl || "").trim();
  if (!slideHeroUrl) return true;
  const articleHeroUrl = String(article?.heroUrl || "").trim();
  return Boolean(articleHeroUrl && slideHeroUrl === articleHeroUrl);
}

function hasStoryUrlFallbackHeroSlides(article = getCurrentArticle()) {
  if (!article || !Array.isArray(article?.slides)) return false;
  if (String(article?.data?.loadSource || "").toLowerCase() !== "story-url") return false;
  return article.slides.some((slide) => isStoryUrlFallbackHeroSlide(slide, article));
}

function resetEditorSettingsForNewLoad() {
  state.coverGradientAlpha = COVER_GRADIENT_ALPHA_DEFAULT;
  state.coverGradientHeight = COVER_GRADIENT_HEIGHT_DEFAULT;
  state.nonCoverOverlayAlpha = NON_COVER_OVERLAY_ALPHA_DEFAULT;
  state.outroOverlayAlpha = OUTRO_OVERLAY_ALPHA_DEFAULT;
  if (coverGradientRange) coverGradientRange.value = String(state.coverGradientAlpha);
  if (coverGradientHeightRange) coverGradientHeightRange.value = String(state.coverGradientHeight);
  if (nonCoverOverlayRange) nonCoverOverlayRange.value = String(state.nonCoverOverlayAlpha);
  if (outroOverlayRange) outroOverlayRange.value = String(state.outroOverlayAlpha);
  if (storyFallbackHeroOpacityRange) {
    storyFallbackHeroOpacityRange.value = String(STORY_URL_FALLBACK_HERO_OPACITY_DEFAULT);
  }
  setStoryFallbackHeroOpacityValueLabel(STORY_URL_FALLBACK_HERO_OPACITY_DEFAULT);

  if (includeItemBodyText) {
    includeItemBodyText.checked = true;
  }
  if (swapTitleBodyText) {
    swapTitleBodyText.checked = false;
  }
  if (hideItemNumbering) {
    hideItemNumbering.checked = false;
  }

  storyUrlTitleWordsSetting = STORY_URL_TITLE_WORDS_DEFAULT;
  storyUrlBodyWordsSetting = STORY_URL_BODY_WORDS_DEFAULT;
  if (storyUrlTitleWordsRange) {
    storyUrlTitleWordsRange.value = String(STORY_URL_TITLE_WORDS_DEFAULT);
  }
  if (storyUrlBodyWordsRange) {
    storyUrlBodyWordsRange.value = String(STORY_URL_BODY_WORDS_DEFAULT);
  }
  setStoryUrlWordValueLabels(storyUrlTitleWordsSetting, storyUrlBodyWordsSetting);

  if (coverInsetUrlInput) coverInsetUrlInput.value = "";
  if (imageInput) imageInput.value = "";

  setStoryStatus("", "");
  setListicleStatus("", "");
  setCoverInsetStatus("", "");
  carouselPolicyModalController?.clearSharePanel?.();
  carouselPolicyModalController?.close?.();
}

function swapStoryUrlItemTitleBodyText(article) {
  if (!article || String(article?.data?.loadSource || "").toLowerCase() !== "story-url") return false;
  let changed = false;

  const slides = Array.isArray(article?.slides) ? article.slides : [];
  slides.forEach((slide) => {
    if (String(slide?.type || "").toLowerCase() !== "listicle-item") return;
    if (!Object.prototype.hasOwnProperty.call(slide, "title")) return;
    if (!Object.prototype.hasOwnProperty.call(slide, "body")) return;
    const currentTitle = String(slide.title || "");
    const currentBody = String(slide.body || "");
    slide.title = currentBody;
    slide.body = currentTitle;
    changed = true;
  });

  const items = Array.isArray(article?.data?.listicleItems) ? article.data.listicleItems : [];
  items.forEach((item) => {
    if (!item || typeof item !== "object") return;
    const currentTitle = String(item.title || "");
    const currentBody = String(item.body || "");
    item.title = currentBody;
    item.body = currentTitle;
  });

  if (changed) {
    getStoryCarouselSlidesApi().syncStoryUrlItemNumbers(article);
  }
  return changed;
}

function applyStoryUrlEllipsisLimits(article) {
  if (!article || String(article?.data?.loadSource || "").toLowerCase() !== "story-url") return;
  const data = article.data || {};
  const titleWords = getStoryUrlTitleWordsSetting();
  const bodyWords = getStoryUrlBodyWordsSetting();
  data.storyUrlTitleWords = clampNumber(
    data.storyUrlTitleWords,
    STORY_URL_TITLE_WORDS_MIN,
    STORY_URL_TITLE_WORDS_MAX,
    titleWords
  );
  data.storyUrlBodyWords = clampNumber(
    data.storyUrlBodyWords,
    STORY_URL_BODY_WORDS_MIN,
    STORY_URL_BODY_WORDS_MAX,
    bodyWords
  );

  const items = Array.isArray(data.listicleItems) ? data.listicleItems : [];
  const listicleSlides = Array.isArray(article.slides)
    ? article.slides.filter((slide) => slide?.type === "listicle-item")
    : [];

  items.forEach((item, idx) => {
    const slide = listicleSlides[idx] || null;
    const sourceTitle = String(
      item?.sourceTitle ||
        item?.title ||
        slide?.sourceTitle ||
        slide?.title ||
        `Item ${idx + 1}`
    ).trim();
    const sourceBody = String(
      item?.sourceBody ||
        item?.body ||
        slide?.sourceBody ||
        slide?.body ||
        ""
    ).trim();

    item.sourceTitle = sourceTitle;
    item.sourceBody = sourceBody;
    if (typeof item.title !== "string") {
      item.title = sourceTitle;
    }
    if (typeof item.body !== "string") {
      item.body = sourceBody;
    }

    if (slide) {
      slide.sourceTitle = sourceTitle;
      slide.sourceBody = sourceBody;
      if (typeof slide.title !== "string") {
        slide.title = item.title;
      }
      if (typeof slide.body !== "string") {
        slide.body = item.body;
      }
    }
  });
}

function syncStoryUrlEllipsisControls(article) {
  const titleWords = clampNumber(
    article?.data?.storyUrlTitleWords,
    STORY_URL_TITLE_WORDS_MIN,
    STORY_URL_TITLE_WORDS_MAX,
    storyUrlTitleWordsSetting
  );
  const bodyWords = clampNumber(
    article?.data?.storyUrlBodyWords,
    STORY_URL_BODY_WORDS_MIN,
    STORY_URL_BODY_WORDS_MAX,
    storyUrlBodyWordsSetting
  );
  if (storyUrlTitleWordsRange) storyUrlTitleWordsRange.value = String(titleWords);
  if (storyUrlBodyWordsRange) storyUrlBodyWordsRange.value = String(bodyWords);
  setStoryUrlWordValueLabels(titleWords, bodyWords);
}

function getHoroscopeHeroFillOptions() {
  return HOROSCOPE_HERO_FILL_OPTIONS.map((option) => ({
    key: option.key,
    label: option.label,
    url: option.url || "",
  }));
}

function getHoroscopeHeroFillOption(key) {
  const normalized = String(key || "").trim();
  return (
    getHoroscopeHeroFillOptions().find((option) => option.key === normalized) ||
    getHoroscopeHeroFillOptions()[0]
  );
}

function isHoroscopeStoryArticle(article = getCurrentArticle()) {
  if (!article) return false;
  const source = String(article?.data?.loadSource || "").toLowerCase();
  const template = String(
    article?.data?.sourceStoryTemplate || article?.data?.storyTemplate || ""
  ).toLowerCase();
  const hasContainSlides =
    Array.isArray(article?.slides) &&
    article.slides.some(
      (slide) =>
        slide?.type === "listicle-item" &&
        String(slide?.heroFitMode || "").toLowerCase() === "contain"
    );
  return source === "story-url" && (template === "horoscope" || hasContainSlides);
}

function getStoryUrlTemplate(article = getCurrentArticle()) {
  if (!article) return "";
  return String(article?.data?.sourceStoryTemplate || article?.data?.storyTemplate || "").toLowerCase();
}

function shouldShowHideItemNumberingControl(article = getCurrentArticle()) {
  if (!article) return false;
  const source = String(article?.data?.loadSource || "").toLowerCase();
  if (source !== "story-url") return false;
  const template = getStoryUrlTemplate(article);
  return template === "listicle" || template === "photo";
}

const SLIDE_TEXT_SCALE_TYPES = new Set([
  "bullets",
  "explainer",
  "steps",
  "timeline",
  "comparison",
  "listicle-item",
]);

function shouldShowSlideTextScaleControls(slide) {
  if (!slide) return false;
  const slideType = String(slide?.type || "").toLowerCase();
  return SLIDE_TEXT_SCALE_TYPES.has(slideType);
}

function appendSlideTextScaleFields(wrap, slide) {
  if (!wrap || !slide) return;
  const titleScale = Number.isFinite(slide.nonCoverTitleScale) ? slide.nonCoverTitleScale : 1;
  const bodyScale = Number.isFinite(slide.nonCoverBodyScale) ? slide.nonCoverBodyScale : 1;
  const pointTitleScale = Number.isFinite(slide.nonCoverPointTitleScale)
    ? slide.nonCoverPointTitleScale
    : titleScale;
  wrap.appendChild(
    makeRangeInput(
      "Heading size",
      Math.round(titleScale * 100),
      70,
      160,
      5,
      (event) => {
        slide.nonCoverTitleScale = Number(event.target.value) / 100;
        renderCurrent();
      }
    )
  );
  if (
    String(slide.type || "").toLowerCase() === "explainer" &&
    canAccessTesterOnlyFeatures(instagramPostingRole)
  ) {
    wrap.appendChild(
      makeRangeInput(
        "Point heading size",
        Math.round(pointTitleScale * 100),
        70,
        160,
        5,
        (event) => {
          slide.nonCoverPointTitleScale = Number(event.target.value) / 100;
          renderCurrent();
        }
      )
    );
  }
  wrap.appendChild(
    makeRangeInput(
      "Description size",
      Math.round(bodyScale * 100),
      70,
      160,
      5,
      (event) => {
        slide.nonCoverBodyScale = Number(event.target.value) / 100;
        renderCurrent();
      }
    )
  );
}

function ensureHoroscopeHeroFillControlOptions() {
  if (!horoscopeHeroFillSelect) return;
  if (horoscopeHeroFillSelect.options.length) return;
  getHoroscopeHeroFillOptions().forEach((option) => {
    const element = document.createElement("option");
    element.value = option.key;
    element.textContent = option.label;
    horoscopeHeroFillSelect.appendChild(element);
  });
}

function normalizeHoroscopeHeroFillKey(key) {
  const resolved = getHoroscopeHeroFillOption(key);
  return resolved?.key || HOROSCOPE_HERO_FILL_DEFAULT_KEY;
}

function normalizeHoroscopeCardFillColor(value) {
  const normalized = String(value || "").trim();
  return /^#[0-9a-f]{6}$/i.test(normalized)
    ? normalized.toLowerCase()
    : HOROSCOPE_CARD_FILL_DEFAULT;
}

function applyHoroscopeCardFillSetting(article, requestedColor, options = {}) {
  if (!article || !isHoroscopeStoryArticle(article)) return;
  article.data = article.data || {};
  const color = normalizeHoroscopeCardFillColor(requestedColor);
  article.data.horoscopeCardFillColor = color;
  if (options.render !== false) renderCurrent();
}

async function applyHoroscopeHeroFillSetting(article, requestedKey, options = {}) {
  if (!article || !isHoroscopeStoryArticle(article)) return;
  const render = options.render !== false;
  const normalizedKey = normalizeHoroscopeHeroFillKey(requestedKey);
  article.data = article.data || {};
  article.data.horoscopeHeroFillKey = normalizedKey;
  if (normalizedKey === HOROSCOPE_HERO_FILL_DEFAULT_KEY) {
    article.horoscopeHeroFillImage = null;
    article.horoscopeHeroFillUrl = "";
    if (render) renderCurrent();
    return;
  }
  const selected = getHoroscopeHeroFillOption(normalizedKey);
  const imageUrl = selected?.url || "";
  if (!imageUrl) {
    article.horoscopeHeroFillImage = null;
    article.horoscopeHeroFillUrl = "";
    if (render) renderCurrent();
    return;
  }
  article.horoscopeHeroFillUrl = imageUrl;
  const image = await loadHeroImageCached(imageUrl);
  if (image) {
    article.horoscopeHeroFillImage = image;
  } else {
    article.horoscopeHeroFillImage = null;
  }
  if (render) renderCurrent();
}

function updateHoroscopeHeroFillVisibility() {
  const article = getCurrentArticle();
  const show = isHoroscopeStoryArticle(article);
  if (horoscopeHeroFillField) {
    horoscopeHeroFillField.style.display = show ? "" : "none";
  }
  if (horoscopeCardFillField) {
    horoscopeCardFillField.style.display = show ? "" : "none";
  }
  if (!show || !horoscopeHeroFillSelect) return;
  ensureHoroscopeHeroFillControlOptions();
  const selectedKey = normalizeHoroscopeHeroFillKey(article?.data?.horoscopeHeroFillKey);
  if (horoscopeHeroFillSelect.value !== selectedKey) {
    horoscopeHeroFillSelect.value = selectedKey;
  }
  const cardFill = normalizeHoroscopeCardFillColor(article?.data?.horoscopeCardFillColor);
  article.data = article.data || {};
  article.data.horoscopeCardFillColor = cardFill;
  if (horoscopeCardFillInput && horoscopeCardFillInput.value !== cardFill) {
    horoscopeCardFillInput.value = cardFill;
  }
}

function updateIncludeItemBodyTextVisibility() {
  const article = getCurrentArticle();
  const source = String(article?.data?.loadSource || "").toLowerCase();
  const showStoryControls = source === "story-url";
  const showFallbackHeroOpacityControl = showStoryControls && hasStoryUrlFallbackHeroSlides(article);
  if (includeItemBodyTextField) includeItemBodyTextField.style.display = showStoryControls ? "" : "none";
  if (swapTitleBodyTextField) swapTitleBodyTextField.style.display = showStoryControls ? "" : "none";
  if (hideItemNumberingField) {
    hideItemNumberingField.style.display = shouldShowHideItemNumberingControl(article) ? "" : "none";
  }
  if (storyUrlEllipsisSettingsField) {
    storyUrlEllipsisSettingsField.style.display = showStoryControls ? "" : "none";
  }
  if (storyFallbackHeroOpacityField) {
    storyFallbackHeroOpacityField.style.display = showFallbackHeroOpacityControl ? "" : "none";
  }
  if (!showStoryControls) {
    updateHoroscopeHeroFillVisibility();
    return;
  }
  if (includeItemBodyText) {
    const hasIncludeSetting =
      article?.data && Object.prototype.hasOwnProperty.call(article.data, "includeItemBodyText");
    const includeEnabled = hasIncludeSetting ? Boolean(article?.data?.includeItemBodyText) : true;
    includeItemBodyText.checked = includeEnabled;
    if (article) {
      article.data = article.data || {};
      article.data.includeItemBodyText = includeEnabled;
    }
  }
  if (swapTitleBodyText) {
    const hasSwapSetting =
      article?.data && Object.prototype.hasOwnProperty.call(article.data, "swapTitleBodyText");
    const swapEnabled = hasSwapSetting
      ? Boolean(article?.data?.swapTitleBodyText)
      : Boolean(swapTitleBodyText.checked);
    swapTitleBodyText.checked = swapEnabled;
    if (article) {
      article.data = article.data || {};
      article.data.swapTitleBodyText = swapEnabled;
    }
  }
  if (hideItemNumbering) {
    hideItemNumbering.checked = Boolean(article?.data?.hideItemNumbering);
  }
  if (article) {
    article.data = article.data || {};
    const fallbackOpacity = normalizeStoryUrlFallbackHeroOpacity(
      article?.data?.storyUrlFallbackHeroOpacity
    );
    article.data.storyUrlFallbackHeroOpacity = fallbackOpacity;
    if (storyFallbackHeroOpacityRange) {
      storyFallbackHeroOpacityRange.value = String(fallbackOpacity);
    }
    setStoryFallbackHeroOpacityValueLabel(fallbackOpacity);
  }
  syncStoryUrlEllipsisControls(article);
  updateHoroscopeHeroFillVisibility();
}

async function loadIncludeItemBodyTextSetting() {
  if (!includeItemBodyText) return;
  try {
    const stored = await chrome.storage.local.get(EDITOR_INCLUDE_ITEM_BODY_TEXT_KEY);
    const hasStoredValue =
      stored && Object.prototype.hasOwnProperty.call(stored, EDITOR_INCLUDE_ITEM_BODY_TEXT_KEY);
    includeItemBodyText.checked = hasStoredValue
      ? Boolean(stored?.[EDITOR_INCLUDE_ITEM_BODY_TEXT_KEY])
      : true;
  } catch (_) {
    includeItemBodyText.checked = true;
  }
}

async function loadSwapTitleBodyTextSetting() {
  if (!swapTitleBodyText) return;
  try {
    const stored = await chrome.storage.local.get(EDITOR_SWAP_TITLE_BODY_TEXT_KEY);
    const hasStoredValue =
      stored && Object.prototype.hasOwnProperty.call(stored, EDITOR_SWAP_TITLE_BODY_TEXT_KEY);
    swapTitleBodyText.checked = hasStoredValue
      ? Boolean(stored?.[EDITOR_SWAP_TITLE_BODY_TEXT_KEY])
      : false;
  } catch (_) {
    swapTitleBodyText.checked = false;
  }
}

async function loadStoryUrlEllipsisSettings() {
  try {
    const stored = await chrome.storage.local.get([
      EDITOR_STORY_URL_TITLE_WORDS_KEY,
      EDITOR_STORY_URL_BODY_WORDS_KEY,
    ]);
    const rawTitle = Number(stored?.[EDITOR_STORY_URL_TITLE_WORDS_KEY]);
    const rawBody = Number(stored?.[EDITOR_STORY_URL_BODY_WORDS_KEY]);
    storyUrlTitleWordsSetting = clampNumber(
      rawTitle > STORY_URL_TITLE_WORDS_MAX ? NaN : rawTitle,
      STORY_URL_TITLE_WORDS_MIN,
      STORY_URL_TITLE_WORDS_MAX,
      STORY_URL_TITLE_WORDS_DEFAULT
    );
    storyUrlBodyWordsSetting = clampNumber(
      rawBody > STORY_URL_BODY_WORDS_MAX ? NaN : rawBody,
      STORY_URL_BODY_WORDS_MIN,
      STORY_URL_BODY_WORDS_MAX,
      STORY_URL_BODY_WORDS_DEFAULT
    );
  } catch (_) {
    storyUrlTitleWordsSetting = STORY_URL_TITLE_WORDS_DEFAULT;
    storyUrlBodyWordsSetting = STORY_URL_BODY_WORDS_DEFAULT;
  }
  if (storyUrlTitleWordsRange) storyUrlTitleWordsRange.value = String(storyUrlTitleWordsSetting);
  if (storyUrlBodyWordsRange) storyUrlBodyWordsRange.value = String(storyUrlBodyWordsSetting);
  setStoryUrlWordValueLabels(storyUrlTitleWordsSetting, storyUrlBodyWordsSetting);
}

function initLoadModalUi() {
  loadTabButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setLoadModalTab(button.getAttribute("data-load-tab-target") || "database");
      if (activeLoadTab === "story") {
        listicleUrlInput?.focus();
      } else {
        infographicSearch?.focus();
      }
    });
  });

  includeItemBodyText?.addEventListener("change", () => {
    const enabled = Boolean(includeItemBodyText.checked);
    chrome.storage.local
      .set({ [EDITOR_INCLUDE_ITEM_BODY_TEXT_KEY]: enabled })
      .catch(() => {});
    const article = getCurrentArticle();
    if (String(article?.data?.loadSource || "").toLowerCase() === "story-url") {
      article.data.includeItemBodyText = enabled;
      renderEditorFields();
      renderCurrent();
    }
  });

  swapTitleBodyText?.addEventListener("change", () => {
    const enabled = Boolean(swapTitleBodyText.checked);
    chrome.storage.local
      .set({ [EDITOR_SWAP_TITLE_BODY_TEXT_KEY]: enabled })
      .catch(() => {});
    const article = getCurrentArticle();
    if (String(article?.data?.loadSource || "").toLowerCase() === "story-url") {
      article.data = article.data || {};
      article.data.swapTitleBodyText = enabled;
      if (swapStoryUrlItemTitleBodyText(article)) {
        renderEditorFields();
      }
      renderCurrent();
    }
  });

  hideItemNumbering?.addEventListener("change", () => {
    const enabled = Boolean(hideItemNumbering.checked);
    const article = getCurrentArticle();
    if (
      String(article?.data?.loadSource || "").toLowerCase() === "story-url" &&
      shouldShowHideItemNumberingControl(article)
    ) {
      article.data.hideItemNumbering = enabled;
      renderEditorFields();
      renderCurrent();
    }
  });

  const onWordSliderChange = () => {
    const titleWords = getStoryUrlTitleWordsSetting();
    const bodyWords = getStoryUrlBodyWordsSetting();
    storyUrlTitleWordsSetting = titleWords;
    storyUrlBodyWordsSetting = bodyWords;
    setStoryUrlWordValueLabels(titleWords, bodyWords);
    chrome.storage.local
      .set({
        [EDITOR_STORY_URL_TITLE_WORDS_KEY]: titleWords,
        [EDITOR_STORY_URL_BODY_WORDS_KEY]: bodyWords,
      })
      .catch(() => {});
    const article = getCurrentArticle();
    if (String(article?.data?.loadSource || "").toLowerCase() === "story-url") {
      article.data.storyUrlTitleWords = titleWords;
      article.data.storyUrlBodyWords = bodyWords;
      applyStoryUrlEllipsisLimits(article);
      renderEditorFields();
      renderCurrent();
    }
  };

  storyUrlTitleWordsRange?.addEventListener("input", onWordSliderChange);
  storyUrlBodyWordsRange?.addEventListener("input", onWordSliderChange);
  storyFallbackHeroOpacityRange?.addEventListener("input", () => {
    const article = getCurrentArticle();
    const opacity = normalizeStoryUrlFallbackHeroOpacity(storyFallbackHeroOpacityRange.value);
    setStoryFallbackHeroOpacityValueLabel(opacity);
    if (String(article?.data?.loadSource || "").toLowerCase() !== "story-url") return;
    article.data = article.data || {};
    article.data.storyUrlFallbackHeroOpacity = opacity;
    renderCurrent();
  });
  horoscopeHeroFillSelect?.addEventListener("change", async () => {
    const article = getCurrentArticle();
    if (!isHoroscopeStoryArticle(article)) return;
    await applyHoroscopeHeroFillSetting(article, horoscopeHeroFillSelect.value, {
      render: true,
    });
  });
  horoscopeCardFillInput?.addEventListener("input", () => {
    const article = getCurrentArticle();
    if (!isHoroscopeStoryArticle(article)) return;
    applyHoroscopeCardFillSetting(article, horoscopeCardFillInput.value, {
      render: true,
    });
  });

  setLoadModalTab("database");
  setStoryFallbackHeroOpacityValueLabel(
    normalizeStoryUrlFallbackHeroOpacity(storyFallbackHeroOpacityRange?.value)
  );
  ensureHoroscopeHeroFillControlOptions();
  updateIncludeItemBodyTextVisibility();
}

function setPostStatus(message, type = "") {
  renderStatusLine(postStatus, message, type);
  carouselPolicyModalController?.setStatus?.(message, type);
}

function createInstagramPostProgressRequestId() {
  if (window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }
  return `igpost-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function setInstagramPostProgressState(config = {}) {
  if (!instagramPostProgressController) return;
  instagramPostProgressController.update({
    percent: config.percent,
    detail: config.detail,
    type: config.type,
    visible: config.visible !== false,
  });
}

function resetInstagramPostProgressState(options = {}) {
  activeInstagramPostProgressRequestId = "";
  if (options?.preserveUi) return;
  instagramPostProgressController?.reset?.();
}

function startInstagramPostProgressState(requestId, config = {}) {
  activeInstagramPostProgressRequestId = String(requestId || "").trim();
  setInstagramPostProgressState({
    percent: config.percent,
    detail: config.detail,
    type: config.type || "",
    visible: true,
  });
}

function handleInstagramPostProgressEvent(message = {}) {
  if (message?.action !== "instagramPostProgress") return;
  const requestId = String(message?.requestId || "").trim();
  if (!requestId || requestId !== activeInstagramPostProgressRequestId) return;

  const progress = message?.progress || {};
  const percent = Number.isFinite(progress?.percent) ? progress.percent : undefined;
  const detail = String(progress?.detail || "").trim();
  const phase = String(progress?.phase || "").trim();
  const statusCode = String(progress?.statusCode || "").trim();
  const type =
    phase === "completed" ? "ok" : phase === "failed" || phase === "error" ? "error" : "";

  if (progress?.message) {
    setPostStatus(String(progress.message), type);
  }

  let nextDetail = detail;
  if (!nextDetail && statusCode) {
    nextDetail = `Instagram status: ${statusCode}`;
  }

  setInstagramPostProgressState({
    percent,
    detail: nextDetail,
    type,
    visible: true,
  });

  if (phase === "completed" || phase === "failed" || phase === "error") {
    activeInstagramPostProgressRequestId = "";
  }
}

if (chrome.runtime?.onMessage) {
  chrome.runtime.onMessage.addListener((message) => {
    handleInstagramPostProgressEvent(message);
  });
}

function getCarouselSlideCount(article = getCurrentArticle()) {
  return Array.isArray(article?.slides) ? article.slides.length : 0;
}

function getCarouselPolicyMode(slideCount) {
  if (!Number.isFinite(slideCount) || slideCount <= 0) return "none";
  if (slideCount <= INSTAGRAM_DIRECT_DOWNLOAD_MAX) return "direct";
  if (slideCount <= INSTAGRAM_CAROUSEL_MAX) return "upload";
  return "blocked";
}

function updateCarouselPolicyUi() {
  if (exportAllPng) exportAllPng.disabled = false;
  if (exportAllPngFloating) exportAllPngFloating.disabled = false;
  if (exportReelVideo) exportReelVideo.disabled = false;
  if (postToPublicationInstagram) postToPublicationInstagram.disabled = false;
  if (testPostToInstagram) testPostToInstagram.disabled = false;
}

function updateInstagramActionLabels() {
  if (postToPublicationInstagram) {
    postToPublicationInstagram.textContent = getPublicationInstagramButtonLabel(activePublication);
  }
  updateInstagramPostingAccessUi();
}

function showCarouselPolicyModal(mode, slideCount = getCarouselSlideCount()) {
  carouselPolicyModalController?.setPolicy?.({
    mode,
    slideCount,
    directLimit: INSTAGRAM_DIRECT_DOWNLOAD_MAX,
    carouselLimit: INSTAGRAM_CAROUSEL_MAX,
  });
}

async function applyPublicationTheme(publication) {
  const requestedPublication = publication === "prajavani" ? "prajavani" : "dh";
  activePublication = requestedPublication;
  COLORS = activePublication === "prajavani" ? COLOR_THEMES.prajavani : COLOR_THEMES.dh;
  document.body.classList.toggle("pub-pv", activePublication === "prajavani");
  document.body.classList.toggle("pub-dh", activePublication !== "prajavani");
  updateCarouselArrowColor();
  updateInstagramActionLabels();
  const renderToken = ++publicationThemeRenderToken;
  renderCurrent();
  await ensurePublicationFontsReady(requestedPublication);
  if (renderToken !== publicationThemeRenderToken) return;
  renderCurrent();
}

function getRequestedPublicationFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    const publication = String(params.get("publication") || "").trim().toLowerCase();
    if (publication === "prajavani" || publication === "pv") return "prajavani";
    if (publication === "dh") return "dh";
  } catch (_) {}
  return "";
}

async function loadPublicationSetting() {
  const requestedPublication = getRequestedPublicationFromUrl();
  if (requestedPublication) {
    try {
      await saveActivePublication(requestedPublication);
    } catch (_) {}
    await applyPublicationTheme(requestedPublication);
    refreshInstagramPostingRoleUi({ skipFetch: true });
    publicationReady = true;
    loadModalController?.refreshInfographicsList();
    return;
  }

  loadActivePublication().then((publication) => {
    applyPublicationTheme(publication);
    refreshInstagramPostingRoleUi({ skipFetch: true });
    publicationReady = true;
    loadModalController?.refreshInfographicsList();
  });
}

async function getSupabaseSession() {
  try {
    const stored = await chrome.storage.local.get("supabase_session");
    return stored?.supabase_session || null;
  } catch (_) {
    return null;
  }
}

async function clearSupabaseSession() {
  try {
    await chrome.storage.local.remove("supabase_session");
  } catch (_) {}
}

function decodeJwtPayload(token) {
  const raw = String(token || "").trim();
  if (!raw) return null;
  const parts = raw.split(".");
  if (parts.length < 2) return null;
  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4 || 4)) % 4);
    const json = atob(padded);
    return JSON.parse(json);
  } catch (_) {
    return null;
  }
}

function isJwtExpired(token, skewSeconds = 60) {
  const payload = decodeJwtPayload(token);
  const exp = Number(payload?.exp || 0);
  if (!Number.isFinite(exp) || exp <= 0) return false;
  return exp * 1000 <= Date.now() + skewSeconds * 1000;
}

async function getUsableSupabaseSession(options = {}) {
  const refreshIfExpired = options?.refreshIfExpired !== false;
  const session = await getSupabaseSession();
  if (!session?.access_token) return null;
  if (!isJwtExpired(session.access_token)) {
    return session;
  }
  if (!refreshIfExpired || !session?.refresh_token) {
    await clearSupabaseSession();
    return null;
  }
  try {
    return await refreshSupabaseSession();
  } catch (_) {
    await clearSupabaseSession();
    return null;
  }
}

async function ensureEditorLogin() {
  const session = await getUsableSupabaseSession();
  if (session?.access_token) return true;
  setDbStatus("Login required in popup", "error");
  setModalStatus("Login required in popup", "error");
  try {
    await chrome.runtime.sendMessage({ action: "openLoginPopup", reason: "editor" });
  } catch (_) {}
  return false;
}

async function refreshSupabaseSession() {
  const { url, key, ok } = getSupabaseConfig();
  if (!ok) throw new Error("Missing Supabase config");
  const session = await getSupabaseSession();
  return refreshSupabaseSessionWithToken({
    url,
    key,
    refreshToken: session?.refresh_token,
    errorFallback: "Token refresh failed",
  });
}

function isTransientSupabaseStatus(status) {
  return [
    408, 425, 429, 500, 502, 503, 504, 520, 521, 522, 523, 524, 525, 526, 530,
  ].includes(Number(status));
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithRetry(url, init = {}, options = {}) {
  const attempts = Number.isFinite(options.attempts) ? options.attempts : 3;
  const baseDelayMs = Number.isFinite(options.baseDelayMs) ? options.baseDelayMs : 400;
  let lastError = null;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const response = await fetch(url, init);
      if (!isTransientSupabaseStatus(response.status) || attempt === attempts) {
        return response;
      }
      const delay = baseDelayMs * attempt;
      await sleep(delay);
      continue;
    } catch (error) {
      lastError = error;
      if (attempt === attempts) break;
      const delay = baseDelayMs * attempt;
      await sleep(delay);
    }
  }

  throw lastError || new Error("Network request failed");
}

async function fetchInfographicsList() {
  const { url, key, ok } = getSupabaseConfig();
  if (!ok) {
    setDbStatus("Missing Supabase config", "error");
    setModalStatus("Missing Supabase config", "error");
    return [];
  }

  const session = await getUsableSupabaseSession();
  let token = session?.access_token;
  if (!token) {
    setDbStatus("Login required in popup", "error");
    setModalStatus("Login required in popup", "error");
    return [];
  }

  setDbStatus("Loading...", "");
  setModalStatus("Loading...", "");
  let response = await fetchWithRetry(
    `${url}/rest/v1/infographics?select=id,headline,article_id,created_at&publication=eq.${activePublication}&order=created_at.desc`,
    {
      method: "GET",
      headers: {
        apikey: key,
        Authorization: `Bearer ${token}`,
      },
    }
  );
  if (response.status === 401) {
    const refreshed = await refreshSupabaseSession().catch(async () => {
      await clearSupabaseSession();
      return null;
    });
    token = refreshed?.access_token;
    if (!token) {
      setDbStatus("Login required in popup", "error");
      setModalStatus("Login required in popup", "error");
      throw new Error("Login expired. Please log in again.");
    }
    response = await fetchWithRetry(
      `${url}/rest/v1/infographics?select=id,headline,article_id,created_at&publication=eq.${activePublication}&order=created_at.desc`,
      {
        method: "GET",
        headers: {
          apikey: key,
          Authorization: `Bearer ${token}`,
        },
      }
    );
  }
  if (!response.ok) {
    const text = await response.text().catch(() => "");
    setDbStatus("Failed to load list", "error");
    setModalStatus("Failed to load list", "error");
    throw new Error(`Supabase list failed: ${response.status} ${text}`);
  }
  const data = await response.json().catch(() => []);
  setDbStatus("Connected", "ok");
  setModalStatus("Connected", "ok");
  return Array.isArray(data) ? data : [];
}

async function fetchInfographicById(id) {
  const { url, key, ok } = getSupabaseConfig();
  if (!ok) throw new Error("Missing Supabase config");

  const session = await getUsableSupabaseSession();
  let token = session?.access_token;
  if (!token) throw new Error("Login expired. Please log in again.");

  let response = await fetchWithRetry(
    `${url}/rest/v1/infographics?select=id,headline,article_id,hero_image_url,source_url,response_json,created_at&id=eq.${id}&publication=eq.${activePublication}`,
    {
      method: "GET",
      headers: {
        apikey: key,
        Authorization: `Bearer ${token}`,
      },
    }
  );
  if (response.status === 401) {
    const refreshed = await refreshSupabaseSession().catch(async () => {
      await clearSupabaseSession();
      return null;
    });
    token = refreshed?.access_token;
    if (!token) throw new Error("Login expired. Please log in again.");
    response = await fetchWithRetry(
      `${url}/rest/v1/infographics?select=id,headline,article_id,hero_image_url,source_url,response_json,created_at&id=eq.${id}&publication=eq.${activePublication}`,
      {
        method: "GET",
        headers: {
          apikey: key,
          Authorization: `Bearer ${token}`,
        },
      }
    );
  }
  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(`Supabase fetch failed: ${response.status} ${text}`);
  }
  const rows = await response.json().catch(() => []);
  const row = Array.isArray(rows) ? rows[0] : null;
  if (!row) throw new Error("No data found for this ID");

  let responseJson = row.response_json || {};
  if (typeof responseJson === "string") {
    try {
      responseJson = JSON.parse(responseJson);
    } catch (_) {
      responseJson = {};
    }
  }

  const article = {
    slug: row.article_id || "",
    url: row.source_url || "",
    headline: row.headline || responseJson.headline || "",
    heroImageUrl: row.hero_image_url || "",
  };

  return { ...responseJson, article };
}

async function loadInfographicFromDb(id) {
  if (!id) return;
  setDbStatus("Loading infographic...", "");
  const data = await fetchInfographicById(id);
  await loadSingleInfographic(data, data?.article?.headline || "Infographic");
  setDbStatus("Loaded", "ok");
}

async function loadSingleInfographic(data, titleOverride) {
  resetEditorSettingsForNewLoad();
  const normalizedData = {
    ...(data || {}),
    loadSource: data?.loadSource || "database",
  };
  const slides = buildSlides(normalizedData);
  const article = normalizedData.article || {};
  const hero = await loadHeroImage(article.heroImageUrl || "");
  const title = article.headline || normalizedData.headline || titleOverride || "Untitled";

  state.articles = [
    {
      title,
      data: normalizedData,
      slides,
      heroImage: hero,
      heroUrl: article.heroImageUrl || "",
      heroOverride: null,
      heroOffsetX: Number.isFinite(slides?.[0]?.heroOffsetX) ? slides[0].heroOffsetX : 0,
      heroOffsetY: Number.isFinite(slides?.[0]?.heroOffsetY) ? slides[0].heroOffsetY : 0,
      heroScale: Number.isFinite(slides?.[0]?.heroScale) ? slides[0].heroScale : 1,
    },
  ];
  const loadedArticle = state.articles[0];
  await hydrateCoverInsetImage(loadedArticle);
  if (String(loadedArticle?.data?.loadSource || "").toLowerCase() === "story-url") {
    getStoryCarouselSlidesApi().syncStoryUrlItemNumbers(loadedArticle);
  }
  applyStoryUrlEllipsisLimits(loadedArticle);
  if (isHoroscopeStoryArticle(loadedArticle)) {
    const requestedKey = loadedArticle?.data?.horoscopeHeroFillKey || HOROSCOPE_HERO_FILL_DEFAULT_KEY;
    await applyHoroscopeHeroFillSetting(loadedArticle, requestedKey, { render: false });
    applyHoroscopeCardFillSetting(
      loadedArticle,
      loadedArticle?.data?.horoscopeCardFillColor || HOROSCOPE_CARD_FILL_DEFAULT,
      { render: false }
    );
  }
  state.currentArticle = 0;
  state.currentSlide = 0;
  updateArticleSelect();
  updateSlideSelect();
  updateSlideNavButtons();
  renderEditorFields();
  renderCurrent();
  if (coverInsetUrlInput) {
    coverInsetUrlInput.value = String(loadedArticle?.coverInset?.url || "");
  }
  updateIncludeItemBodyTextVisibility();
}

function initDbUI() {
  const loadModalApi = getLoadModalApi();
  loadModalController = loadModalApi.createController({
    elements: {
      dbRefresh,
      openInfographicModalButton,
      infographicModal,
      infographicModalClose,
      infographicSearch,
      infographicList,
      listicleUrlInput,
    },
    initLoadModalUi,
    fetchInfographicsList,
    loadInfographicFromDb,
    setDbStatus,
    setModalStatus,
    setLoadModalTab,
    getActiveLoadTab: () => activeLoadTab,
    isPublicationReady: () => publicationReady,
  });
  loadModalController.init();
}

function initCarouselPolicyModal() {
  const modalApi = getCarouselPolicyModalApi();
  const mobileShareApi = getMobileShareApi();
  carouselPolicyModalController = modalApi.createController({
    elements: {
      modal: carouselPolicyModal,
      close: carouselPolicyModalClose,
      dismiss: carouselPolicyModalDismiss,
      message: carouselPolicyModalMessage,
      status: carouselPolicyModalStatus,
      upload: carouselPolicyModalUpload,
      sharePanel: carouselPolicySharePanel,
      shareLink: carouselPolicyShareLink,
      shareQr: carouselPolicyShareQr,
    },
    buildQrImageUrl: (url, size) => mobileShareApi.buildQrImageUrl(url, size),
    onUploadClick: () => {
      postToInstagramFlow({ fromPolicyModal: true });
    },
    setPostStatus,
  });
  carouselPolicyModalController.init();
}

function initPostConfirmationModal() {
  const modalApi = getPostConfirmationModalApi();
  postConfirmationModalController = modalApi.createController({
    elements: {
      modal: postConfirmationModal,
      close: postConfirmationModalClose,
      message: postConfirmationModalMessage,
      previewRoot: postConfirmationModalPreview,
      meta: postConfirmationModalMeta,
      previewText: postConfirmationModalPreviewText,
      captionInput: postConfirmationModalCaptionInput,
      hashtagsInput: postConfirmationModalHashtagsInput,
      confirm: postConfirmationModalConfirm,
      cancel: postConfirmationModalCancel,
      title: document.getElementById("postConfirmationModalTitle"),
    },
  });
  postConfirmationModalController.init();
}

function initInstagramPostProgressUi() {
  const progressApi = getInstagramPostProgressApi();
  instagramPostProgressController = progressApi.createController({
    elements: {
      shell: postProgressShell,
      fill: postProgressFill,
      percent: postProgressPercent,
      detail: postProgressDetail,
    },
  });
  instagramPostProgressController.init();
}

function buildReelPreviewMeta(article = getCurrentArticle()) {
  const publicationLabel = activePublication === "prajavani" ? "Prajavani" : "Deccan Herald";
  const sceneCount = getCarouselSlideCount(article);
  return `${publicationLabel} · ${sceneCount} scene${sceneCount === 1 ? "" : "s"}`;
}

function buildReelDownloadName(article = getCurrentArticle()) {
  const baseName = sanitizeFolderName(article?.title || article?.headline || "reel");
  return `${baseName || "reel"}.mp4`;
}

async function downloadRenderedReelVideo({ videoUrl, downloadName } = {}) {
  const url = String(videoUrl || latestRenderedReel.outputUrl || "").trim();
  if (!url) {
    throw new Error("Rendered Reel video is not available yet");
  }
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to export rendered Reel (${response.status})`);
  }
  const blob = await response.blob();
  downloadBlob(blob, String(downloadName || latestRenderedReel.downloadName || "reel.mp4"));
}

async function uploadReelSourceAsset(blob, filename) {
  const { url: supabaseUrl, key: supabaseKey, ok } = getSupabaseConfig();
  if (!ok) {
    throw new Error("Missing Supabase config");
  }
  const safeName = sanitizeFolderName(String(filename || "asset")).replace(/\s+/g, "-");
  const filePath = `reel-source/${getTodayFolder()}/${Date.now().toString(36)}-${safeName}`;
  return uploadBlobToSupabase(blob, filePath, supabaseUrl, supabaseKey);
}

async function buildRenderedReelSceneAsset({ article, slideIndex, estimatedDurationMs }) {
  const slide = article?.slides?.[slideIndex];
  if (shouldUseLayeredReelSceneExport(slide)) {
    return null;
  }
  const { url: supabaseUrl, key: supabaseKey, ok } = getSupabaseConfig();
  if (!ok) {
    throw new Error("Missing Supabase config");
  }
  const blob = await renderSlideExportBlob(article, slideIndex, {
    purpose: "export",
    imageMimeType: UPLOAD_MIME_TYPE,
    imageQuality: UPLOAD_QUALITY,
    includeProgressBar: false,
    maxDurationMs: Number.isFinite(estimatedDurationMs)
      ? Math.max(3000, Math.round(estimatedDurationMs))
      : undefined,
  });
  if (!blob) {
    throw new Error(`Failed to render Reel scene ${slideIndex + 1}`);
  }

  const isVideo = String(blob.type || "").startsWith("video/");
  const extension = isVideo ? "mp4" : "jpg";
  const filePath = `reel-scenes/${getTodayFolder()}/${Date.now().toString(36)}-s${String(slideIndex + 1).padStart(2, "0")}.${extension}`;
  const url = await uploadBlobToSupabase(blob, filePath, supabaseUrl, supabaseKey);
  return {
    type: isVideo ? "video" : "image",
    url,
  };
}

async function buildRenderedReelSceneLayers({ article, slide, slideIndex }) {
  if (!shouldUseLayeredReelSceneExport(slide)) {
    return [];
  }

  const { url: supabaseUrl, key: supabaseKey, ok } = getSupabaseConfig();
  if (!ok) {
    throw new Error("Missing Supabase config");
  }

  const renderedLayers = [];
  for (const layerId of getReelRenderLayerIdsForSlide(slide)) {
    const blob = await renderSlideExportBlob(article, slideIndex, {
      purpose: "reel-layer",
      imageMimeType: "image/png",
      renderLayers: [layerId],
      includeProgressBar: false,
    });
    if (!blob) continue;
    const filePath = `reel-scenes/${getTodayFolder()}/${Date.now().toString(36)}-s${String(slideIndex + 1).padStart(2, "0")}-${layerId}.png`;
    const url = await uploadBlobToSupabase(blob, filePath, supabaseUrl, supabaseKey);
    renderedLayers.push({
      id: layerId,
      type: "image",
      url,
    });
  }

  return renderedLayers;
}

function initReelPreviewModal() {
  const modalApi = getReelPreviewModalApi();
  reelPreviewModalController = modalApi.createController({
    elements: {
      modal: reelPreviewModal,
      close: reelPreviewModalClose,
      dismiss: reelPreviewDismiss,
      title: document.getElementById("reelPreviewModalTitle"),
      video: reelPreviewVideo,
      meta: reelPreviewMeta,
      status: reelPreviewStatus,
      progress: reelPreviewProgress,
      openLink: reelPreviewOpenLink,
      download: reelPreviewDownload,
    },
    onDownload: ({ videoUrl, downloadName }) => {
      downloadRenderedReelVideo({ videoUrl, downloadName }).catch((error) => {
        setPostStatus(error.message || "Failed to export Reel video", "error");
      });
    },
  });
  reelPreviewModalController.init();
}

async function exportReelVideoFlow() {
  await refreshInstagramPostingRoleUi();
  ensureReelExportAllowed();

  const article = getCurrentArticle();
  if (!article || !Array.isArray(article.slides) || !article.slides.length) {
    setPostStatus("No slides available for Reel export", "error");
    return;
  }

  const reelRenderClient = getReelRenderClientApi();
  const reelExportModel = getReelExportModelApi();
  const previewTitle = "Reel Preview";
  const previewMeta = buildReelPreviewMeta(article);
  const downloadName = buildReelDownloadName(article);

  if (exportReelVideo) exportReelVideo.disabled = true;
  reelPreviewModalController?.showPending({
    title: previewTitle,
    meta: previewMeta,
    downloadName,
    message: "Checking local Reel Renderer...",
    percent: 4,
  });
  setPostStatus("Checking local Reel Renderer...", "");

  try {
    await reelRenderClient.checkHealth();
    reelPreviewModalController?.setStatus("Preparing Reel scenes...", "");
    setPostStatus("Preparing Reel scenes...", "");

      const payload = await reelExportModel.buildPayload({
        article,
        publication: activePublication,
        uploadLocalAsset: uploadReelSourceAsset,
        buildRenderedSceneAsset: buildRenderedReelSceneAsset,
        buildRenderedSceneLayers: buildRenderedReelSceneLayers,
      });

    reelPreviewModalController?.setStatus("Rendering Reel preview...", "");
    setPostStatus("Rendering Reel preview...", "");

    const queued = await reelRenderClient.startRender(payload);
    const finalStatus = await reelRenderClient.waitForCompletion(queued.jobId, {
      onUpdate: (status) => {
        if (!status?.status) return;
        const progress = status?.progress || {};
        const percent = Number.isFinite(progress?.percent) ? progress.percent : undefined;
        if (status.status === "queued") {
          reelPreviewModalController?.setStatus(progress?.message || "Queued for rendering...", "");
          reelPreviewModalController?.setProgress(percent ?? 6);
          return;
        }
        if (status.status === "processing") {
          reelPreviewModalController?.setStatus(progress?.message || "Rendering Reel preview...", "");
          reelPreviewModalController?.setProgress(percent ?? 20);
        }
      },
    });

    if (finalStatus?.status !== "completed" || !finalStatus?.outputUrl) {
      throw new Error(finalStatus?.error || "Reel render failed");
    }

    latestRenderedReel = {
      outputUrl: String(finalStatus.outputUrl || ""),
      downloadName,
    };
    reelPreviewModalController?.showReady({
      title: previewTitle,
      meta: previewMeta,
      videoUrl: latestRenderedReel.outputUrl,
      downloadName,
      message: "Reel preview ready. Review it or export the MP4.",
    });
    setPostStatus("Reel preview ready. Review it or export the MP4.", "ok");
  } catch (error) {
    const message = error?.message || "Reel export failed";
    reelPreviewModalController?.showError({
      title: previewTitle,
      meta: previewMeta,
      message,
    });
    setPostStatus(message, "error");
  } finally {
    if (exportReelVideo) exportReelVideo.disabled = false;
  }
}

const heroImageCache = new Map();

function normalizeRenderLayerSelection(renderLayers) {
  if (!Array.isArray(renderLayers) || !renderLayers.length) return null;
  const layers = new Set();
  renderLayers.forEach((layer) => {
    const normalized = String(layer || "").trim().toLowerCase();
    if (REEL_RENDER_LAYER_ORDER.includes(normalized) || REEL_POINT_LAYER_PATTERN.test(normalized)) {
      layers.add(normalized);
    }
  });
  return layers.size ? layers : null;
}

function isRenderLayerEnabled(layerName) {
  if (!activeRenderLayerSet) return true;
  return activeRenderLayerSet.has(String(layerName || "").trim().toLowerCase());
}

function shouldRenderIndexedPointLayer(pointIndex) {
  if (!activeRenderLayerSet) return true;
  return activeRenderLayerSet.has(`point-${Number(pointIndex) + 1}`);
}

function getReelRenderLayerIdsForSlide(slide) {
  const baseLayers = ["background", "chrome", "heading"];
  const pointCount = Array.isArray(slide?.points)
    ? slide.points.length
    : Array.isArray(slide?.stats)
      ? slide.stats.length
      : 0;

  if (pointCount > 2) {
    return baseLayers.concat(
      Array.from({ length: pointCount }, (_, index) => `point-${index + 1}`)
    );
  }

  const defaultLayers = baseLayers.concat(["title", "body"]);
  if (String(slide?.type || "").trim().toLowerCase() === "cover") {
    return defaultLayers.concat(["arrow"]);
  }

  return defaultLayers;
}

function withRenderLayerSelection(renderLayers, callback) {
  const previousSelection = activeRenderLayerSet;
  activeRenderLayerSet = normalizeRenderLayerSelection(renderLayers);
  try {
    return callback();
  } finally {
    activeRenderLayerSet = previousSelection;
  }
}

function shouldUseLayeredReelSceneExport(slide) {
  if (!slide || isVideoSlide(slide)) return false;
  return REEL_LAYERED_RENDER_TYPES.has(String(slide.type || "").trim().toLowerCase());
}

function getStoryFetchApi() {
  if (!window.EditorStoryFetch) {
    throw new Error("Story fetch module is not loaded");
  }
  return window.EditorStoryFetch;
}

function getLoadModalApi() {
  if (!window.EditorLoadModal?.createController) {
    throw new Error("Load modal module is not loaded");
  }
  return window.EditorLoadModal;
}

function getCarouselPolicyModalApi() {
  if (!window.EditorCarouselPolicyModal?.createController) {
    throw new Error("Carousel policy modal module is not loaded");
  }
  return window.EditorCarouselPolicyModal;
}

function getPostConfirmationModalApi() {
  if (!window.EditorPostConfirmationModal?.createController) {
    throw new Error("Post confirmation modal module is not loaded");
  }
  return window.EditorPostConfirmationModal;
}

function getInstagramPostProgressApi() {
  if (!window.EditorInstagramPostProgress?.createController) {
    throw new Error("Instagram post progress module is not loaded");
  }
  return window.EditorInstagramPostProgress;
}

function getReelPreviewModalApi() {
  if (!window.EditorReelPreviewModal?.createController) {
    throw new Error("Reel preview modal module is not loaded");
  }
  return window.EditorReelPreviewModal;
}

function getReelExportModelApi() {
  if (!window.EditorReelExportModel?.buildPayload) {
    throw new Error("Reel export model module is not loaded");
  }
  return window.EditorReelExportModel;
}

function getReelRenderClientApi() {
  if (!window.EditorReelRenderClient?.startRender) {
    throw new Error("Reel renderer client module is not loaded");
  }
  return window.EditorReelRenderClient;
}

function getVideoBackgroundApi() {
  if (!window.EditorVideoBackground?.ensureSlideMedia) {
    throw new Error("Video background module is not loaded");
  }
  return window.EditorVideoBackground;
}

function getVideoSlideInsertionApi() {
  if (!window.EditorVideoSlideInsertion?.insertVideoSlideAfter) {
    throw new Error("Video slide insertion module is not loaded");
  }
  return window.EditorVideoSlideInsertion;
}

function getVideoExportApi() {
  if (!window.EditorVideoExport?.renderVideoSlideToBlob) {
    throw new Error("Video export module is not loaded");
  }
  return window.EditorVideoExport;
}

function isLiveVideoBackgroundEditingEnabled(slide = getCurrentSlide()) {
  try {
    return getVideoBackgroundApi().isVideoBackgroundSlide(slide);
  } catch (_) {
    return false;
  }
}

function getSlideModelApi() {
  if (!window.EditorSlideModel?.buildSlides) {
    throw new Error("Slide model module is not loaded");
  }
  return window.EditorSlideModel;
}

function getUiControlsApi() {
  if (!window.EditorUiControls?.createController) {
    throw new Error("UI controls module is not loaded");
  }
  return window.EditorUiControls;
}

function getSlideBackgroundOverrideApi() {
  if (!window.EditorSlideBackgroundOverride?.createController) {
    throw new Error("Slide background override module is not loaded");
  }
  return window.EditorSlideBackgroundOverride;
}

function getStoryExtractorApi() {
  if (!window.EditorStoryExtractor) {
    throw new Error("Story extractor module is not loaded");
  }
  return window.EditorStoryExtractor;
}

function getInfographicCreatorApi() {
  if (!window.EditorInfographicCreator) {
    throw new Error("Infographic creator module is not loaded");
  }
  return window.EditorInfographicCreator;
}

function getStoryCarouselSlidesApi() {
  if (!window.EditorStoryCarouselSlides) {
    throw new Error("Story carousel slides module is not loaded");
  }
  return window.EditorStoryCarouselSlides;
}

function getMobileShareApi() {
  if (!window.EditorMobileShare) {
    throw new Error("Mobile share module is not loaded");
  }
  return window.EditorMobileShare;
}

function getCoverInsetApi() {
  if (!window.EditorCoverInset) {
    throw new Error("Cover inset module is not loaded");
  }
  return window.EditorCoverInset;
}

function getCoverInsetEditorApi() {
  if (!window.CoverInsetLiveEditor?.createEditor) {
    throw new Error("Cover inset editor module is not loaded");
  }
  return window.CoverInsetLiveEditor;
}

function getStoryUrlTitleWordsSetting() {
  const fromRange = storyUrlTitleWordsRange ? Number(storyUrlTitleWordsRange.value) : NaN;
  return clampNumber(
    Number.isFinite(fromRange) ? fromRange : storyUrlTitleWordsSetting,
    STORY_URL_TITLE_WORDS_MIN,
    STORY_URL_TITLE_WORDS_MAX,
    STORY_URL_TITLE_WORDS_DEFAULT
  );
}

function getStoryUrlBodyWordsSetting() {
  const fromRange = storyUrlBodyWordsRange ? Number(storyUrlBodyWordsRange.value) : NaN;
  return clampNumber(
    Number.isFinite(fromRange) ? fromRange : storyUrlBodyWordsSetting,
    STORY_URL_BODY_WORDS_MIN,
    STORY_URL_BODY_WORDS_MAX,
    STORY_URL_BODY_WORDS_DEFAULT
  );
}

async function loadHeroImageCached(url) {
  if (!url) return null;
  if (!heroImageCache.has(url)) {
    heroImageCache.set(url, loadHeroImage(url).catch(() => null));
  }
  return heroImageCache.get(url);
}

async function hydrateCoverInsetImage(article) {
  const inset = ensureCoverInsetState(article);
  if (!inset) return;
  const insetUrl = String(inset.url || article?.data?.coverInset?.url || "").trim();
  if (!insetUrl) {
    inset.image = null;
    getCoverInsetApi().syncToData(article);
    return;
  }
  inset.url = insetUrl;
  inset.image = await loadHeroImageCached(insetUrl);
  if (!inset.image) {
    inset.enabled = false;
    inset.mode = "off";
  }
  getCoverInsetApi().syncToData(article);
}

async function applyHeroImageFromStory(urlInput) {
  const storyFetchApi = getStoryFetchApi();
  const urlObj = storyFetchApi.normalizeStoryUrl(urlInput);
  if (!urlObj) {
    setStoryStatus("Enter a valid story URL or direct image URL", "error");
    return;
  }

  const directImageInput = storyFetchApi.isDirectImageUrl(urlObj);
  let storyData = null;
  if (directImageInput) {
    storyData = {
      heroUrl: urlObj.toString(),
      cdnBase: "",
      headline: "",
      slug: "",
      url: ""
    };
    setStoryStatus("Loading image from URL...", "");
  } else {
    setStoryStatus("Fetching story...", "");
    storyData = await storyFetchApi.fetchStoryForUrl(urlObj, { activePublication });
  }

  setStoryStatus(`Loading image...`, "");
  const img = await loadHeroImageCached(storyData.heroUrl);
  if (!img) {
    setStoryStatus("Failed to load image", "error");
    return;
  }

  const article = getCurrentArticle();
  if (article) {
    article.heroImage = img;
    article.heroUrl = storyData.heroUrl;
    article.heroOverride = null;
    if (article.data && article.data.article) {
      article.data.article.heroImageUrl = storyData.heroUrl;
      if (!directImageInput) {
        article.data.article.url = storyData.url || article.data.article.url;
        article.data.article.slug = storyData.slug || article.data.article.slug;
        if (storyData.headline) {
          article.data.article.headline = storyData.headline;
        }
      }
    }
    if (imageInput) imageInput.value = "";
    renderCurrent();
  }

  setStoryStatus(directImageInput ? "Hero image set from direct URL" : "Hero image set", "ok");
  if (storyData.heroUrl) {
    console.log("Hero image URL:", storyData.heroUrl);
  }
}

async function applyCoverInsetImageFromStory(urlInput) {
  const storyFetchApi = getStoryFetchApi();
  const urlObj = storyFetchApi.normalizeStoryUrl(urlInput);
  if (!urlObj) {
    setCoverInsetStatus("Enter a valid story URL or direct image URL", "error");
    return;
  }

  const directImageInput = storyFetchApi.isDirectImageUrl(urlObj);
  let storyData = null;
  if (directImageInput) {
    storyData = {
      heroUrl: urlObj.toString(),
      url: "",
    };
    setCoverInsetStatus("Loading image from URL...", "");
  } else {
    setCoverInsetStatus("Fetching story...", "");
    storyData = await storyFetchApi.fetchStoryForUrl(urlObj, { activePublication });
  }

  setCoverInsetStatus("Loading image...", "");
  const img = await loadHeroImageCached(storyData.heroUrl);
  if (!img) {
    setCoverInsetStatus("Failed to load image", "error");
    return;
  }

  const article = getCurrentArticle();
  if (!article) {
    setCoverInsetStatus("Load an article first", "error");
    return;
  }

  const inset = ensureCoverInsetState(article);
  inset.url = storyData.heroUrl;
  inset.image = img;
  inset.enabled = true;
  inset.mode = "off";
  getCoverInsetApi().syncToData(article);
  if (coverInsetUrlInput) {
    coverInsetUrlInput.value = storyData.heroUrl;
  }
  syncCoverInsetControls(article, getCurrentSlide());
  renderCurrent();
  setCoverInsetStatus(directImageInput ? "Inset image set from direct URL" : "Inset image set", "ok");
}

async function applyListicleFromStory(urlInput) {
  resetEditorSettingsForNewLoad();
  const storyFetchApi = getStoryFetchApi();
  const storyExtractorApi = getStoryExtractorApi();
  const creatorApi = getInfographicCreatorApi();
  const urlObj = storyFetchApi.normalizeStoryUrl(urlInput);
  if (!urlObj) {
    setListicleStatus("Enter a valid story URL", "error");
    return;
  }
  if (storyFetchApi.isDirectImageUrl(urlObj)) {
    setListicleStatus("Provide a story URL, not a direct image URL", "error");
    return;
  }

  setListicleStatus("Fetching story...", "");
  const storyData = await storyFetchApi.fetchStoryForUrl(urlObj, { activePublication });
  if (!CAROUSEL_SUPPORTED_STORY_TEMPLATES.has(storyData.storyTemplate)) {
    const templateLabel = storyData.storyTemplate || "unknown";
    setListicleStatus(
      `Story template "${templateLabel}" is not supported (use listicle, photo, visual-story, or horoscope)`,
      "error"
    );
    return;
  }

  setListicleStatus("Building carousel slides...", "");
  const article = await creatorApi.buildListicleArticleFromStory(storyData, {
    includeItemBodyText: getIncludeItemBodyTextEnabled(),
    hideItemNumbering: getHideItemNumberingEnabled(),
    fallbackHeroOpacity: normalizeStoryUrlFallbackHeroOpacity(
      storyFallbackHeroOpacityRange?.value
    ),
    titleWords: getStoryUrlTitleWordsSetting(),
    bodyWords: getStoryUrlBodyWordsSetting(),
    listicleMaxItems: LISTICLE_MAX_ITEMS,
    buildListicleItemsFromStory: (story, options = {}) =>
      storyExtractorApi.buildListicleItemsFromStory(story, {
        origin: options.origin,
        cdnBase: options.cdnBase,
        includeItemBodyText: options.includeItemBodyText,
        normalizeAssetUrl: storyFetchApi.normalizeAssetUrl,
      }),
    loadHeroImageCached,
    applyStoryUrlEllipsisLimits,
  });
  state.articles = [article];
  await hydrateCoverInsetImage(article);
  getStoryCarouselSlidesApi().syncStoryUrlItemNumbers(article);
  const swapTitleBodyEnabled = getSwapTitleBodyTextEnabled();
  article.data = article.data || {};
  article.data.swapTitleBodyText = swapTitleBodyEnabled;
  if (swapTitleBodyEnabled) {
    swapStoryUrlItemTitleBodyText(article);
  }
  if (isHoroscopeStoryArticle(article)) {
    const requestedKey = article?.data?.horoscopeHeroFillKey || HOROSCOPE_HERO_FILL_DEFAULT_KEY;
    await applyHoroscopeHeroFillSetting(article, requestedKey, { render: false });
    applyHoroscopeCardFillSetting(
      article,
      article?.data?.horoscopeCardFillColor || HOROSCOPE_CARD_FILL_DEFAULT,
      { render: false }
    );
  }
  state.currentArticle = 0;
  state.currentSlide = 0;
  updateArticleSelect();
  updateSlideSelect();
  updateSlideNavButtons();
  renderEditorFields();
  renderCurrent();
  if (coverInsetUrlInput) {
    coverInsetUrlInput.value = String(article?.coverInset?.url || "");
  }
  if (imageInput) imageInput.value = "";
  loadModalController?.closeInfographicModal?.();
  const itemCount = Math.max(0, article.slides.length - 2);
  const templateLabel = getStoryTemplateLabel(storyData.storyTemplate);
  setListicleStatus(`${templateLabel} loaded (${itemCount} item slides)`, "ok");
}

function getHeroDrawRect(image, offsetX = 0, offsetY = 0, scaleOverride = 1, fitMode = "cover") {
  if (!image) return;
  const mode = String(fitMode || "").toLowerCase() === "contain" ? "contain" : "cover";
  const containVerticalPadding = mode === "contain" ? 10 : 0;
  const containFitHeight = Math.max(1, HEIGHT - containVerticalPadding * 2);
  const baseScale =
    mode === "contain"
      ? Math.min(WIDTH / image.width, containFitHeight / image.height)
      : Math.max(WIDTH / image.width, HEIGHT / image.height);
  const scale = baseScale * scaleOverride;
  const w = image.width * scale;
  const h = image.height * scale;
  const x = (WIDTH - w) / 2 + offsetX;
  const y = (HEIGHT - h) / 2 + offsetY;
  return { mode, x, y, w, h };
}

function drawHeroCover(
  image,
  offsetX = 0,
  offsetY = 0,
  scaleOverride = 1,
  fitMode = "cover",
  useContainBackdrop = true
) {
  const rect = getHeroDrawRect(image, offsetX, offsetY, scaleOverride, fitMode);
  if (!rect) return;
  if (rect.mode === "contain" && useContainBackdrop) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
  }
  ctx.drawImage(image, rect.x, rect.y, rect.w, rect.h);
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function applyGradientArea(ctx, top, bottom, maxAlpha) {
  const gradient = ctx.createLinearGradient(0, top, 0, bottom);
  gradient.addColorStop(0, `rgba(0,0,0,0)`);
  gradient.addColorStop(1, `rgba(0,0,0,${maxAlpha / 255})`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, top, WIDTH, bottom - top);
}

function applyNonCoverGradientOverlay(offset = 0, overlayAlpha = state.nonCoverOverlayAlpha) {
  const fullOverlayAlpha = Math.max(
    0,
    Math.min(255, Number(overlayAlpha) || 220)
  );
  const bandTop = Math.floor(HEIGHT * 0.55);
  const areaTop = bandTop + (Number(offset) || 0);
  const rectPad = 24;
  const rectTop = areaTop - rectPad;
  const gradientHeight = Math.max(
    40,
    Math.min(HEIGHT, Number(state.coverGradientHeight) || 180)
  );
  const gradientTop = rectTop - gradientHeight;
  const gradientAlpha = Math.max(
    0,
    Math.min(255, Number(state.coverGradientAlpha) || 220)
  );

  // Base full-slide dark tint controlled by the non-cover slider.
  ctx.fillStyle = `rgba(0,0,0,${fullOverlayAlpha / 255})`;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Cover-like transition band into the darker lower block.
  const gradTop = Math.max(0, gradientTop);
  const gradBottom = Math.max(0, rectTop);
  if (gradBottom > gradTop) {
    applyGradientArea(ctx, gradTop, gradBottom, gradientAlpha);
  }

  // Cover-like black transparent box from anchor line to bottom.
  const rectY = Math.max(0, rectTop);
  ctx.fillStyle = `rgba(0,0,0,${gradientAlpha / 255})`;
  ctx.fillRect(0, rectY, WIDTH, HEIGHT - rectY);
}

function loadLogo(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function isLightTopRight() {
  const sampleW = 140;
  const sampleH = 70;
  const x = WIDTH - sampleW - 30;
  const y = 30;
  const data = ctx.getImageData(x, y, sampleW, sampleH).data;
  let total = 0;
  const count = data.length / 4;
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    total += 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  const avg = total / count;
  return avg > 170;
}

function getLogoRenderSize(logo, targetWidth) {
  if (!logo) return { w: 0, h: 0 };
  if (activePublication !== "prajavani") {
    const scale = targetWidth / logo.width;
    return { w: targetWidth, h: Math.round(logo.height * scale) };
  }

  // Keep prior PV badge-height behavior without loading legacy PNG dimensions at runtime.
  const targetHeight = Math.round(targetWidth * PV_REFERENCE_HEIGHT_RATIO);
  const scale = targetHeight / logo.height;
  return {
    w: Math.round(logo.width * scale * PV_LOGO_BADGE_SCALE * PV_LOGO_WIDTH_COMPRESS),
    h: Math.round(targetHeight * PV_LOGO_BADGE_SCALE),
  };
}

function getAutoLogoBadgeMetrics() {
  const logo =
    activePublication === "prajavani"
      ? state.logoPV
      : state.logoDark || state.logoLight;
  if (!logo) return null;

  const boxColor = activePublication === "prajavani" ? "#b82831" : COLORS.teal;
  const targetWidth =
    (activePublication === "prajavani" ? LOGO_WIDTH * 0.78 : LOGO_WIDTH) * 0.93;
  const { w, h } = getLogoRenderSize(logo, targetWidth);
  const padding = 25;
  const badgeRadius = activePublication === "prajavani" ? PV_BADGE_RADIUS : 18;

  const dhLogo = state.logoDark || state.logoLight || logo;
  if (!state.logoBoxSize && dhLogo) {
    const dhScale = LOGO_WIDTH / dhLogo.width;
    const dhHeight = Math.round(dhLogo.height * dhScale);
    state.logoBoxSize = (Math.max(LOGO_WIDTH, dhHeight) + DH_BADGE_PADDING * 2) * 0.75;
  }
  const boxSize = state.logoBoxSize || (Math.max(w, h) + DH_BADGE_PADDING * 2) * 0.75;
  let boxH = boxSize;
  let boxW = boxSize;
  if (activePublication === "prajavani") {
    boxH = Math.max(Math.round((h + 18 * 2) * 0.75), h + PV_BADGE_VERTICAL_PADDING);
    boxW = Math.max(boxH, w + PV_BADGE_HORIZONTAL_PADDING);
  }

  const boxX = WIDTH - boxW - padding;
  const boxY = padding + (activePublication === "prajavani" ? PV_BADGE_Y_OFFSET : 0);
  const x = boxX + (boxW - w) / 2;
  const y = boxY + (boxH - h) / 2;
  return { logo, boxColor, badgeRadius, boxX, boxY, boxW, boxH, x, y, w, h };
}

function drawAutoLogo() {
  const metrics = getAutoLogoBadgeMetrics();
  if (!metrics) return;
  const { logo, boxColor, badgeRadius, boxX, boxY, boxW, boxH, x, y, w, h } = metrics;
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.25)";
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = boxColor;
  drawRoundedRect(ctx, boxX, boxY, boxW, boxH, badgeRadius);
  ctx.fill();
  ctx.restore();

  ctx.save();
  drawRoundedRect(ctx, boxX, boxY, boxW, boxH, badgeRadius);
  ctx.clip();
  const highlight = ctx.createLinearGradient(boxX, boxY, boxX + boxW, boxY + boxH);
  highlight.addColorStop(0, "rgba(255, 255, 255, 0.45)");
  highlight.addColorStop(0.5, "rgba(255, 255, 255, 0.08)");
  highlight.addColorStop(1, "rgba(0, 0, 0, 0.32)");
  ctx.fillStyle = highlight;
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.restore();
  ctx.drawImage(logo, x, y, w, h);
}

function drawCenteredLogoBadge(targetWidth, centerY) {
  const logo =
    activePublication === "prajavani"
      ? state.logoPV
      : state.logoDark || state.logoLight;
  if (!logo) return 0;

  const boxColor = activePublication === "prajavani" ? "#b82831" : COLORS.teal;
  const { w, h } = getLogoRenderSize(logo, targetWidth);

  const dhLogo = state.logoDark || state.logoLight || logo;
  let boxSize = state.logoBoxSize;
  if (!boxSize && dhLogo) {
    const dhScale = LOGO_WIDTH / dhLogo.width;
    const dhHeight = Math.round(dhLogo.height * dhScale);
    boxSize = (Math.max(LOGO_WIDTH, dhHeight) + DH_BADGE_PADDING * 2) * 0.75;
  }
  let boxH = boxSize || 0;
  let boxW = boxSize || 0;
  if (activePublication === "prajavani") {
    boxH = Math.max(Math.round((h + 18 * 2) * 0.75), h + PV_BADGE_VERTICAL_PADDING);
    boxW = Math.max(boxH, w + PV_BADGE_HORIZONTAL_PADDING);
  } else {
    boxH = Math.max(
      boxSize || (Math.max(w, h) + DH_BADGE_PADDING * 2) * 0.75,
      w + DH_BADGE_PADDING * 2,
      h + DH_BADGE_PADDING * 2
    );
    boxW = boxH;
  }

  const boxX = (WIDTH - boxW) / 2;
  const boxY = Math.round(
    centerY - boxH / 2 + (activePublication === "prajavani" ? PV_BADGE_Y_OFFSET : 0)
  );
  const drawScale = activePublication === "prajavani" ? 1 : DH_OUTRO_LOGO_SCALE;
  const logoW = Math.round(w * drawScale);
  const logoH = Math.round(h * drawScale);
  const x = boxX + (boxW - logoW) / 2;
  const y = boxY + (boxH - logoH) / 2;

  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.25)";
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;
  const badgeRadius = activePublication === "prajavani" ? PV_BADGE_RADIUS : 18;
  ctx.fillStyle = boxColor;
  drawRoundedRect(ctx, boxX, boxY, boxW, boxH, badgeRadius);
  ctx.fill();
  ctx.restore();

  ctx.save();
  drawRoundedRect(ctx, boxX, boxY, boxW, boxH, badgeRadius);
  ctx.clip();
  const highlight = ctx.createLinearGradient(boxX, boxY, boxX + boxW, boxY + boxH);
  highlight.addColorStop(0, "rgba(255, 255, 255, 0.45)");
  highlight.addColorStop(0.5, "rgba(255, 255, 255, 0.08)");
  highlight.addColorStop(1, "rgba(0, 0, 0, 0.32)");
  ctx.fillStyle = highlight;
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.restore();

  ctx.save();
  drawRoundedRect(ctx, boxX, boxY, boxW, boxH, badgeRadius);
  ctx.clip();
  ctx.drawImage(logo, x, y, logoW, logoH);
  ctx.restore();
  return boxH;
}

function drawCarouselArrow(textBottomY) {
  if (!carouselArrow || !carouselArrowReady || !carouselArrow.naturalWidth) return;
  const targetWidth = 90;
  const scale = targetWidth / carouselArrow.naturalWidth;
  const arrowWidth = targetWidth;
  const arrowHeight = Math.round(carouselArrow.naturalHeight * scale);
  const arrowY = textBottomY + 10;
  const arrowX = (WIDTH - arrowWidth) / 2;
  ctx.drawImage(carouselArrow, arrowX, arrowY, arrowWidth, arrowHeight);
}

function initUiControls() {
  const uiControlsApi = getUiControlsApi();
  uiControlsController = uiControlsApi.createController({
    elements: {
      heroOffsetXRange,
      heroOffsetYRange,
      heroScaleRange,
      coverGradientRange,
      coverGradientHeightRange,
      nonCoverOverlayRange,
      outroOverlayRange,
      storyFetchHero,
      storyUrlInput,
      listicleLoadButton,
      listicleUrlInput,
    },
    getEditableHeroTransformTarget,
    getHeroTransform,
    applyHeroImageFromStory,
    applyListicleFromStory,
    setStoryStatus,
    setListicleStatus,
  });
}

function initStoryFetchUI() {
  uiControlsController?.initStoryFetchUI();
}

function initListicleFetchUI() {
  uiControlsController?.initListicleFetchUI();
}

function initSlideBackgroundOverride() {
  let moduleApi = null;
  let storyFetchApi = null;
  try {
    moduleApi = getSlideBackgroundOverrideApi();
    storyFetchApi = getStoryFetchApi();
  } catch (_) {
    return;
  }
  slideBackgroundOverrideController = moduleApi.createController({
    elements: {
      urlInput: slideBgUrlInput,
      applyButton: slideBgApply,
      fileInput: imageInput,
      clearButton: clearImage,
      status: slideBgStatus,
    },
    getCurrentArticle,
    getCurrentSlide,
    normalizeStoryUrl: storyFetchApi.normalizeStoryUrl,
    isDirectImageUrl: storyFetchApi.isDirectImageUrl,
    fetchStoryForUrl: storyFetchApi.fetchStoryForUrl,
    getActivePublication: () => activePublication,
    loadImage: loadHeroImageCached,
    isEnabled: () => canAccessTesterOnlyFeatures(instagramPostingRole),
    onChange: () => {
      renderCurrent();
    },
  });
}

function setHeroControlsVisibility(isVisible) {
  uiControlsController?.setHeroControlsVisibility(isVisible);
}

function syncHeroControlValues(article, slide) {
  uiControlsController?.syncHeroControlValues(article, slide);
}

function isLiveHeroEditingEnabled(article, slide) {
  if (isCoverInsetInteractiveEnabled(article, slide)) return false;
  try {
    if (getVideoBackgroundApi().isVideoBackgroundSlide(slide)) return false;
  } catch (_) {}
  return uiControlsController?.isLiveHeroEditingEnabled(article, slide) || false;
}

function setCoverControlsVisibility(isCover) {
  uiControlsController?.setCoverControlsVisibility(isCover);
}

function setNonCoverOverlayVisibility(isCover, isOutro = false) {
  uiControlsController?.setNonCoverOverlayVisibility(isCover, isOutro);
}

function setOutroOverlayVisibility(isOutro) {
  uiControlsController?.setOutroOverlayVisibility(isOutro);
}

function getCoverHeadlineColor() {
  return activePublication === "prajavani" ? "#FFC314" : "#ffffff";
}

function drawProgressBar(slideIndex, totalSlides) {
  if (!isRenderLayerEnabled("chrome")) return;
  if (!Number.isFinite(totalSlides) || totalSlides <= 0) return;
  const index = Math.max(0, Math.min(totalSlides - 1, slideIndex || 0));
  const progress = (index + 1) / totalSlides;
  const barHeight = 12;
  const barX = 0;
  const barY = 0;
  const barWidth = WIDTH;
  const radius = 0;
  const fillWidth = Math.max(barHeight, Math.round(barWidth * progress));
  const color = getCarouselArrowColor();

  ctx.save();
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.22;
  drawRoundedRect(ctx, barX, barY, barWidth, barHeight, radius);
  ctx.fill();
  ctx.globalAlpha = 1;
  drawRoundedRect(ctx, barX, barY, fillWidth, barHeight, radius);
  ctx.fill();
  ctx.restore();
}

function buildSlides(data) {
  const slideModelApi = getSlideModelApi();
  return slideModelApi.buildSlides(data, {
    listicleMaxItems: LISTICLE_MAX_ITEMS,
    getLabels: getActiveLabels,
  });
}

function getCurrentArticle() {
  return state.articles[state.currentArticle];
}

function getCurrentSlide() {
  const article = getCurrentArticle();
  if (!article) return null;
  return article.slides[state.currentSlide];
}

function renderSlideWithBounds(slide, hero, nextSlide) {
  if (slide.type === "cover") return renderCover(slide, hero);
  if (slide.type === "listicle-item") return renderListicleItem(slide, hero);
  if (slide.type === "outro") return renderOutro(slide, hero);
  if (slide.type === "explainer") return renderExplainer(slide, hero);
  if (slide.type === "bullets") return renderBullets(slide, hero);
  if (slide.type === "steps") {
    const nextEntryY = nextSlide?.type === "steps" ? getStepsEntryY(nextSlide) : null;
    return renderSteps(slide, hero, nextEntryY);
  }
  if (slide.type === "timeline") {
    const nextEntryY = nextSlide?.type === "timeline" ? getTimelineEntryY(nextSlide) : null;
    return renderTimeline(slide, hero, nextEntryY);
  }
  if (slide.type === "comparison") return renderComparison(slide, hero);
  if (slide.type === "stats") return renderStats(slide, hero);
  return { top: 0, height: 0 };
}

function renderToContext(targetCtx, slide, hero, nextSlide, slideIndex, totalSlides, options = {}) {
  if (!targetCtx) return;
  const previousCtx = ctx;
  ctx = targetCtx;
  try {
    return withRenderLayerSelection(options?.renderLayers, () => {
      if (!options?.preserveExisting) {
        targetCtx.clearRect(0, 0, WIDTH, HEIGHT);
      }
      if (!slide) {
        return;
      }
      const slideHero = slide?.heroImage || hero;
      renderSlideWithBounds(slide, slideHero, nextSlide);
      if (options?.includeProgressBar !== false) {
        drawProgressBar(slideIndex, totalSlides);
      }
    });
  } finally {
    ctx = previousCtx;
  }
}

function updateCurrentVideoPreview(slide) {
  try {
    getVideoBackgroundApi().applyPreview(canvasVideoPreview, slide, {
      width: WIDTH,
      height: HEIGHT,
    });
  } catch (_) {
    if (canvasVideoPreview) {
      canvasVideoPreview.hidden = true;
      canvasVideoPreview.classList.remove("is-active");
    }
  }
}

function renderCurrent() {
  mainCtx.clearRect(0, 0, WIDTH, HEIGHT);
  const article = getCurrentArticle();
  const slide = getCurrentSlide();
  slideBackgroundOverrideController?.sync(article, slide);
  if (!article || !slide) {
    updateCurrentVideoPreview(null);
    updateCoverInsetFieldVisibility(article, slide);
    updateIncludeItemBodyTextVisibility();
    return;
  }
  ensureCoverInsetState(article);
  updateCurrentVideoPreview(slide);

  const hero = article.heroImage || null;
  const nextSlide = article.slides[state.currentSlide + 1];
  const prevSlide = article.slides[state.currentSlide - 1];

  const totalSlides = article.slides.length;
  renderToContext(prevCtx, prevSlide, hero, slide, state.currentSlide - 1, totalSlides);
  renderToContext(
    nextCtx,
    nextSlide,
    hero,
    article.slides[state.currentSlide + 2],
    state.currentSlide + 1,
    totalSlides
  );
  const currentHero = slide?.heroImage || hero;
  const bounds = renderSlideWithBounds(slide, currentHero, nextSlide);
  drawProgressBar(state.currentSlide, totalSlides);

  const scale = canvas.clientHeight / HEIGHT;
  const isOutro = slide.type === "outro";
  const isCover = slide.type === "cover";
  const isInsetEditing = isCoverInsetEditingEnabled(article, slide);
  const canEditHero = isLiveHeroEditingEnabled(article, slide);
  if (!isOutro && !isInsetEditing) {
    const handleTop = bounds.top * scale;
    const handleHeight = Math.max(80, bounds.height * scale);
    dragHandle.style.top = `${handleTop}px`;
    dragHandle.style.height = `${handleHeight}px`;
    dragHandle.classList.add("active");
  } else {
    dragHandle.classList.remove("active");
  }

  syncHeroControlValues(article, slide);
  offsetRange.value = slide.offsetY || 0;
  if (offsetRangeValue) offsetRangeValue.textContent = String(slide.offsetY || 0);
  if (coverGradientRangeValue) coverGradientRangeValue.textContent = String(state.coverGradientAlpha || 220);
  if (coverGradientHeightRangeValue) coverGradientHeightRangeValue.textContent = String(state.coverGradientHeight || 180);
  if (nonCoverOverlayRange) {
    nonCoverOverlayRange.value = String(state.nonCoverOverlayAlpha || 220);
  }
  if (nonCoverOverlayRangeValue) nonCoverOverlayRangeValue.textContent = String(state.nonCoverOverlayAlpha || 220);
  if (outroOverlayRange) {
    outroOverlayRange.value = String(state.outroOverlayAlpha || 220);
  }
  setHeroControlsVisibility(canEditHero);
  setCoverControlsVisibility(isCover);
  setNonCoverOverlayVisibility(isCover, isOutro);
  setOutroOverlayVisibility(isOutro);
  offsetRange.disabled = isOutro || isInsetEditing;
  updateCoverInsetFieldVisibility(article, slide);
  liveImageEditor?.refresh();
  videoBackgroundEditor?.refresh();
  coverInsetEditor?.refresh();
  updateIncludeItemBodyTextVisibility();
}

function updateArticleSelect() {
  if (!articleSelect) return;
  articleSelect.innerHTML = "";
  state.articles.forEach((article, idx) => {
    const opt = document.createElement("option");
    opt.value = idx;
    opt.textContent = article.title || `Article ${idx + 1}`;
    articleSelect.appendChild(opt);
  });
  articleSelect.value = state.currentArticle;
}

function updateSlideSelect() {
  slideSelect.innerHTML = "";
  const article = getCurrentArticle();
  const slideGroupLabel = document.getElementById("slideGroupLabel");
  if (!article) {
    if (slideGroupLabel) slideGroupLabel.textContent = "Slide";
    updateSlideNavButtons();
    updateCarouselPolicyUi();
    return;
  }
  if (slideGroupLabel) {
    slideGroupLabel.textContent = `Slide ${state.currentSlide + 1} of ${article.slides.length}`;
  }
  article.slides.forEach((slide, idx) => {
    let videoTag = "";
    try {
      if (getVideoBackgroundApi().isVideoBackgroundSlide(slide)) {
        videoTag = " [video]";
      }
    } catch (_) {}
    const opt = document.createElement("option");
    opt.value = idx;
    opt.textContent = `${idx + 1}. ${slide.type}${videoTag}`;
    slideSelect.appendChild(opt);
  });
  slideSelect.value = state.currentSlide;
  updateSlideNavButtons();
  updateCarouselPolicyUi();
}

function updateSlideNavButtons() {
  const article = getCurrentArticle();
  const maxIndex = article?.slides?.length ? article.slides.length - 1 : 0;
  const hasSlides = Boolean(article?.slides?.length);
  if (previewPrev) previewPrev.disabled = !hasSlides || state.currentSlide <= 0;
  if (previewNext) previewNext.disabled = !hasSlides || state.currentSlide >= maxIndex;
}

let stripAnimating = false;
let stripAnimCleanup = null;

function getStripStep() {
  if (!canvasStrip || !canvas) return 0;
  const wrap = canvas.closest(".canvas-wrap");
  if (!wrap) return 0;
  const wrapWidth = wrap.getBoundingClientRect().width;
  const styles = getComputedStyle(canvasStrip);
  const gapValue = styles.gap || styles.columnGap || "0";
  const gap = Number.parseFloat(gapValue) || 0;
  return wrapWidth + gap;
}

function triggerSlideAnimation(direction) {
  if (!canvasStrip) return;
  const step = getStripStep();
  if (!step) return;

  if (stripAnimating) {
    canvasStrip.classList.remove("strip-anim");
    canvasStrip.style.transform = "";
    stripAnimating = false;
    if (stripAnimCleanup) {
      canvasStrip.removeEventListener("transitionend", stripAnimCleanup);
      stripAnimCleanup = null;
    }
  }

  stripAnimating = true;
  const delta = direction === "prev" ? step : -step;
  canvasStrip.classList.add("strip-anim");
  canvasStrip.style.transform = `translateX(${delta}px)`;

  stripAnimCleanup = (event) => {
    if (event.propertyName !== "transform") return;
    canvasStrip.classList.remove("strip-anim");
    canvasStrip.style.transform = "";
    stripAnimating = false;
    if (stripAnimCleanup) {
      canvasStrip.removeEventListener("transitionend", stripAnimCleanup);
      stripAnimCleanup = null;
    }
  };

  canvasStrip.addEventListener("transitionend", stripAnimCleanup);
}

function setCurrentSlide(nextIndex, directionOverride) {
  const article = getCurrentArticle();
  if (!article || !article.slides.length) return;
  const maxIndex = article.slides.length - 1;
  const prevIndex = state.currentSlide;
  const targetIndex = Math.max(0, Math.min(maxIndex, nextIndex));
  if (targetIndex === prevIndex) return;
  const direction =
    directionOverride || (targetIndex > prevIndex ? "next" : "prev");
  state.currentSlide = targetIndex;
  slideSelect.value = state.currentSlide;
  const slideGroupLabel = document.getElementById("slideGroupLabel");
  if (slideGroupLabel && article) {
    slideGroupLabel.textContent = `Slide ${state.currentSlide + 1} of ${article.slides.length}`;
  }
  updateSlideNavButtons();
  renderEditorFields();
  renderCurrent();
  triggerSlideAnimation(direction);
}

function getStorySlideActionErrorMessage(errorCode) {
  if (errorCode === "last-item") return "At least one story slide item is required.";
  if (errorCode === "invalid-slide-type") return "Select a story item slide to edit slide order.";
  if (errorCode === "not-story-url") return "This action is available only for Story URL slides.";
  return "Could not update story slides.";
}

function makeStoryUrlSlideActions(article) {
  const slide = getCurrentSlide();
  if (!slide) return null;
  const storyCarouselApi = getStoryCarouselSlidesApi();
  if (!storyCarouselApi.isStoryUrlItemSlide(article, slide)) return null;

  const field = document.createElement("div");
  field.className = "field";

  const labelEl = document.createElement("label");
  labelEl.textContent = "Slide actions";
  field.appendChild(labelEl);

  const actionRow = document.createElement("div");
  actionRow.className = "story-slide-actions";

  const addButton = document.createElement("button");
  addButton.type = "button";
  addButton.textContent = "Add slide after";

  const addVideoButton = document.createElement("button");
  addVideoButton.type = "button";
  addVideoButton.textContent = "Add video slide after";

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "danger";
  deleteButton.textContent = "Delete this slide";

  const resetAllButton = document.createElement("button");
  resetAllButton.type = "button";
  resetAllButton.textContent = "Reset all slides";

  const status = document.createElement("div");
  status.className = "status-line";

  const runMutation = (result, successMessage) => {
    if (!result?.ok) {
      status.textContent = getStorySlideActionErrorMessage(result?.error);
      status.className = "status-line error";
      return;
    }
    applyStoryUrlEllipsisLimits(article);
    const nextIndex = Number.isFinite(result?.nextSlideIndex)
      ? result.nextSlideIndex
      : state.currentSlide;
    state.currentSlide = Math.max(0, Math.min(article.slides.length - 1, nextIndex));
    updateSlideSelect();
    updateSlideNavButtons();
    renderEditorFields();
    renderCurrent();
    status.textContent = successMessage;
    status.className = "status-line ok";
  };

  addButton.addEventListener("click", () => {
    const result = storyCarouselApi.insertStoryUrlItemSlideAfter(article, state.currentSlide);
    runMutation(result, "Slide added.");
  });

  addVideoButton.addEventListener("click", () => {
    const result = storyCarouselApi.insertStoryUrlVideoSlideAfter(article, state.currentSlide);
    runMutation(result, "Video slide added.");
  });

  deleteButton.addEventListener("click", () => {
    const result = storyCarouselApi.deleteStoryUrlItemSlide(article, state.currentSlide);
    runMutation(result, "Slide deleted.");
  });

  resetAllButton.addEventListener("click", async () => {
    const storyFetchApi = getStoryFetchApi();
    const rawUrl = String(
      article?.data?.article?.url || article?.url || listicleUrlInput?.value || ""
    ).trim();
    const urlObj = storyFetchApi.normalizeStoryUrl(rawUrl);
    if (!urlObj || storyFetchApi.isDirectImageUrl(urlObj)) {
      status.textContent = "No valid source story URL found to reload.";
      status.className = "status-line error";
      return;
    }
    const resetUrl = urlObj.toString();
    if (listicleUrlInput) listicleUrlInput.value = resetUrl;

    status.textContent = "Reloading from story URL...";
    status.className = "status-line";
    addButton.disabled = true;
    deleteButton.disabled = true;
    resetAllButton.disabled = true;
    try {
      await applyListicleFromStory(resetUrl);
      status.textContent = "All story slides reloaded from source.";
      status.className = "status-line ok";
    } catch (error) {
      status.textContent = error?.message || "Failed to reload story slides.";
      status.className = "status-line error";
    } finally {
      addButton.disabled = false;
      deleteButton.disabled = false;
      resetAllButton.disabled = false;
    }
  });

  actionRow.appendChild(addButton);
  actionRow.appendChild(addVideoButton);
  actionRow.appendChild(deleteButton);
  actionRow.appendChild(resetAllButton);
  field.appendChild(actionRow);
  field.appendChild(status);
  return field;
}

function makeVideoBackgroundField(slide) {
  try {
    const videoBackgroundApi = getVideoBackgroundApi();
    return videoBackgroundApi.createSettingsField({
      slide,
      document,
      allowPreviewAudio: canAccessTesterOnlyFeatures(instagramPostingRole),
      onChange: () => {
        updateSlideSelect();
        renderCurrent();
      },
    });
  } catch (_) {
    return null;
  }
}

function makeGenericVideoSlideActions(article) {
  const slide = getCurrentSlide();
  if (!article || !slide) return null;
  if (String(article?.data?.loadSource || "").toLowerCase() === "story-url") return null;

  let videoSlideInsertionApi = null;
  try {
    videoSlideInsertionApi = getVideoSlideInsertionApi();
  } catch (_) {
    return null;
  }
  if (!videoSlideInsertionApi.canInsertAfter(slide)) return null;
  const canUseEditorialSlideDelete = canAccessTesterOnlyFeatures(instagramPostingRole);
  const canDeleteCurrentSlide =
    canUseEditorialSlideDelete &&
    typeof videoSlideInsertionApi.canDeleteSlide === "function" &&
    videoSlideInsertionApi.canDeleteSlide(article, state.currentSlide);

  const field = document.createElement("div");
  field.className = "field";

  const labelEl = document.createElement("label");
  labelEl.textContent = "Slide actions";
  field.appendChild(labelEl);

  const actionRow = document.createElement("div");
  actionRow.className = "story-slide-actions";

  const addVideoButton = document.createElement("button");
  addVideoButton.type = "button";
  addVideoButton.textContent = "Add video slide after";

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "danger";
  deleteButton.textContent = "Delete this slide";
  deleteButton.hidden = !canDeleteCurrentSlide;

  const status = document.createElement("div");
  status.className = "status-line";

  addVideoButton.addEventListener("click", () => {
    const result = videoSlideInsertionApi.insertVideoSlideAfter(article, state.currentSlide);
    if (!result?.ok) {
      status.textContent = "Could not add video slide.";
      status.className = "status-line error";
      return;
    }
    state.currentSlide = Math.max(0, Math.min(article.slides.length - 1, result.nextSlideIndex));
    updateSlideSelect();
    updateSlideNavButtons();
    renderEditorFields();
    renderCurrent();
    status.textContent = "Video slide added.";
    status.className = "status-line ok";
  });

  deleteButton.addEventListener("click", () => {
    if (!canAccessTesterOnlyFeatures(instagramPostingRole)) {
      status.textContent = "No Instagram posting role assigned for this user.";
      status.className = "status-line error";
      return;
    }
    const result = videoSlideInsertionApi.deleteSlide(article, state.currentSlide);
    if (!result?.ok) {
      status.textContent = "Could not delete this slide.";
      status.className = "status-line error";
      return;
    }
    state.currentSlide = Math.max(0, Math.min(article.slides.length - 1, result.nextSlideIndex));
    updateSlideSelect();
    updateSlideNavButtons();
    renderEditorFields();
    renderCurrent();
    status.textContent = "Slide deleted.";
    status.className = "status-line ok";
  });

  actionRow.appendChild(addVideoButton);
  if (canDeleteCurrentSlide) {
    actionRow.appendChild(deleteButton);
  }
  field.appendChild(actionRow);
  if (!canDeleteCurrentSlide && String(slide?.backgroundMedia?.type || "").toLowerCase() === "video") {
    const testerOnlyNote = document.createElement("div");
    testerOnlyNote.className = "status-line warning";
    testerOnlyNote.textContent = "Delete video slide is currently available only to users with the test role.";
    field.appendChild(testerOnlyNote);
  }
  field.appendChild(status);
  return field;
}

function renderEditorFields() {
  const slide = getCurrentSlide();
  if (!slide) return;
  const article = getCurrentArticle();
  const labels = getActiveLabels();
  editorFields.innerHTML = "";

  if (slide.type === "outro") {
    const note = document.createElement("div");
    note.className = "status-line";
    note.textContent = "Outro slide is auto-generated per publication.";
    editorFields.appendChild(note);
    return;
  }

  const wrap = document.createElement("div");
  wrap.className = "row";

  if (slide.type === "cover") {
    const titleScale = Number.isFinite(slide.coverTitleScale) ? slide.coverTitleScale : 1;
    const summaryScale = Number.isFinite(slide.coverSummaryScale) ? slide.coverSummaryScale : 1;
    wrap.appendChild(
      makeRangeInput(
        "Cover title size",
        Math.round(titleScale * 100),
        70,
        160,
        5,
        (event) => {
          slide.coverTitleScale = Number(event.target.value) / 100;
          renderCurrent();
        }
      )
    );
    wrap.appendChild(
      makeRangeInput(
        "Cover description size",
        Math.round(summaryScale * 100),
        70,
        160,
        5,
        (event) => {
          slide.coverSummaryScale = Number(event.target.value) / 100;
          renderCurrent();
        }
      )
    );
    wrap.appendChild(makeInput("Section", slide.section || "", "section"));
    wrap.appendChild(makeTextarea("Headline", slide.headline || "", "headline"));
    wrap.appendChild(makeTextarea(labels.inOneLine, slide.summary || "", "summary"));
    const videoField = makeVideoBackgroundField(slide);
    if (videoField) wrap.appendChild(videoField);
    const genericVideoActions = makeGenericVideoSlideActions(article);
    if (genericVideoActions) wrap.appendChild(genericVideoActions);
  } else if (slide.type === "listicle-item") {
    if (shouldShowSlideTextScaleControls(slide)) {
      appendSlideTextScaleFields(wrap, slide);
    }
    wrap.appendChild(makeTextarea("Title", slide.title || "", "title"));
    const shouldShowListicleBody =
      typeof getVideoSlideInsertionApi === "function" &&
      typeof getVideoSlideInsertionApi()?.shouldShowBodyField === "function"
        ? getVideoSlideInsertionApi().shouldShowBodyField(article, slide)
        : (
          Object.prototype.hasOwnProperty.call(slide, "body") &&
          Boolean(article?.data?.includeItemBodyText)
        );
    if (shouldShowListicleBody) {
      wrap.appendChild(makeTextarea("Body", slide.body || "", "body"));
    }
    const storyActions = makeStoryUrlSlideActions(article);
    if (storyActions) wrap.appendChild(storyActions);
    const videoField = makeVideoBackgroundField(slide);
    if (videoField) wrap.appendChild(videoField);
    const genericVideoActions = makeGenericVideoSlideActions(article);
    if (genericVideoActions) wrap.appendChild(genericVideoActions);
  } else if (slide.type === "comparison") {
    if (shouldShowSlideTextScaleControls(slide)) {
      appendSlideTextScaleFields(wrap, slide);
    }
    const sectionTitles = article?.data?.sectionTitles || [];
    wrap.appendChild(
      makeInput(
        "Left title",
        sectionTitles[0] || slide.leftTitle || "",
        "sectionTitles.0",
        "article"
      )
    );
    wrap.appendChild(
      makeInput(
        "Right title",
        sectionTitles[1] || slide.rightTitle || "",
        "sectionTitles.1",
        "article"
      )
    );
    wrap.appendChild(
      makePointsEditor(
        "Points",
        article?.data?.keyPoints || [],
        "keyPoints",
        "article"
      )
    );
    const videoField = makeVideoBackgroundField(slide);
    if (videoField) wrap.appendChild(videoField);
    const genericVideoActions = makeGenericVideoSlideActions(article);
    if (genericVideoActions) wrap.appendChild(genericVideoActions);
  } else if (slide.type === "stats") {
    const valueScale = Number.isFinite(slide.statsValueScale) ? slide.statsValueScale : 1;
    const labelScale = Number.isFinite(slide.statsLabelScale) ? slide.statsLabelScale : 1;
    wrap.appendChild(
      makeRangeInput(
        "Stat value size",
        Math.round(valueScale * 100),
        70,
        160,
        5,
        (event) => {
          slide.statsValueScale = Number(event.target.value) / 100;
          renderCurrent();
        }
      )
    );
    wrap.appendChild(
      makeRangeInput(
        "Stat description size",
        Math.round(labelScale * 100),
        70,
        160,
        5,
        (event) => {
          slide.statsLabelScale = Number(event.target.value) / 100;
          renderCurrent();
        }
      )
    );
    wrap.appendChild(makeStatsEditor(slide.stats || []));
    const videoField = makeVideoBackgroundField(slide);
    if (videoField) wrap.appendChild(videoField);
    const genericVideoActions = makeGenericVideoSlideActions(article);
    if (genericVideoActions) wrap.appendChild(genericVideoActions);
  } else {
    if (shouldShowSlideTextScaleControls(slide)) {
      appendSlideTextScaleFields(wrap, slide);
    }
    wrap.appendChild(makeTextarea("Title", slide.title || "", "title"));
    wrap.appendChild(
      makePointsEditor(
        "Points",
        article?.data?.keyPoints || [],
        "keyPoints",
        "article"
      )
    );
    const videoField = makeVideoBackgroundField(slide);
    if (videoField) wrap.appendChild(videoField);
    const genericVideoActions = makeGenericVideoSlideActions(article);
    if (genericVideoActions) wrap.appendChild(genericVideoActions);
  }

  editorFields.appendChild(wrap);
  const inputs = editorFields.querySelectorAll("input[data-key], textarea[data-key]");
  inputs.forEach((input) => {
    input.addEventListener("input", (event) => {
      applyFieldEdits(event.target);
    });
  });
  if (slide.type === "stats") {
    attachStatsDragHandlers(slide);
  } else if (slide.type !== "cover" && slide.type !== "outro") {
    attachPointsDragHandlers(slide);
  }
}

function makeInput(label, value, key, root = "slide") {
  const field = document.createElement("div");
  field.className = "field";
  const labelEl = document.createElement("label");
  labelEl.textContent = label;
  const input = document.createElement("input");
  input.dataset.key = key;
  input.dataset.root = root;
  input.value = value;
  field.appendChild(labelEl);
  field.appendChild(input);
  return field;
}

function makeTextarea(label, value, key, root = "slide") {
  const field = document.createElement("div");
  field.className = "field";
  const labelEl = document.createElement("label");
  labelEl.textContent = label;
  const textarea = document.createElement("textarea");
  textarea.dataset.key = key;
  textarea.dataset.root = root;
  textarea.value = value;
  field.appendChild(labelEl);
  field.appendChild(textarea);
  return field;
}

function makeRangeInput(label, value, min, max, step, onInput) {
  const field = document.createElement("div");
  field.className = "field";
  const labelRow = document.createElement("div");
  labelRow.className = "label-row";
  const labelEl = document.createElement("label");
  labelEl.textContent = label;
  const valueEl = document.createElement("span");
  valueEl.className = "field-link";
  valueEl.textContent = String(value);
  const input = document.createElement("input");
  input.type = "range";
  input.min = String(min);
  input.max = String(max);
  input.step = String(step);
  input.value = String(value);
  input.addEventListener("input", (event) => {
    valueEl.textContent = event.target.value;
    if (onInput) onInput(event);
  });
  labelRow.appendChild(labelEl);
  labelRow.appendChild(valueEl);
  field.appendChild(labelRow);
  field.appendChild(input);
  return field;
}

function makePointsEditor(label, points, key, root = "slide") {
  const field = document.createElement("div");
  field.className = "field";
  const labelEl = document.createElement("label");
  labelEl.textContent = label;
  field.appendChild(labelEl);

  points.forEach((point, idx) => {
    const container = document.createElement("div");
    container.className = "stat-item point-item";
    container.draggable = false;
    container.dataset.key = key;
    container.dataset.root = root;
    container.dataset.index = String(idx);
    const header = document.createElement("div");
    header.className = "stat-item-header";
    header.textContent = `Point ${idx + 1}`;
    header.draggable = true;
    header.dataset.index = String(idx);
    header.dataset.key = key;
    header.dataset.root = root;
    const title = document.createElement("input");
    title.placeholder = `Title ${idx + 1}`;
    title.value = point.title || "";
    title.dataset.key = `${key}.${idx}.title`;
    title.dataset.root = root;
    const detail = document.createElement("textarea");
    detail.placeholder = `Detail ${idx + 1}`;
    detail.value = point.detail || "";
    detail.dataset.key = `${key}.${idx}.detail`;
    detail.dataset.root = root;
    container.appendChild(header);
    container.appendChild(title);
    container.appendChild(detail);
    field.appendChild(container);
  });

  return field;
}

function makeStatsEditor(stats) {
  const field = document.createElement("div");
  field.className = "field";
  const labelEl = document.createElement("label");
  labelEl.textContent = "Stats";
  field.appendChild(labelEl);

  stats.forEach((stat, idx) => {
    const container = document.createElement("div");
    container.className = "stat-item";
    container.draggable = false;
    container.dataset.index = String(idx);
    const header = document.createElement("div");
    header.className = "stat-item-header";
    header.textContent = `Stat ${idx + 1}`;
    header.draggable = true;
    header.dataset.index = String(idx);
    const value = document.createElement("input");
    value.placeholder = `Value ${idx + 1}`;
    value.value = stat.value || "";
    value.dataset.key = `stats.${idx}.value`;
    const label = document.createElement("input");
    label.placeholder = `Label ${idx + 1}`;
    label.value = stat.label || "";
    label.dataset.key = `stats.${idx}.label`;
    container.appendChild(header);
    container.appendChild(value);
    container.appendChild(label);
    field.appendChild(container);
  });

  return field;
}

function applyFieldEdits(source) {
  const slide = getCurrentSlide();
  if (!slide) return;
  const inputs = editorFields.querySelectorAll("input[data-key], textarea[data-key]");
  inputs.forEach((input) => {
    const path = input.dataset.key.split(".");
    const root = input.dataset.root;
    let target = slide;
    if (root === "article") {
      const article = getCurrentArticle();
      target = article?.data;
      rebuildSlides = true;
    }
    if (!target) return;
    for (let i = 0; i < path.length - 1; i += 1) {
      target = target[path[i]];
    }
    target[path[path.length - 1]] = input.value;
  });
  const sourceKey = source?.dataset?.key || "";
  if (source?.dataset?.root !== "article" && sourceKey === "section" && slide.type === "cover") {
    const article = getCurrentArticle();
    if (article?.data) {
      article.data.section = slide.section || "";
    }
  }
  if (
    source?.dataset?.root === "article" &&
    (sourceKey.startsWith("keyPoints") || sourceKey.startsWith("sectionTitles"))
  ) {
    const article = getCurrentArticle();
    if (article) {
      const previousIndex = state.currentSlide;
      const previousCount = article.slides.length;
      article.slides = buildSlides(article.data);
      if (previousIndex >= article.slides.length) {
        state.currentSlide = article.slides.length - 1;
      }
      updateSlideSelect();
      updateSlideNavButtons();
      if (article.slides.length !== previousCount) {
        renderEditorFields();
      }
    }
  }
  const article = getCurrentArticle();
  if (article && String(article?.data?.loadSource || "").toLowerCase() === "story-url") {
    getStoryCarouselSlidesApi().syncStoryUrlItemNumbers(article);
  }
  renderCurrent();
}

function attachStatsDragHandlers(slide) {
  const items = editorFields.querySelectorAll(".stat-item");
  items.forEach((item) => {
    const header = item.querySelector(".stat-item-header");
    header?.addEventListener("dragstart", (event) => {
      event.dataTransfer.setData("text/plain", header.dataset.index || "0");
      event.dataTransfer.effectAllowed = "move";
    });
    item.addEventListener("dragover", (event) => {
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
    });
    item.addEventListener("drop", (event) => {
      event.preventDefault();
      const fromIndex = Number(event.dataTransfer.getData("text/plain"));
      const toIndex = Number(item.dataset.index || "0");
      if (!Array.isArray(slide.stats)) return;
      if (Number.isNaN(fromIndex) || Number.isNaN(toIndex)) return;
      if (fromIndex === toIndex) return;
      const moved = slide.stats.splice(fromIndex, 1)[0];
      slide.stats.splice(toIndex, 0, moved);
      renderEditorFields();
      renderCurrent();
    });
  });
}

function attachPointsDragHandlers(slide) {
  const items = editorFields.querySelectorAll(".point-item");
  items.forEach((item) => {
    const header = item.querySelector(".stat-item-header");
    header?.addEventListener("dragstart", (event) => {
      event.dataTransfer.setData("text/plain", header.dataset.index || "0");
      event.dataTransfer.effectAllowed = "move";
    });
    item.addEventListener("dragover", (event) => {
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
    });
    item.addEventListener("drop", (event) => {
      event.preventDefault();
      const fromIndex = Number(event.dataTransfer.getData("text/plain"));
      const toIndex = Number(item.dataset.index || "0");
      const key = header?.dataset.key || item.dataset.key;
      const root = header?.dataset.root || item.dataset.root;
      if (!key) return;
      if (Number.isNaN(fromIndex) || Number.isNaN(toIndex)) return;
      if (fromIndex === toIndex) return;
      let list = null;
      if (root === "article") {
        const article = getCurrentArticle();
        list = article?.data?.[key];
      } else {
        list = slide[key];
      }
      if (!Array.isArray(list)) return;
      const moved = list.splice(fromIndex, 1)[0];
      list.splice(toIndex, 0, moved);
      if (root === "article") {
        const article = getCurrentArticle();
        if (article) {
          const previousIndex = state.currentSlide;
          article.slides = buildSlides(article.data);
          if (previousIndex >= article.slides.length) {
            state.currentSlide = article.slides.length - 1;
          }
          updateSlideSelect();
          updateSlideNavButtons();
        }
      }
      renderEditorFields();
      renderCurrent();
    });
  });
}

function loadHeroImage(url) {
  return new Promise((resolve) => {
    if (!url) return resolve(null);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

articleSelect?.addEventListener("change", () => {
  state.currentArticle = Number(articleSelect.value || 0);
  state.currentSlide = 0;
  updateSlideSelect();
  updateSlideNavButtons();
  renderEditorFields();
  renderCurrent();
});

slideSelect.addEventListener("change", () => {
  setCurrentSlide(Number(slideSelect.value || 0));
});

previewPrev?.addEventListener("click", () => {
  setCurrentSlide(state.currentSlide - 1, "prev");
});

previewNext?.addEventListener("click", () => {
  setCurrentSlide(state.currentSlide + 1, "next");
});

offsetRange.addEventListener("input", () => {
  const slide = getCurrentSlide();
  if (!slide) return;
  slide.offsetY = Number(offsetRange.value);
  if (offsetRangeValue) offsetRangeValue.textContent = offsetRange.value;
  renderCurrent();
});

heroOffsetXRange?.addEventListener("input", () => {
  if (!setCurrentHeroTransform({ x: Number(heroOffsetXRange.value) })) return;
  renderCurrent();
});

heroOffsetYRange?.addEventListener("input", () => {
  if (!setCurrentHeroTransform({ y: Number(heroOffsetYRange.value) })) return;
  renderCurrent();
});

heroScaleRange?.addEventListener("input", () => {
  if (!setCurrentHeroTransform({ scale: Number(heroScaleRange.value) / 100 })) return;
  renderCurrent();
});

coverGradientRange.addEventListener("input", () => {
  state.coverGradientAlpha = Number(coverGradientRange.value);
  if (coverGradientRangeValue) coverGradientRangeValue.textContent = coverGradientRange.value;
  renderCurrent();
});

coverGradientHeightRange.addEventListener("input", () => {
  state.coverGradientHeight = Number(coverGradientHeightRange.value);
  if (coverGradientHeightRangeValue) coverGradientHeightRangeValue.textContent = coverGradientHeightRange.value;
  renderCurrent();
});

nonCoverOverlayRange?.addEventListener("input", () => {
  state.nonCoverOverlayAlpha = Number(nonCoverOverlayRange.value);
  if (nonCoverOverlayRangeValue) nonCoverOverlayRangeValue.textContent = nonCoverOverlayRange.value;
  renderCurrent();
});

outroOverlayRange?.addEventListener("input", () => {
  state.outroOverlayAlpha = Number(outroOverlayRange.value);
  renderCurrent();
});

async function exportAllSlides() {
  const article = getCurrentArticle();
  if (!article || !article.slides.length) return;
  const slideCount = getCarouselSlideCount(article);
  const mode = getCarouselPolicyMode(slideCount);
  if (mode === "upload") {
    setPostStatus(
      `This carousel has ${slideCount} slides. Direct download is disabled. Use Upload to Supabase for Mobile QR in the popup.`,
      "error"
    );
    showCarouselPolicyModal("upload", slideCount);
    return;
  }
  if (mode === "blocked") {
    setPostStatus(
      `Instagram supports up to ${INSTAGRAM_CAROUSEL_MAX} slides. Reduce slide count before export.`,
      "error"
    );
    showCarouselPolicyModal("blocked", slideCount);
    return;
  }
  await document.fonts.ready;
  const folderName = sanitizeFolderName(
    article.title || `article-${state.currentArticle + 1}`
  );

  for (let i = 0; i < article.slides.length; i += 1) {
    const slide = article.slides[i];
    const blob = await renderSlideExportBlob(article, i);
    if (!blob) continue;
    const extension = blob.type.startsWith("video/") ? "mp4" : "jpg";
    const filename = `${folderName}-slide-${String(i + 1).padStart(2, "0")}.${extension}`;
    downloadBlob(blob, filename);
    await new Promise((resolve) => setTimeout(resolve, 120));
  }
}

const SUPABASE_STORAGE_BUCKET = "instagram-temp";
const UPLOAD_MIME_TYPE = "image/jpeg";
const UPLOAD_QUALITY = 0.82;
const EXPORT_IMAGE_MIME = "image/jpeg";
const EXPORT_IMAGE_QUALITY = 0.92;
const INSTAGRAM_DIRECT_DOWNLOAD_MAX = 10;
const INSTAGRAM_CAROUSEL_MAX = 20;

function isVideoSlide(slide) {
  try {
    return getVideoExportApi().isVideoSlide(slide);
  } catch (_) {
    return false;
  }
}

function hasVideoSlides(article) {
  return Array.isArray(article?.slides) && article.slides.some((slide) => isVideoSlide(slide));
}

async function renderSlideExportBlob(article, slideIndex, options = {}) {
  const slide = article?.slides?.[slideIndex];
  if (!slide) return null;
  const nextSlide = article.slides[slideIndex + 1];
  const hero = article.heroImage || null;

  if (isVideoSlide(slide)) {
    const videoExportApi = getVideoExportApi();
    return videoExportApi.renderVideoSlideToBlob({
      slide,
      nextSlide,
      hero,
      slideIndex,
      totalSlides: article.slides.length,
      width: WIDTH,
      height: HEIGHT,
      renderOverlayFrame: (ctx) => {
        renderToContext(ctx, slide, hero, nextSlide, slideIndex, article.slides.length, {
          preserveExisting: true,
        });
      },
      purpose: options.purpose || "export",
    });
  }

  const offscreen = document.createElement("canvas");
  offscreen.width = WIDTH;
  offscreen.height = HEIGHT;
  const offCtx = offscreen.getContext("2d");
  renderToContext(offCtx, slide, hero, nextSlide, slideIndex, article.slides.length, {
    renderLayers: options?.renderLayers,
    includeProgressBar: options?.includeProgressBar,
  });
  const imageMimeType = String(options?.imageMimeType || EXPORT_IMAGE_MIME);
  const imageQuality = Number.isFinite(options?.imageQuality) ? options.imageQuality : EXPORT_IMAGE_QUALITY;
  return new Promise((resolve) =>
    offscreen.toBlob(resolve, imageMimeType, imageQuality)
  );
}

function getTodayFolder() {
  return new Date().toISOString().slice(0, 10);
}

function getArticleUrl(article) {
  return (
    article?.url ||
    article?.data?.article?.url ||
    article?.data?.article?.source_url ||
    article?.data?.source_url ||
    ""
  );
}

function getArticleUrlVariants(article) {
  const rawUrl = String(getArticleUrl(article) || "").trim();
  if (!rawUrl) return [];
  const variants = new Set([rawUrl]);

  if (rawUrl.endsWith("/")) {
    variants.add(rawUrl.slice(0, -1));
  } else {
    variants.add(`${rawUrl}/`);
  }

  try {
    const parsed = new URL(rawUrl);
    parsed.hash = "";
    variants.add(parsed.toString());
    if (parsed.toString().endsWith("/")) {
      variants.add(parsed.toString().slice(0, -1));
    } else {
      variants.add(`${parsed.toString()}/`);
    }
  } catch (_error) {
    // Ignore invalid URLs and fall back to the raw string variant set.
  }

  return Array.from(variants)
    .map((value) => String(value || "").trim())
    .filter(Boolean)
    .sort((left, right) => right.length - left.length);
}

function stripArticleUrlFromInstagramCaption(text, article) {
  let normalized = String(text || "");
  const urlVariants = getArticleUrlVariants(article);
  if (!urlVariants.length) {
    return normalized.trim();
  }

  urlVariants.forEach((url) => {
    normalized = normalized.split(url).join("");
  });

  normalized = normalized
    .split(/\r?\n/)
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .filter((line) => line && !/^read more:\s*$/i.test(line))
    .join("\n");

  return normalized.replace(/\n{3,}/g, "\n\n").trim();
}

function buildInstagramCaptionParts(article) {
  const title = article?.title || "Check out this infographic";
  return {
    caption: String(title || "").trim(),
    hashtags: "#infographic #news",
  };
}

function joinInstagramCaptionParts(parts = {}) {
  const caption = String(parts?.caption || "").trim();
  const hashtags = String(parts?.hashtags || "").trim();
  if (caption && hashtags) {
    return `${caption}\n\n${hashtags}`;
  }
  return caption || hashtags;
}

function buildInstagramCaption(article) {
  return stripArticleUrlFromInstagramCaption(
    joinInstagramCaptionParts(buildInstagramCaptionParts(article)),
    article
  );
}

function canUseInstagramCaptionPreviewEditor() {
  return Boolean(normalizeInstagramPostingRole(instagramPostingRole));
}

function canUseMobileGalleryVideoSupport() {
  return Boolean(normalizeInstagramPostingRole(instagramPostingRole));
}

async function uploadBlobToSupabase(blob, filePath, supabaseUrl, supabaseKey) {
  const session = await getUsableSupabaseSession();
  if (!session?.access_token) {
    throw new Error("Login expired. Please log in again.");
  }
  let token = session.access_token;
  const normalizedContentType =
    String(blob?.type || UPLOAD_MIME_TYPE)
      .split(";")[0]
      .trim() || UPLOAD_MIME_TYPE;

  const upload = async (authToken) =>
    fetch(`${supabaseUrl}/storage/v1/object/${SUPABASE_STORAGE_BUCKET}/${filePath}`, {
      method: "POST",
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${authToken}`,
        "Content-Type": normalizedContentType,
      },
      body: blob,
    });

  let response = await upload(token);
  if ((response.status === 401 || response.status === 403) && session?.refresh_token) {
    const refreshed = await refreshSupabaseSession().catch(async () => {
      await clearSupabaseSession();
      return null;
    });
    token = refreshed?.access_token || "";
    response = token ? await upload(token) : response;
  }

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      await clearSupabaseSession();
      throw new Error("Login expired. Please log in again.");
    }
    const text = await response.text().catch(() => "");
    throw new Error(`Upload failed (${response.status}): ${text}`);
  }

  return `${supabaseUrl}/storage/v1/object/public/${SUPABASE_STORAGE_BUCKET}/${filePath}`;
}

async function uploadSlidesToSupabase(article, supabaseUrl, supabaseKey, options = {}) {
  if (!supabaseUrl || !supabaseKey) {
    throw new Error("Missing Supabase config");
  }
  const purpose = String(options?.purpose || "mobile-gallery");
  const allowVideo =
    purpose === "instagram-direct" || purpose === "export" || options?.allowVideo === true;
  if (!allowVideo && hasVideoSlides(article)) {
    throw new Error(
      String(
        options?.videoUnsupportedMessage ||
          "Video slides are not supported in Upload to Supabase for Mobile QR yet. Use direct Instagram posting with 10 or fewer slides."
      )
    );
  }
  const dateFolder = getTodayFolder();
  const runId = Date.now().toString(36);
  const baseFolder = `${dateFolder}/${runId}`;

  const mediaItems = [];
  const urls = [];
  for (let i = 0; i < article.slides.length; i += 1) {
    const slide = article.slides[i];
    const blob = await renderSlideExportBlob(article, i, {
      purpose,
      imageMimeType: UPLOAD_MIME_TYPE,
      imageQuality: UPLOAD_QUALITY,
    });
    if (!blob) continue;
    const isVideo = blob.type.startsWith("video/");
    const filename = `s${String(i + 1).padStart(2, "0")}.${isVideo ? "mp4" : "jpg"}`;
    const filePath = `${baseFolder}/${filename}`;
    const mediaUrl = await uploadBlobToSupabase(blob, filePath, supabaseUrl, supabaseKey);
    mediaItems.push({ type: isVideo ? "video" : "image", url: mediaUrl, file: filename });
    if (!isVideo) {
      urls.push(mediaUrl);
    }
    setPostStatus(`Uploaded ${i + 1}/${article.slides.length}`, "ok");
  }
  return { mediaItems, imageUrls: urls, baseFolder, runId };
}

async function postToInstagramFlow(options = {}) {
  const fromPolicyModal = options?.fromPolicyModal === true;
  const article = getCurrentArticle();
  if (!article || !article.slides.length) {
    setPostStatus("No slides to post", "error");
    return;
  }
  const slideCount = getCarouselSlideCount(article);
  const mode = getCarouselPolicyMode(slideCount);
  if (mode === "upload" && !fromPolicyModal) {
    showCarouselPolicyModal("upload", slideCount);
    setPostStatus(
      `This carousel has ${slideCount} slides. Continue from the popup upload button.`,
      "error"
    );
    return;
  }
  if (mode === "blocked") {
    setPostStatus(
      `This carousel has ${slideCount} slides. Instagram allows only ${INSTAGRAM_CAROUSEL_MAX} per post.`,
      "error"
    );
    showCarouselPolicyModal("blocked", slideCount);
    return;
  }

  const ok = await ensureEditorLogin();
  if (!ok) return;

  setPostStatus("Uploading to Supabase...", "");
  carouselPolicyModalController?.clearSharePanel?.();

  try {
    const { url: supabaseUrl, key: supabaseKey, ok: hasSupabase } = getSupabaseConfig();
    if (!hasSupabase) throw new Error("Missing Supabase config");
    await document.fonts.ready;
    const hasVideo = hasVideoSlides(article);
    if (hasVideo) {
      await refreshInstagramPostingRoleUi();
    }
    const allowVideoInMobileGallery = hasVideo && canUseMobileGalleryVideoSupport();
    const uploadResult = await uploadSlidesToSupabase(article, supabaseUrl, supabaseKey, {
      purpose: "mobile-gallery",
      allowVideo: allowVideoInMobileGallery,
      videoUnsupportedMessage:
        'Video slides in "Upload to Supabase for Mobile QR" are not available for your role.',
    });
    const mediaItems = Array.isArray(uploadResult?.mediaItems)
      ? uploadResult.mediaItems.filter((item) => item && item.url && item.type)
      : [];
    const imageUrls = Array.isArray(uploadResult?.imageUrls) ? uploadResult.imageUrls : [];
    if (!mediaItems.length) throw new Error("No media uploaded");
    const mobileShareApi = getMobileShareApi();
    const manifestBaseUrl = `${supabaseUrl}/storage/v1/object/public/${SUPABASE_STORAGE_BUCKET}/${uploadResult.baseFolder}`;
    const galleryUrl = mobileShareApi.buildGalleryViewerUrl({
      manifest: hasVideo
        ? {
            baseUrl: manifestBaseUrl,
            items: mediaItems.map((item) => ({
              type: item.type,
              file: item.file || String(item.url).split("/").pop() || "",
            })),
          }
        : {
            baseUrl: manifestBaseUrl,
            count: imageUrls.length || mediaItems.length,
          },
    });
    setPostStatus(
      "Uploaded to Supabase. Mobile link ready. Temp images will be cleaned by the scheduled backend cleanup job once configured.",
      "ok"
    );
    console.log("Uploaded media:", mediaItems);
    console.log("Mobile gallery URL:", galleryUrl);
    carouselPolicyModalController?.setShare?.({
      url: galleryUrl,
      imageCount: mediaItems.length,
    });
  } catch (error) {
    console.error("Post to Instagram failed:", error);
    setPostStatus(error.message || "Upload failed", "error");
  } finally {
  }
}

async function testPostToInstagramFlow() {
  const actionButton = testPostToInstagram || null;
  if (instagramDirectPostInFlight) {
    setPostStatus("Instagram post already in progress. Please wait.", "warning");
    return;
  }
  setInstagramDirectPostInFlight(true);
  if (actionButton) actionButton.disabled = true;
  try {
    await refreshInstagramPostingRoleUi();
    ensureInstagramPostingAllowed("testing", activePublication);
    await runInstagramDirectPostFlow({
      button: actionButton,
      publication: activePublication,
      target: "testing",
      preparingStatus: "Preparing Instagram test post...",
      uploadStatus: "Uploading to Supabase for Instagram...",
      publishStatus: "Posting to Instagram test account...",
      successPrefix: "Posted to test Instagram account.",
    });
  } finally {
    setInstagramDirectPostInFlight(false);
    if (actionButton) actionButton.disabled = false;
  }
}

async function postToPublicationInstagramFlow() {
  const actionButton = postToPublicationInstagram || null;
  if (instagramDirectPostInFlight) {
    setPostStatus("Instagram post already in progress. Please wait.", "warning");
    return;
  }
  setInstagramDirectPostInFlight(true);
  if (actionButton) actionButton.disabled = true;
  try {
    await refreshInstagramPostingRoleUi();
    ensureInstagramPostingAllowed(activePublication, activePublication);
    await runInstagramDirectPostFlow({
      button: actionButton,
      publication: activePublication,
      preparingStatus: `Preparing ${getPublicationInstagramStatusLabel(activePublication)} post...`,
      uploadStatus: `Uploading to Supabase for ${getPublicationInstagramStatusLabel(activePublication)}...`,
      publishStatus: `Posting to ${getPublicationInstagramStatusLabel(activePublication)}...`,
      successPrefix: `Posted to ${getPublicationInstagramStatusLabel(activePublication)}.`,
    });
  } finally {
    setInstagramDirectPostInFlight(false);
    if (actionButton) actionButton.disabled = false;
  }
}

async function getInstagramPostTargetInfo(options = {}) {
  if (self.EditorInstagramDirectPost?.resolvePostTargetInfo) {
    try {
      return await self.EditorInstagramDirectPost.resolvePostTargetInfo({
        publication: options?.publication || activePublication,
        target: options?.target,
        getSupabaseConfig,
        getSession: () => getUsableSupabaseSession(),
        refreshSession: refreshSupabaseSession,
        clearSession: clearSupabaseSession,
      });
    } catch (error) {
      console.warn("Failed to resolve Instagram post target info via edge function:", error);
      return null;
    }
  }

  try {
    const response = await new Promise((resolve, reject) => {
      chrome.runtime.sendMessage(
        {
          action: "getInstagramPostTargetInfo",
          publication: options?.publication || activePublication,
          target: options?.target,
        },
        (result) => {
          if (chrome.runtime.lastError) {
            reject(new Error(chrome.runtime.lastError.message || "Failed to resolve Instagram target"));
            return;
          }
          resolve(result || {});
        }
      );
    });

    if (!response?.success) {
      throw new Error(response?.error || "Failed to resolve Instagram target");
    }

    return {
      accountId: response?.accountId ? String(response.accountId) : "",
      publication: response?.publication || options?.publication || activePublication,
      target: response?.target || options?.target || "",
    };
  } catch (error) {
    console.warn("Failed to resolve Instagram post target info:", error);
    return null;
  }
}

async function confirmInstagramDirectPost(options = {}) {
  if (!postConfirmationModalController?.confirm) {
    return {
      confirmed: true,
      caption: buildInstagramCaption(getCurrentArticle()),
    };
  }
  const article = getCurrentArticle();
  const slideCount = getCarouselSlideCount(article);
  const resolvedTarget = await getInstagramPostTargetInfo(options);
  const targetLabel = getInstagramPostTargetLabel({
    publication: resolvedTarget?.publication || options?.publication || activePublication,
    target: resolvedTarget?.target || options?.target,
  });
  const accountIdLine = resolvedTarget?.accountId
    ? ` Account ID: ${resolvedTarget.accountId}.`
    : "";
  const initialCaptionParts = buildInstagramCaptionParts(article);
  const previewEnabled = canUseInstagramCaptionPreviewEditor();
  const result = await postConfirmationModalController.confirm({
    title: "Confirm Instagram Post",
    message: `This will post ${slideCount} slide${slideCount === 1 ? "" : "s"} to the ${targetLabel}.${accountIdLine} Continue?`,
    confirmLabel: "Post now",
    cancelLabel: "Cancel",
    preview: previewEnabled
      ? {
          enabled: true,
          meta: `${targetLabel} · ${slideCount} slide${slideCount === 1 ? "" : "s"}`,
          caption: initialCaptionParts.caption,
          hashtags: initialCaptionParts.hashtags,
        }
      : { enabled: false },
  });
  if (!result?.confirmed) {
    return {
      confirmed: false,
      caption: "",
    };
  }
  if (!previewEnabled) {
    return {
      confirmed: true,
      caption: buildInstagramCaption(article),
    };
  }
  return {
    confirmed: true,
    caption: stripArticleUrlFromInstagramCaption(
      String(result.fullCaption || "").trim() || buildInstagramCaption(article),
      article
    ),
  };
}

async function runInstagramDirectPostFlow(options = {}) {
  resetInstagramPostProgressState();
  const article = getCurrentArticle();
  if (!article || !article.slides.length) {
    setPostStatus("No slides to post", "error");
    return;
  }

  const slideCount = getCarouselSlideCount(article);
  const mode = getCarouselPolicyMode(slideCount);
  if (mode === "upload") {
    showCarouselPolicyModal("upload", slideCount);
    setPostStatus(
      `This carousel has ${slideCount} slides. Direct Instagram posting is limited to ${INSTAGRAM_DIRECT_DOWNLOAD_MAX}.`,
      "error"
    );
    return;
  }
  if (mode === "blocked") {
    showCarouselPolicyModal("blocked", slideCount);
    setPostStatus(
      `This carousel has ${slideCount} slides. Instagram allows only ${INSTAGRAM_CAROUSEL_MAX} per post.`,
      "error"
    );
    return;
  }

  if (!self.EditorInstagramDirectPost?.runDirectUpload) {
    setPostStatus("Instagram direct-post helper unavailable", "error");
    return;
  }

  const confirmation = await confirmInstagramDirectPost(options);
  if (!confirmation?.confirmed) {
    setPostStatus("Instagram post cancelled", "error");
    return;
  }
  const confirmedCaption = String(confirmation?.caption || "").trim();
  const safeCaption = stripArticleUrlFromInstagramCaption(confirmedCaption, article);
  const progressRequestId = createInstagramPostProgressRequestId();

  carouselPolicyModalController?.clearSharePanel?.();
  setPostStatus(String(options?.preparingStatus || "Preparing Instagram post..."), "");
  startInstagramPostProgressState(progressRequestId, {
    percent: 6,
    detail: "Preparing slides, caption, and publish request.",
  });

  try {
    const result = await self.EditorInstagramDirectPost.runDirectUpload({
      article,
      maxSlides: INSTAGRAM_DIRECT_DOWNLOAD_MAX,
      publication: options?.publication || activePublication,
      target: options?.target,
      ensureLogin: ensureEditorLogin,
      getSupabaseConfig,
      getSession: () => getUsableSupabaseSession(),
      refreshSession: refreshSupabaseSession,
      clearSession: clearSupabaseSession,
      awaitFonts: () => document.fonts?.ready || Promise.resolve(),
      uploadSlidesToSupabase,
      progressRequestId,
      onProgress: (progress) => {
        handleInstagramPostProgressEvent({
          action: "instagramPostProgress",
          requestId: progressRequestId,
          progress: progress || {},
        });
      },
      buildCaption: () => safeCaption || buildInstagramCaption(article),
      beforeUpload: () => {
        setPostStatus(String(options?.uploadStatus || "Uploading to Supabase for Instagram..."), "");
        setInstagramPostProgressState({
          percent: 18,
          detail: "Rendering slides and uploading media files to Supabase.",
          visible: true,
        });
      },
      beforePublish: ({ mediaItems }) => {
        setPostStatus(String(options?.publishStatus || "Posting to Instagram..."), "");
        startInstagramPostProgressState(progressRequestId, {
          percent: 30,
          detail: `${Array.isArray(mediaItems) ? mediaItems.length : 0} media item${Array.isArray(mediaItems) && mediaItems.length === 1 ? "" : "s"} queued. Waiting for Instagram stage updates.`,
          visible: true,
        });
      },
    });
    if (!result) {
      resetInstagramPostProgressState();
      return;
    }

    console.log("Instagram direct post result:", result);
    const successMessageParts = [
      `${String(options?.successPrefix || "Posted to Instagram.")} Media ID: ${result.mediaId}`,
    ];
    const uploadedFolder = String(result?.uploadResult?.baseFolder || "");
    let cleanupOutcome = "";
    if (uploadedFolder) {
      try {
        await cleanupInstagramImages({
          baseFolder: uploadedFolder,
          silentStatus: true,
        });
        successMessageParts.push("Temp images cleaned up.");
        cleanupOutcome = "Temp-image cleanup completed.";
      } catch (cleanupError) {
        console.warn("Instagram post cleanup failed:", cleanupError);
        successMessageParts.push("Temp-image cleanup failed.");
        cleanupOutcome = "Instagram publish succeeded, but temp-image cleanup failed.";
      }
    }
    setPostStatus(successMessageParts.join(" "), "ok");
    setInstagramPostProgressState({
      percent: 100,
      detail: cleanupOutcome || "Instagram confirmed publish.",
      type: "ok",
      visible: true,
    });
    resetInstagramPostProgressState({ preserveUi: true });
  } catch (error) {
    console.error("Instagram direct post failed:", error);
    setPostStatus(error.message || "Instagram direct post failed", "error");
    setInstagramPostProgressState({
      detail: error.message || "Instagram direct post failed",
      type: "error",
      visible: true,
    });
    resetInstagramPostProgressState({ preserveUi: true });
  }
}

async function cleanupInstagramImages(options = {}) {
  const { url: supabaseUrl, key: supabaseKey, ok } = getSupabaseConfig();
  if (!ok) {
    const error = new Error("Missing Supabase config");
    if (!options?.silentStatus) setPostStatus(error.message, "error");
    throw error;
  }

  const loggedIn = await ensureEditorLogin();
  if (!loggedIn) return null;

  const session = await getUsableSupabaseSession();
  if (!session?.access_token) {
    const error = new Error("Login required");
    if (!options?.silentStatus) setPostStatus(error.message, "error");
    throw error;
  }

  const baseFolder = String(options?.baseFolder || "").replace(/^\/+/, "").replace(/\/+$/, "").trim();
  const payload = baseFolder ? { baseFolder } : { deleteAll: true };
  const shouldDisableButton = options?.disableButton !== false;

  if (!options?.silentStatus) {
    setPostStatus(baseFolder ? "Cleaning uploaded Instagram images..." : "Running cleanup...", "");
  }
  if (shouldDisableButton && cleanupInstagram) cleanupInstagram.disabled = true;

  try {
    let token = session.access_token;
    const send = async (authToken) =>
      fetch(`${supabaseUrl}/functions/v1/instagram-cleanup`, {
        method: "POST",
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${authToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

    let response = await send(token);
    if ((response.status === 401 || response.status === 403) && session?.refresh_token) {
      try {
        const refreshed = await refreshSupabaseSession();
        token = refreshed?.access_token || "";
        response = token ? await send(token) : response;
      } catch (_) {
        // fall through to handling below
      }
    }

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        await clearSupabaseSession();
        const error = new Error("Login expired. Please log in again.");
        if (!options?.silentStatus) setPostStatus(error.message, "error");
        throw error;
      }
      throw new Error(data?.error || data?.message || response.statusText);
    }
    if (!options?.silentStatus) {
      const message = baseFolder
        ? `Cleanup done for upload (${data?.deleted ?? 0} deleted)`
        : `Cleanup done (deleted ${data?.deleted ?? 0})`;
      setPostStatus(message, "ok");
    }
    return data;
  } catch (error) {
    console.error("Cleanup failed:", error);
    if (!options?.silentStatus) {
      setPostStatus(error.message || "Cleanup failed", "error");
    }
    throw error;
  } finally {
    if (shouldDisableButton && cleanupInstagram) cleanupInstagram.disabled = false;
  }
}

async function fetchStorageUsageSummary() {
  const { url: supabaseUrl, key: supabaseKey, ok } = getSupabaseConfig();
  if (!ok) {
    throw new Error("Missing Supabase config");
  }

  const loggedIn = await ensureEditorLogin();
  if (!loggedIn) {
    throw new Error("Login required");
  }

  const session = await getUsableSupabaseSession();
  if (!session?.access_token) {
    throw new Error("Login expired. Please log in again.");
  }

  const send = async (authToken) =>
    fetch(`${supabaseUrl}/functions/v1/instagram-storage-usage`, {
      method: "GET",
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${authToken}`,
      },
    });

  let token = session.access_token;
  let response = await send(token);
  if ((response.status === 401 || response.status === 403) && session?.refresh_token) {
    const refreshed = await refreshSupabaseSession().catch(async () => {
      await clearSupabaseSession();
      return null;
    });
    token = refreshed?.access_token || "";
    response = token ? await send(token) : response;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      await clearSupabaseSession();
      throw new Error("Login expired. Please log in again.");
    }
    throw new Error(data?.error || data?.message || response.statusText);
  }
  return data;
}

function initStorageUsageUi() {
  if (!window.EditorStorageUsage?.createController) return;
  storageUsageController = window.EditorStorageUsage.createController({
    planBytes: 1024 * 1024 * 1024,
    elements: {
      field: storageUsageField,
      refreshButton: storageUsageRefresh,
      status: storageUsageStatus,
      detail: storageUsageDetail,
    },
    fetchUsage: fetchStorageUsageSummary,
  });
  updateInstagramPostingAccessUi();
}

exportAllPng?.addEventListener("click", () => {
  exportAllSlides();
});

exportAllPngFloating?.addEventListener("click", () => {
  exportAllSlides();
});

exportReelVideo?.addEventListener("click", () => {
  exportReelVideoFlow();
});

postToPublicationInstagram?.addEventListener("click", () => {
  postToPublicationInstagramFlow();
});

testPostToInstagram?.addEventListener("click", () => {
  testPostToInstagramFlow();
});

cleanupInstagram?.addEventListener("click", () => {
  const ok = confirm("This will delete all Instagram temp images. Continue?");
  if (!ok) return;
  cleanupInstagramImages({ deleteAll: true }).catch(() => {});
});

coverInsetFetchButton?.addEventListener("click", async () => {
  try {
    await applyCoverInsetImageFromStory(coverInsetUrlInput?.value || "");
  } catch (error) {
    setCoverInsetStatus(error?.message || "Failed to fetch inset image", "error");
  }
});

coverInsetUrlInput?.addEventListener("keydown", async (event) => {
  if (event.key !== "Enter") return;
  event.preventDefault();
  try {
    await applyCoverInsetImageFromStory(coverInsetUrlInput?.value || "");
  } catch (error) {
    setCoverInsetStatus(error?.message || "Failed to fetch inset image", "error");
  }
});

coverInsetEnabled?.addEventListener("change", () => {
  const desired = Boolean(coverInsetEnabled.checked);
  const inset = updateCurrentArticleCoverInset((next) => {
    if (!next.image && desired) return;
    next.enabled = desired && Boolean(next.image);
    if (!next.enabled) next.mode = "off";
  });
  if (!inset) return;
  if (desired && !inset.image) {
    coverInsetEnabled.checked = false;
    setCoverInsetStatus("Load an inset image first", "error");
    return;
  }
  setCoverInsetStatus(
    inset.enabled
      ? "Inset enabled. Click inset: circle <-> image. Click outside inset to deselect."
      : "Inset disabled",
    "ok"
  );
});

coverInsetClearButton?.addEventListener("click", () => {
  const inset = updateCurrentArticleCoverInset((next) => {
    next.enabled = false;
    next.url = "";
    next.image = null;
    next.mode = "off";
    next.imgOffsetX = 0;
    next.imgOffsetY = 0;
    next.imgScale = 1;
  });
  if (!inset) return;
  if (coverInsetUrlInput) coverInsetUrlInput.value = "";
  setCoverInsetStatus("Inset image cleared", "ok");
});

let dragging = false;
let dragStartY = 0;
let dragOffsetStart = 0;

dragHandle.addEventListener("pointerdown", (event) => {
  dragging = true;
  dragStartY = event.clientY;
  const slide = getCurrentSlide();
  dragOffsetStart = slide ? slide.offsetY || 0 : 0;
  dragHandle.setPointerCapture(event.pointerId);
});

dragHandle.addEventListener("pointermove", (event) => {
  if (!dragging) return;
  const delta = (event.clientY - dragStartY) * (HEIGHT / canvas.clientHeight);
  const slide = getCurrentSlide();
  if (!slide) return;
  slide.offsetY = Math.max(-300, Math.min(300, dragOffsetStart + delta));
  offsetRange.value = slide.offsetY;
  if (offsetRangeValue) offsetRangeValue.textContent = String(Math.round(slide.offsetY));
  renderCurrent();
});

dragHandle.addEventListener("pointerup", (event) => {
  dragging = false;
  dragHandle.releasePointerCapture(event.pointerId);
});

function initLiveImageEditor() {
  if (!canvas) return;
  if (!window.HeroLiveImageEditor?.createLiveImageEditor) return;
  liveImageEditor?.destroy?.();
  liveImageEditor = window.HeroLiveImageEditor.createLiveImageEditor({
    canvas,
    width: WIDTH,
    height: HEIGHT,
    minScale: 0.2,
    maxScale: 2.4,
    isEnabled: () => isLiveHeroEditingEnabled(getCurrentArticle(), getCurrentSlide()),
    getTransform: () => getHeroTransform(),
    setTransform: ({ x, y, scale }) => {
      setCurrentHeroTransform({ x, y, scale });
    },
    onTransformChange: () => {
      renderCurrent();
    },
  });
}

function initVideoBackgroundEditor() {
  if (!canvas) return;
  let videoBackgroundApi = null;
  try {
    videoBackgroundApi = getVideoBackgroundApi();
  } catch (_) {
    return;
  }
  videoBackgroundEditor?.destroy?.();
  videoBackgroundEditor = videoBackgroundApi.createEditor({
    canvas,
    width: WIDTH,
    height: HEIGHT,
    minScale: 0.4,
    maxScale: 4,
    isEnabled: () => isLiveVideoBackgroundEditingEnabled(getCurrentSlide()),
    getSlide: () => getCurrentSlide(),
    onTransformChange: () => {
      renderCurrent();
    },
  });
}

function initCoverInsetEditor() {
  if (!canvas) return;
  let coverInsetEditorApi = null;
  try {
    coverInsetEditorApi = getCoverInsetEditorApi();
  } catch (_) {
    return;
  }
  coverInsetEditor?.destroy?.();
  coverInsetEditor = coverInsetEditorApi.createEditor({
    canvas,
    width: WIDTH,
    height: HEIGHT,
    minRadius: COVER_INSET_MIN_RADIUS,
    maxRadius: COVER_INSET_MAX_RADIUS,
    minScale: COVER_INSET_MIN_SCALE,
    maxScale: COVER_INSET_MAX_SCALE,
    isEnabled: () => isCoverInsetInteractiveEnabled(getCurrentArticle(), getCurrentSlide()),
    getInsetState: () => ensureCoverInsetState(getCurrentArticle()),
    setInsetState: (nextInset) => {
      updateCurrentArticleCoverInset((inset) => {
        Object.assign(inset, nextInset || {});
      }, { render: false });
    },
    onModeChange: (mode) => {
      if (mode === "off") {
        setCoverInsetStatus("Inset deselected", "");
      } else if (mode === "circle") {
        setCoverInsetStatus("Circle selected: drag to move, scroll to resize", "ok");
      } else if (mode === "image") {
        setCoverInsetStatus("Image selected: drag to move, scroll to zoom", "ok");
      }
    },
    onChange: () => {
      renderCurrent();
    },
  });
}

(async () => {
  const ok = await ensureEditorLogin();
  if (!ok) return;
  await refreshInstagramPostingRoleUi();

  document.fonts.ready.then(() => {
    renderCurrent();
  });

  initCarouselPolicyModal();
  initPostConfirmationModal();
  initInstagramPostProgressUi();
  initReelPreviewModal();
  initStorageUsageUi();
  initDbUI();
  initUiControls();
  initStoryFetchUI();
  initListicleFetchUI();
  initSlideBackgroundOverride();
  initLiveImageEditor();
  initVideoBackgroundEditor();
  initCoverInsetEditor();
  loadIncludeItemBodyTextSetting();
  loadSwapTitleBodyTextSetting();
  loadStoryUrlEllipsisSettings();
  loadPublicationSetting();

  Promise.all([
    loadLogo(LOGO_LIGHT_BG_URL),
    loadLogo(LOGO_DARK_BG_URL),
    loadLogo(LOGO_PV_URL),
  ]).then(([light, dark, pv]) => {
    state.logoLight = light;
    state.logoDark = dark;
    state.logoPV = pv;
    renderCurrent();
  });

    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== "sync") return;
      if (!changes.activePublication) return;
      applyPublicationTheme(changes.activePublication.newValue || "dh");
      loadModalController?.refreshInfographicsList();
    });
})();



