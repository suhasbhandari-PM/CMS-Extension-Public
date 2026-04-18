(function initEditorSlideBackgroundOverride(global) {
  function createController(options = {}) {
    const elements = options.elements || {};
    const originalBySlide = new WeakMap();
    const localObjectUrlBySlide = new WeakMap();

    function setStatus(message, tone = "") {
      if (!elements.status) return;
      elements.status.textContent = String(message || "");
      elements.status.classList.remove("ok", "error", "warning");
      if (tone) elements.status.classList.add(tone);
    }

    function getTargets() {
      return {
        article: options.getCurrentArticle?.() || null,
        slide: options.getCurrentSlide?.() || null,
      };
    }

    function hasAccess() {
      if (typeof options.isEnabled !== "function") return true;
      return Boolean(options.isEnabled());
    }

    function rememberOriginal(slide) {
      if (!slide || originalBySlide.has(slide)) return;
      originalBySlide.set(slide, {
        heroImage: slide.heroImage || null,
        heroUrl: String(slide.heroUrl || ""),
        heroOverride: String(slide.heroOverride || ""),
        useStoryHeroFallback: slide.useStoryHeroFallback,
      });
    }

    function revokeSlideLocalObjectUrl(slide) {
      if (!slide) return;
      const previous = localObjectUrlBySlide.get(slide);
      if (previous && String(previous).startsWith("blob:")) {
        try {
          URL.revokeObjectURL(previous);
        } catch (_) {}
      }
      localObjectUrlBySlide.delete(slide);
    }

    function setOverride(slide, image, sourceUrl) {
      if (!slide || !image) return;
      rememberOriginal(slide);
      slide.heroImage = image;
      slide.heroUrl = String(sourceUrl || "").trim();
      slide.heroOverride = String(sourceUrl || "").trim();
      if (Object.prototype.hasOwnProperty.call(slide, "useStoryHeroFallback")) {
        slide.useStoryHeroFallback = false;
      }
    }

    function sync(article, slide) {
      const hasTarget = Boolean(article && slide);
      const enabled = hasAccess();
      const hasOverride = enabled && hasTarget && originalBySlide.has(slide);
      if (elements.urlInput) {
        const nextValue = hasOverride ? String(slide?.heroUrl || "") : "";
        if (document.activeElement !== elements.urlInput && elements.urlInput.value !== nextValue) {
          elements.urlInput.value = nextValue;
        }
        elements.urlInput.disabled = !enabled || !hasTarget;
      }
      if (elements.applyButton) elements.applyButton.disabled = !enabled || !hasTarget;
      if (elements.fileInput) elements.fileInput.disabled = !enabled || !hasTarget;
      if (elements.clearButton) elements.clearButton.disabled = !hasOverride;
      if (!enabled) {
        setStatus(
          options.disabledMessage || "Slide hero override is currently available only for tester role.",
          "warning"
        );
        if (elements.fileInput) elements.fileInput.value = "";
        return;
      }
      if (!hasTarget) {
        setStatus("");
        if (elements.fileInput) elements.fileInput.value = "";
      }
    }

    async function setFromStoryOrImageUrl(rawInput) {
      const input = String(rawInput || "").trim();
      if (!input) {
        throw new Error("Enter a story URL or direct image URL");
      }
      const normalizeStoryUrl = options.normalizeStoryUrl;
      if (typeof normalizeStoryUrl !== "function") {
        throw new Error("Story fetch module is not loaded");
      }
      const urlObj = normalizeStoryUrl(input);
      if (!urlObj) {
        throw new Error("Enter a valid story URL or direct image URL");
      }
      const isDirectImageUrl = Boolean(options.isDirectImageUrl?.(urlObj));
      if (isDirectImageUrl) {
        return { url: urlObj.toString(), kind: "direct" };
      }
      if (typeof options.fetchStoryForUrl !== "function") {
        throw new Error("Story fetch module is not loaded");
      }
      setStatus("Fetching story...");
      const story = await options.fetchStoryForUrl(urlObj, {
        activePublication: options.getActivePublication?.(),
      });
      const storyHeroUrl = String(story?.heroUrl || "").trim();
      if (!storyHeroUrl) {
        throw new Error("No hero image found for this story");
      }
      return { url: storyHeroUrl, kind: "story" };
    }

    async function applyFromUrlInput() {
      const { article, slide } = getTargets();
      if (!hasAccess()) {
        setStatus(
          options.disabledMessage || "Slide hero override is currently available only for tester role.",
          "warning"
        );
        return;
      }
      if (!article || !slide) {
        setStatus("Load an article first", "error");
        return;
      }
      try {
        const resolved = await setFromStoryOrImageUrl(elements.urlInput?.value || "");
        setStatus("Loading image...");
        const image = await options.loadImage?.(resolved.url);
        if (!image) throw new Error("Failed to load image");
        revokeSlideLocalObjectUrl(slide);
        setOverride(slide, image, resolved.url);
        if (elements.fileInput) elements.fileInput.value = "";
        setStatus(
          resolved.kind === "direct"
            ? "Slide background set from direct URL"
            : "Slide background set from story URL",
          "ok"
        );
        sync(article, slide);
        options.onChange?.();
      } catch (error) {
        setStatus(error?.message || "Failed to set slide background", "error");
      }
    }

    async function applyFromFileInput(file) {
      const { article, slide } = getTargets();
      if (!hasAccess()) {
        setStatus(
          options.disabledMessage || "Slide hero override is currently available only for tester role.",
          "warning"
        );
        if (elements.fileInput) elements.fileInput.value = "";
        return;
      }
      if (!article || !slide) {
        setStatus("Load an article first", "error");
        if (elements.fileInput) elements.fileInput.value = "";
        return;
      }
      if (!file) return;
      const objectUrl = URL.createObjectURL(file);
      try {
        setStatus("Loading image...");
        const image = await options.loadImage?.(objectUrl);
        if (!image) throw new Error("Failed to load image");
        revokeSlideLocalObjectUrl(slide);
        localObjectUrlBySlide.set(slide, objectUrl);
        setOverride(slide, image, objectUrl);
        if (elements.urlInput && document.activeElement !== elements.urlInput) {
          elements.urlInput.value = objectUrl;
        }
        if (elements.fileInput) elements.fileInput.value = "";
        setStatus("Slide background set from local file", "ok");
        sync(article, slide);
        options.onChange?.();
      } catch (error) {
        try {
          URL.revokeObjectURL(objectUrl);
        } catch (_) {}
        setStatus(error?.message || "Failed to set slide background", "error");
      }
    }

    function clearCurrentSlideOverride() {
      const { article, slide } = getTargets();
      if (!hasAccess()) {
        setStatus(
          options.disabledMessage || "Slide hero override is currently available only for tester role.",
          "warning"
        );
        return;
      }
      if (!article || !slide) return;
      const original = originalBySlide.get(slide);
      if (!original) {
        setStatus("No slide override to clear");
        if (elements.fileInput) elements.fileInput.value = "";
        return;
      }
      slide.heroImage = original.heroImage || null;
      slide.heroUrl = String(original.heroUrl || "");
      slide.heroOverride = String(original.heroOverride || "");
      if (Object.prototype.hasOwnProperty.call(slide, "useStoryHeroFallback")) {
        if (typeof original.useStoryHeroFallback === "boolean") {
          slide.useStoryHeroFallback = original.useStoryHeroFallback;
        } else {
          delete slide.useStoryHeroFallback;
        }
      }
      revokeSlideLocalObjectUrl(slide);
      originalBySlide.delete(slide);
      if (elements.fileInput) elements.fileInput.value = "";
      if (elements.urlInput && document.activeElement !== elements.urlInput) {
        elements.urlInput.value = "";
      }
      setStatus("Slide background override cleared", "ok");
      sync(article, slide);
      options.onChange?.();
    }

    elements.applyButton?.addEventListener("click", () => {
      applyFromUrlInput().catch(() => {});
    });

    elements.urlInput?.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") return;
      event.preventDefault();
      applyFromUrlInput().catch(() => {});
    });

    elements.fileInput?.addEventListener("change", (event) => {
      const file = event.target?.files && event.target.files[0];
      applyFromFileInput(file).catch(() => {});
    });

    elements.clearButton?.addEventListener("click", () => {
      clearCurrentSlideOverride();
    });

    sync(getTargets().article, getTargets().slide);

    return {
      sync,
    };
  }

  global.EditorSlideBackgroundOverride = {
    createController,
  };
})(window);
