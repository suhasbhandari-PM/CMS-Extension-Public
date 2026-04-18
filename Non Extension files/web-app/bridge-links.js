(function initCmsToolsBridgeLinks(global) {
  if (!global || !global.document) return;

  function normalizePublication(value) {
    const normalized = String(value || "").trim().toLowerCase();
    return normalized === "prajavani" || normalized === "pv" ? "prajavani" : "dh";
  }

  function readBridgeState() {
    const params = new URLSearchParams(global.location.search || "");
    if (String(params.get("bridge") || "") !== "1") return null;
    const extId = String(params.get("extId") || "").trim();
    if (!/^[a-z]{32}$/.test(extId)) return null;

    const publicationRaw = String(params.get("publication") || "").trim();
    const sourceRaw = String(params.get("source") || "").trim();

    return {
      bridge: "1",
      extId,
      publication: publicationRaw ? normalizePublication(publicationRaw) : "",
      source: sourceRaw || "",
    };
  }

  function applyBridgeStateToLinks() {
    const state = readBridgeState();
    if (!state) return;

    const links = global.document.querySelectorAll("a[data-preserve-bridge]");
    links.forEach((link) => {
      const href = String(link.getAttribute("href") || "").trim();
      if (!href || href.startsWith("#")) return;

      let url;
      try {
        url = new URL(href, global.location.origin);
      } catch (_error) {
        return;
      }

      url.searchParams.set("bridge", state.bridge);
      url.searchParams.set("extId", state.extId);
      if (state.publication && !url.searchParams.has("publication")) {
        url.searchParams.set("publication", state.publication);
      }
      if (state.source && !url.searchParams.has("source")) {
        url.searchParams.set("source", state.source);
      }

      link.setAttribute("href", url.toString());
    });
  }

  if (global.document.readyState === "loading") {
    global.document.addEventListener("DOMContentLoaded", applyBridgeStateToLinks);
  } else {
    applyBridgeStateToLinks();
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
