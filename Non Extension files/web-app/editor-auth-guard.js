(function initCmsToolsEditorAuthGuard(global) {
  if (!global?.CmsToolsWebAuth) return;

  const {
    ensureUsableSession,
    redirectToLogin,
    setStoredSession,
  } = global.CmsToolsWebAuth;

  const searchParams = new URLSearchParams(global.location.search || "");
  const extensionBridgeRequested = String(searchParams.get("bridge") || "") === "1";

  function getExtensionIdFromQuery() {
    const raw = String(searchParams.get("extId") || "").trim();
    return /^[a-z]{32}$/.test(raw) ? raw : "";
  }

  const extensionId = getExtensionIdFromQuery();

  function canUseExtensionBridge() {
    return Boolean(
      extensionBridgeRequested &&
      extensionId &&
      global.chrome?.runtime?.sendMessage &&
      global.chrome?.runtime?.__cmsToolsShim !== true
    );
  }

  function sanitizeSession(session) {
    const accessToken = String(session?.access_token || "").trim();
    if (!accessToken) return null;
    return {
      access_token: accessToken,
      refresh_token: String(session?.refresh_token || "").trim() || undefined,
      expires_at: Number(session?.expires_at || 0) || undefined,
      expires_in: Number(session?.expires_in || 0) || undefined,
      token_type: String(session?.token_type || "").trim() || undefined,
      user: session?.user?.id
        ? {
            id: String(session.user.id),
            email: String(session.user.email || ""),
          }
        : undefined,
    };
  }

  function sendBridgeMessage(payload) {
    return new Promise((resolve, reject) => {
      if (!canUseExtensionBridge()) {
        resolve({ success: false, skipped: true, reason: "bridge-unavailable" });
        return;
      }

      global.chrome.runtime.sendMessage(extensionId, payload, (response) => {
        const runtimeError = global.chrome?.runtime?.lastError;
        if (runtimeError) {
          reject(new Error(runtimeError.message || "Extension bridge request failed"));
          return;
        }
        resolve(response || {});
      });
    });
  }

  async function hydrateSessionFromExtensionBridge() {
    if (!canUseExtensionBridge()) return null;
    const response = await sendBridgeMessage({
      action: "getSupabaseSessionFromWebapp",
    });
    if (response?.skipped || !response?.success) return null;
    const session = sanitizeSession(response?.session);
    if (!session?.access_token) return null;
    if (typeof setStoredSession === "function") {
      await setStoredSession(session);
    }
    return session;
  }

  async function enforceHostedEditorAuth() {
    const session = await ensureUsableSession({
      allowRefresh: true,
      clearOnFailure: true,
    });
    if (session?.access_token) {
      document.documentElement.dataset.authReady = "true";
      return;
    }

    const bridgedSession = await hydrateSessionFromExtensionBridge().catch(() => null);
    if (bridgedSession?.access_token) {
      const usableSession = await ensureUsableSession({
        allowRefresh: true,
        clearOnFailure: true,
      });
      if (usableSession?.access_token) {
        document.documentElement.dataset.authReady = "true";
        return;
      }
    }

    redirectToLogin({ reason: "editor" });
  }

  enforceHostedEditorAuth();
})(typeof globalThis !== "undefined" ? globalThis : window);
