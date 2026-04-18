(function initCmsToolsHostedLogin(global) {
  const form = document.getElementById("loginForm");
  const emailInput = document.getElementById("loginEmail");
  const passwordInput = document.getElementById("loginPassword");
  const loginButton = document.getElementById("loginButton");
  const continueButton = document.getElementById("continueButton");
  const loginStatus = document.getElementById("loginStatus");
  const loginMeta = document.getElementById("loginMeta");
  const sessionActions = document.getElementById("sessionActions");
  const logoutButton = document.getElementById("logoutButton");

  const {
    clearStoredSession,
    ensureUsableSession,
    getNextPath,
    getStoredSession,
    redirectToEditor,
    setStoredSession,
  } = global.CmsToolsWebAuth || {};

  const {
    SUPABASE_URL,
    SUPABASE_ANON_KEY,
  } = global;
  const searchParams = new URLSearchParams(global.location.search || "");

  function getNextPathParams() {
    const next = String(searchParams.get("next") || "").trim();
    if (!next || !next.startsWith("/")) return null;
    try {
      return new URL(next, global.location.origin).searchParams;
    } catch (_error) {
      return null;
    }
  }

  const nextPathParams = getNextPathParams();
  const extensionBridgeRequested =
    String(searchParams.get("bridge") || "") === "1" ||
    String(nextPathParams?.get("bridge") || "") === "1";

  function getExtensionIdFromQuery() {
    const raw =
      String(searchParams.get("extId") || "").trim() ||
      String(nextPathParams?.get("extId") || "").trim();
    return /^[a-z]{32}$/.test(raw) ? raw : "";
  }

  const extensionId = getExtensionIdFromQuery();
  const syncLogoutRequested = String(searchParams.get("syncLogout") || "") === "1";

  function setStatus(message, type = "") {
    if (!loginStatus) return;
    loginStatus.textContent = message;
    loginStatus.className = `status-line${type ? ` ${type}` : ""}`;
  }

  function setMeta(message) {
    if (loginMeta) loginMeta.textContent = message || "";
  }

  function setBusy(isBusy) {
    if (loginButton) loginButton.disabled = isBusy;
    if (emailInput) emailInput.disabled = isBusy;
    if (passwordInput) passwordInput.disabled = isBusy;
  }

  function setSessionActionsVisible(isVisible) {
    if (sessionActions) sessionActions.hidden = !isVisible;
    if (continueButton) continueButton.hidden = !isVisible;
    if (logoutButton) logoutButton.hidden = !isVisible;
  }

  function setFormVisible(isVisible) {
    if (form) form.hidden = !isVisible;
  }

  function canUseExtensionBridge() {
    return Boolean(
      extensionBridgeRequested &&
      extensionId &&
      global.chrome?.runtime?.sendMessage &&
      global.chrome?.runtime?.__cmsToolsShim !== true
    );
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

  async function syncSessionToExtension(session) {
    const accessToken = String(session?.access_token || "").trim();
    if (!accessToken) {
      return { success: false, skipped: true, reason: "missing-token" };
    }

    const response = await sendBridgeMessage({
      action: "setSupabaseSessionFromWebapp",
      session,
    });

    if (response?.skipped) {
      return response;
    }

    if (!response?.success) {
      throw new Error(response?.error || "Extension session sync failed");
    }

    return { success: true };
  }

  async function clearSessionInExtension() {
    const response = await sendBridgeMessage({
      action: "clearSupabaseSessionFromWebapp",
    });
    if (response?.skipped) return response;
    if (!response?.success) {
      throw new Error(response?.error || "Extension logout sync failed");
    }
    return { success: true };
  }

  async function getSessionFromExtensionBridge() {
    const response = await sendBridgeMessage({
      action: "getSupabaseSessionFromWebapp",
    });
    if (response?.skipped) return null;
    if (!response?.success) {
      throw new Error(response?.error || "Extension session fetch failed");
    }
    return response?.session || null;
  }

  async function loginWithEmailPassword(email, password) {
    const response = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_ANON_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = data?.error_description || data?.error || "Login failed";
      throw new Error(message);
    }
    return data;
  }

  async function bootstrapExistingSession() {
    if (typeof ensureUsableSession !== "function") return;
    let session = await ensureUsableSession({
      allowRefresh: true,
      clearOnFailure: true,
    });
    let extensionSession = null;

    if (canUseExtensionBridge()) {
      try {
        extensionSession = await getSessionFromExtensionBridge();
      } catch (error) {
        setMeta(
          `Could not read extension session: ${error?.message || "unknown error"}.`
        );
      }
    }

    if (canUseExtensionBridge()) {
      const hostedToken = String(session?.access_token || "").trim();
      const extensionToken = String(extensionSession?.access_token || "").trim();

      if (!extensionToken && hostedToken) {
        await logoutHostedSession();
        if (typeof clearStoredSession === "function") {
          await clearStoredSession();
        }
        session = null;
      } else if (extensionToken && (!hostedToken || extensionToken !== hostedToken)) {
        if (typeof setStoredSession === "function") {
          await setStoredSession(extensionSession);
          session = extensionSession;
        }
      }
    }

    if (!session?.access_token) {
      setFormVisible(true);
      setSessionActionsVisible(false);
      setBusy(false);
      return;
    }

    setFormVisible(false);
    setSessionActionsVisible(true);
    setStatus(`Already signed in${session?.user?.email ? `: ${session.user.email}` : ""}`, "ok");
    if (canUseExtensionBridge()) {
      try {
        await syncSessionToExtension(session);
        setMeta("Extension session is synced. Continue to editor or log out.");
      } catch (error) {
        setMeta(
          `Hosted session is valid, but extension sync failed: ${error?.message || "unknown error"}.`
        );
      }
    } else {
      setMeta("Continue to the editor or clear the hosted session to sign in again.");
    }
    setBusy(true);
  }

  async function runForcedLogoutSync() {
    setBusy(true);
    setStatus("Syncing hosted logout...");
    setMeta("");

    await logoutHostedSession();
    if (typeof clearStoredSession === "function") {
      await clearStoredSession();
    }
    if (canUseExtensionBridge()) {
      await clearSessionInExtension().catch(() => {});
    }

    setSessionActionsVisible(false);
    setFormVisible(true);
    setBusy(false);
    if (passwordInput) passwordInput.value = "";
    setStatus("Logged out. Sign in again.", "");
    setMeta("Hosted session cleared from extension logout sync.");
  }

  async function logoutHostedSession() {
    const session = typeof getStoredSession === "function" ? await getStoredSession() : null;
    const token = String(session?.access_token || "").trim();
    if (!token) return;
    await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }).catch(() => {});
  }

  form?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = String(emailInput?.value || "").trim();
    const password = String(passwordInput?.value || "");

    if (!email || !password) {
      setStatus("Enter email and password", "error");
      return;
    }

    setBusy(true);
    setStatus("Logging in...");
    setMeta("Supabase password grant is being used for the hosted editor flow.");

    try {
      const session = await loginWithEmailPassword(email, password);
      await setStoredSession(session);
      if (canUseExtensionBridge()) {
        await syncSessionToExtension(session);
      }
      setFormVisible(false);
      setSessionActionsVisible(true);
      setStatus(`Logged in${session?.user?.email ? `: ${session.user.email}` : ""}`, "ok");
      setMeta(
        canUseExtensionBridge()
          ? "Extension session synced. Redirecting to the hosted editor..."
          : "Redirecting to the hosted editor..."
      );
      redirectToEditor({ next: getNextPath("/editor/") });
    } catch (error) {
      setStatus(error?.message || "Login failed", "error");
      setMeta("");
      setBusy(false);
    }
  });

  continueButton?.addEventListener("click", async () => {
    if (canUseExtensionBridge() && typeof getStoredSession === "function") {
      const session = await getStoredSession().catch(() => null);
      if (session?.access_token) {
        await syncSessionToExtension(session).catch(() => {});
      }
    }
    redirectToEditor({ next: getNextPath("/editor/") });
  });

  logoutButton?.addEventListener("click", async () => {
    setBusy(true);
    setStatus("Logging out...");
    setMeta("");
    await logoutHostedSession();
    setSessionActionsVisible(false);
    if (typeof clearStoredSession === "function") {
      await clearStoredSession();
    }
    if (canUseExtensionBridge()) {
      await clearSessionInExtension().catch(() => {});
    }
    setFormVisible(true);
    setBusy(false);
    if (passwordInput) passwordInput.value = "";
    setStatus("Logged out. Sign in again.", "");
    setMeta("");
  });

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    setFormVisible(true);
    setStatus("Missing Supabase config", "error");
    setMeta("Check web-app/supabase-config.js before using hosted login.");
    setBusy(true);
    return;
  }

  setFormVisible(true);
  setSessionActionsVisible(false);
  if (syncLogoutRequested) {
    runForcedLogoutSync();
    return;
  }
  bootstrapExistingSession();
})(typeof globalThis !== "undefined" ? globalThis : window);
