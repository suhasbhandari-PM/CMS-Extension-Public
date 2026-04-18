const authStatus = document.getElementById("authStatus");
const authLogin = document.getElementById("authLogin");
const authLogout = document.getElementById("authLogout");
const openEditor = document.getElementById("openEditor");
const openOptions = document.getElementById("openOptions");
const publicationField = document.getElementById("publicationField");
const popupPublicationDH = document.getElementById("popupPublicationDH");
const popupPublicationPV = document.getElementById("popupPublicationPV");

const authState = {
  session: null,
};
const HOSTED_WEBAPP_ORIGIN = "https://cms-extension.pages.dev";
const HOSTED_EDITOR_PATH = "/editor/";
const HOSTED_LOGIN_PATH = "/login/";

const {
  getSupabaseConfig,
  loadActivePublication,
  saveActivePublication,
} = self.SeoExtensionShared;

function setAuthStatus(message, type = "") {
  if (!authStatus) return;
  authStatus.textContent = message;
  authStatus.className = `status${type ? ` ${type}` : ""}`;
}

function updateAuthUI() {
  const { ok } = getSupabaseConfig();
  if (!ok) {
    setAuthStatus("Missing Supabase config", "error");
    authLogin.disabled = true;
    authLogout.disabled = true;
    openEditor.disabled = true;
    return;
  }

  const session = authState.session;
  const email = session?.user?.email || "";
  if (session && session.access_token) {
    setAuthStatus(`Logged in${email ? `: ${email}` : ""}`, "ok");
    if (authLogin) {
      authLogin.disabled = false;
      authLogin.textContent = "Re-auth on web app";
      authLogin.style.display = "";
    }
    authLogout.disabled = false;
    openEditor.disabled = false;
    authLogout.style.display = "";
    openEditor.style.display = "";
    openOptions.style.display = "";
    if (publicationField) publicationField.style.display = "";
  } else {
    setAuthStatus("Not logged in. Use hosted web login.", "");
    authLogin.disabled = false;
    authLogin.textContent = "Log in on web app";
    authLogout.disabled = true;
    openEditor.disabled = false;
    authLogout.style.display = "none";
    openEditor.style.display = "";
    openOptions.style.display = "none";
    if (publicationField) publicationField.style.display = "";
    if (authLogin) authLogin.style.display = "";
  }
}

function ensurePopupLogin(actionName) {
  const session = authState.session;
  if (session && session.access_token) return true;
  setAuthStatus("Login required", "error");
  return false;
}

async function loadStoredSession() {
  try {
    const stored = await chrome.storage.local.get("supabase_session");
    const session = stored?.supabase_session || null;
    authState.session = session;
  } catch (_) {
    authState.session = null;
  }
  updateAuthUI();
}

async function clearSession() {
  authState.session = null;
  try {
    await chrome.storage.local.remove("supabase_session");
  } catch (_) {}
  updateAuthUI();
}

async function logoutSession() {
  const { url, key } = getSupabaseConfig();
  const token = authState.session?.access_token;
  if (!token) return;
  await fetch(`${url}/auth/v1/logout`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  }).catch(() => {});
}

function getExtensionId() {
  return String(chrome?.runtime?.id || "").trim();
}

function normalizePublication(publication) {
  return String(publication || "").toLowerCase() === "prajavani" ? "prajavani" : "dh";
}

function buildHostedEditorQuery(publication) {
  const publicationKey = normalizePublication(publication);
  const params = new URLSearchParams();
  params.set("publication", publicationKey);
  params.set("source", "extension");
  params.set("bridge", "1");
  const extensionId = getExtensionId();
  if (extensionId) {
    params.set("extId", extensionId);
  }
  return params.toString();
}

function buildHostedEditorUrl(publication) {
  const url = new URL(HOSTED_EDITOR_PATH, HOSTED_WEBAPP_ORIGIN);
  url.search = buildHostedEditorQuery(publication);
  return url.toString();
}

function buildHostedLoginUrl(publication, reason = "") {
  const publicationKey = normalizePublication(publication);
  const url = new URL(HOSTED_LOGIN_PATH, HOSTED_WEBAPP_ORIGIN);
  url.searchParams.set("source", "extension");
  url.searchParams.set("bridge", "1");
  url.searchParams.set("publication", publicationKey);
  url.searchParams.set("next", `${HOSTED_EDITOR_PATH}?${buildHostedEditorQuery(publicationKey)}`);
  const extensionId = getExtensionId();
  if (extensionId) {
    url.searchParams.set("extId", extensionId);
  }
  if (reason) {
    url.searchParams.set("reason", String(reason));
  }
  return url.toString();
}

async function openHostedLogin(reason = "") {
  const publication = await loadActivePublication().catch(() => "dh");
  chrome.tabs.create({ url: buildHostedLoginUrl(publication, reason) });
}

async function openHostedEditor() {
  if (!authState.session?.access_token) {
    await loadStoredSession();
  }
  const publication = await loadActivePublication().catch(() => "dh");
  if (!authState.session?.access_token) {
    chrome.tabs.create({ url: buildHostedLoginUrl(publication, "open-editor") });
    return;
  }
  chrome.tabs.create({ url: buildHostedEditorUrl(publication) });
}

authLogin?.addEventListener("click", async () => {
  setAuthStatus("Opening hosted login...");
  await openHostedLogin("popup-login");
});

authLogout?.addEventListener("click", async () => {
  setAuthStatus("Logging out...");
  const publication = await loadActivePublication().catch(() => "dh");
  await logoutSession();
  await clearSession();
  chrome.runtime.sendMessage({
    action: "syncHostedWebappLogout",
    publication,
    reason: "popup-logout",
  }, () => {
    // Best effort sync; popup UI is already cleared locally.
  });
});

openEditor?.addEventListener("click", () => {
  openHostedEditor();
});

openOptions?.addEventListener("click", () => {
  if (!ensurePopupLogin("open-options")) return;
  chrome.runtime.openOptionsPage();
});

function loadPublicationSetting() {
  loadActivePublication().then((publication) => {
    if (publication === "prajavani") {
      popupPublicationPV.checked = true;
    } else {
      popupPublicationDH.checked = true;
    }
  });
}

async function savePublicationSetting(publication) {
  const normalized = await saveActivePublication(publication);
  chrome.runtime.sendMessage({
    action: "syncPublicationToHostedEditors",
    publication: normalized,
  }, () => {
    // Best effort sync for open hosted editor tabs.
  });
}

popupPublicationDH?.addEventListener("change", () => {
  if (popupPublicationDH.checked) savePublicationSetting("dh");
});

popupPublicationPV?.addEventListener("change", () => {
  if (popupPublicationPV.checked) savePublicationSetting("prajavani");
});

chrome.storage.onChanged?.addListener((changes, areaName) => {
  if (areaName !== "local" || !changes?.supabase_session) return;
  authState.session = changes.supabase_session.newValue || null;
  updateAuthUI();
});

loadStoredSession();
loadPublicationSetting();
