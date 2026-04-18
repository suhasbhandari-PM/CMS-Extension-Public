// background.js
importScripts("supabase-config.js", "shared-utils.js");

// --- Configuration ---
// OpenRouter calls are proxied via Supabase Edge Functions (no API key in the extension).
const OPENROUTER_FUNCTION_NAME = "openrouter-proxy";
const YOUR_SITE_URL = "https://prajavani2.staging.quintype.com"; // Optional but recommended
const YOUR_SITE_NAME = "Prajavani Staging"; // Optional but recommended
// Provide a published CSV URL of your Google Sheet containing the prompt in the first data row.
// The sheet should have a header row with column A = "Prompt" and optional column B = "Version".
const PROMPT_SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTko31ghsxaVAXeeKG4-Nc0c78x-6t0DHNh_z-2c5FOvko-JLMIs1GetjArdgHh2QSk7oxX0R4agQ4s/pub?output=csv";
// Set per-tab gids for DH and PV if using multiple tabs in the same sheet.
const PROMPT_SHEET_TAB_GIDS = {
    dh: "0",
    prajavani: "471618452"
};
// Optional: direct Sheets UI link (if you have the d/<SHEET_ID> URL). Leave blank to auto-derive a published HTML view from the CSV URL.
const PROMPT_SHEET_VIEW_URL = "";
// Infographic prompt sheet config (same sheet, different tabs).
const INFOGRAPHIC_PROMPT_SHEET_CSV_URL = PROMPT_SHEET_CSV_URL;
const INFOGRAPHIC_PROMPT_SHEET_TAB_GIDS = {
    dh: "298111524",
    prajavani: "826175259"
};
const INFOGRAPHIC_PROMPT_SHEET_VIEW_URL = "";
// --- End of Configuration ---

// --- Theme Configuration ---
const THEMES = {
    dh: {
        primary: '#0091ac',
        primaryDark: '#006a7e',
        headerBg: '#0091ac',
        headerText: '#ffffff',
        bodyBg: '#ffffff',
        cardBg: '#f5f5f5',
        accentBg: '#e6f7fa',
        accentBgHover: '#eef7fa',
        accentBgAlt: '#e9f2f4',
        textPrimary: '#004b5f',
        textSecondary: '#005f73',
        textLabel: '#666',
        borderAccent: '#0091ac',
        gradientStart: '#0091ac',
        gradientEnd: '#006a7e',
        shadowColor: 'rgba(0,145,172,0.25)',
        shadowColorHover: 'rgba(0,145,172,0.35)',
        fontScale: 1
    },
    prajavani: {
        primary: '#FFC314',
        primaryDark: '#B82831',
        headerBg: '#B82831',
        headerText: '#ffffff',
        bodyBg: '#ffffff',
        cardBg: '#FFF8E1',
        accentBg: '#FFF4DB',
        accentBgHover: '#FFEEB3',
        accentBgAlt: '#FFE9A0',
        textPrimary: '#8B1F29',
        textSecondary: '#A32530',
        textLabel: '#666',
        borderAccent: '#FFC314',
        gradientStart: '#FFC314',
        gradientEnd: '#B82831',
        shadowColor: 'rgba(255,195,20,0.25)',
        shadowColorHover: 'rgba(255,195,20,0.35)',
        // Increase Kannada text size by ~30%
        fontScale: 1.3
    }
};

// --- Infographic Prompts Configuration ---
const INFOGRAPHIC_PROMPTS = {
    dh: {
        language: 'English',
        instructions: 'Analyze this article and provide a structured analysis in English.'
    },
    prajavani: {
        language: 'Kannada',
        instructions: 'ಈ ಲೇಖನವನ್ನು ವಿಶ್ಲೇಷಿಸಿ ಮತ್ತು ಕನ್ನಡದಲ್ಲಿ ರಚನಾತ್ಮಕ ವಿಶ್ಲೇಷಣೆಯನ್ನು ಒದಗಿಸಿ. (Analyze this article and provide a structured analysis in Kannada. All output including summary, keyPoints, and section titles should be in Kannada language.)'
    }
};

const PV_BODY_FONT_URL =
    "https://fea.assettype.com/tpml/assets/PrajavaniTextRegular.woff2";
const PV_HEADING_FONT_URL =
    "https://fea.assettype.com/tpml/assets/PvHeadlineSemibold3.woff2";
const HOSTED_WEBAPP_ORIGIN = "https://cms-extension.pages.dev";
const HOSTED_LOGIN_PATH = "/login/";
const HOSTED_EDITOR_PATH = "/editor/";
const EXTERNAL_BRIDGE_ALLOWED_ORIGINS = new Set([
    "https://cms-extension.pages.dev"
]);
const EXTERNAL_CMS_API_ALLOWED_HOST_SUFFIXES = [
    "deccanherald.com",
    "prajavani.net",
    "prajavani.com",
    "quintype.com",
    "quintype.io"
];

// Helper function to get theme for a publication
function getTheme(publication) {
    const pub = (publication || 'dh').toLowerCase();
    return THEMES[pub] || THEMES.dh;
}

// Helper function to get infographic prompt for a publication
function getInfographicPrompt(publication) {
    const pub = (publication || 'dh').toLowerCase();
    return INFOGRAPHIC_PROMPTS[pub] || INFOGRAPHIC_PROMPTS.dh;
}

// Helper function to get UI labels for a publication
function getLabels(publication) {
    return getInfographicLabels(publication);
}

function getInfographicFontConfig(publication) {
    const usePv = (publication || 'dh').toLowerCase() === 'prajavani';
    if (usePv) {
        const fontImport =
            "@font-face{font-family:'PrajavaniTextRegular';src:url('" +
            PV_BODY_FONT_URL +
            "') format('woff2');font-weight:400;font-style:normal;font-display:swap;}" +
            "@font-face{font-family:'PvHeadlineSemibold3';src:url('" +
            PV_HEADING_FONT_URL +
            "') format('woff2');font-weight:600;font-style:normal;font-display:swap;}";
        return {
            fontImport,
            bodyFontFamily: "'PrajavaniTextRegular',serif",
            headingFontFamily: "'PvHeadlineSemibold3',serif"
        };
    }
    return {
        fontImport:
            "@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=Roboto+Slab:wght@400&display=swap');",
        bodyFontFamily: "'Roboto Slab',serif",
        headingFontFamily: "'Playfair Display',serif"
    };
}
// --- End of Theme Configuration ---
const {
    getInfographicLabels,
    getInfographicStorageKeys,
    getInstagramPostingPermissions,
    getInstagramRoleErrorMessage,
    getMissingInfographicPromptMessage,
    getMissingSeoPromptMessage,
    normalizeInstagramPostingRole,
    getPublicationKey,
    getSeoStorageKeys,
    getSupabaseConfig,
    refreshSupabaseSessionWithToken
} = self.SeoExtensionShared;

function tryUpdateUrlParam(urlString, key, value) {
    if (!urlString || !value) return urlString;
    try {
        const url = new URL(urlString);
        url.searchParams.set(key, value);
        return url.toString();
    } catch (_) {
        return urlString;
    }
}

function getPromptSheetCsvUrlForPublication(publication) {
    const base = PROMPT_SHEET_CSV_URL || "";
    const pub = getPublicationKey(publication);
    const gid = PROMPT_SHEET_TAB_GIDS[pub] || "";
    if (!gid) return base;
    let url = tryUpdateUrlParam(base, "gid", gid);
    url = tryUpdateUrlParam(url, "single", "true");
    url = tryUpdateUrlParam(url, "output", "csv");
    return url;
}

function deriveSheetViewUrlFromCsv(csvUrl) {
    if (!csvUrl) return "";
    let url = csvUrl;
    url = url.replace(/output=csv/i, "output=html");
    url = url.replace(/tqx=out:csv/i, "tqx=out:html");
    return url;
}

function getPromptSheetViewUrlForPublication(publication) {
    const base = PROMPT_SHEET_VIEW_URL || deriveSheetViewUrlFromCsv(PROMPT_SHEET_CSV_URL);
    const pub = getPublicationKey(publication);
    const gid = PROMPT_SHEET_TAB_GIDS[pub] || "";
    if (!gid) return base;
    return tryUpdateUrlParam(base, "gid", gid);
}

function getInfographicPromptSheetCsvUrlForPublication(publication) {
    const base = INFOGRAPHIC_PROMPT_SHEET_CSV_URL || "";
    const pub = getPublicationKey(publication);
    const gid = INFOGRAPHIC_PROMPT_SHEET_TAB_GIDS[pub] || "";
    if (!gid) return base;
    let url = tryUpdateUrlParam(base, "gid", gid);
    url = tryUpdateUrlParam(url, "single", "true");
    url = tryUpdateUrlParam(url, "output", "csv");
    return url;
}

function getInfographicPromptSheetViewUrlForPublication(publication) {
    const base = INFOGRAPHIC_PROMPT_SHEET_VIEW_URL || deriveSheetViewUrlFromCsv(INFOGRAPHIC_PROMPT_SHEET_CSV_URL);
    const pub = getPublicationKey(publication);
    const gid = INFOGRAPHIC_PROMPT_SHEET_TAB_GIDS[pub] || "";
    if (!gid) return base;
    return tryUpdateUrlParam(base, "gid", gid);
}

function parseCSV(text) {
    if (!text) return [];
    const rows = [];
    let row = [];
    let field = "";
    let inQuotes = false;

    for (let i = 0; i < text.length; i += 1) {
        const char = text[i];
        if (inQuotes) {
            if (char === '"') {
                if (text[i + 1] === '"') {
                    field += '"';
                    i += 1;
                } else {
                    inQuotes = false;
                }
            } else {
                field += char;
            }
            continue;
        }

        if (char === '"') {
            inQuotes = true;
            continue;
        }
        if (char === ",") {
            row.push(field);
            field = "";
            continue;
        }
        if (char === "\n") {
            row.push(field);
            rows.push(row);
            row = [];
            field = "";
            continue;
        }
        if (char === "\r") {
            continue;
        }
        field += char;
    }

    if (field.length || row.length) {
        row.push(field);
        rows.push(row);
    }
    return rows;
}

function getPromptTypeLabel(kind) {
    return kind === "infographic" ? "infographic prompt" : "SEO prompt";
}

function isGoogleLoginUrl(url) {
    const value = String(url || "");
    return /accounts\.google\.com/i.test(value) || /ServiceLogin/i.test(value);
}

function isGoogleLoginText(text) {
    const value = String(text || "");
    return /accounts\.google\.com/i.test(value) ||
        /ServiceLogin/i.test(value) ||
        /sign in to continue/i.test(value) ||
        /Google Account/i.test(value);
}

function createSheetFetchError({ kind, publication, csvUrl, response, responseText, cause }) {
    const promptType = getPromptTypeLabel(kind);
    const publicationLabel = getPublicationKey(publication) === "prajavani" ? "Prajavani" : "Deccan Herald";
    const responseUrl = response?.url || "";
    const redirectedToLogin =
        Boolean(response?.redirected) && isGoogleLoginUrl(responseUrl);
    const loginTextDetected = isGoogleLoginText(responseText);
    const fetchFailed = /failed to fetch/i.test(String(cause?.message || ""));

    if (redirectedToLogin || loginTextDetected || fetchFailed) {
        return new Error(
            `${promptType} sheet is not publicly accessible for ${publicationLabel}. ` +
            `Google redirected the published CSV URL to login or blocked anonymous access. ` +
            `Republish the sheet or make sure the published CSV URL is public.`
        );
    }

    if (response && !response.ok) {
        const status = response.status;
        return new Error(
            `${promptType} sheet fetch failed for ${publicationLabel} (${status}). ` +
            `URL: ${csvUrl}`
        );
    }

    if (cause) {
        return new Error(
            `${promptType} sheet fetch failed for ${publicationLabel}. URL: ${csvUrl}. ` +
            `Cause: ${cause.message || String(cause)}`
        );
    }

    return new Error(`${promptType} sheet fetch failed for ${publicationLabel}. URL: ${csvUrl}`);
}

async function fetchPublishedSheetCsv(csvUrl, { publication, kind }) {
    const promptType = getPromptTypeLabel(kind);
    const publicationKey = getPublicationKey(publication);
    if (!csvUrl) {
        throw new Error(`No ${promptType} CSV URL configured for ${publicationKey}.`);
    }

    console.log(`Background: Fetching ${promptType} from Google Sheet CSV...`, {
        publication: publicationKey,
        csvUrl
    });

    let response;
    try {
        response = await fetch(csvUrl, { method: "GET" });
    } catch (error) {
        console.error(`Background: ${promptType} fetch network error`, {
            publication: publicationKey,
            csvUrl,
            error: error?.message || String(error)
        });
        throw createSheetFetchError({
            kind,
            publication: publicationKey,
            csvUrl,
            cause: error
        });
    }

    const responseText = await response.text().catch(() => "");
    console.log(`Background: ${promptType} fetch response`, {
        publication: publicationKey,
        csvUrl,
        status: response.status,
        redirected: response.redirected,
        responseUrl: response.url || ""
    });

    if (!response.ok || (response.redirected && isGoogleLoginUrl(response.url)) || isGoogleLoginText(responseText)) {
        throw createSheetFetchError({
            kind,
            publication: publicationKey,
            csvUrl,
            response,
            responseText
        });
    }

    return responseText;
}

// --- Simple helpers shared with infographic flow ---

function buildAnalysisPromptFromArticle(article, publication = 'dh', promptTemplate = '') {
    const metadata = article.metadata || {};
    const content = article.content || {};
    const headline = metadata.headline || '';
    const subheadline = metadata.subheadline || 'N/A';
    const authorName = (metadata.author && metadata.author.name) || 'N/A';
    const fullText = content.fullText || '';

    const promptConfig = getInfographicPrompt(publication);
    const languageNote = publication === 'prajavani'
        ? '\n\nIMPORTANT: All output must be in Kannada language. The summary, keyPoints (titles and details), sectionTitles, and statistics labels should all be in Kannada script (ಕನ್ನಡ).'
        : '';

    const bodyTemplate = String(promptTemplate || "").trim();

    return `${promptConfig.instructions}${languageNote}

ARTICLE METADATA:
Title: ${headline}
Subtitle: ${subheadline}
Author: ${authorName}

  ARTICLE CONTENT:
  ${fullText}

${bodyTemplate}`;
}

function normalizeKeyPointsForTemplate(keyPointsRaw) {
    if (!Array.isArray(keyPointsRaw)) return [];
    return keyPointsRaw.map(point => {
        if (!point) return { title: '', detail: '' };
        if (typeof point === 'string') {
            return { title: point, detail: point };
        }
        return {
            title: point.title || '',
            detail: point.detail || ''
        };
    });
}

function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function decodeEntities(str) {
    if (!str) return '';
    return String(str)
        .replace(/&amp;/g, '&')
        .replace(/&#39;|&apos;/g, "'")
        .replace(/&quot;/g, '"')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>');
}

function normalizeForCompare(str) {
    if (!str) return '';
    return String(str)
        .toLowerCase()
        .replace(/['\"`]/g, '')
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function isRedundantPoint(point, summary, mainConcept) {
    const p = normalizeForCompare(point);
    if (!p) return true;

    const s = normalizeForCompare(summary);
    const m = normalizeForCompare(mainConcept);

    if (s && (s.includes(p) || p.includes(s))) return true;
    if (m && (m.includes(p) || p.includes(m))) return true;

    const pWords = new Set(p.split(' ').filter(w => w.length > 3));
    if (pWords.size === 0) return false;

    function overlapRatio(other) {
        if (!other) return 0;
        const oWords = new Set(other.split(' ').filter(w => w.length > 3));
        if (oWords.size === 0) return 0;
        let overlap = 0;
        pWords.forEach(w => {
            if (oWords.has(w)) overlap += 1;
        });
        return overlap / Math.min(pWords.size, oWords.size);
    }

    if (overlapRatio(s) >= 0.75) return true;
    if (overlapRatio(m) >= 0.75) return true;

    return false;
}

function simpleHash(str) {
    if (!str) return '0';
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const chr = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + chr;
        hash |= 0;
    }
    return String(hash >>> 0);
}

function buildInfographicCacheKey(article) {
    const metadata = article && article.metadata ? article.metadata : {};
    const slug = metadata.slug || '';
    if (slug) return 'infographic:' + slug;
    const title = metadata.headline || '';
    return 'infographic:' + normalizeForCompare(title).slice(0, 64);
}

function computeInfographicContentHash(article) {
    const metadata = article && article.metadata ? article.metadata : {};
    const content = article && article.content ? article.content : {};
    const key = (metadata.headline || '') + '||' +
        (metadata.subheadline || '') + '||' +
        (content.fullText || '');
    return simpleHash(key);
}

function renderStatsSection(statistics, theme, publication) {
    if (!Array.isArray(statistics) || statistics.length === 0) {
        return '';
    }

    function toLeadingTitleCase(text) {
        const source = decodeEntities(text || '');
        return source.replace(/^(\s*)([a-z])/, function(_, ws, ch) {
            return ws + ch.toUpperCase();
        });
    }

    const labels = getLabels(publication);
    const statCards = statistics
        .slice(0, 5)
        .map(stat => {
            const label = escapeHtml(toLeadingTitleCase(stat.label || ''));
            const value = escapeHtml(toLeadingTitleCase(stat.value || ''));
            return `<div class="stat-card"><div class="stat-value">${value}</div><div class="stat-label">${label}</div></div>`;
        })
        .join('');

    return `<div class="section-label stats-section">${labels.keyStatistics}</div><div class="stats-grid">${statCards}</div>`;
}

function getInfographicCollapseCopy(publication) {
    const pub = (publication || 'dh').toLowerCase();
    if (pub === 'prajavani') {
        return {
            summaryTitle: 'ಸಂಕ್ಷಿಪ್ತ ಮಾಹಿತಿ – ಪೂರ್ಣ ವಿವರಣೆಗೆ ಕ್ಲಿಕ್ ಮಾಡಿ',
            summarySubtitle: 'ಪ್ರಮುಖ ಮುಖ್ಯಾಂಶಗಳ ಸಂಕ್ಷಿಪ್ತ ಸಾರಾಂಶ',
            disclaimer: 'ಎಐ ಬಳಸಿ ಸಂಸ್ಕರಿಸಲಾಗಿದೆ. ಪಿವಿ ಡಿಜಿಟಲ್ ತಂಡ ಪರಿಶೀಲಿಸಿದೆ'
        };
    }
    return {
        summaryTitle: 'Quick summary - click for full details',
        summarySubtitle: 'Concise summary of key highlights',
        disclaimer: 'Processed with AI. Reviewed by DH Digital Team.'
    };
}

function renderInfographicCollapsibleCss({
    theme,
    publication,
    fontScale,
    headingFontFamily,
    bodyFontFamily,
    fontImport,
    contentCss,
    mobilePaddingTargets,
    mobileCss
}) {
    const mobilePaddingRules = (mobilePaddingTargets || [])
        .map(selector => `.dh-inline-infographic ${selector}{padding-left:12px;padding-right:12px}`)
        .join('');
    const isDhPublication = (publication || 'dh').toLowerCase() === 'dh';
    const borderColorA = isDhPublication ? theme.primary : theme.primaryDark;
    const borderColorB = isDhPublication ? THEMES.prajavani.primary : theme.primary;
    const expandedBorderColor = isDhPublication ? theme.primary : theme.primaryDark;

    return `${fontImport}
    .dh-inline-infographic{max-width:900px;margin:0 auto;background-color:${theme.bodyBg};border-radius:8px;box-shadow:0 2px 8px rgba(0,0,0,0.1);overflow:hidden;font-family:${bodyFontFamily};text-align:left;position:relative}
    .dh-inline-infographic .embed-header{background-color:${theme.headerBg};color:${theme.headerText};padding:18px;text-align:center}
    .dh-inline-infographic .embed-header h2{margin:0;font-family:${headingFontFamily};font-size:${15.4 * fontScale}px;line-height:1.3}
    .dh-inline-infographic .main-concept{padding:14px 18px;border-left:4px solid ${theme.borderAccent};margin:12px 18px 4px;background-color:${theme.accentBg};font-size:${14 * fontScale}px}
    .dh-inline-infographic .main-concept-title{font-weight:bold;margin-bottom:4px;text-transform:uppercase;letter-spacing:0.04em;font-size:${12 * fontScale}px;color:${theme.textSecondary}}
    .dh-inline-infographic .main-concept-text{font-size:${14 * fontScale}px;line-height:1.5}
    .dh-inline-infographic .section-label{padding:4px 18px 0;font-size:${12 * fontScale}px;text-transform:uppercase;letter-spacing:0.06em;color:${theme.textLabel}}
    .dh-inline-infographic .section-label.stats-section{padding:0 18px 0;margin-top:-10px}
    .dh-inline-infographic .stats-grid{display:flex;flex-wrap:wrap;gap:6px;padding:4px 18px 4px;background-color:${theme.bodyBg};margin-bottom:0}
    .dh-inline-infographic .stat-card{flex:1 1 calc(20% - 6px);min-width:120px;background:linear-gradient(135deg,${theme.gradientStart} 0%,${theme.gradientEnd} 100%);color:${theme.headerText};border-radius:6px;padding:8px 8px;text-align:center;box-shadow:0 2px 6px ${theme.shadowColor};transition:transform 0.2s ease,box-shadow 0.2s ease}
    .dh-inline-infographic .stat-value{font-size:${20 * fontScale}px;font-weight:700;font-family:${headingFontFamily};margin-bottom:2px;line-height:1.1}
    .dh-inline-infographic .stat-label{font-size:${9 * fontScale}px;text-transform:uppercase;letter-spacing:0.04em;opacity:0.95;line-height:1.2}
    .dh-inline-infographic .stat-card:hover{transform:translateY(-2px);box-shadow:0 4px 10px ${theme.shadowColorHover}}
    .dh-inline-infographic .inf-disclaimer{padding:0 18px 0;text-align:center;font-size:11px;color:#999;font-style:italic}
    .dh-inline-infographic .inf-collapsible{border:2px solid ${expandedBorderColor};border-radius:8px;margin:0;padding:0;display:block;overflow:hidden;background-color:${theme.bodyBg}}
    .dh-inline-infographic .inf-collapsible:not([open]){border-color:transparent;background:linear-gradient(${theme.bodyBg},${theme.bodyBg}) padding-box,linear-gradient(90deg,${borderColorA},${borderColorB},${borderColorA},${borderColorB},${borderColorA}) border-box;background-size:100% 100%,300% 300%;animation:inf-border-move 6s linear infinite}
    .dh-inline-infographic .inf-collapsible[open]{border-color:${expandedBorderColor};background:${theme.bodyBg};animation:none}
    .dh-inline-infographic .inf-summary{list-style:none;cursor:pointer;display:block;margin:0;padding:0;width:100%}
    .dh-inline-infographic .inf-summary::-webkit-details-marker{display:none}
    .dh-inline-infographic .inf-summary::marker{content:""}
    .dh-inline-infographic .inf-collapsed-card{display:flex;align-items:stretch;justify-content:flex-start;gap:0;padding:0;background:linear-gradient(135deg,${theme.accentBg} 0%,${theme.cardBg} 100%);border-bottom:1px solid rgba(0,0,0,0.06)}
    .dh-inline-infographic .inf-collapsed-title{font-family:${headingFontFamily};font-size:${15.4 * fontScale}px;color:${theme.textPrimary};letter-spacing:0.03em;text-transform:uppercase;margin:0 0 4px}
    .dh-inline-infographic .inf-collapsed-subtitle{font-family:${bodyFontFamily};font-size:${11.2 * fontScale}px;color:#4b4b4b}
    .dh-inline-infographic .inf-collapsed-text{min-width:0;flex:1 1 auto;padding:14px 18px}
    .dh-inline-infographic .inf-collapsed-title,.dh-inline-infographic .inf-collapsed-subtitle{overflow-wrap:anywhere}
    .dh-inline-infographic .inf-toggle-shell{flex:0 0 58px;min-width:58px;display:flex;align-items:center;justify-content:center;background-color:${theme.accentBg};border-left:1px solid ${theme.borderAccent}}
    .dh-inline-infographic .inf-collapsed-btn{background-color:transparent;color:${theme.textPrimary};padding:0;border-radius:0;font-size:16px;line-height:1;letter-spacing:0.02em;flex:1 1 auto;text-align:center;min-width:0;display:inline-flex;align-items:center;justify-content:center;transition:background-color 0.2s ease,transform 0.2s ease}
    .dh-inline-infographic .inf-less{display:none}
    .dh-inline-infographic details[open] .inf-more{display:none}
    .dh-inline-infographic details[open] .inf-less{display:inline}
    .dh-inline-infographic .inf-body{padding-bottom:4px}
    .dh-inline-infographic .inf-summary:focus-visible{outline:3px solid ${theme.borderAccent};outline-offset:-3px}
    .dh-inline-infographic .inf-arrow{width:14px;height:14px;display:block;stroke:currentColor;stroke-width:2.2;fill:none;stroke-linecap:round;stroke-linejoin:round;transform-origin:50% 50%;transition:transform 0.3s ease,filter 0.3s ease,stroke-width 0.3s ease,width 0.3s ease,height 0.3s ease}
    .dh-inline-infographic .inf-summary:hover .inf-collapsed-card{background:linear-gradient(135deg,${theme.accentBgHover} 0%,${theme.accentBg} 100%)}
    .dh-inline-infographic .inf-summary:hover .inf-toggle-shell{background-color:${theme.accentBgAlt}}
    .dh-inline-infographic .inf-summary:hover .inf-arrow{transform:translateY(2px)}
    .dh-inline-infographic .inf-header-toggle{display:none}
    .dh-inline-infographic .inf-summary .embed-header{display:none}
    .dh-inline-infographic details[open] .inf-collapsed-card{display:none}
    .dh-inline-infographic details[open] .inf-summary{display:grid;grid-template-columns:minmax(0,1fr) 58px;align-items:stretch;margin:0;padding:0}
    .dh-inline-infographic details[open] .inf-summary .embed-header{display:block;grid-column:1;grid-row:1;padding-right:18px}
    .dh-inline-infographic details[open] .inf-header-toggle{display:inline-flex;grid-column:2;grid-row:1;position:static;z-index:5;align-self:stretch;width:58px;height:auto;min-height:100%;align-items:center;justify-content:center;border-radius:0;background-color:${theme.headerBg};border-left:2px solid ${theme.borderAccent};color:${theme.headerText};box-shadow:inset 0 0 0 1px rgba(255,255,255,0.1);transition:all 0.3s ease}
    .dh-inline-infographic details[open] .inf-header-toggle:hover{background-color:${theme.primaryDark};border-left-color:${theme.primary};box-shadow:inset 0 0 0 1px rgba(255,255,255,0.2)}
    .dh-inline-infographic details[open] .inf-header-toggle .inf-arrow{transform:rotate(180deg);width:16px;height:16px;stroke-width:2.5;filter:drop-shadow(0 1px 2px rgba(0,0,0,0.15))}
    .dh-inline-infographic details[open] .inf-header-toggle:hover .inf-arrow{transform:rotate(180deg) translateY(2px)}
    ${contentCss}
    @keyframes inf-border-move{0%{background-position:0 0,0% 50%}100%{background-position:0 0,100% 50%}}
    @media (max-width:700px){
      .dh-inline-infographic .main-concept{margin-left:12px;margin-right:12px;padding-left:12px;padding-right:12px}
      .dh-inline-infographic .section-label,.dh-inline-infographic .section-label.stats-section,.dh-inline-infographic .stats-grid,.dh-inline-infographic .inf-disclaimer{padding-left:12px;padding-right:12px}
      .dh-inline-infographic .stat-card{flex:1 1 calc(33.333% - 6px);min-width:100px}
      .dh-inline-infographic .inf-collapsed-card{gap:0;padding:0}
      .dh-inline-infographic .inf-collapsed-text{padding:12px}
      .dh-inline-infographic .inf-collapsed-title{font-size:${13.8 * fontScale}px}
      .dh-inline-infographic .inf-collapsed-subtitle{font-size:${10.4 * fontScale}px}
      .dh-inline-infographic .inf-toggle-shell{flex-basis:50px;min-width:50px}
      .dh-inline-infographic details[open] .inf-summary{grid-template-columns:minmax(0,1fr) 50px}
      .dh-inline-infographic details[open] .inf-summary .embed-header{padding-right:12px}
      .dh-inline-infographic details[open] .inf-header-toggle{width:50px}
      ${mobilePaddingRules}
      ${mobileCss || ''}
    }`;
}

function renderCollapsibleTemplateForExtension({
    title,
    tagline,
    sectionLabel,
    sectionContent,
    statsSection,
    labels,
    theme,
    publication,
    fontScale,
    fontImport,
    bodyFontFamily,
    headingFontFamily,
    contentCss,
    mobilePaddingTargets,
    mobileCss
}) {
    const copy = getInfographicCollapseCopy(publication);
    const arrowSvg = `<svg class="inf-arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 6 L8 11 L13 6"/></svg>`;
    const style = renderInfographicCollapsibleCss({
        theme,
        publication,
        fontScale,
        headingFontFamily,
        bodyFontFamily,
        fontImport,
        contentCss,
        mobilePaddingTargets,
        mobileCss
    });
    const bodyHtml = `<div class="main-concept"><div class="main-concept-title">${labels.inOneLine}</div><div class="main-concept-text">${tagline}</div></div><div class="section-label">${sectionLabel}</div>${sectionContent}${statsSection}<div class="inf-disclaimer">${escapeHtml(copy.disclaimer)}</div>`;
    return `<div class="dh-inline-infographic"><style>${style}</style><details class="inf-collapsible"><summary class="inf-summary"><div class="inf-collapsed-card"><div class="inf-collapsed-text"><div class="inf-collapsed-title">${escapeHtml(copy.summaryTitle)}</div><div class="inf-collapsed-subtitle">${escapeHtml(copy.summarySubtitle)}</div></div><div class="inf-toggle-shell"><span class="inf-collapsed-btn"><span class="inf-more">${arrowSvg}</span><span class="inf-less">${arrowSvg}</span></span></div></div><div class="embed-header"><h2>${title}</h2></div><span class="inf-header-toggle">${arrowSvg}</span></summary><div class="inf-body">${bodyHtml}</div></details></div>`;
}

function renderExplainerTemplateForExtension(article, analysis, theme, publication) {
    const title = escapeHtml(decodeEntities(article.metadata?.headline || ''));
    const rawSummary = decodeEntities(analysis.summary || '');
    const tagline = escapeHtml(rawSummary);
    const labels = getLabels(publication);
    const fontScale = theme.fontScale || 1;
    const statsSection = renderStatsSection(analysis.statistics, theme, publication);
    const { fontImport, bodyFontFamily, headingFontFamily } =
        getInfographicFontConfig(publication);

    const keyPoints = normalizeKeyPointsForTemplate(analysis.keyPoints).slice(0, 6);

    const cards = keyPoints.map(point => {
        const rawTitle = decodeEntities(point.title || '').trim();
        const rawDetail = decodeEntities(point.detail || '').trim();
        const titleSource = rawTitle || rawDetail;
        const firstSentence = (titleSource || '').split(/[.!?]/)[0];
        const titleText = firstSentence || titleSource || '';
        const titleEsc = escapeHtml(titleText);
        const bodyEsc = escapeHtml(rawDetail || rawTitle || '');
        return `<div class="key-point-card"><div class="key-point-title">&#8226; ${titleEsc}</div><div class="key-point-body">${bodyEsc}</div></div>`;
    }).join('');

    const contentCss = `.dh-inline-infographic .key-points-grid{display:flex;flex-wrap:wrap;padding:8px 18px 6px;gap:12px;background-color:${theme.bodyBg};margin:0 0 18px}.dh-inline-infographic .key-point-card{flex:1 1 calc(33.333% - 16px);min-width:220px;background-color:${theme.cardBg};border-radius:8px;padding:12px;font-size:${14 * fontScale}px;line-height:1.4;box-shadow:0 1px 4px rgba(0,0,0,0.06);transition:transform 0.2s ease,box-shadow 0.2s ease}.dh-inline-infographic .key-point-title{font-weight:600;margin-bottom:4px;color:${theme.textPrimary};font-size:${14 * fontScale}px}.dh-inline-infographic .key-point-body{font-size:${13 * fontScale}px;line-height:1.5}.dh-inline-infographic .key-point-card:hover{transform:translateY(-2px);box-shadow:0 2px 6px rgba(0,0,0,0.12)}`;
    const mobileCss = `.dh-inline-infographic .key-point-card{flex:1 1 100%}`;
    const sectionContent = `<div class="key-points-grid">${cards}</div>`;

    return renderCollapsibleTemplateForExtension({
        title,
        tagline,
        sectionLabel: labels.keyPoints,
        sectionContent,
        statsSection,
        labels,
        theme,
        publication,
        fontScale,
        fontImport,
        bodyFontFamily,
        headingFontFamily,
        contentCss,
        mobilePaddingTargets: ['.key-points-grid'],
        mobileCss
    });
}

function renderComparisonTemplateForExtension(article, analysis, theme, publication) {
    const title = escapeHtml(decodeEntities(article.metadata?.headline || ''));
    const tagline = escapeHtml(decodeEntities(analysis.summary || ''));
    const keyPoints = normalizeKeyPointsForTemplate(analysis.keyPoints).slice(0, 8);
    const titlesRaw = Array.isArray(analysis.sectionTitles) ? analysis.sectionTitles : [];
    const leftHeading = escapeHtml(decodeEntities(titlesRaw[0] || 'Side 1'));
    const rightHeading = escapeHtml(decodeEntities(titlesRaw[1] || 'Side 2'));
    const statsSection = renderStatsSection(analysis.statistics, theme, publication);
    const labels = getLabels(publication);
    const fontScale = theme.fontScale || 1;
    const { fontImport, bodyFontFamily, headingFontFamily } =
        getInfographicFontConfig(publication);

    const left = [];
    const right = [];
    keyPoints.forEach((point, index) => (index % 2 === 0 ? left : right).push(point));

    function renderColumn(heading, points) {
        const items = points.map(point => {
            const rawTitle = decodeEntities(point.title || '').trim();
            const rawDetail = decodeEntities(point.detail || '').trim();
            const titleSource = rawTitle || rawDetail;
            const firstSentence = (titleSource || '').split(/[.!?]/)[0];
            const titleText = firstSentence || titleSource || '';
            const titleEsc = escapeHtml(titleText);
            const bodyEsc = escapeHtml(rawDetail || rawTitle || '');
            return `<div class="comparison-point"><div class="comparison-point-title">&#8226; ${titleEsc}</div><div class="comparison-point-body">${bodyEsc}</div></div>`;
        }).join('');
        return `<div class="comparison-column"><div class="comparison-column-header">${heading}</div>${items}</div>`;
    }

    const sectionContent = `<div class="comparison-grid">${renderColumn(leftHeading, left)}${renderColumn(rightHeading, right)}</div>`;
    const contentCss = `.dh-inline-infographic .comparison-grid{display:flex;gap:16px;padding:10px 18px 18px;background-color:${theme.bodyBg};margin-bottom:18px}.dh-inline-infographic .comparison-column{flex:1 1 0;background-color:${theme.cardBg};border-radius:8px;padding:12px;box-shadow:0 1px 4px rgba(0,0,0,0.06);transition:transform 0.2s ease,box-shadow 0.2s ease}.dh-inline-infographic .comparison-column-header{font-weight:700;font-size:${14 * fontScale}px;color:${theme.textPrimary};margin-bottom:6px}.dh-inline-infographic .comparison-point{padding-top:4px;padding-bottom:4px;border-radius:6px;transition:background-color 0.2s ease}.dh-inline-infographic .comparison-point-title{font-weight:600;font-size:${13 * fontScale}px;color:${theme.textPrimary};margin-bottom:2px}.dh-inline-infographic .comparison-point-body{font-size:${13 * fontScale}px;line-height:1.5}.dh-inline-infographic .comparison-column:hover{transform:translateY(-2px);box-shadow:0 2px 6px rgba(0,0,0,0.12)}.dh-inline-infographic .comparison-point:hover{background-color:${theme.accentBgAlt}}`;
    const mobileCss = `.dh-inline-infographic .comparison-grid{flex-direction:column}`;

    return renderCollapsibleTemplateForExtension({
        title,
        tagline,
        sectionLabel: labels.keyDifferences,
        sectionContent,
        statsSection,
        labels,
        theme,
        publication,
        fontScale,
        fontImport,
        bodyFontFamily,
        headingFontFamily,
        contentCss,
        mobilePaddingTargets: ['.comparison-grid'],
        mobileCss
    });
}

function renderTimelineTemplateForExtension(article, analysis, theme, publication) {
    const title = escapeHtml(decodeEntities(article.metadata?.headline || ''));
    const tagline = escapeHtml(decodeEntities(analysis.summary || ''));
    const keyPoints = normalizeKeyPointsForTemplate(analysis.keyPoints).slice(0, 8);
    const statsSection = renderStatsSection(analysis.statistics, theme, publication);
    const labels = getLabels(publication);
    const fontScale = theme.fontScale || 1;
    const { fontImport, bodyFontFamily, headingFontFamily } =
        getInfographicFontConfig(publication);

    const items = keyPoints.map((point, index) => {
        const rawTitle = decodeEntities(point.title || '').trim();
        const rawDetail = decodeEntities(point.detail || '').trim();
        const titleSource = rawTitle || rawDetail;
        const firstSentence = (titleSource || '').split(/[.!?]/)[0];
        const titleText = firstSentence || titleSource || '';
        const titleEsc = escapeHtml(titleText);
        const bodyEsc = escapeHtml(rawDetail || rawTitle || '');
        return `<div class="timeline-item"><div class="timeline-marker"><div class="timeline-dot">${index + 1}</div><div class="timeline-line"></div></div><div class="timeline-content"><div class="timeline-title">${titleEsc}</div><div class="timeline-body">${bodyEsc}</div></div></div>`;
    }).join('');

    const sectionContent = `<div class="timeline-list">${items}</div>`;
    const contentCss = `.dh-inline-infographic .timeline-list{position:relative;padding:10px 18px 18px;background-color:${theme.bodyBg};margin-bottom:18px}.dh-inline-infographic .timeline-item{display:flex;margin-top:10px}.dh-inline-infographic .timeline-marker{position:relative;width:40px;display:flex;flex-direction:column;align-items:center;margin-right:8px}.dh-inline-infographic .timeline-dot{width:22px;height:22px;border-radius:50%;background-color:${theme.primary};color:${theme.headerText};display:flex;align-items:center;justify-content:center;font-size:${11 * fontScale}px;font-weight:600;margin-top:0;box-shadow:0 0 0 3px ${theme.shadowColor}}.dh-inline-infographic .timeline-line{flex:1;width:2px;background:linear-gradient(to bottom,${theme.primary},${theme.shadowColor});margin-top:4px}.dh-inline-infographic .timeline-content{flex:1;background-color:${theme.cardBg};border-radius:8px;padding:10px 12px;box-shadow:0 1px 4px rgba(0,0,0,0.06);transition:transform 0.2s ease,box-shadow 0.2s ease,background-color 0.2s ease}.dh-inline-infographic .timeline-title{font-weight:600;font-size:${14 * fontScale}px;color:${theme.textPrimary};margin-bottom:4px}.dh-inline-infographic .timeline-body{font-size:${13 * fontScale}px;line-height:1.5}.dh-inline-infographic .timeline-item:hover .timeline-content{background-color:${theme.accentBgHover};transform:translateY(-2px);box-shadow:0 2px 6px rgba(0,0,0,0.12)}`;

    return renderCollapsibleTemplateForExtension({
        title,
        tagline,
        sectionLabel: labels.timeline,
        sectionContent,
        statsSection,
        labels,
        theme,
        publication,
        fontScale,
        fontImport,
        bodyFontFamily,
        headingFontFamily,
        contentCss,
        mobilePaddingTargets: ['.timeline-list'],
        mobileCss: ''
    });
}

function renderHowToTemplateForExtension(article, analysis, theme, publication) {
    const title = escapeHtml(decodeEntities(article.metadata?.headline || ''));
    const tagline = escapeHtml(decodeEntities(analysis.summary || ''));
    const keyPoints = normalizeKeyPointsForTemplate(analysis.keyPoints).slice(0, 8);
    const statsSection = renderStatsSection(analysis.statistics, theme, publication);
    const labels = getLabels(publication);
    const fontScale = theme.fontScale || 1;
    const { fontImport, bodyFontFamily, headingFontFamily } =
        getInfographicFontConfig(publication);

    const steps = keyPoints.map((point, index) => {
        const rawTitle = decodeEntities(point.title || '').trim();
        const rawDetail = decodeEntities(point.detail || '').trim();
        const titleSource = rawTitle || rawDetail;
        const firstSentence = (titleSource || '').split(/[.!?]/)[0];
        const titleText = firstSentence || titleSource || '';
        const titleEsc = escapeHtml(titleText);
        const bodyEsc = escapeHtml(rawDetail || rawTitle || '');
        return `<div class="step-card"><div class="step-badge">${index + 1}</div><div class="step-content"><div class="step-title">${titleEsc}</div><div class="step-body">${bodyEsc}</div></div></div>`;
    }).join('');

    const sectionContent = `<div class="steps-list">${steps}</div>`;
    const contentCss = `.dh-inline-infographic .steps-list{padding:10px 18px 18px;background-color:${theme.bodyBg};margin-bottom:18px}.dh-inline-infographic .step-card{display:flex;align-items:flex-start;background-color:${theme.cardBg};border-radius:8px;padding:10px 12px;margin-top:10px;box-shadow:0 1px 4px rgba(0,0,0,0.06);transition:transform 0.2s ease,box-shadow 0.2s ease,background-color 0.2s ease}.dh-inline-infographic .step-badge{width:26px;height:26px;border-radius:50%;background-color:${theme.primary};color:${theme.headerText};display:flex;align-items:center;justify-content:center;font-size:${13 * fontScale}px;font-weight:600;margin-right:10px}.dh-inline-infographic .step-title{font-weight:600;font-size:${14 * fontScale}px;color:${theme.textPrimary};margin-bottom:4px}.dh-inline-infographic .step-body{font-size:${13 * fontScale}px;line-height:1.5}.dh-inline-infographic .step-card:hover{background-color:${theme.accentBgHover};transform:translateY(-2px);box-shadow:0 2px 6px rgba(0,0,0,0.12)}`;

    return renderCollapsibleTemplateForExtension({
        title,
        tagline,
        sectionLabel: labels.stepByStep,
        sectionContent,
        statsSection,
        labels,
        theme,
        publication,
        fontScale,
        fontImport,
        bodyFontFamily,
        headingFontFamily,
        contentCss,
        mobilePaddingTargets: ['.steps-list'],
        mobileCss: ''
    });
}

function renderBriefTemplateForExtension(article, analysis, theme, publication) {
    const title = escapeHtml(decodeEntities(article.metadata?.headline || ''));
    const tagline = escapeHtml(decodeEntities(analysis.summary || ''));
    const keyPoints = normalizeKeyPointsForTemplate(analysis.keyPoints).slice(0, 6);
    const statsSection = renderStatsSection(analysis.statistics, theme, publication);
    const labels = getLabels(publication);
    const fontScale = theme.fontScale || 1;
    const { fontImport, bodyFontFamily, headingFontFamily } =
        getInfographicFontConfig(publication);

    const cards = keyPoints.map(point => {
        const rawTitle = decodeEntities(point.title || '').trim();
        const rawDetail = decodeEntities(point.detail || '').trim();
        const titleSource = rawTitle || rawDetail;
        const firstSentence = (titleSource || '').split(/[.!?]/)[0];
        const titleText = firstSentence || titleSource || '';
        const titleEsc = escapeHtml(titleText);
        const bodyEsc = escapeHtml(rawDetail || rawTitle || '');
        return `<div class="brief-card"><div class="brief-title">&#8226; ${titleEsc}</div><div class="brief-body">${bodyEsc}</div></div>`;
    }).join('');

    const sectionContent = `<div class="brief-grid">${cards}</div>`;
    const contentCss = `.dh-inline-infographic .brief-grid{display:flex;flex-wrap:wrap;gap:10px;padding:8px 18px 18px;background-color:${theme.bodyBg};margin-bottom:18px}.dh-inline-infographic .brief-card{flex:1 1 calc(50% - 10px);min-width:220px;background-color:${theme.cardBg};border-radius:8px;padding:10px 12px;font-size:${13 * fontScale}px;line-height:1.5;box-shadow:0 1px 4px rgba(0,0,0,0.06);transition:transform 0.2s ease,box-shadow 0.2s ease,background-color 0.2s ease}.dh-inline-infographic .brief-title{font-weight:600;font-size:${13 * fontScale}px;color:${theme.textPrimary};margin-bottom:4px}.dh-inline-infographic .brief-body{font-size:${13 * fontScale}px}.dh-inline-infographic .brief-card:hover{background-color:${theme.accentBgHover};transform:translateY(-2px);box-shadow:0 2px 6px rgba(0,0,0,0.12)}`;
    const mobileCss = `.dh-inline-infographic .brief-card{flex:1 1 100%}`;

    return renderCollapsibleTemplateForExtension({
        title,
        tagline,
        sectionLabel: labels.keyFacts,
        sectionContent,
        statsSection,
        labels,
        theme,
        publication,
        fontScale,
        fontImport,
        bodyFontFamily,
        headingFontFamily,
        contentCss,
        mobilePaddingTargets: ['.brief-grid'],
        mobileCss
    });
}

function renderGeneralTemplateForExtension(article, analysis, theme, publication) {
    const title = escapeHtml(decodeEntities(article.metadata?.headline || ''));
    const tagline = escapeHtml(decodeEntities(analysis.summary || ''));
    const keyPoints = normalizeKeyPointsForTemplate(analysis.keyPoints).slice(0, 7);
    const statsSection = renderStatsSection(analysis.statistics, theme, publication);
    const labels = getLabels(publication);
    const fontScale = theme.fontScale || 1;
    const { fontImport, bodyFontFamily, headingFontFamily } =
        getInfographicFontConfig(publication);

    const cards = keyPoints.map(point => {
        const rawTitle = decodeEntities(point.title || '').trim();
        const rawDetail = decodeEntities(point.detail || '').trim();
        const titleSource = rawTitle || rawDetail;
        const firstSentence = (titleSource || '').split(/[.!?]/)[0];
        const titleText = firstSentence || titleSource || '';
        const titleEsc = escapeHtml(titleText);
        const bodyEsc = escapeHtml(rawDetail || rawTitle || '');
        return `<div class="general-card"><div class="general-title">&#8226; ${titleEsc}</div><div class="general-body">${bodyEsc}</div></div>`;
    }).join('');

    const sectionContent = `<div class="general-grid">${cards}</div>`;
    const contentCss = `.dh-inline-infographic .general-grid{display:flex;flex-wrap:wrap;gap:12px;padding:8px 18px 18px;background-color:${theme.bodyBg};margin-bottom:18px}.dh-inline-infographic .general-card{flex:1 1 calc(33.333% - 12px);min-width:220px;background-color:${theme.cardBg};border-radius:8px;padding:10px 12px;font-size:${13 * fontScale}px;line-height:1.5;box-shadow:0 1px 4px rgba(0,0,0,0.06);transition:transform 0.2s ease,box-shadow 0.2s ease,background-color 0.2s ease}.dh-inline-infographic .general-title{font-weight:600;font-size:${13 * fontScale}px;color:${theme.textPrimary};margin-bottom:4px}.dh-inline-infographic .general-body{font-size:${13 * fontScale}px}.dh-inline-infographic .general-card:hover{background-color:${theme.accentBgHover};transform:translateY(-2px);box-shadow:0 2px 6px rgba(0,0,0,0.12)}`;
    const mobileCss = `.dh-inline-infographic .general-card{flex:1 1 100%}`;

    return renderCollapsibleTemplateForExtension({
        title,
        tagline,
        sectionLabel: labels.keyHighlights,
        sectionContent,
        statsSection,
        labels,
        theme,
        publication,
        fontScale,
        fontImport,
        bodyFontFamily,
        headingFontFamily,
        contentCss,
        mobilePaddingTargets: ['.general-grid'],
        mobileCss
    });
}
function renderTemplateForTypeExtension(article, analysis, publication = 'dh') {
    const type = (analysis.articleType || 'general').toLowerCase();
    const keyPoints = Array.isArray(analysis.keyPoints) ? analysis.keyPoints : [];
    const hasEnoughPoints = keyPoints.length >= 3;

    // Get theme for the publication
    const theme = getTheme(publication);

    if (!hasEnoughPoints) {
        return renderExplainerTemplateForExtension(article, analysis, theme, publication);
    }

    if (type === 'comparison') {
        return renderComparisonTemplateForExtension(article, analysis, theme, publication);
    }
    if (type === 'timeline') {
        return renderTimelineTemplateForExtension(article, analysis, theme, publication);
    }
    if (type === 'howto') {
        return renderHowToTemplateForExtension(article, analysis, theme, publication);
    }
    if (type === 'brief') {
        return renderBriefTemplateForExtension(article, analysis, theme, publication);
    }
    if (type === 'general') {
        return renderGeneralTemplateForExtension(article, analysis, theme, publication);
    }
    // Default to explainer
    return renderExplainerTemplateForExtension(article, analysis, theme, publication);
}

function buildSampleAnalysisForType(type) {
    const t = (type || 'general').toLowerCase();
    return {
        articleType: t,
        summary: 'Sample one-line summary for this ' + t + ' infographic.',
        keyPoints: [
            { title: 'Point one', detail: 'Short explanation for the first point.' },
            { title: 'Point two', detail: 'Short explanation for the second point.' },
            { title: 'Point three', detail: 'Short explanation for the third point.' },
            { title: 'Point four', detail: 'Short explanation for the fourth point.' }
        ],
        sectionTitles: ['Section A', 'Section B', 'Section C'],
        statistics: [
            { label: 'Sample stat', value: '45%', type: 'percentage' }
        ]
    };
}

async function generateInfographicFromArticle(article) {
    // Fetch active publication setting
    let publication = 'dh';
    try {
        const result = await chrome.storage.sync.get(['activePublication']);
        publication = result.activePublication || 'dh';
    } catch (e) {
        // Default to 'dh' on error
        publication = 'dh';
    }

    const infKeys = getInfographicStorageKeys(publication);
    const stored = await chrome.storage.sync.get([
        infKeys.prompt,
        infKeys.version,
        infKeys.model,
        "infPrompt",
        "infPromptVersion",
        "infModel",
        "seoModel"
    ]).catch(() => ({}));

    const promptTemplate = String(stored?.[infKeys.prompt] || stored?.infPrompt || "").trim();
    if (!promptTemplate) {
        throw new Error(getMissingInfographicPromptMessage(publication));
    }
    const promptVersion = stored?.[infKeys.version] || stored?.infPromptVersion || "unspecified";
    const model = stored?.[infKeys.model] || stored?.infModel || stored?.seoModel || "openai/gpt-4o";

    const prompt = buildAnalysisPromptFromArticle(article, publication, promptTemplate);
    const analysisResponse = await callOpenRouter(prompt, {
        parseJson: true,
        feature: "infographic-analysis",
        publication,
        modelOverride: model
    });
    if (!analysisResponse || typeof analysisResponse !== 'object') {
        throw new Error('Invalid analysis response from LLM');
    }
    const html = renderTemplateForTypeExtension(article, analysisResponse, publication);
    return { html, analysis: analysisResponse, promptVersion, model };
}

async function getStoredSessionForLogin() {
    try {
        const stored = await chrome.storage.local.get("supabase_session").catch(() => ({}));
        return stored?.supabase_session || null;
    } catch (_) {
        return null;
  }
}

async function fetchInstagramPostingRoleForCurrentUser() {
    const { url, key, ok } = getSupabaseConfig();
    if (!ok) throw new Error("Missing Supabase config");

    let session = await getStoredSessionForLogin();
    let token = session?.access_token || "";
    if (!token && session?.refresh_token) {
        session = await refreshSupabaseSession(session, { url, key });
        token = session?.access_token || "";
    }

    const userId = String(session?.user?.id || "");
    if (!token || !userId) {
        throw new Error("Login required");
    }

    const roleUrl = `${url}/rest/v1/user_roles?select=role&user_id=eq.${encodeURIComponent(userId)}&limit=1`;
    let response = await fetch(roleUrl, {
        method: "GET",
        headers: {
            apikey: key,
            Authorization: `Bearer ${token}`
        }
    });

    if ((response.status === 401 || response.status === 403) && session?.refresh_token) {
        session = await refreshSupabaseSession(session, { url, key });
        token = session?.access_token || "";
        response = token ? await fetch(roleUrl, {
            method: "GET",
            headers: {
                apikey: key,
                Authorization: `Bearer ${token}`
            }
        }) : response;
    }

    const rows = await response.json().catch(() => []);
    if (!response.ok) {
        const message = Array.isArray(rows) ? "" : rows?.message || rows?.error || "";
        throw new Error(message || `Failed to load Instagram role (${response.status})`);
    }

    return normalizeInstagramPostingRole(Array.isArray(rows) ? rows?.[0]?.role : "");
}

async function ensureInstagramPostingAllowedForCurrentUser(target, publication) {
    const role = await fetchInstagramPostingRoleForCurrentUser();
    const pub = getPublicationKey(publication);
    const permissions = getInstagramPostingPermissions(role, pub);
    if (String(target || "").toLowerCase() === "testing") {
        if (permissions.canTest) {
            return role;
        }
        throw new Error(getInstagramRoleErrorMessage(role, pub, "testing"));
    }
    if (permissions.canLive && permissions.canPostToPublication) {
        return role;
    }
    throw new Error(getInstagramRoleErrorMessage(role, pub, pub));
}

async function ensureLoggedInForAction(actionName, sendResponse) {
    const session = await getStoredSessionForLogin();
    if (session && session.access_token) return true;
    try {
        const loginUrl = await openHostedLoginTab({ reason: actionName || "" });
        sendResponse({
            success: false,
            error: "Login required",
            action: actionName || "",
            loginUrl
        });
        return false;
    } catch (_) {
        try {
            await chrome.action.openPopup();
        } catch (_) {}
    }
    sendResponse({ success: false, error: "Login required", action: actionName || "" });
    return false;
}

function normalizeHostedPublication(value) {
    return getPublicationKey(value);
}

function toEditorNextPath(publication) {
    return `${HOSTED_EDITOR_PATH}?publication=${normalizeHostedPublication(publication)}`;
}

async function resolveHostedPublication(preferredPublication) {
    const normalized = String(preferredPublication || "").trim().toLowerCase();
    if (normalized === "dh" || normalized === "prajavani") {
        return normalizeHostedPublication(normalized);
    }
    return getActivePublication().catch(() => "dh");
}

async function buildHostedLoginUrl(options = {}) {
    const publication = await resolveHostedPublication(options?.publication);
    const reason = String(options?.reason || "").trim();
    const nextPath = String(options?.nextPath || "").trim() || toEditorNextPath(publication);
    const syncLogout = options?.syncLogout === true;
    const safeNextPath = nextPath.startsWith("/") ? nextPath : toEditorNextPath(publication);

    const url = new URL(HOSTED_LOGIN_PATH, HOSTED_WEBAPP_ORIGIN);
    url.searchParams.set("source", "extension");
    url.searchParams.set("bridge", "1");
    url.searchParams.set("extId", chrome.runtime.id);
    url.searchParams.set("publication", publication);
    url.searchParams.set("next", safeNextPath);
    if (reason) {
        url.searchParams.set("reason", reason);
    }
    if (syncLogout) {
        url.searchParams.set("syncLogout", "1");
    }

    return url.toString();
}

async function openHostedLoginTab(options = {}) {
    const loginUrl = await buildHostedLoginUrl(options);
    await chrome.tabs.create({ url: loginUrl });
    return loginUrl;
}

function isHostedEditorUrl(urlString) {
    const raw = String(urlString || "").trim();
    if (!raw) return false;
    try {
        const parsed = new URL(raw);
        const origin = parsed.origin || "";
        const isAllowedOrigin =
            origin === HOSTED_WEBAPP_ORIGIN ||
            origin === "http://localhost" ||
            origin === "http://127.0.0.1";
        if (!isAllowedOrigin) return false;
        const pathname = String(parsed.pathname || "");
        return pathname === "/editor" || pathname.startsWith("/editor/");
    } catch (_) {
        return false;
    }
}

function withPublicationQuery(urlString, publication) {
    const pub = getPublicationKey(publication);
    const parsed = new URL(urlString);
    parsed.searchParams.set("publication", pub);
    return parsed.toString();
}

async function syncPublicationToHostedEditorTabs(publication) {
    const normalizedPublication = getPublicationKey(publication);
    const tabs = await chrome.tabs.query({});
    const targets = tabs.filter((tab) => isHostedEditorUrl(tab?.url));
    let updated = 0;

    for (const tab of targets) {
        const tabId = Number(tab?.id || 0);
        if (!tabId || !tab?.url) continue;
        const nextUrl = withPublicationQuery(tab.url, normalizedPublication);
        if (nextUrl === tab.url) continue;
        await chrome.tabs.update(tabId, { url: nextUrl });
        updated += 1;
    }

    return { publication: normalizedPublication, updatedTabs: updated };
}

async function syncHostedWebappLogout(options = {}) {
    const loginUrl = await buildHostedLoginUrl({
        publication: options?.publication,
        reason: options?.reason || "extension-logout",
        nextPath: HOSTED_LOGIN_PATH,
        syncLogout: true
    });

    const tab = await chrome.tabs.create({
        url: loginUrl,
        active: false
    });
    const tabId = Number(tab?.id || 0);
    if (!tabId) {
        return { success: true, loginUrl };
    }

    await new Promise((resolve) => {
        let settled = false;
        let closeTimer = null;

        const finish = () => {
            if (settled) return;
            settled = true;
            try {
                chrome.tabs.onUpdated.removeListener(onUpdated);
            } catch (_) {}
            if (closeTimer) clearTimeout(closeTimer);
            chrome.tabs.remove(tabId).catch(() => {}).finally(resolve);
        };

        const onUpdated = (updatedTabId, changeInfo) => {
            if (updatedTabId !== tabId) return;
            if (changeInfo?.status !== "complete") return;
            closeTimer = setTimeout(finish, 1000);
        };

        chrome.tabs.onUpdated.addListener(onUpdated);
        setTimeout(finish, 12000);
    });

    return { success: true, loginUrl };
}

function getSenderOrigin(sender) {
    const rawUrl = String(sender?.url || "").trim();
    if (!rawUrl) return "";
    try {
        const parsed = new URL(rawUrl);
        return parsed.origin || "";
    } catch (_) {
        return "";
    }
}

function isAllowedExternalBridgeSender(sender) {
    const origin = getSenderOrigin(sender);
    return EXTERNAL_BRIDGE_ALLOWED_ORIGINS.has(origin);
}

function sanitizeSessionFromExternalRequest(raw) {
    const session = raw && typeof raw === "object" ? raw : null;
    const accessToken = String(session?.access_token || "").trim();
    const refreshToken = String(session?.refresh_token || "").trim();
    if (!accessToken) {
        return null;
    }
    return {
        access_token: accessToken,
        refresh_token: refreshToken || undefined,
        expires_at: Number(session?.expires_at || 0) || undefined,
        expires_in: Number(session?.expires_in || 0) || undefined,
        token_type: String(session?.token_type || "").trim() || undefined,
        user: session?.user?.id
            ? {
                id: String(session.user.id),
                email: String(session.user.email || "")
            }
            : undefined
    };
}

function isAllowedExternalCmsApiHost(hostname) {
    const host = String(hostname || "").trim().toLowerCase();
    if (!host) return false;
    if (host === "localhost" || host === "127.0.0.1") return true;
    return EXTERNAL_CMS_API_ALLOWED_HOST_SUFFIXES.some((suffix) =>
        host === suffix || host.endsWith(`.${suffix}`)
    );
}

function sanitizeExternalCmsApiEndpoint(rawUrl) {
    const value = String(rawUrl || "").trim();
    if (!value) {
        throw new Error("Missing endpoint URL");
    }

    let parsed;
    try {
        parsed = new URL(value);
    } catch (_) {
        throw new Error("Invalid endpoint URL");
    }

    const protocol = String(parsed.protocol || "").toLowerCase();
    const host = String(parsed.hostname || "").toLowerCase();
    const isLocalHost = host === "localhost" || host === "127.0.0.1";
    if (isLocalHost) {
        if (protocol !== "http:" && protocol !== "https:") {
            throw new Error("Unsupported endpoint protocol");
        }
    } else if (protocol !== "https:") {
        throw new Error("Only HTTPS endpoints are allowed");
    }

    if (!isAllowedExternalCmsApiHost(host)) {
        throw new Error("Endpoint host is not allowed");
    }

    const pathname = String(parsed.pathname || "");
    if (!pathname.startsWith("/api/")) {
        throw new Error("Only /api/* endpoints are allowed");
    }

    return parsed.toString();
}

function parseExternalCmsApiJson(text) {
    const raw = String(text || "").trim();
    if (!raw) return null;
    try {
        return JSON.parse(raw);
    } catch (_) {
        return null;
    }
}

async function fetchExternalCmsApiEndpoint(rawUrl) {
    const endpoint = sanitizeExternalCmsApiEndpoint(rawUrl);
    const response = await fetch(endpoint, { method: "GET" });
    const text = await response.text().catch(() => "");
    return {
        ok: Boolean(response.ok),
        status: Number(response.status || 0),
        url: response.url || endpoint,
        text,
        data: parseExternalCmsApiJson(text)
    };
}

chrome.runtime.onMessageExternal.addListener((request, sender, sendResponse) => {
    (async () => {
        try {
            if (!isAllowedExternalBridgeSender(sender)) {
                throw new Error("Unauthorized sender origin");
            }

            const action = String(request?.action || "").trim();
            if (action === "setSupabaseSessionFromWebapp") {
                const session = sanitizeSessionFromExternalRequest(request?.session);
                if (!session?.access_token) {
                    throw new Error("Invalid session payload");
                }
                await chrome.storage.local.set({ supabase_session: session });
                sendResponse({ success: true });
                return;
            }

            if (action === "getSupabaseSessionFromWebapp") {
                const stored = await chrome.storage.local.get("supabase_session").catch(() => ({}));
                const session = sanitizeSessionFromExternalRequest(stored?.supabase_session);
                sendResponse({
                    success: true,
                    session: session || null
                });
                return;
            }

            if (action === "clearSupabaseSessionFromWebapp") {
                await chrome.storage.local.remove("supabase_session");
                sendResponse({ success: true });
                return;
            }

            if (action === "fetchCmsApiFromWebapp") {
                const result = await fetchExternalCmsApiEndpoint(request?.endpoint);
                sendResponse({
                    success: true,
                    ...result
                });
                return;
            }

            sendResponse({ success: false, error: "Unknown external action" });
        } catch (error) {
            sendResponse({
                success: false,
                error: error?.message || String(error || "External bridge failed")
            });
        }
    })();
    return true;
});

function emitInstagramPostProgress(requestId, progress = {}) {
    const normalizedRequestId = String(requestId || "").trim();
    if (!normalizedRequestId) return;
    try {
        chrome.runtime.sendMessage({
            action: "instagramPostProgress",
            requestId: normalizedRequestId,
            progress: progress || {}
        });
    } catch (error) {
        console.warn("Background: failed to emit Instagram progress update", error);
    }
}

function parseInstagramProgressLine(line) {
    const text = String(line || "").trim();
    if (!text) return null;
    try {
        return JSON.parse(text);
    } catch (error) {
        console.warn("Background: failed to parse Instagram progress line", error, text);
        return null;
    }
}

async function readInstagramProgressStream(response, options = {}) {
    const requestId = String(options?.requestId || "").trim();
    const reader = response.body?.getReader?.();
    if (!reader) {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
            const msg = data?.error || data?.message || response.statusText;
            throw new Error(msg);
        }
        return data;
    }

    const decoder = new TextDecoder();
    let buffer = "";
    let finalResult = null;
    let finalError = null;

    const handleEvent = (event) => {
        if (!event || typeof event !== "object") return;
        if (event.type === "progress") {
            emitInstagramPostProgress(requestId, event.progress || {});
            return;
        }
        if (event.type === "result") {
            finalResult = event.result || event.data || null;
            return;
        }
        if (event.type === "error") {
            finalError = event.error || event.data || { error: "Instagram publish failed" };
        }
    };

    while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() || "";
        for (const line of lines) {
            handleEvent(parseInstagramProgressLine(line));
        }
    }

    buffer += decoder.decode();
    if (buffer.trim()) {
        handleEvent(parseInstagramProgressLine(buffer));
    }

    if (finalError) {
        const msg = finalError?.error || finalError?.message || "Instagram publish failed";
        throw new Error(msg);
    }

    if (finalResult) {
        return finalResult;
    }

    if (!response.ok) {
        throw new Error(response.statusText || "Instagram publish failed");
    }

    throw new Error("Instagram publish returned no result");
}

async function postInstagramViaEdgeFunction(payload) {
    const supabaseUrl = self.SUPABASE_URL;
    const supabaseKey = self.SUPABASE_ANON_KEY;
    if (!supabaseUrl || !supabaseKey) {
        throw new Error("Missing Supabase config");
    }

    const normalizedPayload = {
        ...(payload || {}),
        streamProgress: Boolean(payload?.progressRequestId)
    };

    const send = async () =>
        fetch(`${supabaseUrl}/functions/v1/instagram-post`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                apikey: supabaseKey
            },
            body: JSON.stringify(normalizedPayload)
        });

    const response = await send();
    const contentType = String(response.headers.get("content-type") || "").toLowerCase();
    if (contentType.includes("application/x-ndjson")) {
        return readInstagramProgressStream(response, {
            requestId: normalizedPayload.progressRequestId
        });
    }

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        const msg = data?.error || data?.message || response.statusText;
        throw new Error(msg);
    }
    return data;
}

async function resolveInstagramPostTargetViaEdgeFunction(payload) {
    return postInstagramViaEdgeFunction({
        ...(payload || {}),
        resolveOnly: true
    });
}

async function postOpenRouterViaEdgeFunction(payload) {
    const supabaseUrl = self.SUPABASE_URL;
    const supabaseKey = self.SUPABASE_ANON_KEY;
    if (!supabaseUrl || !supabaseKey) {
        throw new Error("Missing Supabase config");
    }

    const stored = await chrome.storage.local.get("supabase_session").catch(() => ({}));
    const token = stored?.supabase_session?.access_token || "";

    const headers = {
        "Content-Type": "application/json",
        apikey: supabaseKey
    };
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${supabaseUrl}/functions/v1/${OPENROUTER_FUNCTION_NAME}`, {
        method: "POST",
        headers,
        body: JSON.stringify(payload || {})
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        const msg = data?.error || data?.message || response.statusText;
        throw new Error(msg);
    }
    return data;
}

// Listen for messages from the content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'ping') { sendResponse({ ok: true }); return true; }
    if (request.action === "openLoginPopup") {
        (async () => {
            try {
                const loginUrl = await openHostedLoginTab({
                    reason: request?.reason || "",
                    publication: request?.publication || "",
                    nextPath: request?.nextPath || ""
                });
                sendResponse({ success: true, redirected: true, loginUrl });
            } catch (error) {
                sendResponse({ success: false, error: error.message || String(error) });
            }
        })();
        return true;
    }
    if (request.action === "syncPublicationToHostedEditors") {
        (async () => {
            try {
                const result = await syncPublicationToHostedEditorTabs(request?.publication || "dh");
                sendResponse({ success: true, ...result });
            } catch (error) {
                sendResponse({ success: false, error: error?.message || String(error) });
            }
        })();
        return true;
    }
    if (request.action === "syncHostedWebappLogout") {
        (async () => {
            try {
                const result = await syncHostedWebappLogout({
                    publication: request?.publication || "",
                    reason: request?.reason || "extension-logout"
                });
                sendResponse({ success: true, ...result });
            } catch (error) {
                sendResponse({ success: false, error: error?.message || String(error) });
            }
        })();
        return true;
    }
    // Check if the message is for generating SEO
    if (request.action === "generateSeo") {
        console.log("Background: Received request to generate SEO.");
        
        // Use an async function to handle the API call
        (async () => {
            try {
                if (!(await ensureLoggedInForAction("generateSeo", sendResponse))) return;
                const generated = await generateSeoViaOpenRouter(request.content);
                if (generated) {
                    // Maintain backward compat: provide seoData as string too
                    const seoText = typeof generated === 'string' ? generated : generated.seoText;
                    await appendExtensionLog({
                        type: "seo",
                        message: "SEO generated successfully",
                        extra: {
                            model: generated.model || null,
                            promptVersion: generated.promptVersion || null
                        }
                    });
                    sendResponse({ success: true, seoData: seoText, meta: generated });
                } else {
                    await appendExtensionLog({
                        type: "seo",
                        message: "SEO generation returned no data",
                        extra: {}
                    });
                    sendResponse({ success: false, error: "API call failed or returned no data." });
                }
            } catch (error) {
                console.error("Background: Error during API call:", error);
                await appendExtensionLog({
                    type: "seo",
                    message: "SEO generation error",
                    extra: { error: error.message || String(error) }
                });
                sendResponse({ success: false, error: error.message });
            }
        })();
        
        // Return true to indicate that the response will be sent asynchronously
        return true; 
    }

    // Render a sample infographic template preview for the options page
    if (request.action === "renderInfographicTemplatePreview") {
        (async () => {
            try {
                if (!(await ensureLoggedInForAction("renderInfographicTemplatePreview", sendResponse))) return;
                const type = (request.templateType || "general").toLowerCase();
                const publication = request.publication || 'dh';
                const article = {
                    metadata: {
                        headline: "Sample headline for " + type + " template",
                        subheadline: "Optional subheadline"
                    },
                    content: {
                        fullText: ""
                    }
                };
                const analysis = buildSampleAnalysisForType(type);
                const html = renderTemplateForTypeExtension(article, analysis, publication);
                sendResponse({ success: true, html });
            } catch (e) {
                sendResponse({ success: false, error: e && e.message ? e.message : String(e) });
            }
        })();
        return true;
    }

    // Generate infographic embed HTML from scraped article data (with caching)
    if (request.action === "generateInfographic") {
        (async () => {
            try {
                if (!(await ensureLoggedInForAction("generateInfographic", sendResponse))) return;
                const article = request.article || {};
                const forceRegenerate = request.forceRegenerate === true;
                let publication = "dh";
                try {
                    const result = await chrome.storage.sync.get(["activePublication"]);
                    publication = result.activePublication || "dh";
                } catch (_) {
                    publication = "dh";
                }
                const cacheKey = `${buildInfographicCacheKey(article)}:${publication}`;
                const contentHash = computeInfographicContentHash(article);
                const articleId = article?.metadata?.slug || null;

                let session = await getStoredSessionForLogin();
                let token = session?.access_token || "";
                const { url: supabaseUrl, key: supabaseKey, ok: hasSupabaseConfig } = getSupabaseConfig();
                if (!token && session?.refresh_token && hasSupabaseConfig) {
                    try {
                        session = await refreshSupabaseSession(session, { url: supabaseUrl, key: supabaseKey });
                        token = session?.access_token || "";
                    } catch (_) {
                        token = "";
                    }
                }

                let existingRecord = null;
                if (!forceRegenerate && token && hasSupabaseConfig) {
                    existingRecord = await findExistingSharedInfographicRecord({
                        url: supabaseUrl,
                        key: supabaseKey,
                        token,
                        articleId,
                        publication
                    });
                    if (existingRecord && existingRecord.response_json) {
                        try {
                            const sharedAnalysis = existingRecord.response_json;
                            const sharedHtml = renderTemplateForTypeExtension(article, sharedAnalysis, publication);
                            try {
                                const stored = await chrome.storage.local.get(["infographicCache"]).catch(() => ({}));
                                const all = stored && stored.infographicCache && typeof stored.infographicCache === "object"
                                    ? stored.infographicCache
                                    : {};
                                all[cacheKey] = {
                                    html: sharedHtml,
                                    analysis: sharedAnalysis,
                                    contentHash,
                                    publication,
                                    infographicId: existingRecord.id || null
                                };
                                await chrome.storage.local.set({ infographicCache: all });
                            } catch (_) {
                                // ignore cache write failures
                            }
                            await appendExtensionLog({
                                type: "infographic",
                                message: "Loaded existing infographic from DB",
                                extra: {
                                    headline: existingRecord.headline || article.metadata?.headline || null,
                                    articleId,
                                    infographicId: existingRecord.id || null
                                }
                            });
                            sendResponse({
                                success: true,
                                html: sharedHtml,
                                analysis: sharedAnalysis,
                                infographicId: existingRecord.id || null,
                                loadedExisting: true
                            });
                            return;
                        } catch (renderExistingError) {
                            await appendExtensionLog({
                                type: "infographic",
                                message: "Existing infographic render failed; regenerating",
                                extra: {
                                    articleId,
                                    infographicId: existingRecord.id || null,
                                    error: renderExistingError.message || String(renderExistingError)
                                }
                            });
                        }
                    }
                }

                let cached = null;
                if (!forceRegenerate) {
                    try {
                        const stored = await chrome.storage.local.get(["infographicCache"]).catch(() => ({}));
                        const all = stored && stored.infographicCache && typeof stored.infographicCache === 'object'
                            ? stored.infographicCache
                            : {};
                        cached = all[cacheKey] || null;
                    } catch (_) {
                        cached = null;
                    }
                }

                let regeneratedHtml = "";
                if (cached && cached.analysis && cached.contentHash === contentHash) {
                    try {
                        regeneratedHtml = renderTemplateForTypeExtension(article, cached.analysis, publication);
                    } catch (renderError) {
                        await appendExtensionLog({
                            type: "infographic",
                            message: "Infographic cache render failed",
                            extra: { error: renderError.message || String(renderError) }
                        });
                        regeneratedHtml = cached.html || "";
                    }
                    if (!regeneratedHtml) {
                        // Treat as cache miss if we cannot regenerate HTML from cached analysis.
                        cached = null;
                    }
                }

                if (cached && cached.analysis && cached.contentHash === contentHash) {
                    let infographicId = cached.infographicId || null;
                    let dbInsertError = null;
                    if (!infographicId) {
                        try {
                            const inserted = await insertInfographicRecord(article, cached.analysis || null);
                            infographicId = inserted?.id || null;
                            if (!infographicId && inserted?.reason) {
                                dbInsertError = `Save skipped: ${inserted.reason}`;
                            }
                            if (infographicId) {
                                cached.infographicId = infographicId;
                            }
                        } catch (error) {
                            dbInsertError = error?.message || String(error);
                            await appendExtensionLog({
                                type: "infographic",
                                message: "Infographic DB insert failed (cache hit)",
                                extra: { error: error.message || String(error) }
                            });
                        }
                    }
                    try {
                        const stored = await chrome.storage.local.get(["infographicCache"]).catch(() => ({}));
                        const all = stored && stored.infographicCache && typeof stored.infographicCache === 'object'
                            ? stored.infographicCache
                            : {};
                        all[cacheKey] = { ...cached, html: regeneratedHtml, infographicId };
                        await chrome.storage.local.set({ infographicCache: all });
                    } catch (_) {
                        // ignore cache update failures
                    }
                    await appendExtensionLog({
                        type: "infographic",
                        message: "Infographic cache hit",
                        extra: {
                            headline: article.metadata && article.metadata.headline ? article.metadata.headline : null
                        }
                    });
                    sendResponse({
                        success: true,
                        html: regeneratedHtml,
                        analysis: cached.analysis || null,
                        fromCache: true,
                        infographicId,
                        dbInsertError
                    });
                    return;
                }

                const result = await generateInfographicFromArticle(article);

                try {
                    const existing = await chrome.storage.local.get(["infographicCache"]).catch(() => ({}));
                    const all = existing && existing.infographicCache && typeof existing.infographicCache === 'object'
                        ? existing.infographicCache
                        : {};
                    all[cacheKey] = {
                        html: result.html,
                        analysis: result.analysis || null,
                        contentHash: contentHash,
                        publication
                    };
                    await chrome.storage.local.set({ infographicCache: all });
                } catch (_) {
                    // ignore cache write failures
                }

                await appendExtensionLog({
                    type: "infographic",
                    message: forceRegenerate ? "Infographic regenerated successfully" : "Infographic generated successfully",
                    extra: {
                        articleType: result.analysis?.articleType || null,
                        headline: article.metadata?.headline || null,
                        model: result.model || null,
                        promptVersion: result.promptVersion || null
                    }
                });
                let infographicId = null;
                let dbInsertError = null;
                try {
                    if (forceRegenerate && token && hasSupabaseConfig) {
                        existingRecord = existingRecord || await findExistingSharedInfographicRecord({
                            url: supabaseUrl,
                            key: supabaseKey,
                            token,
                            articleId,
                            publication
                        });
                        if (existingRecord?.id) {
                            await updateInfographicRecord(existingRecord.id, result.analysis);
                            infographicId = existingRecord.id;
                        }
                    }
                    if (!infographicId) {
                        const inserted = await insertInfographicRecord(article, result.analysis);
                        infographicId = inserted?.id || null;
                        if (!infographicId && inserted?.reason) {
                            dbInsertError = `Save skipped: ${inserted.reason}`;
                        }
                    }
                } catch (error) {
                    dbInsertError = error?.message || String(error);
                    await appendExtensionLog({
                        type: "infographic",
                        message: "Infographic DB insert failed",
                        extra: { error: error.message || String(error) }
                    });
                }

                sendResponse({
                    success: true,
                    html: result.html,
                    analysis: result.analysis,
                    infographicId,
                    dbInsertError
                });
            } catch (error) {
                console.error("Background: Error during infographic generation:", error);
                await appendExtensionLog({
                    type: "infographic",
                    message: "Infographic generation error",
                    extra: { error: error.message || String(error) }
                });
                sendResponse({ success: false, error: error.message });
            }
        })();
        return true;
    }

    if (request.action === "postToInstagram") {
        (async () => {
            try {
                if (!(await ensureLoggedInForAction("postToInstagram", sendResponse))) return;
                const mediaItems = Array.isArray(request.mediaItems)
                    ? request.mediaItems.filter((item) => item && item.url && item.type)
                    : [];
                const imageUrls = Array.isArray(request.imageUrls) ? request.imageUrls : [];
                const caption = request.caption || "";
                const publication = getPublicationKey(request.publication || await getActivePublication());
                const target = request.target === "testing" ? "testing" : publication;
                const role = await ensureInstagramPostingAllowedForCurrentUser(target, publication);
                if (!mediaItems.length && !imageUrls.length) {
                    sendResponse({ success: false, error: "Missing media URLs" });
                    return;
                }
                const result = await postInstagramViaEdgeFunction({
                    mediaItems,
                    imageUrls,
                    caption,
                    publication,
                    target,
                    progressRequestId: request.progressRequestId
                });
                sendResponse({
                    success: true,
                    mediaId: result?.mediaId || null,
                    role,
                    publication: result?.publication || publication,
                    target: result?.target || target
                });
            } catch (error) {
                sendResponse({ success: false, error: error.message || String(error) });
            }
        })();
        return true;
    }

    if (request.action === "getInstagramPostTargetInfo") {
        (async () => {
            try {
                if (!(await ensureLoggedInForAction("getInstagramPostTargetInfo", sendResponse))) return;
                const publication = getPublicationKey(request.publication || await getActivePublication());
                const target = request.target === "testing" ? "testing" : publication;
                const role = await ensureInstagramPostingAllowedForCurrentUser(target, publication);
                const result = await resolveInstagramPostTargetViaEdgeFunction({
                    publication,
                    target
                });
                sendResponse({
                    success: true,
                    accountId: result?.accountId || null,
                    role,
                    publication: result?.publication || publication,
                    target: result?.target || target
                });
            } catch (error) {
                sendResponse({ success: false, error: error.message || String(error) });
            }
        })();
        return true;
    }

    // Return source details for Options page
    if (request.action === "getPromptSource") {
        (async () => {
            try {
                if (!(await ensureLoggedInForAction("getPromptSource", sendResponse))) return;
                const publication = await getActivePublication();
                const csvUrl = getPromptSheetCsvUrlForPublication(publication) || "";
                const viewUrl = getPromptSheetViewUrlForPublication(publication) || "";
                sendResponse({ success: true, url: csvUrl, viewUrl });
            } catch (e) {
                sendResponse({ success: false, error: e.message });
            }
        })();
        return true;
    }

    if (request.action === "getInfographicPromptSource") {
        (async () => {
            try {
                if (!(await ensureLoggedInForAction("getInfographicPromptSource", sendResponse))) return;
                const publication = await getActivePublication();
                const csvUrl = getInfographicPromptSheetCsvUrlForPublication(publication) || "";
                const viewUrl = getInfographicPromptSheetViewUrlForPublication(publication) || "";
                sendResponse({ success: true, url: csvUrl, viewUrl });
            } catch (e) {
                sendResponse({ success: false, error: e.message });
            }
        })();
        return true;
    }

    // Return stored extension logs for the options page
    if (request.action === "getExtensionLogs") {
        (async () => {
            try {
                if (!(await ensureLoggedInForAction("getExtensionLogs", sendResponse))) return;
                const existing = await chrome.storage.local.get(["extensionLogs"]).catch(() => ({}));
                const logs = Array.isArray(existing.extensionLogs) ? existing.extensionLogs : [];
                sendResponse({ success: true, logs });
            } catch (e) {
                sendResponse({ success: false, error: e.message || String(e) });
            }
        })();
        return true;
    }

    if (request.action === "updateInfographicResponse") {
        (async () => {
            try {
                if (!(await ensureLoggedInForAction("updateInfographicResponse", sendResponse))) return;
                const infographicId = request.infographicId || "";
                const responseJson = request.responseJson || null;
                if (!infographicId || !responseJson) {
                    throw new Error("Missing infographic id or response JSON");
                }
                await updateInfographicRecord(infographicId, responseJson);
                sendResponse({ success: true });
            } catch (error) {
                console.error("Background: Infographic update error:", error);
                await appendExtensionLog({
                    type: "infographic",
                    message: "Infographic DB update failed",
                    extra: { error: error.message || String(error) }
                });
                sendResponse({ success: false, error: error.message });
            }
        })();
        return true;
    }

    // Clear stored extension logs
    if (request.action === "clearExtensionLogs") {
        (async () => {
            try {
                if (!(await ensureLoggedInForAction("clearExtensionLogs", sendResponse))) return;
                await chrome.storage.local.remove("extensionLogs");
                sendResponse({ success: true });
            } catch (e) {
                sendResponse({ success: false, error: e.message || String(e) });
            }
        })();
        return true;
    }

    // Fetch latest prompt from Google Sheet (published CSV)
    if (request.action === "getPromptFromSheet") {
        (async () => {
            try {
                if (!(await ensureLoggedInForAction("getPromptFromSheet", sendResponse))) return;
                const publication = await getActivePublication();
                const csvUrl = getPromptSheetCsvUrlForPublication(publication) || "";
                const csvText = await fetchPublishedSheetCsv(csvUrl, {
                    publication,
                    kind: "seo"
                });
                const rows = parseCSV(csvText);
                if (!rows || rows.length === 0) throw new Error("Empty CSV response");

                // Determine data start (skip header if present)
                const hasHeader = rows.length > 1 && /prompt/i.test((rows[0][0] || ""));
                const dataStart = hasHeader ? 1 : 0;

                // 1) Pick prompt/version from the first row where C says Yes and A non-empty
                const allowValues = new Set(["yes","true","1","enable","enabled"]);
                let selectedRow = null;
                for (let r = dataStart; r < rows.length; r++) {
                    const row = rows[r] || [];
                    const decision = (row[2] || "").trim().toLowerCase(); // C
                    const promptCandidate = (row[0] || "").trim(); // A
                    if (promptCandidate && allowValues.has(decision)) { selectedRow = row; break; }
                }

                // 2) Pick model from selected row column E first; fallback to last non-empty E in sheet
                let modelFromSheet = (selectedRow?.[4] || "").trim();
                if (!modelFromSheet) {
                    for (let r = rows.length - 1; r >= dataStart; r--) {
                        const v = (rows[r]?.[4] || "").trim();
                        if (v) { modelFromSheet = v; break; }
                    }
                }

                const keys = getSeoStorageKeys(publication);
                const current = await chrome.storage.sync.get([
                    keys.prompt,
                    keys.version,
                    keys.model,
                    "seoPrompt",
                    "seoPromptVersion",
                    "seoModel"
                ]).catch(() => ({}));
                const currentPrompt = current[keys.prompt] || current.seoPrompt || "";
                const currentVersion = current[keys.version] || current.seoPromptVersion || "";
                const currentModel = current[keys.model] || current.seoModel || null;

                // Update model independently if provided
                if (modelFromSheet) {
                    await chrome.storage.sync.set({
                        [keys.model]: modelFromSheet,
                        seoModel: modelFromSheet
                    });
                }

                if (selectedRow) {
                    const promptText = (selectedRow[0] || "").trim(); // A
                    const version = (selectedRow[1] || "").trim();     // B
                    console.log("Background: Selected SEO prompt row from sheet", {
                        publication,
                        version: version || "unspecified",
                        model: modelFromSheet || currentModel || null,
                        rowsParsed: rows.length
                    });
                    await chrome.storage.sync.set({
                        [keys.prompt]: promptText,
                        [keys.version]: version,
                        seoPrompt: promptText,
                        seoPromptVersion: version
                    });
                    sendResponse({
                        success: true,
                        prompt: promptText,
                        version,
                        model: modelFromSheet || currentModel || null,
                        fromSheet: true,
                        publication
                    });
                } else {
                    const existingPrompt = String(currentPrompt || "").trim();
                    const existingVersion = currentVersion || "unspecified";
                    const existingModel = modelFromSheet || currentModel || null;
                    console.warn("Background: No enabled SEO prompt row found in sheet", {
                        publication,
                        rowsParsed: rows.length,
                        keptExistingPrompt: Boolean(existingPrompt),
                        model: existingModel
                    });
                    if (existingPrompt) {
                        sendResponse({
                            success: true,
                            prompt: existingPrompt,
                            version: existingVersion,
                            model: existingModel,
                            fromSheet: false,
                            reason: "No enabled prompt row found",
                            publication
                        });
                    } else {
                        sendResponse({
                            success: false,
                            error: getMissingSeoPromptMessage(publication),
                            reason: "No enabled prompt row found",
                            publication,
                            missingPrompt: true,
                            model: existingModel
                        });
                    }
                }
            } catch (error) {
                console.error("Background: Error fetching prompt from sheet:", error);
                sendResponse({ success: false, error: error.message });
            }
        })();
        return true;
    }

    if (request.action === "getInfographicPromptFromSheet") {
        (async () => {
            try {
                if (!(await ensureLoggedInForAction("getInfographicPromptFromSheet", sendResponse))) return;
                const publication = await getActivePublication();
                const csvUrl = getInfographicPromptSheetCsvUrlForPublication(publication) || "";
                const csvText = await fetchPublishedSheetCsv(csvUrl, {
                    publication,
                    kind: "infographic"
                });
                const rows = parseCSV(csvText);
                if (!rows || rows.length === 0) throw new Error("Empty CSV response");

                // Determine data start (skip header if present)
                const hasHeader = rows.length > 1 && /prompt/i.test((rows[0][0] || ""));
                const dataStart = hasHeader ? 1 : 0;

                // 1) Pick prompt/version from the first row where C says Yes and A non-empty
                const allowValues = new Set(["yes","true","1","enable","enabled"]);
                let selectedRow = null;
                for (let r = dataStart; r < rows.length; r++) {
                    const row = rows[r] || [];
                    const decision = (row[2] || "").trim().toLowerCase(); // C
                    const promptCandidate = (row[0] || "").trim(); // A
                    if (promptCandidate && allowValues.has(decision)) { selectedRow = row; break; }
                }

                // 2) Pick model from selected row column E first; fallback to last non-empty E in sheet
                let modelFromSheet = (selectedRow?.[4] || "").trim();
                if (!modelFromSheet) {
                    for (let r = rows.length - 1; r >= dataStart; r--) {
                        const v = (rows[r]?.[4] || "").trim();
                        if (v) { modelFromSheet = v; break; }
                    }
                }

                const keys = getInfographicStorageKeys(publication);
                const current = await chrome.storage.sync.get([
                    keys.prompt,
                    keys.version,
                    keys.model,
                    "infPrompt",
                    "infPromptVersion",
                    "infModel"
                ]).catch(() => ({}));
                const currentPrompt = current[keys.prompt] || current.infPrompt || "";
                const currentVersion = current[keys.version] || current.infPromptVersion || "";
                const currentModel = current[keys.model] || current.infModel || null;

                // Update model independently if provided
                if (modelFromSheet) {
                    await chrome.storage.sync.set({
                        [keys.model]: modelFromSheet,
                        infModel: modelFromSheet
                    });
                }

                if (selectedRow) {
                    const promptText = (selectedRow[0] || "").trim(); // A
                    const version = (selectedRow[1] || "").trim();     // B
                    console.log("Background: Selected infographic prompt row from sheet", {
                        publication,
                        version: version || "unspecified",
                        model: modelFromSheet || currentModel || null,
                        rowsParsed: rows.length
                    });
                    await chrome.storage.sync.set({
                        [keys.prompt]: promptText,
                        [keys.version]: version,
                        infPrompt: promptText,
                        infPromptVersion: version
                    });
                    sendResponse({
                        success: true,
                        prompt: promptText,
                        version,
                        model: modelFromSheet || currentModel || null,
                        fromSheet: true,
                        publication
                    });
                } else {
                    const existingPrompt = String(currentPrompt || "").trim();
                    const existingVersion = currentVersion || "unspecified";
                    const existingModel = modelFromSheet || currentModel || null;
                    console.warn("Background: No enabled infographic prompt row found in sheet", {
                        publication,
                        rowsParsed: rows.length,
                        keptExistingPrompt: Boolean(existingPrompt),
                        model: existingModel
                    });
                    if (existingPrompt) {
                        sendResponse({
                            success: true,
                            prompt: existingPrompt,
                            version: existingVersion,
                            model: existingModel,
                            fromSheet: false,
                            reason: "No enabled prompt row found",
                            publication
                        });
                    } else {
                        sendResponse({
                            success: false,
                            error: getMissingInfographicPromptMessage(publication),
                            reason: "No enabled prompt row found",
                            publication,
                            missingPrompt: true,
                            model: existingModel
                        });
                    }
                }
            } catch (error) {
                console.error("Background: Error fetching infographic prompt from sheet:", error);
                sendResponse({ success: false, error: error.message });
            }
        })();
        return true;
    }
});

function isTransientSupabaseInsertStatus(status) {
    return [408, 425, 429, 500, 502, 503, 504, 520, 521, 522, 523, 524, 525].includes(Number(status));
}

function waitMs(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

async function findExistingInfographicId({ url, key, token, userId, articleId, publication }) {
    if (!url || !key || !token || !userId || !publication) return null;
    const filters = [
        `user_id=eq.${encodeURIComponent(userId)}`,
        `publication=eq.${encodeURIComponent(publication)}`,
        `order=created_at.desc`,
        `limit=1`,
        `select=id`
    ];
    if (articleId) {
        filters.push(`article_id=eq.${encodeURIComponent(articleId)}`);
    } else {
        filters.push(`article_id=is.null`);
    }
    const query = filters.join("&");
    const response = await fetch(`${url}/rest/v1/infographics?${query}`, {
        method: "GET",
        headers: {
            apikey: key,
            Authorization: `Bearer ${token}`
        }
    });
    if (!response.ok) return null;
    const rows = await response.json().catch(() => []);
    return Array.isArray(rows) && rows[0] ? rows[0].id || null : null;
}

async function findExistingSharedInfographicRecord({ url, key, token, articleId, publication }) {
    if (!url || !key || !token || !publication) return null;
    const filters = [
        `publication=eq.${encodeURIComponent(publication)}`,
        `order=updated_at.desc.nullslast,created_at.desc`,
        `limit=1`,
        `select=id,headline,article_id,hero_image_url,source_url,response_json,created_at,updated_at`
    ];
    if (articleId) {
        filters.push(`article_id=eq.${encodeURIComponent(articleId)}`);
    } else {
        filters.push(`article_id=is.null`);
    }
    const query = filters.join("&");
    const response = await fetch(`${url}/rest/v1/infographics?${query}`, {
        method: "GET",
        headers: {
            apikey: key,
            Authorization: `Bearer ${token}`
        }
    });
    if (!response.ok) return null;
    const rows = await response.json().catch(() => []);
    return Array.isArray(rows) && rows[0] ? rows[0] : null;
}

async function insertInfographicRecord(article, analysis) {
    const url = self.SUPABASE_URL;
    const key = self.SUPABASE_ANON_KEY;
    if (!url || !key) return { skipped: true, reason: "missing-config" };

    const publication = await getActivePublication();
    const stored = await chrome.storage.local.get("supabase_session").catch(() => ({}));
    let session = stored?.supabase_session || null;
    let token = session?.access_token || "";
    let userId = session?.user?.id || "";
    if (!token && session?.refresh_token) {
        session = await refreshSupabaseSession(session, { url, key });
        token = session?.access_token || "";
        userId = session?.user?.id || "";
    }
    if (token && !userId) {
        const user = await fetchSupabaseUser(token, { url, key });
        userId = user?.id || "";
    }
    if (!token || !userId) return { skipped: true, reason: "missing-session" };

    const articleId = article?.metadata?.slug || null;
    const payload = {
        user_id: userId,
        article_id: articleId,
        headline: article?.metadata?.headline || null,
        response_json: analysis || {},
        publication,
        hero_image_url: article?.metadata?.heroImageUrl || null,
        source_url: article?.metadata?.url || null
    };

    const attempts = 3;
    const baseDelayMs = 350;
    for (let attempt = 1; attempt <= attempts; attempt += 1) {
        let res;
        try {
            res = await fetch(`${url}/rest/v1/infographics?select=id`, {
                method: "POST",
                headers: {
                    apikey: key,
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                    Prefer: "return=representation"
                },
                body: JSON.stringify(payload)
            });
        } catch (error) {
            if (attempt < attempts) {
                await waitMs(baseDelayMs * attempt);
                continue;
            }
            throw new Error(`Supabase insert request failed: ${error.message || error}`);
        }

        if (res.status === 401) {
            try {
                session = await refreshSupabaseSession(session, { url, key });
                token = session?.access_token || "";
                userId = session?.user?.id || "";
            } catch (error) {
                throw new Error(`Supabase token refresh failed: ${error.message || error}`);
            }
            if (!token || !userId) throw new Error("Supabase token refresh returned empty session");
            if (attempt < attempts) {
                await waitMs(baseDelayMs);
                continue;
            }
        }

        if (res.ok) {
            const data = await res.json().catch(() => []);
            const id = Array.isArray(data) && data[0] ? data[0].id : null;
            return { id };
        }

        if (res.status === 409) {
            const existingId = await findExistingInfographicId({
                url,
                key,
                token,
                userId,
                articleId,
                publication
            });
            if (existingId) {
                return { id: existingId, reusedExisting: true };
            }
        }

        const text = await res.text().catch(() => "");
        if (attempt < attempts && isTransientSupabaseInsertStatus(res.status)) {
            await waitMs(baseDelayMs * attempt);
            continue;
        }
        throw new Error(`Supabase insert failed: ${res.status} ${text}`);
    }

    throw new Error("Supabase insert failed after retries");
}

async function updateInfographicRecord(infographicId, responseJson) {
    const url = self.SUPABASE_URL;
    const key = self.SUPABASE_ANON_KEY;
    if (!url || !key) throw new Error("missing-config");

    const stored = await chrome.storage.local.get("supabase_session").catch(() => ({}));
    let session = stored?.supabase_session || null;
    let token = session?.access_token || "";
    if (!token && session?.refresh_token) {
        session = await refreshSupabaseSession(session, { url, key });
        token = session?.access_token || "";
    }
    if (!token) throw new Error("missing-session");

    const payload = {
        response_json: responseJson,
        updated_at: new Date().toISOString()
    };

    let res = await fetch(`${url}/rest/v1/infographics?id=eq.${infographicId}`, {
        method: "PATCH",
        headers: {
            apikey: key,
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            Prefer: "return=representation"
        },
        body: JSON.stringify(payload)
    });

    if (res.status === 401) {
        session = await refreshSupabaseSession(session, { url, key });
        token = session?.access_token || "";
        if (!token) throw new Error("missing-session");
        res = await fetch(`${url}/rest/v1/infographics?id=eq.${infographicId}`, {
            method: "PATCH",
            headers: {
                apikey: key,
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
                Prefer: "return=representation"
            },
            body: JSON.stringify(payload)
        });
    }

    if (!res.ok) {
        const t = await res.text().catch(() => "");
        throw new Error(`Supabase update failed: ${res.status} ${t}`);
    }
}

async function getActivePublication() {
    return self.SeoExtensionShared.loadActivePublication();
}

async function refreshSupabaseSession(session, { url, key }) {
    return refreshSupabaseSessionWithToken({
        url,
        key,
        refreshToken: session?.refresh_token,
        errorFallback: "Token refresh failed"
    });
}

async function fetchSupabaseUser(token, { url, key }) {
    const response = await fetch(`${url}/auth/v1/user`, {
        method: "GET",
        headers: {
            apikey: key,
            Authorization: `Bearer ${token}`
        }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        const msg = data?.error_description || data?.error || "Failed to fetch user";
        throw new Error(msg);
    }
    return data;
}

function extractHeadlineFromArticleContent(articleContent) {
    const text = String(articleContent || "");
    const match = text.match(/\[HEADLINE\]\s*\n([\s\S]*?)\n\s*\[BODY\]/i);
    return (match?.[1] || "").trim();
}

function getPvTitlePrefix(existingTitle, keywordsValue) {
    const title = String(existingTitle || "").trim();
    const colonIndex = title.indexOf(":");
    if (colonIndex > 0) {
        const prefixFromTitle = title.slice(0, colonIndex).trim();
        if (prefixFromTitle) return prefixFromTitle;
    }

    const keywordList = Array.isArray(keywordsValue)
        ? keywordsValue.map((k) => String(k || "").trim()).filter(Boolean)
        : String(keywordsValue || "").split(",").map((k) => k.trim()).filter(Boolean);
    return keywordList[0] || "kannada news";
}

function forcePvSeoTitleToSourceHeadline(seoText, articleContent) {
    const sourceHeadline = extractHeadlineFromArticleContent(articleContent);
    if (!sourceHeadline) return seoText;

    const raw = String(seoText || "").trim();
    if (!raw) return seoText;

    // First try JSON-like responses.
    const candidates = [raw];
    const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/ig) || [];
    for (const block of fenced) {
        const cleaned = block.replace(/```(?:json)?/i, "").replace(/```$/, "").trim();
        if (cleaned) candidates.push(cleaned);
    }
    const firstBrace = raw.indexOf("{");
    const lastBrace = raw.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
        candidates.push(raw.slice(firstBrace, lastBrace + 1).trim());
    }

    for (const candidate of candidates) {
        try {
            const parsed = JSON.parse(candidate);
            if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) continue;
            const currentTitle = (parsed.seoTitle ?? parsed.title ?? parsed["SEO Title"] ?? "").toString().trim();
            const prefix = getPvTitlePrefix(currentTitle, parsed.keywords ?? parsed["Keywords"]);
            const forcedTitle = `${prefix}: ${sourceHeadline}`;

            if ("seoTitle" in parsed || !("SEO Title" in parsed)) parsed.seoTitle = forcedTitle;
            if ("title" in parsed) parsed.title = forcedTitle;
            if ("SEO Title" in parsed) parsed["SEO Title"] = forcedTitle;

            return JSON.stringify(parsed);
        } catch (_) {
            // ignore and continue
        }
    }

    // Fallback for legacy key-value responses.
    const lines = raw.split(/\r?\n/);
    let keywordsLineValue = "";
    for (const line of lines) {
        const kwMatch = line.match(/^keywords\s*:\s*(.*)$/i);
        if (kwMatch) {
            keywordsLineValue = (kwMatch[1] || "").trim();
            break;
        }
    }
    for (let i = 0; i < lines.length; i++) {
        const titleMatch = lines[i].match(/^(SEO Title)\s*:\s*(.*)$/i);
        if (!titleMatch) continue;
        const existingTitle = (titleMatch[2] || "").trim();
        const prefix = getPvTitlePrefix(existingTitle, keywordsLineValue);
        lines[i] = `${titleMatch[1]}: ${prefix}: ${sourceHeadline}`;
        return lines.join("\n");
    }

    return seoText;
}

async function generateSeoViaOpenRouter(articleContent) {
    console.log("Background: Calling OpenRouter via Supabase with new prompt...");

    // Load prompt template from storage. SEO generation is disabled until a sheet prompt exists.
    const publication = await getActivePublication();
    const keys = getSeoStorageKeys(publication);
    const stored = await chrome.storage.sync.get([
        keys.prompt,
        keys.version,
        keys.model,
        "seoPrompt",
        "seoPromptVersion",
        "seoModel"
    ]).catch(() => ({}));
    const promptTemplate = String(stored?.[keys.prompt] || stored?.seoPrompt || "").trim();
    if (!promptTemplate) {
        throw new Error(getMissingSeoPromptMessage(publication));
    }
    const promptVersion = stored?.[keys.version] || stored?.seoPromptVersion || "unspecified";
    const model = stored?.[keys.model] || stored?.seoModel || "openai/gpt-4o";
    let prompt = "";
    if (promptTemplate.includes('[ARTICLE CONTENT HERE]')) {
        prompt = promptTemplate.replace('[ARTICLE CONTENT HERE]', articleContent);
    } else {
        // Append article content if placeholder not present
        prompt = `${promptTemplate}\n\nARTICLE CONTENT TO ANALYZE:\n${articleContent}`;
    }

    // Log input for traceability
    try {
        console.log("SEO Generation - Prompt template version:", promptVersion || "unspecified");
        console.log("SEO Generation - Model:", model);
        console.log("SEO Generation - Prompt template used:", promptTemplate);
        console.log("SEO Generation - Full prompt sent:", prompt);
        console.log("SEO Generation - Input article content:", articleContent);
    } catch (_) {
        // ignore logging failures
    }

    try {
        const api_response = await postOpenRouterViaEdgeFunction({
            model,
            messages: [{ role: "user", content: prompt }],
            referer: YOUR_SITE_URL,
            title: YOUR_SITE_NAME,
            feature: "seo",
            publication
        });
        let seo_text = api_response.choices[0].message.content;
        if (publication === "prajavani") {
            seo_text = forcePvSeoTitleToSourceHeadline(seo_text, articleContent);
        }
        const usage = api_response.usage || null;

        // Log detailed token/model info for SEO generation
        try {
            await appendExtensionLog({
                type: "llm-call",
                message: "SEO LLM call completed",
                extra: {
                    feature: "seo",
                    model,
                    usage
                }
            });
        } catch (_) {
            // ignore logging failures
        }
        
        console.log("Background: API call successful.");
        try {
            console.log("SEO Generation - Output SEO text:", seo_text);
        } catch (_) {}
        // Return rich payload so content.js can log in page console
        return {
            seoText: seo_text,
            promptTemplate,
            promptVersion,
            fullPrompt: prompt,
            model,
            usage
        };

    } catch (error) {
        console.error("Background: Exception during API call:", error);
        throw error; // Re-throw the error to be caught by the message listener
    }
}

// Append a log entry to chrome.storage.local so it can be viewed from the options page
async function appendExtensionLog(entry) {
    try {
        const existing = await chrome.storage.local.get(["extensionLogs"]).catch(() => ({}));
        const logs = Array.isArray(existing.extensionLogs) ? existing.extensionLogs : [];
        logs.push({
            ts: new Date().toISOString(),
            ...entry
        });
        const trimmed = logs.slice(-200);
        await chrome.storage.local.set({ extensionLogs: trimmed });
    } catch (e) {
        // Never break main flow on logging errors
        console.warn("Extension log append failed:", e && e.message ? e.message : e);
    }
}

// Generic OpenRouter caller via Supabase Edge Function (used by infographics and other features)
async function callOpenRouter(
    prompt,
    { modelOverride = null, parseJson = false, feature = "generic", publication = null } = {}
) {
    const stored = await chrome.storage.sync.get(["seoModel"]).catch(() => ({}));
    const model = modelOverride || stored?.seoModel || "openai/gpt-4o";

    const json = await postOpenRouterViaEdgeFunction({
        model,
        messages: [{ role: "user", content: prompt }],
        referer: YOUR_SITE_URL,
        title: YOUR_SITE_NAME,
        feature,
        publication
    });
    const content = json.choices?.[0]?.message?.content || "";
    const usage = json.usage || null;

    // Log detailed LLM call info for analysis/other features
    try {
        await appendExtensionLog({
            type: "llm-call",
            message: "LLM call completed",
            extra: {
                feature,
                model,
                usage
            }
        });
    } catch (_) {
        // logging must never break main flow
    }
    if (!parseJson) return content;

    try {
        // Try direct parse
        return JSON.parse(content.trim());
    } catch (_) {
        // Try to extract JSON object
        const match = content.match(/\{[\s\S]*\}/);
        if (!match) throw new Error("Failed to parse analysis JSON from LLM response.");
        return JSON.parse(match[0]);
    }
}









