(function initHostedChromeShim(global) {
  if (!global) return;

  const existingChrome = global.chrome || {};
  const storageListeners = [];
  const syncPrefix = "cms_tools_sync__";
  const localPrefix = "cms_tools_local__";

  function queueCallback(callback, value) {
    if (typeof callback === "function") {
      global.setTimeout(() => callback(value), 0);
    }
  }

  function toArray(value) {
    if (Array.isArray(value)) return value;
    if (value === undefined || value === null) return [];
    return [value];
  }

  function readRaw(prefix, key) {
    const raw = global.localStorage.getItem(prefix + key);
    if (raw === null) return undefined;
    try {
      return JSON.parse(raw);
    } catch (_error) {
      return raw;
    }
  }

  function emitStorageChanges(areaName, changes) {
    storageListeners.forEach((listener) => {
      try {
        listener(changes, areaName);
      } catch (_error) {
        // Ignore listener failures to match Chrome event behavior.
      }
    });
  }

  function makeStorageArea(areaName, prefix) {
    return {
      get(keys, callback) {
        const runner = () => {
          const result = {};

          if (keys === null || keys === undefined) {
            Object.keys(global.localStorage).forEach((fullKey) => {
              if (!fullKey.startsWith(prefix)) return;
              const key = fullKey.slice(prefix.length);
              result[key] = readRaw(prefix, key);
            });
            return result;
          }

          if (typeof keys === "string") {
            result[keys] = readRaw(prefix, keys);
            return result;
          }

          if (Array.isArray(keys)) {
            keys.forEach((key) => {
              result[key] = readRaw(prefix, key);
            });
            return result;
          }

          if (typeof keys === "object") {
            Object.entries(keys).forEach(([key, defaultValue]) => {
              const storedValue = readRaw(prefix, key);
              result[key] = storedValue === undefined ? defaultValue : storedValue;
            });
          }

          return result;
        };

        const value = runner();
        queueCallback(callback, value);
        return Promise.resolve(value);
      },

      set(items, callback) {
        const changes = {};
        Object.entries(items || {}).forEach(([key, value]) => {
          const oldValue = readRaw(prefix, key);
          global.localStorage.setItem(prefix + key, JSON.stringify(value));
          changes[key] = { oldValue, newValue: value };
        });
        if (Object.keys(changes).length) {
          emitStorageChanges(areaName, changes);
        }
        queueCallback(callback);
        return Promise.resolve();
      },

      remove(keys, callback) {
        const changes = {};
        toArray(keys).forEach((key) => {
          const oldValue = readRaw(prefix, key);
          global.localStorage.removeItem(prefix + key);
          changes[key] = { oldValue, newValue: undefined };
        });
        if (Object.keys(changes).length) {
          emitStorageChanges(areaName, changes);
        }
        queueCallback(callback);
        return Promise.resolve();
      },
    };
  }

  const runtime = existingChrome.runtime || {};
  const hasNativeRuntimeSendMessage = typeof runtime.sendMessage === "function";
  const runtimeListeners = [];

  runtime.lastError = null;
  runtime.onMessage = runtime.onMessage || {
    addListener(listener) {
      runtimeListeners.push(listener);
    },
  };

  runtime.sendMessage =
    runtime.sendMessage ||
    function sendMessage(message, callback) {
      runtime.lastError = null;
      const action = String(message?.action || "");
      let response;

      if (action === "openLoginPopup") {
        const loginUrl = new URL("../login/", global.location.href);
        const next = `${global.location.pathname}${global.location.search || ""}${global.location.hash || ""}`;
        loginUrl.searchParams.set("next", next);
        loginUrl.searchParams.set("reason", String(message?.reason || ""));
        global.location.href = loginUrl;
        response = { success: true, redirected: true };
      } else {
        response = {
          success: false,
          error: `Hosted editor bridge not wired for action "${action || "unknown"}".`,
        };
      }

      queueCallback(callback, response);
      return Promise.resolve(response);
    };
  runtime.__cmsToolsShim = !hasNativeRuntimeSendMessage;

  global.chrome = {
    ...existingChrome,
    runtime,
    storage: {
      ...existingChrome.storage,
      local: existingChrome.storage?.local || makeStorageArea("local", localPrefix),
      sync: existingChrome.storage?.sync || makeStorageArea("sync", syncPrefix),
      onChanged:
        existingChrome.storage?.onChanged || {
          addListener(listener) {
            storageListeners.push(listener);
          },
        },
    },
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
