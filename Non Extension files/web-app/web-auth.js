(function initCmsToolsWebAuth(global) {
  if (!global || global.CmsToolsWebAuth) return;

  const LOGIN_PATH = "/login/";
  const DEFAULT_EDITOR_PATH = "/editor/";

  function decodeJwtPayload(token) {
    const raw = String(token || "").trim();
    if (!raw) return null;
    const parts = raw.split(".");
    if (parts.length < 2) return null;
    try {
      const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
      const padded = base64 + "=".repeat((4 - (base64.length % 4 || 4)) % 4);
      return JSON.parse(atob(padded));
    } catch (_error) {
      return null;
    }
  }

  function isJwtExpired(token, skewSeconds = 60) {
    const payload = decodeJwtPayload(token);
    const exp = Number(payload?.exp || 0);
    if (!Number.isFinite(exp) || exp <= 0) return false;
    return exp * 1000 <= Date.now() + skewSeconds * 1000;
  }

  async function getStoredSession() {
    try {
      const stored = await global.chrome.storage.local.get("supabase_session");
      return stored?.supabase_session || null;
    } catch (_error) {
      return null;
    }
  }

  async function setStoredSession(session) {
    try {
      await global.chrome.storage.local.set({ supabase_session: session });
    } catch (_error) {
      // Ignore storage failures and let callers surface auth errors instead.
    }
    return session;
  }

  async function clearStoredSession() {
    try {
      await global.chrome.storage.local.remove("supabase_session");
    } catch (_error) {
      // Ignore storage failures and let callers surface auth errors instead.
    }
  }

  async function refreshStoredSession(refreshToken) {
    const token = String(refreshToken || "").trim();
    if (!token) return null;
    const supabaseUrl = String(global.SUPABASE_URL || "").trim();
    const supabaseKey = String(global.SUPABASE_ANON_KEY || "").trim();
    if (!supabaseUrl || !supabaseKey) return null;

    const response = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=refresh_token`, {
      method: "POST",
      headers: {
        apikey: supabaseKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refresh_token: token }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data?.access_token) {
      return null;
    }
    await setStoredSession(data);
    return data;
  }

  async function ensureUsableSession(options = {}) {
    const session = await getStoredSession();
    const token = String(session?.access_token || "").trim();
    if (!token && options.allowRefresh && session?.refresh_token) {
      const refreshed = await refreshStoredSession(session.refresh_token).catch(() => null);
      if (refreshed?.access_token && !isJwtExpired(refreshed.access_token)) {
        return refreshed;
      }
      if (options.clearOnFailure) await clearStoredSession();
      return null;
    }

    if (!token) {
      if (options.clearOnFailure) await clearStoredSession();
      return null;
    }

    if (!isJwtExpired(token)) {
      return session;
    }

    if (!options.allowRefresh || !session?.refresh_token) {
      if (options.clearOnFailure) await clearStoredSession();
      return null;
    }

    const refreshed = await refreshStoredSession(session.refresh_token).catch(() => null);
    if (refreshed?.access_token && !isJwtExpired(refreshed.access_token)) {
      return refreshed;
    }

    if (options.clearOnFailure) await clearStoredSession();
    return null;
  }

  function buildHostedUrl(pathname, params = {}) {
    const url = new URL(pathname, global.location.origin);
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    });
    return url.toString();
  }

  function redirectToLogin(options = {}) {
    const next =
      options.next ||
      `${global.location.pathname}${global.location.search || ""}${global.location.hash || ""}`;
    global.location.href = buildHostedUrl(LOGIN_PATH, {
      next,
      reason: options.reason || "",
      source: options.source || "",
    });
  }

  function redirectToEditor(options = {}) {
    const next = String(options.next || "").trim();
    if (next && next.startsWith("/")) {
      global.location.href = buildHostedUrl(next);
      return;
    }
    global.location.href = buildHostedUrl(DEFAULT_EDITOR_PATH);
  }

  function getNextPath(defaultPath = DEFAULT_EDITOR_PATH) {
    const params = new URLSearchParams(global.location.search);
    const next = String(params.get("next") || "").trim();
    return next.startsWith("/") ? next : defaultPath;
  }

  global.CmsToolsWebAuth = {
    clearStoredSession,
    decodeJwtPayload,
    ensureUsableSession,
    getNextPath,
    getStoredSession,
    isJwtExpired,
    refreshStoredSession,
    redirectToEditor,
    redirectToLogin,
    setStoredSession,
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
