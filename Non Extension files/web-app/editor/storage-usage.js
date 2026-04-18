(function initEditorStorageUsage(global) {
  const DEFAULT_PLAN_BYTES = 1024 * 1024 * 1024;
  const LOGIN_STATUS_PATTERN = /(login required|login expired|log in again)/i;

  function formatBytes(value) {
    const bytes = Number(value);
    if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
    const units = ["B", "KB", "MB", "GB", "TB"];
    const exponent = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
    const scaled = bytes / 1024 ** exponent;
    const decimals = scaled >= 100 || exponent === 0 ? 0 : scaled >= 10 ? 1 : 2;
    return `${scaled.toFixed(decimals)} ${units[exponent]}`;
  }

  function createController(options = {}) {
    const elements = options.elements || {};
    const planBytes = Number(options.planBytes) > 0 ? Number(options.planBytes) : DEFAULT_PLAN_BYTES;
    let hasLoaded = false;

    function buildHostedLoginUrl() {
      try {
        const next =
          `${global.location.pathname}${global.location.search || ""}${global.location.hash || ""}`;
        const url = new URL("/login/", global.location.origin);
        url.searchParams.set("next", next);
        url.searchParams.set("reason", "editor");
        url.searchParams.set("source", "editor");
        return url.toString();
      } catch (_error) {
        return "/login/";
      }
    }

    function getLoginHref() {
      const protocol = String(global.location?.protocol || "").toLowerCase();
      if (protocol === "http:" || protocol === "https:") {
        return buildHostedLoginUrl();
      }
      return "#";
    }

    function openLogin() {
      try {
        if (global.CmsToolsWebAuth?.redirectToLogin) {
          global.CmsToolsWebAuth.redirectToLogin({
            reason: "editor",
            source: "editor",
          });
          return;
        }
      } catch (_error) {}

      try {
        if (global.chrome?.runtime?.sendMessage) {
          global.chrome.runtime.sendMessage({
            action: "openLoginPopup",
            reason: "editor",
          }, () => {});
          return;
        }
      } catch (_error) {}

      const href = getLoginHref();
      if (href && href !== "#") {
        global.location.href = href;
      }
    }

    function setVisibility(isVisible) {
      const field = elements.field;
      if (!field) return;
      if (isVisible) {
        field.removeAttribute("hidden");
      } else {
        field.setAttribute("hidden", "");
      }
      if (elements.refreshButton) {
        elements.refreshButton.hidden = !isVisible;
      }
    }

    function setStatus(message, type = "") {
      if (!elements.status) return;
      const text = String(message || "");
      elements.status.className = `status-line${type ? ` ${type}` : ""}`;
      elements.status.textContent = text;

      if (!LOGIN_STATUS_PATTERN.test(text)) return;

      elements.status.textContent = "";
      const textNode = document.createTextNode(text.endsWith(" ") ? text : `${text} `);
      const link = document.createElement("a");
      link.href = getLoginHref();
      link.className = "status-login-link";
      link.textContent = "Log in";
      link.addEventListener("click", (event) => {
        event.preventDefault();
        openLogin();
      });
      elements.status.append(textNode, link);
    }

    function setDetail(message) {
      if (!elements.detail) return;
      elements.detail.textContent = message;
    }

    function renderUsage(data = {}) {
      const projectUsedBytes = Number(data.projectUsedBytes || 0);
      const bucketUsedBytes = Number(data.bucketUsedBytes || 0);
      const bucketFileCount = Number(data.bucketFileCount || 0);
      const projectRemainingBytes = Math.max(0, planBytes - projectUsedBytes);
      const percentUsed = planBytes > 0 ? Math.min(100, (projectUsedBytes / planBytes) * 100) : 0;
      setStatus(
        `Storage used: ${formatBytes(projectUsedBytes)} / ${formatBytes(planBytes)} (${percentUsed.toFixed(1)}%)`,
        projectRemainingBytes <= 100 * 1024 * 1024 ? "warning" : "ok"
      );
      setDetail(
        `Approx left: ${formatBytes(projectRemainingBytes)}. instagram-temp: ${formatBytes(bucketUsedBytes)} across ${bucketFileCount} file${bucketFileCount === 1 ? "" : "s"}.`
      );
    }

    async function refresh() {
      if (typeof options.fetchUsage !== "function") {
        throw new Error("Missing storage usage fetcher");
      }
      setStatus("Loading storage usage...", "");
      setDetail("");
      if (elements.refreshButton) elements.refreshButton.disabled = true;
      try {
        const data = await options.fetchUsage();
        hasLoaded = true;
        renderUsage(data);
        return data;
      } catch (error) {
        setStatus(error?.message || "Could not load storage usage.", "error");
        setDetail("");
        throw error;
      } finally {
        if (elements.refreshButton) elements.refreshButton.disabled = false;
      }
    }

    function ensureLoaded() {
      if (hasLoaded) return Promise.resolve(null);
      return refresh();
    }

    elements.refreshButton?.addEventListener("click", (event) => {
      event.preventDefault();
      refresh().catch(() => {});
    });

    return {
      ensureLoaded,
      refresh,
      renderUsage,
      setVisibility,
    };
  }

  global.EditorStorageUsage = {
    createController,
    formatBytes,
  };
})(window);
