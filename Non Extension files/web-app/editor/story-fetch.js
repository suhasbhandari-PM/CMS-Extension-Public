(() => {
  const cdnImageCache = new Map();
  const BRIDGE_ALLOWED_HOST_SUFFIXES = [
    "deccanherald.com",
    "prajavani.net",
    "prajavani.com",
    "quintype.com",
    "quintype.io",
  ];

  function getBridgeExtensionId() {
    const params = new URLSearchParams(window.location.search || "");
    const raw = String(params.get("extId") || "").trim();
    return /^[a-z]{32}$/.test(raw) ? raw : "";
  }

  function isBridgeRequested() {
    const params = new URLSearchParams(window.location.search || "");
    return String(params.get("bridge") || "") === "1";
  }

  function canUseExtensionBridge() {
    const runtime = window.chrome?.runtime;
    if (!runtime || typeof runtime.sendMessage !== "function") return false;
    if (runtime.__cmsToolsShim === true) return false;
    if (!isBridgeRequested()) return false;
    if (!getBridgeExtensionId()) return false;
    return true;
  }

  function isBridgeCandidateEndpoint(endpoint) {
    try {
      const parsed = new URL(endpoint);
      const host = String(parsed.hostname || "").toLowerCase();
      return BRIDGE_ALLOWED_HOST_SUFFIXES.some(
        (suffix) => host === suffix || host.endsWith(`.${suffix}`)
      );
    } catch (_) {
      return false;
    }
  }

  function parseJsonSafe(text) {
    const raw = String(text || "").trim();
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (_) {
      return null;
    }
  }

  function sendBridgeMessage(payload) {
    return new Promise((resolve, reject) => {
      const runtime = window.chrome?.runtime;
      const extensionId = getBridgeExtensionId();
      if (!runtime || typeof runtime.sendMessage !== "function" || !extensionId) {
        reject(new Error("Extension bridge is unavailable"));
        return;
      }

      runtime.sendMessage(extensionId, payload, (response) => {
        const runtimeError = runtime.lastError;
        if (runtimeError) {
          reject(new Error(runtimeError.message || "Extension bridge request failed"));
          return;
        }
        resolve(response || {});
      });
    });
  }

  async function fetchEndpointDirect(endpoint) {
    const response = await fetch(endpoint, { method: "GET" });
    const text = await response.text().catch(() => "");
    return {
      ok: Boolean(response.ok),
      status: Number(response.status || 0),
      text,
      data: parseJsonSafe(text),
      url: response.url || endpoint,
    };
  }

  async function fetchEndpointViaBridge(endpoint) {
    const response = await sendBridgeMessage({
      action: "fetchCmsApiFromWebapp",
      endpoint,
    });
    if (!response?.success) {
      throw new Error(response?.error || "Extension bridge fetch failed");
    }
    return {
      ok: Boolean(response.ok),
      status: Number(response.status || 0),
      text: String(response.text || ""),
      data:
        response?.data && typeof response.data === "object"
          ? response.data
          : parseJsonSafe(response?.text || ""),
      url: String(response?.url || endpoint),
    };
  }

  async function fetchEndpoint(endpoint, options = {}) {
    const preferBridge = options.preferBridge !== false;
    const bridgeEligible =
      preferBridge && canUseExtensionBridge() && isBridgeCandidateEndpoint(endpoint);
    let bridgeError = null;

    if (bridgeEligible) {
      try {
        return await fetchEndpointViaBridge(endpoint);
      } catch (error) {
        bridgeError = error;
      }
    }

    try {
      return await fetchEndpointDirect(endpoint);
    } catch (directError) {
      if (bridgeError) {
        throw new Error(
          `Bridge fetch failed (${bridgeError?.message || "unknown error"}) and direct fetch failed (${directError?.message || "unknown error"})`
        );
      }
      throw directError;
    }
  }

  function normalizeStoryUrl(input) {
    if (!input) return null;
    const trimmed = String(input).trim();
    if (!trimmed) return null;
    try {
      if (/^https?:\/\//i.test(trimmed)) {
        return new URL(trimmed);
      }
    } catch (_) {}
    return null;
  }

  function looksLikeUuid(value) {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      String(value || "")
    );
  }

  function extractStoryIdFromUrl(urlObj) {
    if (!urlObj) return "";
    const match = (urlObj.pathname || "").match(/\/story\/([^/?#]+)(?:[/?#]|$)/i);
    const candidate = match ? match[1] : "";
    return looksLikeUuid(candidate) ? candidate : "";
  }

  function isDirectImageUrl(urlObj) {
    if (!urlObj) return false;
    const href = (urlObj.href || "").toLowerCase();
    const pathname = (urlObj.pathname || "").toLowerCase();
    const hostname = (urlObj.hostname || "").toLowerCase();
    if (/\.(jpg|jpeg|jfif|png|webp|gif|avif|svg)(?:$|[?#])/.test(href)) return true;
    if (/thumbor/i.test(hostname) && /\.(jpg|jpeg|jfif|png|webp|gif|avif|svg)$/.test(pathname)) {
      return true;
    }
    if (hostname.endsWith("images.assettype.com")) return true;
    return false;
  }

  function extractSlugFromUrl(urlObj) {
    if (!urlObj) return "";
    return urlObj.pathname.replace(/^\/+/, "").replace(/\/+$/, "");
  }

  function normalizeAssetUrl(raw, origin, cdnBase) {
    if (!raw) return "";
    if (/^https?:\/\//i.test(raw)) return raw;
    if (raw.startsWith("//")) return `https:${raw}`;
    const base = cdnBase || origin || "";
    if (!base) return raw;
    return `${base.replace(/\/+$/, "")}/${raw.replace(/^\/+/, "")}`;
  }

  async function fetchCdnImageBase(origin) {
    if (cdnImageCache.has(origin)) return cdnImageCache.get(origin);
    let base = "";
    try {
      const result = await fetchEndpoint(`${origin}/api/v1/config`, { preferBridge: true });
      if (!result?.ok) {
        cdnImageCache.set(origin, "");
        return "";
      }
      const data =
        result?.data && typeof result.data === "object"
          ? result.data
          : parseJsonSafe(result?.text || "") || {};
      base = data?.["cdn-image"] || "";
    } catch (_) {
      cdnImageCache.set(origin, "");
      return "";
    }
    if (base && !/^https?:\/\//i.test(base)) {
      base = `https://${base.replace(/^\/+/, "")}`;
    }
    cdnImageCache.set(origin, base);
    return base;
  }

  function pickHeroImageUrl(story) {
    if (!story) return "";
    const direct = story["hero-image-url"];
    if (direct) return direct;
    const altHome = story?.alternative?.home?.default?.["hero-image"]?.["hero-image-url"];
    if (altHome) return altHome;
    const altSocial = story?.alternative?.social?.default?.["hero-image"]?.["hero-image-url"];
    if (altSocial) return altSocial;
    return "";
  }

  function pickSectionTitle(story) {
    if (!story || typeof story !== "object") return "";
    const candidates = [
      story?.["section-name"],
      story?.section?.["display-name"],
      story?.section?.name,
      Array.isArray(story?.sections) ? story.sections[0]?.["display-name"] : "",
      Array.isArray(story?.sections) ? story.sections[0]?.name : "",
      story?.metadata?.section,
    ];
    for (const value of candidates) {
      const text = String(value || "").trim();
      if (text) return text;
    }
    return "";
  }

  async function fetchStoryForUrl(urlObj, options = {}) {
    const slug = extractSlugFromUrl(urlObj);
    const storyIdFromUrl = extractStoryIdFromUrl(urlObj);
    if (!slug && !storyIdFromUrl) throw new Error("Missing story slug or story ID in URL");

    const activePublication = options.activePublication === "prajavani" ? "prajavani" : "dh";
    const candidateOrigins = [urlObj.origin];
    const host = (urlObj.hostname || "").toLowerCase();
    if (host.endsWith("quintype.com")) {
      const publicOrigin =
        activePublication === "prajavani"
          ? "https://www.prajavani.net"
          : "https://www.deccanherald.com";
      if (!candidateOrigins.includes(publicOrigin)) {
        candidateOrigins.push(publicOrigin);
      }
    }

    let story = null;
    let resolvedOrigin = urlObj.origin;
    let lastError = "";
    for (const origin of candidateOrigins) {
      const endpoints = [];
      if (storyIdFromUrl) endpoints.push(`${origin}/api/v1/stories/${storyIdFromUrl}`);
      if (slug) {
        endpoints.push(`${origin}/api/v1/stories-by-slug?slug=${encodeURIComponent(slug)}`);
      }
      for (const endpoint of endpoints) {
        try {
          const result = await fetchEndpoint(endpoint, { preferBridge: true });
          if (!result.ok) {
            const errorText = String(result.text || "").slice(0, 240);
            lastError = `Story fetch failed: ${result.status} ${errorText}`.trim();
            continue;
          }
          const data =
            result?.data && typeof result.data === "object"
              ? result.data
              : parseJsonSafe(result?.text || "") || {};
          story = data?.story || data;
          if (story && typeof story === "object") {
            resolvedOrigin = origin;
            break;
          }
          lastError = "Story fetch succeeded but response did not include a story object";
        } catch (error) {
          lastError = `Story fetch failed: ${error?.message || String(error || "")}`.trim();
        }
      }
      if (story && typeof story === "object") break;
    }
    if (!story || typeof story !== "object") {
      throw new Error(lastError || "Story fetch failed");
    }

    let cdnBase = await fetchCdnImageBase(resolvedOrigin);
    if (!cdnBase) {
      const resolvedHost = (new URL(resolvedOrigin).hostname || "").toLowerCase();
      if (
        resolvedHost.endsWith("deccanherald.com") ||
        resolvedHost.endsWith("prajavani.net") ||
        resolvedHost.endsWith("quintype.com")
      ) {
        cdnBase = "https://media.assettype.com";
      }
    }

    const heroS3 = story?.["hero-image-s3-key"] || "";
    let heroUrl = pickHeroImageUrl(story);
    heroUrl = normalizeAssetUrl(heroUrl, resolvedOrigin, cdnBase);
    if (!heroUrl && heroS3) {
      heroUrl = normalizeAssetUrl(heroS3, resolvedOrigin, cdnBase);
    }
    if (!heroUrl) {
      throw new Error("Hero image URL not found in story response");
    }

    let canonicalUrl = story?.url || urlObj.toString();
    if (canonicalUrl && /^\/[^/]/.test(canonicalUrl)) {
      canonicalUrl = `${resolvedOrigin.replace(/\/+$/, "")}${canonicalUrl}`;
    }

    return {
      story,
      storyId: story?.id || storyIdFromUrl || "",
      storyTemplate: String(story?.["story-template"] || "").toLowerCase(),
      heroUrl,
      cdnBase,
      origin: resolvedOrigin,
      headline: story?.headline || "",
      sectionTitle: pickSectionTitle(story),
      slug: story?.slug || slug,
      url: canonicalUrl,
    };
  }

  window.EditorStoryFetch = {
    normalizeStoryUrl,
    isDirectImageUrl,
    normalizeAssetUrl,
    fetchStoryForUrl,
  };
})();
