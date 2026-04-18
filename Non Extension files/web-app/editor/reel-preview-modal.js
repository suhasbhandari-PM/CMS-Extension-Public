(function initEditorReelPreviewModal(global) {
  function createController(options = {}) {
    const elements = options.elements || {};
    let state = {
      videoUrl: "",
      downloadName: "reel.mp4",
    };

    function isOpen() {
      return elements.modal?.classList.contains("is-open");
    }

    function open() {
      if (!elements.modal) return;
      elements.modal.classList.add("is-open");
      elements.modal.setAttribute("aria-hidden", "false");
    }

    function close() {
      if (!elements.modal) return;
      elements.modal.classList.remove("is-open");
      elements.modal.setAttribute("aria-hidden", "true");
      if (elements.video) {
        elements.video.pause?.();
      }
    }

    function setStatus(message, type = "") {
      if (!elements.status) return;
      elements.status.textContent = String(message || "");
      elements.status.className = `status-line${type ? ` ${type}` : ""}`;
    }

    function setProgress(progress) {
      if (!elements.progress) return;
      const numeric = Number.isFinite(progress) ? Math.max(0, Math.min(100, Math.round(progress))) : 0;
      elements.progress.style.width = `${numeric}%`;
      elements.progress.hidden = numeric <= 0 || numeric >= 100;
    }

    function setVideo(url) {
      if (!elements.video) return;
      const nextUrl = String(url || "");
      if (!nextUrl) {
        elements.video.pause?.();
        elements.video.removeAttribute("src");
        elements.video.load?.();
        elements.video.hidden = true;
        return;
      }
      elements.video.src = nextUrl;
      elements.video.hidden = false;
      elements.video.load?.();
    }

    function setOpenLink(url) {
      if (!elements.openLink) return;
      const nextUrl = String(url || "");
      elements.openLink.href = nextUrl || "#";
      elements.openLink.hidden = !nextUrl;
    }

    function setDownloadEnabled(enabled) {
      if (elements.download) {
        elements.download.disabled = !enabled;
      }
    }

    function setTitle(text) {
      if (elements.title) {
        elements.title.textContent = String(text || "Reel Preview");
      }
    }

    function setMeta(text) {
      if (elements.meta) {
        elements.meta.textContent = String(text || "");
      }
    }

    function showPending(config = {}) {
      state.videoUrl = "";
      state.downloadName = String(config.downloadName || "reel.mp4");
      setTitle(config.title || "Reel Preview");
      setMeta(config.meta || "");
      setStatus(config.message || "Rendering Reel preview...", "");
      setProgress(Number.isFinite(config.percent) ? config.percent : 8);
      setVideo("");
      setOpenLink("");
      setDownloadEnabled(false);
      open();
    }

    function showReady(config = {}) {
      state.videoUrl = String(config.videoUrl || "");
      state.downloadName = String(config.downloadName || state.downloadName || "reel.mp4");
      setTitle(config.title || "Reel Preview");
      setMeta(config.meta || "");
      setStatus(config.message || "Reel preview ready.", "ok");
      setProgress(100);
      setVideo(state.videoUrl);
      setOpenLink(state.videoUrl);
      setDownloadEnabled(Boolean(state.videoUrl));
      open();
    }

    function showError(config = {}) {
      state.videoUrl = "";
      setTitle(config.title || "Reel Preview");
      setMeta(config.meta || "");
      setStatus(config.message || "Reel render failed.", "error");
      setProgress(100);
      setVideo("");
      setOpenLink("");
      setDownloadEnabled(false);
      open();
    }

    function bindEvents() {
      elements.close?.addEventListener("click", close);
      elements.dismiss?.addEventListener("click", close);
      elements.modal?.addEventListener("click", (event) => {
        const target = event.target;
        if (target && target.getAttribute("data-reel-preview-close") === "true") {
          close();
        }
      });
      elements.download?.addEventListener("click", () => {
        if (!state.videoUrl || typeof options.onDownload !== "function") return;
        options.onDownload({
          videoUrl: state.videoUrl,
          downloadName: state.downloadName,
        });
      });
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && isOpen()) {
          close();
        }
      });
    }

    function init() {
      bindEvents();
      close();
      setOpenLink("");
      setDownloadEnabled(false);
    }

    return {
      init,
      open,
      close,
      isOpen,
      setStatus,
      setProgress,
      showPending,
      showReady,
      showError,
    };
  }

  global.EditorReelPreviewModal = {
    createController,
  };
})(window);
