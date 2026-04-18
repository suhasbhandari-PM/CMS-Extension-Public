(function initPostConfirmationModal(global) {
  function createController(options = {}) {
    const elements = options.elements || {};
    let resolver = null;
    let activeConfig = null;

    function getNormalizedText(value) {
      return String(value || "").replace(/\r\n/g, "\n").trim();
    }

    function buildFullCaption({ caption = "", hashtags = "" } = {}) {
      const normalizedCaption = getNormalizedText(caption);
      const normalizedHashtags = getNormalizedText(hashtags);
      if (normalizedCaption && normalizedHashtags) {
        return `${normalizedCaption}\n\n${normalizedHashtags}`;
      }
      return normalizedCaption || normalizedHashtags;
    }

    function isOpen() {
      return elements.modal?.classList.contains("is-open");
    }

    function open() {
      if (!elements.modal) return;
      elements.modal.classList.add("is-open");
      elements.modal.setAttribute("aria-hidden", "false");
      const previewEnabled = Boolean(activeConfig?.preview?.enabled);
      if (previewEnabled && elements.captionInput) {
        elements.captionInput.focus();
        return;
      }
      elements.confirm?.focus();
    }

    function close() {
      if (!elements.modal) return;
      elements.modal.classList.remove("is-open");
      elements.modal.setAttribute("aria-hidden", "true");
    }

    function settle(value) {
      const currentResolver = resolver;
      resolver = null;
      activeConfig = null;
      close();
      if (typeof currentResolver === "function") {
        currentResolver(value);
      }
    }

    function setCopy({ title, message, confirmLabel, cancelLabel } = {}) {
      if (elements.title) elements.title.textContent = String(title || "Confirm Instagram Post");
      if (elements.message) elements.message.textContent = String(message || "");
      if (elements.confirm) {
        elements.confirm.textContent = String(confirmLabel || "Post now");
      }
      if (elements.cancel) {
        elements.cancel.textContent = String(cancelLabel || "Cancel");
      }
    }

    function setPreview(preview = {}) {
      const enabled = Boolean(preview?.enabled);
      if (elements.previewRoot) {
        elements.previewRoot.hidden = !enabled;
      }
      if (!enabled) {
        if (elements.meta) elements.meta.textContent = "";
        if (elements.previewText) elements.previewText.textContent = "";
        if (elements.captionInput) elements.captionInput.value = "";
        if (elements.hashtagsInput) elements.hashtagsInput.value = "";
        return;
      }

      if (elements.meta) {
        elements.meta.textContent = String(preview.meta || "");
      }
      if (elements.captionInput) {
        elements.captionInput.value = String(preview.caption || "");
      }
      if (elements.hashtagsInput) {
        elements.hashtagsInput.value = String(preview.hashtags || "");
      }
      syncPreviewText();
    }

    function getDraft() {
      const caption = String(elements.captionInput?.value || "");
      const hashtags = String(elements.hashtagsInput?.value || "");
      return {
        caption,
        hashtags,
        fullCaption: buildFullCaption({ caption, hashtags }),
      };
    }

    function syncPreviewText() {
      if (!elements.previewText) return;
      elements.previewText.textContent = getDraft().fullCaption || "No caption or hashtags entered.";
    }

    function confirm(config = {}) {
      if (resolver) {
        settle({ confirmed: false });
      }
      activeConfig = config;
      setCopy(config);
      setPreview(config.preview);
      open();
      return new Promise((resolve) => {
        resolver = resolve;
      });
    }

    function bindEvents() {
      elements.confirm?.addEventListener("click", () => {
        settle({
          confirmed: true,
          ...getDraft(),
        });
      });

      elements.cancel?.addEventListener("click", () => {
        settle({ confirmed: false });
      });

      elements.close?.addEventListener("click", () => {
        settle({ confirmed: false });
      });

      elements.modal?.addEventListener("click", (event) => {
        const target = event.target;
        if (target && target.getAttribute("data-post-confirm-close") === "true") {
          settle({ confirmed: false });
        }
      });

      document.addEventListener("keydown", (event) => {
        if (event.key !== "Escape") return;
        if (!isOpen()) return;
        settle({ confirmed: false });
      });

      elements.captionInput?.addEventListener("input", syncPreviewText);
      elements.hashtagsInput?.addEventListener("input", syncPreviewText);
    }

    function init() {
      bindEvents();
      setPreview({ enabled: false });
      close();
    }

    return {
      init,
      confirm,
      close,
      isOpen,
    };
  }

  global.EditorPostConfirmationModal = {
    createController,
  };
})(window);
