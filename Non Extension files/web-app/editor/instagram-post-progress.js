(function initEditorInstagramPostProgress(global) {
  function clampPercent(value) {
    const numeric = Number(value);
    if (!Number.isFinite(numeric)) return 0;
    return Math.max(0, Math.min(100, Math.round(numeric)));
  }

  function createController(options = {}) {
    const elements = options.elements || {};
    let currentPercent = 0;

    function setVisible(visible) {
      if (elements.shell) {
        elements.shell.hidden = !visible;
      }
    }

    function setDetail(detail) {
      if (!elements.detail) return;
      const text = String(detail || "").trim();
      elements.detail.textContent = text;
      elements.detail.hidden = !text;
    }

    function setPercent(percent) {
      const numeric =
        percent === undefined || percent === null ? currentPercent : clampPercent(percent);
      currentPercent = numeric;
      if (elements.fill) {
        elements.fill.style.width = `${numeric}%`;
      }
      if (elements.percent) {
        elements.percent.textContent = `${numeric}%`;
      }
      return numeric;
    }

    function setType(type = "") {
      const nextType = String(type || "").trim();
      if (elements.shell) {
        elements.shell.setAttribute("data-state", nextType || "default");
      }
    }

    function update(config = {}) {
      const numeric = setPercent(config.percent);
      setDetail(config.detail);
      setType(config.type);
      setVisible(config.visible !== false && (numeric > 0 || Boolean(String(config.detail || "").trim())));
      return numeric;
    }

    function reset() {
      setType("");
      currentPercent = 0;
      setPercent(0);
      setDetail("");
      setVisible(false);
    }

    function init() {
      reset();
    }

    return {
      init,
      reset,
      update,
    };
  }

  global.EditorInstagramPostProgress = {
    createController,
  };
})(window);
