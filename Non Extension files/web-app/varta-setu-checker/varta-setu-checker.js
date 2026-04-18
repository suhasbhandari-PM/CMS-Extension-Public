(function initVartaSetuChecker(global) {
  const TEMPLATE = "syndicated-print";
  const PAGE_SIZE = 500;
  const REQUEST_LIMIT = 100;
  const BRIDGE_HOSTNAME_HINT = ".pages.dev";
  const BRIDGE_EXT_ID_STORAGE_KEY = "cms_tools_bridge_ext_id";
  const DEFAULT_BRIDGE_EXTENSION_ID = "cmenfdojgdcniceicmjhkkdlfpfjgnko";
  const PUBLICATION_CONFIG = {
    dh: {
      key: "dh",
      label: "Deccan Herald",
      publicOrigin: "https://www.deccanherald.com",
      cmsOrigin: "https://deccanherald.quintype.com",
    },
    prajavani: {
      key: "prajavani",
      label: "Prajavani",
      publicOrigin: "https://www.prajavani.net",
      cmsOrigin: "https://prajavani.quintype.com",
    },
  };

  const ui = {
    publicationRadios: Array.from(global.document.querySelectorAll('input[name="publication"]')),
    fromDate: global.document.getElementById("fromDate"),
    toDate: global.document.getElementById("toDate"),
    withoutHero: global.document.getElementById("withoutHero"),
    searchInput: global.document.getElementById("searchInput"),
    fetchButton: global.document.getElementById("fetchButton"),
    copyButton: global.document.getElementById("copyButton"),
    prevButton: global.document.getElementById("prevButton"),
    nextButton: global.document.getElementById("nextButton"),
    pageStatus: global.document.getElementById("pageStatus"),
    bridgeHint: global.document.getElementById("bridgeHint"),
    statusLine: global.document.getElementById("statusLine"),
    resultMeta: global.document.getElementById("resultMeta"),
    results: global.document.getElementById("results"),
  };

  const state = {
    loading: false,
    currentPage: 1,
    currentPageResults: [],
    filteredResults: [],
    activeFilter: null,
    cacheFilterKey: "",
    cacheMatches: [],
    cacheScanOffset: 0,
    cacheScanExhausted: false,
    cacheCdnImage: "",
  };

  function normalizePublication(value) {
    const normalized = String(value || "").trim().toLowerCase();
    return normalized === "prajavani" || normalized === "pv" ? "prajavani" : "dh";
  }

  function getPublicationConfig(publication) {
    const key = normalizePublication(publication);
    return PUBLICATION_CONFIG[key] || PUBLICATION_CONFIG.dh;
  }

  function parseJsonSafe(text) {
    const raw = String(text || "").trim();
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (_error) {
      return null;
    }
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[char]));
  }

  function formatDateValue(value, endOfDay = false) {
    if (!value) return null;
    return `${value}T${endOfDay ? "23:59:59" : "00:00:00"}+05:30`;
  }

  function formatPublishedAt(value) {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    return date.toLocaleString("en-IN", {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function getStoryTimestamp(story) {
    const publishedAt =
      story?.["published-at"] ||
      story?.["first-published-at"] ||
      story?.["last-published-at"];
    if (!publishedAt) return null;
    const timestamp = new Date(publishedAt).getTime();
    return Number.isNaN(timestamp) ? null : timestamp;
  }

  function storyMatchesDateRange(story, fromDate, toDate) {
    const timestamp = getStoryTimestamp(story);
    if (timestamp == null) return !fromDate && !toDate;
    if (fromDate && timestamp < fromDate.getTime()) return false;
    if (toDate && timestamp > toDate.getTime()) return false;
    return true;
  }

  function getSectionNames(story) {
    if (!Array.isArray(story?.sections)) return [];
    return story.sections
      .map((section) => section?.name || section?.["display-name"] || "")
      .map((text) => String(text || "").trim())
      .filter(Boolean);
  }

  function normalizeCdnImageBase(value) {
    const raw = String(value || "").trim();
    if (!raw) return "";
    if (/^https?:\/\//i.test(raw)) return raw.replace(/\/+$/, "");
    return `https://${raw.replace(/^\/+/, "").replace(/\/+$/, "")}`;
  }

  function getHeroUrl(cdnImage, story) {
    const originalUrl = String(story?.["hero-image-metadata"]?.["original-url"] || "").trim();
    if (originalUrl) return originalUrl;
    const directHero = String(story?.["hero-image-url"] || "").trim();
    if (directHero) return directHero;

    const s3Key = String(story?.["hero-image-s3-key"] || "").trim();
    if (s3Key && cdnImage) {
      return `${cdnImage.replace(/\/+$/, "")}/${s3Key.replace(/^\/+/, "")}`;
    }
    return "";
  }

  function buildPublicStoryUrl(story, publicationConfig) {
    const rawUrl = String(story?.url || "").trim();
    if (rawUrl) {
      if (/^https?:\/\//i.test(rawUrl)) return rawUrl;
      if (rawUrl.startsWith("/")) {
        return `${publicationConfig.publicOrigin.replace(/\/+$/, "")}${rawUrl}`;
      }
    }
    const storyId = String(story?.id || "").trim();
    return storyId
      ? `${publicationConfig.publicOrigin}/story/${encodeURIComponent(storyId)}`
      : publicationConfig.publicOrigin;
  }

  function buildCmsStoryUrl(story, publicationConfig) {
    const storyId = String(story?.id || "").trim();
    return storyId
      ? `${publicationConfig.cmsOrigin}/story/${encodeURIComponent(storyId)}`
      : publicationConfig.cmsOrigin;
  }

  function isValidExtensionId(value) {
    return /^[a-z]{32}$/.test(String(value || "").trim());
  }

  function readStoredBridgeExtensionId() {
    try {
      const stored = global.localStorage.getItem(BRIDGE_EXT_ID_STORAGE_KEY);
      return isValidExtensionId(stored) ? String(stored).trim() : "";
    } catch (_error) {
      return "";
    }
  }

  function storeBridgeExtensionId(extId) {
    if (!isValidExtensionId(extId)) return;
    try {
      global.localStorage.setItem(BRIDGE_EXT_ID_STORAGE_KEY, String(extId).trim());
    } catch (_error) {
      // Ignore storage errors in private/locked contexts.
    }
  }

  function getBridgeContext() {
    const params = new URLSearchParams(global.location.search || "");
    const queryExtId = String(params.get("extId") || "").trim();
    if (isValidExtensionId(queryExtId)) {
      storeBridgeExtensionId(queryExtId);
      return { extId: queryExtId, source: "query" };
    }

    const storedExtId = readStoredBridgeExtensionId();
    if (isValidExtensionId(storedExtId)) {
      return { extId: storedExtId, source: "storage" };
    }

    if (isValidExtensionId(DEFAULT_BRIDGE_EXTENSION_ID)) {
      return { extId: DEFAULT_BRIDGE_EXTENSION_ID, source: "default" };
    }
    return null;
  }

  const bridgeContext = getBridgeContext();

  function canUseExtensionBridge() {
    return Boolean(
      bridgeContext?.extId &&
      global.chrome?.runtime?.sendMessage &&
      global.chrome?.runtime?.__cmsToolsShim !== true
    );
  }

  function sendBridgeMessage(payload) {
    return new Promise((resolve, reject) => {
      if (!canUseExtensionBridge()) {
        reject(new Error("Extension bridge is unavailable"));
        return;
      }
      global.chrome.runtime.sendMessage(bridgeContext.extId, payload, (response) => {
        const runtimeError = global.chrome?.runtime?.lastError;
        if (runtimeError) {
          reject(new Error(runtimeError.message || "Extension bridge request failed"));
          return;
        }
        resolve(response || {});
      });
    });
  }

  async function fetchJsonViaBridge(url) {
    const response = await sendBridgeMessage({
      action: "fetchCmsApiFromWebapp",
      endpoint: url,
    });
    if (!response?.success) {
      throw new Error(response?.error || "Bridge fetch failed");
    }
    if (!response?.ok) {
      const text = String(response?.text || "").slice(0, 320);
      throw new Error(`HTTP ${response?.status || 0}${text ? `: ${text}` : ""}`);
    }
    if (response?.data && typeof response.data === "object") {
      return response.data;
    }
    return parseJsonSafe(response?.text || "") || {};
  }

  async function fetchJsonDirect(url) {
    const response = await fetch(url, {
      method: "GET",
      credentials: "include",
    });
    const text = await response.text().catch(() => "");
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}${text ? `: ${text.slice(0, 320)}` : ""}`);
    }
    return parseJsonSafe(text) || {};
  }

  async function fetchJson(url, options = {}) {
    const preferBridge = options.preferBridge !== false;
    let bridgeError = null;

    if (preferBridge && canUseExtensionBridge()) {
      try {
        return await fetchJsonViaBridge(url);
      } catch (error) {
        bridgeError = error;
      }
    }

    try {
      return await fetchJsonDirect(url);
    } catch (directError) {
      if (bridgeError) {
        throw new Error(
          `Bridge fetch failed (${bridgeError.message || "unknown error"}) and direct fetch failed (${directError.message || "unknown error"})`
        );
      }
      throw directError;
    }
  }

  function setBridgeHint() {
    if (!ui.bridgeHint) return;
    if (canUseExtensionBridge()) {
      ui.bridgeHint.textContent =
        "Extension bridge connected. API requests will use extension fetch for CORS-safe access.";
      ui.bridgeHint.className = "vsc-status vsc-status-bridge vsc-status-ok";
      return;
    }
    ui.bridgeHint.textContent = "";
    ui.bridgeHint.className = "vsc-status vsc-status-bridge";
  }

  function setBridgeFailureHint() {
    if (!ui.bridgeHint) return;
    if (!(global.location.hostname || "").includes(BRIDGE_HOSTNAME_HINT)) return;
    ui.bridgeHint.textContent =
      "Bridge unavailable. Open this module from extension flow for reliable CORS-safe API fetch.";
    ui.bridgeHint.className = "vsc-status vsc-status-bridge";
  }

  function setStatus(message, type = "") {
    if (!ui.statusLine) return;
    ui.statusLine.textContent = message;
    ui.statusLine.className = `vsc-status${type ? ` vsc-status-${type}` : ""}`;
  }

  function setResultMeta(message) {
    if (!ui.resultMeta) return;
    ui.resultMeta.textContent = message || "";
  }

  function getSelectedPublication() {
    const selected = ui.publicationRadios.find((node) => node.checked);
    return normalizePublication(selected?.value || "dh");
  }

  function setSelectedPublication(publication) {
    const normalized = normalizePublication(publication);
    ui.publicationRadios.forEach((node) => {
      node.checked = normalizePublication(node.value) === normalized;
    });
  }

  function buildFilterState() {
    const publication = getSelectedPublication();
    const publicationConfig = getPublicationConfig(publication);
    const fromIso = formatDateValue(ui.fromDate?.value || "", false);
    const toIso = formatDateValue(ui.toDate?.value || "", true);
    const fromDate = fromIso ? new Date(fromIso) : null;
    const toDate = toIso ? new Date(toIso) : null;
    return {
      publication,
      publicationConfig,
      fromDate,
      toDate,
      onlyWithoutHero: Boolean(ui.withoutHero?.checked),
      key: JSON.stringify({
        publication,
        from: ui.fromDate?.value || "",
        to: ui.toDate?.value || "",
        onlyWithoutHero: Boolean(ui.withoutHero?.checked),
      }),
    };
  }

  function clearCacheForNewFilter() {
    state.cacheFilterKey = "";
    state.cacheMatches = [];
    state.cacheScanOffset = 0;
    state.cacheScanExhausted = false;
    state.cacheCdnImage = "";
    state.currentPage = 1;
    state.currentPageResults = [];
    state.filteredResults = [];
  }

  async function resetCacheForFilter(filter) {
    const configUrl = `${filter.publicationConfig.publicOrigin}/api/v1/config`;
    const config = await fetchJson(configUrl, { preferBridge: true });
    state.cacheFilterKey = filter.key;
    state.cacheMatches = [];
    state.cacheScanOffset = 0;
    state.cacheScanExhausted = false;
    state.cacheCdnImage = normalizeCdnImageBase(config?.["cdn-image"] || "");
  }

  function updatePaginationUi() {
    const total = Array.isArray(state.cacheMatches) ? state.cacheMatches.length : 0;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    const hasPrev = state.currentPage > 1;
    const hasNext = state.cacheScanExhausted
      ? total > state.currentPage * PAGE_SIZE
      : total >= state.currentPage * PAGE_SIZE;

    if (ui.prevButton) ui.prevButton.disabled = state.loading || !hasPrev;
    if (ui.nextButton) ui.nextButton.disabled = state.loading || !hasNext;
    if (ui.pageStatus) {
      ui.pageStatus.textContent =
        total === 0
          ? ""
          : state.cacheScanExhausted
            ? `Page ${state.currentPage} / ${totalPages}`
            : `Page ${state.currentPage}`;
    }
  }

  function renderCards(stories, filter) {
    if (!ui.results) return;

    if (!Array.isArray(stories) || !stories.length) {
      ui.results.innerHTML = '<div class="vsc-empty">No stories found for this page and filter.</div>';
      return;
    }

    ui.results.innerHTML = stories
      .map((story) => {
        const headline = escapeHtml(story.headline || "(No headline)");
        const storyId = escapeHtml(story.id || "");
        const sections = escapeHtml((story.sections || []).join(", ") || "No section");
        const publishedAt = escapeHtml(formatPublishedAt(story.publishedAt || ""));
        const publicUrl = escapeHtml(story.publicUrl || "");
        const cmsUrl = escapeHtml(story.cmsUrl || "");
        const hero = String(story.heroImage || "").trim();
        const heroHtml = hero
          ? `<img class="vsc-hero" src="${escapeHtml(hero)}" alt="${headline}" loading="lazy" />`
          : '<div class="vsc-image-wrap-empty">No hero image</div>';

        return `
          <article class="vsc-card">
            <div class="vsc-image-wrap">${heroHtml}</div>
            <div class="vsc-content">
              <h2 class="vsc-headline">${headline}</h2>
              <p class="vsc-meta"><strong>ID:</strong> ${storyId || "-"}</p>
              <p class="vsc-meta"><strong>Sections:</strong> ${sections}</p>
              <p class="vsc-meta"><strong>Published:</strong> ${publishedAt || "-"}</p>
              <p class="vsc-meta"><strong>Publication:</strong> ${escapeHtml(filter.publicationConfig.label)}</p>
              <div class="vsc-links">
                <a class="vsc-link" href="${publicUrl}" target="_blank" rel="noopener noreferrer">Open story</a>
                <a class="vsc-link" href="${cmsUrl}" target="_blank" rel="noopener noreferrer">Open CMS</a>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function applySearchFilter() {
    const filter = state.activeFilter || buildFilterState();
    const query = String(ui.searchInput?.value || "").trim().toLowerCase();
    const source = Array.isArray(state.currentPageResults) ? state.currentPageResults : [];
    const filtered = !query
      ? source
      : source.filter((story) => {
          const haystack = [
            story.headline || "",
            story.id || "",
            ...(story.sections || []),
          ]
            .join(" ")
            .toLowerCase();
          return haystack.includes(query);
        });

    state.filteredResults = filtered;
    global.vartaSetuStories = filtered;
    global.syndicatedPrintStories = filtered;
    renderCards(filtered, filter);

    const start = (state.currentPage - 1) * PAGE_SIZE;
    const end = start + source.length;
    const total = Array.isArray(state.cacheMatches) ? state.cacheMatches.length : 0;
    const base =
      source.length > 0
        ? `Showing ${start + 1}-${end} of ${state.cacheScanExhausted ? total : `at least ${total}`}`
        : "No page results";
    setResultMeta(query ? `${base} | Search matches: ${filtered.length}` : base);
    if (ui.copyButton) ui.copyButton.disabled = state.loading || !filtered.length;
  }

  function renderCurrentPage() {
    const start = (state.currentPage - 1) * PAGE_SIZE;
    const end = start + PAGE_SIZE;
    state.currentPageResults = (state.cacheMatches || []).slice(start, end);
    applySearchFilter();
    updatePaginationUi();
  }

  function setLoadingState(loading) {
    state.loading = Boolean(loading);
    if (ui.fetchButton) ui.fetchButton.disabled = state.loading;
    updatePaginationUi();
    if (ui.copyButton) ui.copyButton.disabled = state.loading || !state.filteredResults.length;
  }

  async function ensureMatchesForPage(targetPage, filter) {
    const neededCount = targetPage * PAGE_SIZE + 1;

    if (state.cacheFilterKey !== filter.key || !Array.isArray(state.cacheMatches)) {
      await resetCacheForFilter(filter);
    }

    while (!state.cacheScanExhausted && state.cacheMatches.length < neededCount) {
      const endpoint =
        `${filter.publicationConfig.publicOrigin}/api/v1/stories` +
        `?template=${encodeURIComponent(TEMPLATE)}` +
        `&limit=${REQUEST_LIMIT}` +
        `&offset=${state.cacheScanOffset}`;

      const data = await fetchJson(endpoint, { preferBridge: true });
      const batch = Array.isArray(data?.stories) ? data.stories : [];
      if (!batch.length) {
        state.cacheScanExhausted = true;
        break;
      }

      let oldestInBatch = null;
      batch.forEach((story) => {
        const timestamp = getStoryTimestamp(story);
        if (timestamp == null) return;
        if (oldestInBatch == null || timestamp < oldestInBatch) {
          oldestInBatch = timestamp;
        }
      });

      for (const story of batch) {
        if (!storyMatchesDateRange(story, filter.fromDate, filter.toDate)) continue;

        const heroImage = getHeroUrl(state.cacheCdnImage, story);
        if (filter.onlyWithoutHero && heroImage) continue;

        state.cacheMatches.push({
          id: story?.id || "",
          headline: story?.headline || "",
          heroImage,
          sections: getSectionNames(story),
          publishedAt:
            story?.["published-at"] ||
            story?.["first-published-at"] ||
            story?.["last-published-at"] ||
            "",
          publicUrl: buildPublicStoryUrl(story, filter.publicationConfig),
          cmsUrl: buildCmsStoryUrl(story, filter.publicationConfig),
        });
      }

      state.cacheScanOffset += batch.length;
      setStatus(
        `Scanning ${filter.publicationConfig.label}: ${state.cacheScanOffset} stories scanned, ${state.cacheMatches.length} matched...`
      );

      await new Promise((resolve) => global.setTimeout(resolve, 0));

      if (filter.fromDate && oldestInBatch != null && oldestInBatch < filter.fromDate.getTime()) {
        state.cacheScanExhausted = true;
      }
      if (batch.length < REQUEST_LIMIT) {
        state.cacheScanExhausted = true;
      }
    }
  }

  function formatFetchError(error) {
    const message = String(error?.message || error || "Fetch failed").trim();
    const corsLikely = /failed to fetch|networkerror|cors/i.test(message);
    const bridgeFailed = /bridge fetch failed|receiving end does not exist|could not establish connection/i.test(
      message
    );
    if ((corsLikely || bridgeFailed) && (global.location.hostname || "").includes(BRIDGE_HOSTNAME_HINT)) {
      setBridgeFailureHint();
      return `${message}. Open this module from extension flow to enable bridge fetch.`;
    }
    return message;
  }

  async function fetchStoriesFirstPage() {
    const filter = buildFilterState();
    if (filter.fromDate && filter.toDate && filter.fromDate > filter.toDate) {
      setStatus("From Date cannot be after To Date.", "error");
      return;
    }

    setLoadingState(true);
    state.activeFilter = filter;
    state.currentPage = 1;
    setStatus(`Fetching ${filter.publicationConfig.label} stories...`);

    try {
      await ensureMatchesForPage(1, filter);
      renderCurrentPage();
      setBridgeHint();
      setStatus(`Fetch complete for ${filter.publicationConfig.label}.`, "ok");
    } catch (error) {
      console.error("Varta Setu Checker fetch failed:", error);
      setStatus(formatFetchError(error), "error");
      state.currentPageResults = [];
      state.filteredResults = [];
      renderCards([], filter);
      setResultMeta("");
    } finally {
      setLoadingState(false);
      updatePaginationUi();
    }
  }

  async function goToNextPage() {
    const filter = buildFilterState();
    state.activeFilter = filter;
    setLoadingState(true);

    try {
      await ensureMatchesForPage(state.currentPage + 1, filter);
      const total = state.cacheMatches.length;
      const hasNext = state.cacheScanExhausted
        ? total > state.currentPage * PAGE_SIZE
        : total >= state.currentPage * PAGE_SIZE;
      if (hasNext) {
        state.currentPage += 1;
        renderCurrentPage();
        setStatus(`Loaded page ${state.currentPage}.`, "ok");
      }
    } catch (error) {
      console.error("Varta Setu Checker next-page failed:", error);
      setStatus(formatFetchError(error), "error");
    } finally {
      setLoadingState(false);
      updatePaginationUi();
    }
  }

  function copyCurrentResults() {
    const rows = state.filteredResults.length ? state.filteredResults : state.currentPageResults;
    if (!rows.length) {
      setStatus("Nothing to copy from current page.", "error");
      return;
    }
    global.navigator.clipboard
      .writeText(JSON.stringify(rows, null, 2))
      .then(() => {
        setStatus(`Copied ${rows.length} stories from current view.`, "ok");
      })
      .catch((error) => {
        console.error("Clipboard copy failed:", error);
        setStatus("Clipboard write failed.", "error");
      });
  }

  function initPublicationFromQuery() {
    const params = new URLSearchParams(global.location.search || "");
    setSelectedPublication(params.get("publication") || "dh");
  }

  function wireUi() {
    ui.fetchButton?.addEventListener("click", fetchStoriesFirstPage);
    ui.copyButton?.addEventListener("click", copyCurrentResults);
    ui.prevButton?.addEventListener("click", () => {
      if (state.loading || state.currentPage <= 1) return;
      state.currentPage -= 1;
      renderCurrentPage();
      setStatus(`Loaded page ${state.currentPage}.`, "ok");
    });
    ui.nextButton?.addEventListener("click", () => {
      if (state.loading) return;
      goToNextPage();
    });
    ui.searchInput?.addEventListener("input", () => {
      applySearchFilter();
    });

    ui.publicationRadios.forEach((radio) => {
      radio.addEventListener("change", () => {
        clearCacheForNewFilter();
        state.activeFilter = null;
        renderCards([], buildFilterState());
        setResultMeta("");
        setStatus(`Publication set to ${getPublicationConfig(getSelectedPublication()).label}. Click Fetch.`);
      });
    });
  }

  initPublicationFromQuery();
  setBridgeHint();
  wireUi();
  updatePaginationUi();
  if (ui.copyButton) ui.copyButton.disabled = true;
})(typeof globalThis !== "undefined" ? globalThis : window);
