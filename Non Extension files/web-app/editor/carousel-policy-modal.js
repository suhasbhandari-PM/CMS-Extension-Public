(function initCarouselPolicyModal(global) {
  function createController(options = {}) {
    const elements = options.elements || {};
    const MAX_QR_BYTE_LENGTH = 2800;

    function getUtf8ByteLength(value) {
      const text = String(value || "");
      if (typeof TextEncoder === "function") {
        return new TextEncoder().encode(text).length;
      }
      return text.length;
    }

    function buildQrCandidateUrls(url, size) {
      const normalizedUrl = String(url || "").trim();
      if (!normalizedUrl) return [];
      const numericSize = Number(size);
      const safeSize = Number.isFinite(numericSize)
        ? Math.max(120, Math.min(640, Math.round(numericSize)))
        : 220;
      const encoded = encodeURIComponent(normalizedUrl);
      const candidates = [
        options.buildQrImageUrl?.(normalizedUrl, safeSize) || "",
        `https://quickchart.io/qr?size=${safeSize}&margin=1&ecLevel=M&text=${encoded}`,
        `https://chart.googleapis.com/chart?cht=qr&chs=${safeSize}x${safeSize}&chl=${encoded}`,
      ].filter(Boolean);
      return [...new Set(candidates)];
    }

    function loadQrWithFallback(urls, index = 0) {
      if (!elements.shareQr) return;
      if (!Array.isArray(urls) || index >= urls.length) {
        elements.shareQr.onerror = null;
        elements.shareQr.onload = null;
        elements.shareQr.removeAttribute("src");
        setStatus("QR generation failed for this link. Use Url Link Here.", "error");
        return;
      }

      elements.shareQr.onerror = () => {
        loadQrWithFallback(urls, index + 1);
      };
      elements.shareQr.onload = () => {
        elements.shareQr.onerror = null;
        elements.shareQr.onload = null;
      };
      elements.shareQr.src = urls[index];
    }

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
    }

    function clearSharePanel() {
      if (elements.sharePanel) elements.sharePanel.hidden = true;
      if (elements.shareLink) {
        elements.shareLink.textContent = "";
        elements.shareLink.href = "#";
        elements.shareLink.removeAttribute("title");
      }
      if (elements.shareQr) {
        elements.shareQr.onerror = null;
        elements.shareQr.onload = null;
        elements.shareQr.removeAttribute("src");
      }
    }

    function setMessage(text) {
      if (!elements.message) return;
      elements.message.textContent = String(text || "");
    }

    function setUploadVisible(visible) {
      if (!elements.upload) return;
      elements.upload.hidden = !visible;
    }

    function setStatus(message, type = "") {
      if (!elements.status) return;
      elements.status.textContent = String(message || "");
      elements.status.className = `status-line carousel-policy-modal-status${
        type ? ` ${type}` : ""
      }`;
    }

    function clearStatus() {
      setStatus("", "");
    }

    function setPolicy({ mode, slideCount, directLimit, carouselLimit } = {}) {
      clearSharePanel();
      clearStatus();
      const count = Number.isFinite(slideCount) ? slideCount : 0;
      if (mode === "upload") {
        setMessage(
          `This carousel has ${count} slides. Direct download is allowed only up to ${directLimit}. Upload to Supabase and scan QR on mobile to continue.`
        );
        setUploadVisible(true);
        open();
        return;
      }
      if (mode === "blocked") {
        setMessage(
          `This carousel has ${count} slides. Instagram allows up to ${carouselLimit} slides per carousel. Reduce slides before export or upload.`
        );
        setUploadVisible(false);
        open();
        return;
      }
      close();
    }

    function setShare({ url, imageCount } = {}) {
      const normalizedUrl = String(url || "").trim();
      if (!normalizedUrl) {
        clearSharePanel();
        return;
      }
      if (elements.sharePanel) elements.sharePanel.hidden = false;
      if (elements.shareLink) {
        elements.shareLink.textContent = "Url Link Here";
        elements.shareLink.href = normalizedUrl;
        elements.shareLink.title = normalizedUrl;
      }
      if (elements.shareQr) {
        const size = 220;
        const qrByteLength = getUtf8ByteLength(normalizedUrl);
        if (qrByteLength > MAX_QR_BYTE_LENGTH) {
          elements.shareQr.onerror = null;
          elements.shareQr.onload = null;
          elements.shareQr.removeAttribute("src");
          setStatus("Link is too long for QR encoding. Use Url Link Here.", "error");
        } else {
          const qrUrls = buildQrCandidateUrls(normalizedUrl, size);
          if (qrUrls.length) {
            elements.shareQr.alt = `QR code to open mobile gallery (${imageCount || 0} slides)`;
            loadQrWithFallback(qrUrls, 0);
          } else {
            elements.shareQr.removeAttribute("src");
            setStatus("Unable to build QR image URL. Use Url Link Here.", "error");
          }
        }
      }
      open();
    }

    function bindEvents() {
      elements.close?.addEventListener("click", () => {
        clearStatus();
        close();
      });

      elements.dismiss?.addEventListener("click", () => {
        clearStatus();
        close();
      });

      elements.modal?.addEventListener("click", (event) => {
        const target = event.target;
        if (target && target.getAttribute("data-carousel-policy-close") === "true") {
          clearStatus();
          close();
        }
      });

      elements.upload?.addEventListener("click", () => {
        options.onUploadClick?.();
      });

      document.addEventListener("keydown", (event) => {
        if (event.key !== "Escape") return;
        if (!isOpen()) return;
        close();
      });
    }

    function init() {
      clearSharePanel();
      clearStatus();
      bindEvents();
    }

    return {
      init,
      open,
      close,
      isOpen,
      clearSharePanel,
      setStatus,
      clearStatus,
      setPolicy,
      setShare,
    };
  }

  global.EditorCarouselPolicyModal = {
    createController,
  };
})(window);
