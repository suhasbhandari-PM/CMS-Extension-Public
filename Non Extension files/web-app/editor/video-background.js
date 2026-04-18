(function initEditorVideoBackground(global) {
  const LOCAL_VIDEO_ASSETS = new Map();

  const DEFAULT_MEDIA = {
    type: "none",
    url: "",
    previewUrl: "",
    assetId: "",
    fileName: "",
    fit: "contain",
    offsetX: 0,
    offsetY: 0,
    scale: 1,
    sourceDurationMs: 0,
    sourceWidth: 0,
    sourceHeight: 0,
    sourceFileSizeBytes: 0,
    trimStartMs: 0,
    trimDurationMs: 0,
    muted: true,
    posterUrl: "",
    settingsExpanded: false,
  };

  const INSTAGRAM_VIDEO_LIMITS = {
    minDurationMs: 3000,
    maxDurationMs: 15 * 60 * 1000,
    maxFileSizeBytes: 1024 * 1024 * 1024,
  };

  function clampNumber(value, min, max, fallback) {
    const numeric = Number(value);
    if (!Number.isFinite(numeric)) return fallback;
    return Math.max(min, Math.min(max, numeric));
  }

  function normalizeFit(value) {
    return String(value || "").toLowerCase() === "cover" ? "cover" : "contain";
  }

  function normalizeMedia(media) {
    const next = {
      ...DEFAULT_MEDIA,
      ...(media && typeof media === "object" ? media : {}),
    };
    next.type = String(next.type || "none").toLowerCase() === "video" ? "video" : "none";
    next.url = String(next.url || "").trim();
    next.previewUrl = String(next.previewUrl || "").trim();
    next.assetId = String(next.assetId || "").trim();
    next.fileName = String(next.fileName || "").trim();
    next.fit = normalizeFit(next.fit);
    next.offsetX = clampNumber(next.offsetX, -2000, 2000, 0);
    next.offsetY = clampNumber(next.offsetY, -2000, 2000, 0);
    next.scale = clampNumber(next.scale, 0.4, 4, 1);
    next.sourceDurationMs = clampNumber(next.sourceDurationMs, 0, 24 * 60 * 60 * 1000, 0);
    next.sourceWidth = clampNumber(next.sourceWidth, 0, 10000, 0);
    next.sourceHeight = clampNumber(next.sourceHeight, 0, 10000, 0);
    next.sourceFileSizeBytes = clampNumber(next.sourceFileSizeBytes, 0, Number.MAX_SAFE_INTEGER, 0);
    next.trimStartMs = clampNumber(next.trimStartMs, 0, 15 * 60 * 1000, 0);
    next.trimDurationMs = clampNumber(next.trimDurationMs, 0, 15 * 60 * 1000, 0);
    next.muted = next.muted !== false;
    next.posterUrl = String(next.posterUrl || "").trim();
    next.settingsExpanded = Boolean(next.settingsExpanded);
    return next;
  }

  function createAssetId() {
    if (global.crypto?.randomUUID) return global.crypto.randomUUID();
    return `video-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }

  function upsertLocalAsset(assetId, payload = {}) {
    if (!assetId) return null;
    const existing = LOCAL_VIDEO_ASSETS.get(assetId) || {};
    const next = { ...existing, ...payload };
    LOCAL_VIDEO_ASSETS.set(assetId, next);
    return next;
  }

  function getLocalAsset(assetId) {
    if (!assetId) return null;
    return LOCAL_VIDEO_ASSETS.get(assetId) || null;
  }

  function debugLog(eventName, details = {}) {
    try {
      console.debug("[VideoBackground]", eventName, details);
    } catch (_) {}
  }

  function removeLocalAsset(assetId) {
    if (!assetId) return;
    const existing = LOCAL_VIDEO_ASSETS.get(assetId);
    if (existing?.objectUrl && String(existing.objectUrl).startsWith("blob:")) {
      try {
        URL.revokeObjectURL(existing.objectUrl);
      } catch (_) {}
    }
    LOCAL_VIDEO_ASSETS.delete(assetId);
  }

  function hydrateMediaFromLocalAsset(media) {
    if (!media?.assetId) return media;
    const asset = getLocalAsset(media.assetId);
    if (!asset) return media;
    if (!media.previewUrl && asset.objectUrl) media.previewUrl = String(asset.objectUrl || "").trim();
    if ((!media.url || media.url.startsWith("blob:")) && asset.objectUrl) {
      media.url = String(asset.objectUrl || "").trim();
    }
    if (!media.fileName && asset.fileName) media.fileName = String(asset.fileName || "").trim();
    if (!media.sourceFileSizeBytes && Number.isFinite(asset.sourceFileSizeBytes)) {
      media.sourceFileSizeBytes = clampNumber(asset.sourceFileSizeBytes, 0, Number.MAX_SAFE_INTEGER, 0);
    }
    if (!media.sourceDurationMs && Number.isFinite(asset.sourceDurationMs)) {
      media.sourceDurationMs = clampNumber(asset.sourceDurationMs, 0, 24 * 60 * 60 * 1000, 0);
    }
    if (!media.sourceWidth && Number.isFinite(asset.sourceWidth)) {
      media.sourceWidth = clampNumber(asset.sourceWidth, 0, 10000, 0);
    }
    if (!media.sourceHeight && Number.isFinite(asset.sourceHeight)) {
      media.sourceHeight = clampNumber(asset.sourceHeight, 0, 10000, 0);
    }
    return media;
  }

  function ensureSlideMedia(slide) {
    if (!slide || typeof slide !== "object") return normalizeMedia();
    slide.backgroundMedia = normalizeMedia(slide.backgroundMedia);
    hydrateMediaFromLocalAsset(slide.backgroundMedia);
    return slide.backgroundMedia;
  }

  function isVideoBackgroundSlide(slide) {
    const media = ensureSlideMedia(slide);
    return media.type === "video" && Boolean(media.previewUrl || media.url);
  }

  function getVideoSource(slide) {
    const media = ensureSlideMedia(slide);
    return String(media.previewUrl || media.url || "").trim();
  }

  function setVideoSource(slide, source, options = {}) {
    const media = ensureSlideMedia(slide);
    const isLocalUpload = Boolean(options.localFile) || String(options.previewUrl || source || "").startsWith("blob:");
    if (!source && media.assetId) {
      removeLocalAsset(media.assetId);
      media.assetId = "";
    }
    const assetId = source && isLocalUpload ? String(options.assetId || media.assetId || createAssetId()) : "";
    media.type = source ? "video" : "none";
    media.url = String(source || "").trim();
    media.previewUrl = String(options.previewUrl || "").trim();
    media.assetId = assetId;
    media.fileName = String(options.fileName || "").trim();
    media.fit = normalizeFit(
      Object.prototype.hasOwnProperty.call(options, "fit") ? options.fit : "contain"
    );
    media.offsetX = 0;
    media.offsetY = 0;
    media.scale = 1;
    media.sourceDurationMs = clampNumber(options.sourceDurationMs, 0, 24 * 60 * 60 * 1000, 0);
    media.sourceWidth = clampNumber(options.sourceWidth, 0, 10000, 0);
    media.sourceHeight = clampNumber(options.sourceHeight, 0, 10000, 0);
    media.sourceFileSizeBytes = clampNumber(options.sourceFileSizeBytes, 0, Number.MAX_SAFE_INTEGER, 0);
    media.trimStartMs = 0;
    media.trimDurationMs = 0;
    media.settingsExpanded = source ? true : media.settingsExpanded;
    if (assetId) {
      upsertLocalAsset(assetId, {
        objectUrl: String(options.previewUrl || source || "").trim(),
        fileName: media.fileName,
        sourceDurationMs: media.sourceDurationMs,
        sourceWidth: media.sourceWidth,
        sourceHeight: media.sourceHeight,
        sourceFileSizeBytes: media.sourceFileSizeBytes,
      });
    }
    return media;
  }

  function getTransform(slide) {
    const media = ensureSlideMedia(slide);
    return {
      x: Number(media.offsetX || 0),
      y: Number(media.offsetY || 0),
      scale: Number(media.scale || 1),
    };
  }

  function setTransform(slide, next = {}) {
    const media = ensureSlideMedia(slide);
    if (Number.isFinite(next.x)) media.offsetX = clampNumber(next.x, -2000, 2000, 0);
    if (Number.isFinite(next.y)) media.offsetY = clampNumber(next.y, -2000, 2000, 0);
    if (Number.isFinite(next.scale)) media.scale = clampNumber(next.scale, 0.4, 4, 1);
    return media;
  }

  function resetTransform(slide) {
    return setTransform(slide, { x: 0, y: 0, scale: 1 });
  }

  function clearVideoSource(slide) {
    const media = ensureSlideMedia(slide);
    removeLocalAsset(media.assetId);
    slide.backgroundMedia = normalizeMedia();
    return slide.backgroundMedia;
  }

  function formatMs(ms) {
    const safe = Math.max(0, Math.round(Number(ms) || 0));
    const totalSeconds = Math.floor(safe / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const millis = safe % 1000;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${String(millis).padStart(3, "0")}`;
  }

  function getEffectiveClipEndMs(media) {
    const sourceDurationMs = clampNumber(media?.sourceDurationMs, 0, 15 * 60 * 1000, 0);
    const trimStartMs = clampNumber(media?.trimStartMs, 0, 15 * 60 * 1000, 0);
    const trimDurationMs = clampNumber(media?.trimDurationMs, 0, 15 * 60 * 1000, 0);
    if (trimDurationMs > 0) {
      return trimStartMs + trimDurationMs;
    }
    return sourceDurationMs > 0 ? sourceDurationMs : trimStartMs;
  }

  function getEffectiveClipDurationMs(media) {
    const clipEndMs = getEffectiveClipEndMs(media);
    const trimStartMs = clampNumber(media?.trimStartMs, 0, 15 * 60 * 1000, 0);
    return Math.max(0, clipEndMs - trimStartMs);
  }

  function collectValidationMessages(media) {
    const messages = [];
    const sourceDurationMs = clampNumber(media?.sourceDurationMs, 0, 15 * 60 * 1000, 0);
    const clipDurationMs = getEffectiveClipDurationMs(media);
    const fileSizeBytes = clampNumber(media?.sourceFileSizeBytes, 0, Number.MAX_SAFE_INTEGER, 0);

    if (sourceDurationMs > 0 && clipDurationMs < INSTAGRAM_VIDEO_LIMITS.minDurationMs) {
      messages.push("Instagram video clips must be at least 3 seconds.");
    }
    if (sourceDurationMs > 0 && clipDurationMs > INSTAGRAM_VIDEO_LIMITS.maxDurationMs) {
      messages.push("Instagram video clips must be 15 minutes or shorter.");
    }
    if (fileSizeBytes > INSTAGRAM_VIDEO_LIMITS.maxFileSizeBytes) {
      messages.push("Source video is larger than Instagram's 1 GB upload limit.");
    }

    return messages;
  }

  async function probeVideoMetadata(source) {
    if (!source) return null;
    return new Promise((resolve) => {
      const probe = document.createElement("video");
      let settled = false;
      const cleanup = () => {
        probe.removeAttribute("src");
        probe.load?.();
      };
      const settle = (payload) => {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(payload);
      };
      probe.preload = "metadata";
      probe.muted = true;
      probe.playsInline = true;
      probe.addEventListener("loadedmetadata", () => {
        settle({
          durationMs: Math.max(0, Math.round((probe.duration || 0) * 1000)),
          width: Number(probe.videoWidth || 0),
          height: Number(probe.videoHeight || 0),
        });
      }, { once: true });
      probe.addEventListener("error", () => settle(null), { once: true });
      probe.src = source;
      probe.load?.();
    });
  }

  function applyPreview(videoEl, slide, options = {}) {
    if (!videoEl) return;
    const media = ensureSlideMedia(slide);
    const source = getVideoSource(slide);
    const shouldShow = media.type === "video" && Boolean(source);
    const width = clampNumber(options.width, 1, 10000, 1080);
    const height = clampNumber(options.height, 1, 10000, 1350);

    if (!shouldShow) {
      debugLog("hide-preview", {
        slideType: String(slide?.type || ""),
        assetId: media.assetId || "",
        hadSource: Boolean(videoEl.dataset.previewSrc || videoEl.currentSrc || videoEl.src),
      });
      videoEl.pause?.();
      videoEl.removeAttribute("src");
      videoEl.load?.();
      delete videoEl.dataset.previewSrc;
      videoEl.hidden = true;
      videoEl.classList.remove("is-active");
      videoEl.style.transform = "";
      if (typeof videoEl.__videoBgPanelSync === "function") {
        videoEl.__videoBgPanelSync();
      }
      return;
    }

    videoEl.hidden = false;
    videoEl.classList.add("is-active");
    videoEl.muted = media.muted !== false;
    videoEl.loop = false;
    videoEl.playsInline = true;
    videoEl.autoplay = true;
    videoEl.style.objectFit = media.fit === "contain" ? "contain" : "cover";
    videoEl.style.transformOrigin = "center center";

    const rect = videoEl.getBoundingClientRect();
    const scaleX = rect.width > 0 ? rect.width / width : 1;
    const scaleY = rect.height > 0 ? rect.height / height : 1;
    videoEl.style.transform =
      `translate(${media.offsetX * scaleX}px, ${media.offsetY * scaleY}px) scale(${media.scale})`;

    const startMs = clampNumber(media.trimStartMs, 0, 15 * 60 * 1000, 0);
    const durationMs = clampNumber(media.trimDurationMs, 0, 15 * 60 * 1000, 0);
    videoEl.dataset.trimStartMs = String(startMs);
    videoEl.dataset.trimDurationMs = String(durationMs);

    if (videoEl.dataset.previewSrc !== source) {
      debugLog("attach-source", {
        slideType: String(slide?.type || ""),
        assetId: media.assetId || "",
        source,
      });
      videoEl.dataset.previewSrc = source;
      videoEl.src = source;
      videoEl.load?.();
    }

    const loopWithinTrim = () => {
      const start = Number(videoEl.dataset.trimStartMs || "0") / 1000;
      const duration = Number(videoEl.dataset.trimDurationMs || "0") / 1000;
      const effectiveEnd = duration > 0 ? start + duration : 0;
      if (videoEl.currentTime < start) {
        videoEl.currentTime = start;
      }
      if (effectiveEnd > 0 && videoEl.currentTime >= effectiveEnd) {
        videoEl.currentTime = start;
        videoEl.play?.().catch(() => {});
      }
    };

      if (!videoEl.__videoBgTrimHandler) {
        videoEl.__videoBgTrimHandler = loopWithinTrim;
        videoEl.addEventListener("timeupdate", loopWithinTrim);
        videoEl.addEventListener("timeupdate", () => {
          if (typeof videoEl.__videoBgPanelSync === "function") {
            videoEl.__videoBgPanelSync();
          }
        });
        videoEl.addEventListener("error", () => {
          debugLog("preview-error", {
            source: videoEl.dataset.previewSrc || "",
            currentSrc: videoEl.currentSrc || "",
            networkState: videoEl.networkState,
            readyState: videoEl.readyState,
          });
        });
        videoEl.addEventListener("canplay", () => {
          debugLog("preview-canplay", {
            source: videoEl.dataset.previewSrc || "",
            currentSrc: videoEl.currentSrc || "",
            readyState: videoEl.readyState,
          });
        });
        videoEl.addEventListener("loadedmetadata", () => {
          media.sourceDurationMs = Math.max(0, Math.round((videoEl.duration || 0) * 1000));
          media.sourceWidth = Number(videoEl.videoWidth || 0);
          media.sourceHeight = Number(videoEl.videoHeight || 0);
          debugLog("preview-loadedmetadata", {
            source: videoEl.dataset.previewSrc || "",
            durationMs: media.sourceDurationMs,
            width: media.sourceWidth,
            height: media.sourceHeight,
          });
          const clipEndMs = getEffectiveClipEndMs(media);
          if (media.sourceDurationMs > 0 && clipEndMs > media.sourceDurationMs) {
            const remaining = Math.max(0, media.sourceDurationMs - media.trimStartMs);
            media.trimDurationMs = media.trimDurationMs > 0 ? remaining : 0;
          }
        const start = Number(videoEl.dataset.trimStartMs || "0") / 1000;
        if (start > 0 && Number.isFinite(start)) {
          try {
            videoEl.currentTime = Math.min(start, videoEl.duration || start);
          } catch (_) {}
        }
        if (typeof videoEl.__videoBgPanelSync === "function") {
          videoEl.__videoBgPanelSync();
        }
        videoEl.play?.().catch(() => {});
        });
      }

    if (typeof videoEl.__videoBgPanelSync === "function") {
      videoEl.__videoBgPanelSync();
    }
    videoEl.play?.().then(() => {
      debugLog("preview-playing", {
        source: videoEl.dataset.previewSrc || "",
        currentSrc: videoEl.currentSrc || "",
        currentTime: videoEl.currentTime || 0,
      });
    }).catch((error) => {
      debugLog("preview-play-failed", {
        source: videoEl.dataset.previewSrc || "",
        currentSrc: videoEl.currentSrc || "",
        message: error?.message || String(error || ""),
      });
    });
  }

  function createEditor(options = {}) {
    const {
      canvas,
      width = 1080,
      height = 1350,
      minScale = 0.4,
      maxScale = 4,
      isEnabled = () => true,
      getSlide = () => null,
      onTransformChange = () => {},
    } = options;

    if (!canvas) {
      return { refresh: () => {}, destroy: () => {} };
    }

    const pointers = new Map();
    let dragState = null;

    function toCanvasScale() {
      const rect = canvas.getBoundingClientRect();
      return {
        x: width / Math.max(1, rect.width),
        y: height / Math.max(1, rect.height),
      };
    }

    function updateCursor() {
      canvas.style.cursor = isEnabled() ? (dragState ? "grabbing" : "grab") : "default";
    }

    function applyTransform(next = {}) {
      const slide = getSlide();
      if (!slide) return;
      const current = getTransform(slide);
      setTransform(slide, {
        x: Number.isFinite(next.x) ? next.x : current.x,
        y: Number.isFinite(next.y) ? next.y : current.y,
        scale: clampNumber(
          Number.isFinite(next.scale) ? next.scale : current.scale,
          minScale,
          maxScale,
          current.scale
        ),
      });
      onTransformChange(getTransform(slide));
    }

    function onPointerDown(event) {
      if (!isEnabled()) return;
      if (event.pointerType !== "touch" && event.button !== 0) return;

      const slide = getSlide();
      if (!slide) return;
      const transform = getTransform(slide);
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (!dragState) {
        dragState = {
          startPointerX: event.clientX,
          startPointerY: event.clientY,
          startX: transform.x,
          startY: transform.y,
        };
      }
      canvas.setPointerCapture(event.pointerId);
      updateCursor();
      event.preventDefault();
    }

    function onPointerMove(event) {
      if (!dragState || !pointers.has(event.pointerId) || !isEnabled()) return;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      const factor = toCanvasScale();
      const dx = (event.clientX - dragState.startPointerX) * factor.x;
      const dy = (event.clientY - dragState.startPointerY) * factor.y;
      applyTransform({
        x: dragState.startX + dx,
        y: dragState.startY + dy,
      });
      event.preventDefault();
    }

    function endPointer(event) {
      pointers.delete(event.pointerId);
      if (dragState && pointers.size === 0) {
        dragState = null;
      }
      if (canvas.hasPointerCapture(event.pointerId)) {
        canvas.releasePointerCapture(event.pointerId);
      }
      updateCursor();
    }

    function onWheel(event) {
      if (!isEnabled()) return;
      const slide = getSlide();
      if (!slide) return;
      const current = getTransform(slide);
      const factor = Math.exp(-event.deltaY * 0.0015);
      applyTransform({
        x: current.x,
        y: current.y,
        scale: current.scale * factor,
      });
      event.preventDefault();
    }

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", endPointer);
    canvas.addEventListener("pointercancel", endPointer);
    canvas.addEventListener("wheel", onWheel, { passive: false });

    updateCursor();

    return {
      refresh() {
        updateCursor();
      },
      destroy() {
        canvas.removeEventListener("pointerdown", onPointerDown);
        canvas.removeEventListener("pointermove", onPointerMove);
        canvas.removeEventListener("pointerup", endPointer);
        canvas.removeEventListener("pointercancel", endPointer);
        canvas.removeEventListener("wheel", onWheel);
      },
    };
  }

  function createSettingsField(options = {}) {
    const documentRef = options.document || global.document;
    const slide = options.slide;
    const onChange = typeof options.onChange === "function" ? options.onChange : () => {};
    const allowPreviewAudio = options.allowPreviewAudio === true;
    const media = ensureSlideMedia(slide);
    const previewEl = documentRef.getElementById("canvasVideoPreview");

    const field = documentRef.createElement("div");
    field.className = "field video-background-field";

    const labelEl = documentRef.createElement("label");
    labelEl.textContent = "Video background";
    field.appendChild(labelEl);

    const details = documentRef.createElement("details");
    details.className = "video-background-details";
    details.open = Boolean(media.settingsExpanded || media.type === "video");

    const summary = documentRef.createElement("summary");
    summary.className = "video-background-summary";
    summary.textContent = media.type === "video"
      ? `Video background${media.fileName ? `: ${media.fileName}` : ""}`
      : "Add video background";
    details.appendChild(summary);

    const body = documentRef.createElement("div");
    body.className = "video-background-panel";

    const hint = documentRef.createElement("div");
    hint.className = "status-line";
    hint.textContent =
      "Drag on the preview to move the video background. Use the mouse wheel to zoom.";
    body.appendChild(hint);

    const playbackStatus = documentRef.createElement("div");
    playbackStatus.className = "status-line video-background-playback";
    body.appendChild(playbackStatus);

    const validationStatus = documentRef.createElement("div");
    validationStatus.className = "status-line";
    body.appendChild(validationStatus);

    const urlField = documentRef.createElement("div");
    urlField.className = "field";
    const urlLabel = documentRef.createElement("label");
    urlLabel.textContent = "Video URL";
    const urlInput = documentRef.createElement("input");
    urlInput.type = "url";
    urlInput.placeholder = "https://...mp4";
    urlInput.value = media.url && !media.url.startsWith("blob:") ? media.url : "";
    urlField.appendChild(urlLabel);
    urlField.appendChild(urlInput);
    body.appendChild(urlField);

    const uploadField = documentRef.createElement("div");
    uploadField.className = "field";
    const uploadLabel = documentRef.createElement("label");
    uploadLabel.textContent = "Upload MP4";
    const uploadInput = documentRef.createElement("input");
      uploadInput.type = "file";
      uploadInput.accept = "video/mp4,video/*";
      uploadField.appendChild(uploadLabel);
      uploadField.appendChild(uploadInput);
      body.appendChild(uploadField);

      const sourceStatus = documentRef.createElement("div");
      sourceStatus.className = "field-hint video-background-source-status";
      body.appendChild(sourceStatus);

    const trimSection = documentRef.createElement("div");
    trimSection.className = "video-background-timeline";

    const trimToolbar = documentRef.createElement("div");
    trimToolbar.className = "video-background-toolbar";
    const playButton = documentRef.createElement("button");
    playButton.type = "button";
    playButton.textContent = "Play";
    const pauseButton = documentRef.createElement("button");
    pauseButton.type = "button";
    pauseButton.textContent = "Pause";
    trimToolbar.appendChild(playButton);
    trimToolbar.appendChild(pauseButton);
    let soundToggleButton = null;
    if (allowPreviewAudio) {
      soundToggleButton = documentRef.createElement("button");
      soundToggleButton.type = "button";
      trimToolbar.appendChild(soundToggleButton);
    }

    const trimVisual = documentRef.createElement("div");
    trimVisual.className = "video-background-visual-timeline";
    const trimRail = documentRef.createElement("div");
    trimRail.className = "video-background-visual-rail";
    const trimSelection = documentRef.createElement("div");
    trimSelection.className = "video-background-visual-selection";
    const trimPlayhead = documentRef.createElement("div");
    trimPlayhead.className = "video-background-visual-playhead";
    const trimHandleStart = documentRef.createElement("button");
    trimHandleStart.type = "button";
    trimHandleStart.className = "video-background-visual-handle start";
    trimHandleStart.setAttribute("aria-label", "Trim start");
    trimHandleStart.title = "Trim start";
    trimHandleStart.innerHTML = '<span class="video-background-visual-handle-label">S</span><span class="video-background-visual-handle-grip" aria-hidden="true"></span>';
    const trimHandleEnd = documentRef.createElement("button");
    trimHandleEnd.type = "button";
    trimHandleEnd.className = "video-background-visual-handle end";
    trimHandleEnd.setAttribute("aria-label", "Trim end");
    trimHandleEnd.title = "Trim end";
    trimHandleEnd.innerHTML = '<span class="video-background-visual-handle-label">E</span><span class="video-background-visual-handle-grip" aria-hidden="true"></span>';
    trimRail.appendChild(trimSelection);
    trimRail.appendChild(trimPlayhead);
    trimRail.appendChild(trimHandleStart);
    trimRail.appendChild(trimHandleEnd);
    trimVisual.appendChild(trimRail);

    const trimMeta = documentRef.createElement("div");
    trimMeta.className = "video-background-slider-head";
    const trimStartValue = documentRef.createElement("span");
    trimStartValue.className = "video-background-slider-value";
    const trimClipValue = documentRef.createElement("span");
    trimClipValue.className = "video-background-slider-value";
    const trimEndValue = documentRef.createElement("span");
    trimEndValue.className = "video-background-slider-value";
    trimMeta.appendChild(trimStartValue);
    trimMeta.appendChild(trimClipValue);
    trimMeta.appendChild(trimEndValue);

    const trimButtons = documentRef.createElement("div");
    trimButtons.className = "story-slide-actions video-background-actions";
    const setStartButton = documentRef.createElement("button");
    setStartButton.type = "button";
    setStartButton.textContent = "Set start to current";
    const setEndButton = documentRef.createElement("button");
    setEndButton.type = "button";
    setEndButton.textContent = "Set end to current";
    trimButtons.appendChild(setStartButton);
    trimButtons.appendChild(setEndButton);

    trimSection.appendChild(trimToolbar);
    trimSection.appendChild(trimVisual);
    trimSection.appendChild(trimMeta);
    trimSection.appendChild(trimButtons);
    body.appendChild(trimSection);

    const actions = documentRef.createElement("div");
    actions.className = "story-slide-actions video-background-actions";

    const clearButton = documentRef.createElement("button");
    clearButton.type = "button";
    clearButton.className = "danger";
    clearButton.textContent = "Clear video";

    const resetFramingButton = documentRef.createElement("button");
    resetFramingButton.type = "button";
    resetFramingButton.textContent = "Reset framing";

    actions.appendChild(resetFramingButton);
    actions.appendChild(clearButton);
    body.appendChild(actions);

    details.appendChild(body);
    field.appendChild(details);

      const syncSummary = () => {
        const current = ensureSlideMedia(slide);
        summary.textContent = current.type === "video"
          ? `Video background${current.fileName ? `: ${current.fileName}` : ""}`
          : "Add video background";
        if (current.type !== "video") {
          sourceStatus.textContent = "";
          return;
        }
        if (current.assetId) {
          sourceStatus.textContent = current.fileName
            ? `Local upload selected: ${current.fileName}`
            : "Local upload selected for this slide";
          return;
        }
        sourceStatus.textContent = current.url ? `Video URL selected: ${current.url}` : "";
      };

    const syncPlaybackStatus = () => {
      const current = ensureSlideMedia(slide);
      const currentMs = previewEl && !previewEl.hidden
        ? Math.max(0, Math.round((previewEl.currentTime || 0) * 1000))
        : current.trimStartMs || 0;
      const durationMs = Math.max(0, current.sourceDurationMs || 0);
      const clipEndMs = getEffectiveClipEndMs(current);
      const clipDurationMs = getEffectiveClipDurationMs(current);
      const sizeMb = current.sourceFileSizeBytes
        ? `${(current.sourceFileSizeBytes / (1024 * 1024)).toFixed(1)} MB`
        : "unknown size";
      const dimensions =
        current.sourceWidth && current.sourceHeight
          ? `${current.sourceWidth}x${current.sourceHeight}`
          : "unknown dimensions";
      playbackStatus.textContent =
        `Playback ${formatMs(currentMs)} / ${formatMs(durationMs)}. ` +
        `Clip ${formatMs(current.trimStartMs)} -> ${formatMs(clipEndMs)} (${formatMs(clipDurationMs)}). ` +
        `Source ${dimensions}, ${sizeMb}.`;

      const messages = collectValidationMessages(current);
      if (messages.length) {
        validationStatus.textContent = messages.join(" ");
        validationStatus.className = "status-line error";
      } else if (current.type === "video" && current.sourceDurationMs > 0) {
        validationStatus.textContent = "Video matches current Instagram-safe duration and size limits.";
        validationStatus.className = "status-line ok";
      } else {
        validationStatus.textContent = "Load video metadata to validate Instagram limits.";
        validationStatus.className = "status-line";
      }
    };

    const syncPlaybackButtons = () => {
      const hasPreview = Boolean(previewEl && !previewEl.hidden);
      const paused = previewEl ? previewEl.paused : true;
      playButton.disabled = !hasPreview || !paused;
      pauseButton.disabled = !hasPreview || paused;
      if (soundToggleButton) {
        const current = ensureSlideMedia(slide);
        soundToggleButton.disabled = !hasPreview;
        soundToggleButton.textContent = current.muted === false ? "Mute preview" : "Unmute preview";
      }
    };

    const scrubPreviewToMs = (targetMs) => {
      if (!previewEl || previewEl.hidden) return;
      const current = ensureSlideMedia(slide);
      const maxDurationMs = Math.max(0, current.sourceDurationMs || 0);
      if (maxDurationMs <= 0) return;
      const nextMs = clampNumber(targetMs, current.trimStartMs, getEffectiveClipEndMs(current), current.trimStartMs);
      try {
        previewEl.currentTime = nextMs / 1000;
      } catch (_) {}
      syncPlaybackStatus();
    };

    const getTimelineMsFromClientX = (clientX) => {
      const current = ensureSlideMedia(slide);
      const maxDurationMs = Math.max(0, current.sourceDurationMs || 0);
      const rect = trimRail.getBoundingClientRect();
      if (maxDurationMs <= 0 || rect.width <= 0) return 0;
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      return Math.round(ratio * maxDurationMs);
    };

    const syncTrimControls = () => {
      const current = ensureSlideMedia(slide);
      const maxDurationMs = Math.max(0, current.sourceDurationMs || 0);
      const trimStartMs = clampNumber(current.trimStartMs, 0, maxDurationMs || 15 * 60 * 1000, 0);
      const clipEndMs = maxDurationMs > 0
        ? Math.min(maxDurationMs, getEffectiveClipEndMs(current))
        : getEffectiveClipEndMs(current);
      const effectiveEndMs = Math.max(trimStartMs, clipEndMs);
      const currentMs = previewEl && !previewEl.hidden
        ? Math.max(0, Math.round((previewEl.currentTime || 0) * 1000))
        : trimStartMs;
      const startRatio = maxDurationMs > 0 ? trimStartMs / maxDurationMs : 0;
      const endRatio = maxDurationMs > 0 ? effectiveEndMs / maxDurationMs : 0;
      const playheadRatio = maxDurationMs > 0 ? currentMs / maxDurationMs : 0;
      trimStartValue.textContent = `Start ${formatMs(trimStartMs)}`;
      trimClipValue.textContent = `Clip ${formatMs(Math.max(0, effectiveEndMs - trimStartMs))}`;
      trimEndValue.textContent = `End ${formatMs(effectiveEndMs)}`;
      trimSelection.style.left = `${startRatio * 100}%`;
      trimSelection.style.width = `${Math.max(0, endRatio - startRatio) * 100}%`;
      trimPlayhead.style.left = `${playheadRatio * 100}%`;
      trimHandleStart.style.left = `${startRatio * 100}%`;
      trimHandleEnd.style.left = `${endRatio * 100}%`;
      trimRail.classList.toggle("is-disabled", maxDurationMs <= 0);
      trimHandleStart.disabled = maxDurationMs <= 0;
      trimHandleEnd.disabled = maxDurationMs <= 0;
      setStartButton.disabled = maxDurationMs <= 0;
      setEndButton.disabled = maxDurationMs <= 0;
      syncPlaybackStatus();
      syncPlaybackButtons();
    };

    const commit = () => {
      const current = ensureSlideMedia(slide);
      current.settingsExpanded = details.open;
      syncSummary();
      syncTrimControls();
      onChange(current);
    };

    details.addEventListener("toggle", () => {
      ensureSlideMedia(slide).settingsExpanded = details.open;
    });

    if (previewEl) {
      if (!previewEl.__videoBgPanelSyncHandler) {
        previewEl.__videoBgPanelSyncHandler = () => {
          if (typeof previewEl.__videoBgPanelSync === "function") {
            previewEl.__videoBgPanelSync();
          }
        };
        previewEl.addEventListener("loadedmetadata", previewEl.__videoBgPanelSyncHandler);
        previewEl.addEventListener("timeupdate", previewEl.__videoBgPanelSyncHandler);
        previewEl.addEventListener("play", previewEl.__videoBgPanelSyncHandler);
        previewEl.addEventListener("pause", previewEl.__videoBgPanelSyncHandler);
      }
      previewEl.__videoBgPanelSync = () => {
        syncTrimControls();
      };
    }

    playButton.addEventListener("click", () => {
      previewEl?.play?.().catch(() => {});
      syncPlaybackButtons();
    });

    pauseButton.addEventListener("click", () => {
      previewEl?.pause?.();
      syncPlaybackButtons();
    });

    if (soundToggleButton) {
      soundToggleButton.addEventListener("click", () => {
        const current = ensureSlideMedia(slide);
        current.muted = current.muted === false;
        if (previewEl && !previewEl.hidden) {
          previewEl.muted = current.muted !== false;
          if (current.muted === false) {
            previewEl.volume = 1;
            previewEl.play?.().catch(() => {});
          }
        }
        syncPlaybackButtons();
        onChange();
      });
    }

    trimRail.addEventListener("pointerdown", (event) => {
      if (event.target?.closest?.(".video-background-visual-handle")) return;
      event.preventDefault();
      scrubPreviewToMs(getTimelineMsFromClientX(event.clientX));
    });

    const bindHandleDrag = (handle, edge) => {
      handle.addEventListener("pointerdown", (event) => {
        event.stopPropagation();
        event.preventDefault();
        if (typeof handle.setPointerCapture === "function") {
          try {
            handle.setPointerCapture(event.pointerId);
          } catch (_) {}
        }
        const onMove = (moveEvent) => {
          moveEvent.preventDefault();
          const pointerMs = getTimelineMsFromClientX(moveEvent.clientX);
          const current = ensureSlideMedia(slide);
          if (edge === "start") {
            const existingEnd = getEffectiveClipEndMs(current);
            current.trimStartMs = clampNumber(
              pointerMs,
              0,
              current.sourceDurationMs || 15 * 60 * 1000,
              0
            );
            const currentEnd = Math.max(current.trimStartMs, existingEnd);
            current.trimDurationMs =
              current.sourceDurationMs > 0 && currentEnd >= current.sourceDurationMs
                ? 0
                : Math.max(0, currentEnd - current.trimStartMs);
            scrubPreviewToMs(current.trimStartMs);
          } else {
            const nextEnd = clampNumber(
              pointerMs,
              current.trimStartMs,
              current.sourceDurationMs || 15 * 60 * 1000,
              current.trimStartMs
            );
            current.trimDurationMs =
              current.sourceDurationMs > 0 && nextEnd >= current.sourceDurationMs
                ? 0
                : Math.max(0, nextEnd - current.trimStartMs);
            scrubPreviewToMs(nextEnd);
          }
          commit();
        };

        const onUp = () => {
          if (typeof handle.releasePointerCapture === "function") {
            try {
              handle.releasePointerCapture(event.pointerId);
            } catch (_) {}
          }
          handle.removeEventListener("pointermove", onMove);
          documentRef.removeEventListener("pointermove", onMove);
          handle.removeEventListener("pointerup", onUp);
          documentRef.removeEventListener("pointerup", onUp);
          handle.removeEventListener("pointercancel", onUp);
          documentRef.removeEventListener("pointercancel", onUp);
        };

        handle.addEventListener("pointermove", onMove);
        handle.addEventListener("pointerup", onUp);
        handle.addEventListener("pointercancel", onUp);
        documentRef.addEventListener("pointermove", onMove);
        documentRef.addEventListener("pointerup", onUp);
        documentRef.addEventListener("pointercancel", onUp);
      });
    };

    bindHandleDrag(trimHandleStart, "start");
    bindHandleDrag(trimHandleEnd, "end");

    urlInput.addEventListener("change", () => {
      const nextUrl = String(urlInput.value || "").trim();
      if (!nextUrl) {
        clearVideoSource(slide);
        syncTrimControls();
        commit();
      } else {
        setVideoSource(slide, nextUrl, { fileName: nextUrl.split("/").pop() || "" });
        probeVideoMetadata(nextUrl).then((metadata) => {
          if (!metadata) return;
          const current = ensureSlideMedia(slide);
          current.sourceDurationMs = metadata.durationMs;
          current.sourceWidth = metadata.width;
          current.sourceHeight = metadata.height;
          syncTrimControls();
        });
        commit();
      }
    });

      uploadInput.addEventListener("change", async () => {
        const file = uploadInput.files && uploadInput.files[0];
        if (!file) return;
        const nextPreviewUrl = URL.createObjectURL(file);
        const metadata = await probeVideoMetadata(nextPreviewUrl);
        setVideoSource(slide, nextPreviewUrl, {
          previewUrl: nextPreviewUrl,
          localFile: file,
          fileName: file.name || "",
          sourceDurationMs: metadata?.durationMs || 0,
          sourceWidth: metadata?.width || 0,
        sourceHeight: metadata?.height || 0,
        sourceFileSizeBytes: file.size || 0,
      });
      details.open = true;
      commit();
    });

    setStartButton.addEventListener("click", () => {
      if (!previewEl) return;
      const current = ensureSlideMedia(slide);
      const currentMs = Math.max(0, Math.round((previewEl.currentTime || 0) * 1000));
      const nextStart = clampNumber(currentMs, 0, current.sourceDurationMs || 15 * 60 * 1000, 0);
      const currentEnd = Math.max(nextStart, getEffectiveClipEndMs(current));
      current.trimStartMs = nextStart;
      current.trimDurationMs =
        current.sourceDurationMs > 0 && currentEnd >= current.sourceDurationMs
          ? 0
          : Math.max(0, currentEnd - nextStart);
      commit();
    });

    setEndButton.addEventListener("click", () => {
      if (!previewEl) return;
      const current = ensureSlideMedia(slide);
      const currentMs = Math.max(0, Math.round((previewEl.currentTime || 0) * 1000));
      const nextEnd = clampNumber(
        currentMs,
        current.trimStartMs,
        current.sourceDurationMs || 15 * 60 * 1000,
        current.trimStartMs
      );
      current.trimDurationMs =
        current.sourceDurationMs > 0 && nextEnd >= current.sourceDurationMs
          ? 0
          : Math.max(0, nextEnd - current.trimStartMs);
      commit();
    });

    resetFramingButton.addEventListener("click", () => {
      resetTransform(slide);
      commit();
    });

    clearButton.addEventListener("click", () => {
      clearVideoSource(slide);
      urlInput.value = "";
      uploadInput.value = "";
      commit();
    });

    syncTrimControls();

    return field;
  }

  global.EditorVideoBackground = {
    ensureSlideMedia,
    isVideoBackgroundSlide,
    getVideoSource,
    getTransform,
    setTransform,
    resetTransform,
    setVideoSource,
    clearVideoSource,
    applyPreview,
    createEditor,
    createSettingsField,
  };
})(window);
