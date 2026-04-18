(function initEditorUiControls(global) {
  function createController(options = {}) {
    const elements = options.elements || {};

    function setHeroControlsVisibility(isVisible) {
      [elements.heroOffsetXRange, elements.heroOffsetYRange, elements.heroScaleRange].forEach((input) => {
        if (!input) return;
        const field = input.closest(".field");
        if (field) field.style.display = isVisible ? "" : "none";
        input.disabled = !isVisible;
      });
    }

    function syncHeroControlValues(article, slide) {
      const { heroOffsetXRange, heroOffsetYRange, heroScaleRange } = elements;
      if (!heroOffsetXRange || !heroOffsetYRange || !heroScaleRange) return;
      const targetInfo = options.getEditableHeroTransformTarget?.(article, slide);
      const values = targetInfo?.target
        ? {
            x: Number(targetInfo.target.heroOffsetX || 0),
            y: Number(targetInfo.target.heroOffsetY || 0),
            scale: Number(targetInfo.target.heroScale || 1),
          }
        : options.getHeroTransform?.(slide, article) || { x: 0, y: 0, scale: 1 };
      heroOffsetXRange.value = values.x;
      heroOffsetYRange.value = values.y;
      heroScaleRange.value = Math.round(values.scale * 100);
    }

    function isLiveHeroEditingEnabled(article, slide) {
      if (!article || !slide) return false;
      if (!options.getEditableHeroTransformTarget?.(article, slide)) return false;
      return Boolean(slide?.heroImage || article?.heroImage);
    }

    function setCoverControlsVisibility(isCover) {
      [elements.coverGradientRange, elements.coverGradientHeightRange].forEach((input) => {
        if (!input) return;
        const field = input.closest(".field");
        if (field) field.style.display = isCover ? "" : "none";
        input.disabled = !isCover;
      });
    }

    function setNonCoverOverlayVisibility(isCover, isOutro = false) {
      const range = elements.nonCoverOverlayRange;
      if (!range) return;
      const field = range.closest(".field");
      const show = !isCover && !isOutro;
      if (field) field.style.display = show ? "" : "none";
      range.disabled = !show;
    }

    function setOutroOverlayVisibility(isOutro) {
      const range = elements.outroOverlayRange;
      if (!range) return;
      const field = range.closest(".field");
      if (field) field.style.display = isOutro ? "" : "none";
      range.disabled = !isOutro;
    }

    function initStoryFetchUI() {
      elements.storyFetchHero?.addEventListener("click", async () => {
        try {
          await options.applyHeroImageFromStory?.(elements.storyUrlInput?.value || "");
        } catch (error) {
          options.setStoryStatus?.(error.message || "Failed to fetch story", "error");
        }
      });

      elements.storyUrlInput?.addEventListener("keydown", async (event) => {
        if (event.key !== "Enter") return;
        event.preventDefault();
        try {
          await options.applyHeroImageFromStory?.(elements.storyUrlInput?.value || "");
        } catch (error) {
          options.setStoryStatus?.(error.message || "Failed to fetch story", "error");
        }
      });
    }

    function initListicleFetchUI() {
      elements.listicleLoadButton?.addEventListener("click", async () => {
        try {
          await options.applyListicleFromStory?.(elements.listicleUrlInput?.value || "");
        } catch (error) {
          options.setListicleStatus?.(error.message || "Failed to load carousel story", "error");
        }
      });

      elements.listicleUrlInput?.addEventListener("keydown", async (event) => {
        if (event.key !== "Enter") return;
        event.preventDefault();
        try {
          await options.applyListicleFromStory?.(elements.listicleUrlInput?.value || "");
        } catch (error) {
          options.setListicleStatus?.(error.message || "Failed to load carousel story", "error");
        }
      });
    }

    return {
      setHeroControlsVisibility,
      syncHeroControlValues,
      isLiveHeroEditingEnabled,
      setCoverControlsVisibility,
      setNonCoverOverlayVisibility,
      setOutroOverlayVisibility,
      initStoryFetchUI,
      initListicleFetchUI,
    };
  }

  global.EditorUiControls = {
    createController,
  };
})(window);
