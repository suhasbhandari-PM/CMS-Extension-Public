(function initEditorReelRenderClient(global) {
  const STORAGE_KEYS = {
    sharedSecret: "reelRendererSecret",
  };
  const LOCAL_RENDERER_BASE_URL = "http://127.0.0.1:3100";
  const DEFAULT_SHARED_SECRET = "abcd1234";
  const DEFAULT_TIMEOUT_MS = 5 * 60 * 1000;
  const DEFAULT_POLL_INTERVAL_MS = 2000;
  const START_SCRIPT_HINT = 'Run "Non Extension files/reel-renderer/Start Reel Renderer.bat" and try again.';

  function getStorageArea() {
    return global.chrome?.storage?.sync || null;
  }

  function getConfig() {
    return new Promise((resolve) => {
      const storage = getStorageArea();
      if (!storage?.get) {
        resolve({
          baseUrl: LOCAL_RENDERER_BASE_URL,
          sharedSecret: DEFAULT_SHARED_SECRET,
        });
        return;
      }
      storage.get(
        {
          [STORAGE_KEYS.sharedSecret]: DEFAULT_SHARED_SECRET,
        },
        (items) => {
          resolve({
            baseUrl: LOCAL_RENDERER_BASE_URL,
            sharedSecret: String(items?.[STORAGE_KEYS.sharedSecret] || DEFAULT_SHARED_SECRET).trim(),
          });
        }
      );
    });
  }

  async function request(path, options = {}) {
    const config = await getConfig();
    const url = `${config.baseUrl}${String(path || "")}`;
    const method = String(options.method || "GET").toUpperCase();
    const headers = {
      ...(options.headers || {}),
    };
    if (config.sharedSecret) {
      headers["x-render-secret"] = config.sharedSecret;
    }
    if (options.jsonBody !== undefined) {
      headers["Content-Type"] = "application/json";
    }

    let response;
    try {
      response = await fetch(url, {
        method,
        headers,
        body: options.jsonBody !== undefined ? JSON.stringify(options.jsonBody) : options.body,
      });
    } catch (error) {
      throw new Error(`Local Reel Renderer is not reachable. ${START_SCRIPT_HINT}`);
    }

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const errorText = String(payload?.error || payload?.message || "").trim();
      if (/invalid render secret/i.test(errorText)) {
        throw new Error(
          "Invalid render secret. Ensure editor secret matches Non Extension files/reel-renderer/.env.local RENDER_SHARED_SECRET."
        );
      }
      throw new Error(
        payload?.error ||
          payload?.message ||
          `Renderer request failed (${response.status})`
      );
    }
    return payload;
  }

  async function checkHealth() {
    return request("/health");
  }

  async function startRender(payload) {
    return request("/render-reel", {
      method: "POST",
      jsonBody: payload,
    });
  }

  async function getRenderStatus(jobId) {
    return request(`/render-status/${encodeURIComponent(String(jobId || ""))}`);
  }

  async function waitForCompletion(jobId, options = {}) {
    const timeoutMs = Number.isFinite(options.timeoutMs)
      ? Math.max(1000, Math.round(options.timeoutMs))
      : DEFAULT_TIMEOUT_MS;
    const intervalMs = Number.isFinite(options.intervalMs)
      ? Math.max(250, Math.round(options.intervalMs))
      : DEFAULT_POLL_INTERVAL_MS;
    const startedAt = Date.now();

    while (Date.now() - startedAt < timeoutMs) {
      const status = await getRenderStatus(jobId);
      if (typeof options.onUpdate === "function") {
        options.onUpdate(status);
      }
      if (status?.status === "completed" || status?.status === "failed") {
        return status;
      }
      await new Promise((resolve) => global.setTimeout(resolve, intervalMs));
    }

    throw new Error("Reel render timed out");
  }

  global.EditorReelRenderClient = {
    getConfig,
    checkHealth,
    startRender,
    getRenderStatus,
    waitForCompletion,
  };
})(window);
