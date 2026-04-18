(function initEditorVideoExport(global) {
  const FRAME_RATE = 30;
  const VIDEO_BITS_PER_SECOND = 8_000_000;
  const MP4_MIME_CANDIDATES = [
    'video/mp4;codecs="avc1.42E01E,mp4a.40.2"',
    'video/mp4;codecs="avc1.42E01E"',
    "video/mp4",
  ];

  function getVideoBackgroundApi() {
    return global.EditorVideoBackground || null;
  }

  function isVideoSlide(slide) {
    try {
      return Boolean(getVideoBackgroundApi()?.isVideoBackgroundSlide?.(slide));
    } catch (_) {
      return false;
    }
  }

  function getSupportedRecorderMimeType() {
    if (!global.MediaRecorder?.isTypeSupported) return "";
    for (const candidate of MP4_MIME_CANDIDATES) {
      try {
        if (global.MediaRecorder.isTypeSupported(candidate)) {
          return candidate;
        }
      } catch (_) {}
    }
    return "";
  }

  function canRecordMp4() {
    return Boolean(getSupportedRecorderMimeType());
  }

  function createVideoElement(source) {
    return new Promise((resolve, reject) => {
      const video = document.createElement("video");
      let settled = false;

      const cleanup = () => {
        video.removeEventListener("loadedmetadata", onLoadedMetadata);
        video.removeEventListener("error", onError);
      };

      const onLoadedMetadata = () => {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(video);
      };

      const onError = () => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(new Error("Failed to load video source for export"));
      };

      video.preload = "auto";
      video.muted = false;
      video.volume = 1;
      video.playsInline = true;
      video.crossOrigin = "anonymous";
      video.addEventListener("loadedmetadata", onLoadedMetadata);
      video.addEventListener("error", onError);
      video.src = source;
      video.load?.();
    });
  }

  function waitForSeek(video) {
    return new Promise((resolve) => {
      const onSeeked = () => {
        video.removeEventListener("seeked", onSeeked);
        resolve();
      };
      video.addEventListener("seeked", onSeeked);
    });
  }

  function waitForRecorderStop(recorder, chunks) {
    return new Promise((resolve, reject) => {
      recorder.addEventListener("dataavailable", (event) => {
        if (event.data && event.data.size > 0) {
          chunks.push(event.data);
        }
      });
      recorder.addEventListener("error", (event) => {
        reject(event?.error || new Error("Video recording failed"));
      });
      recorder.addEventListener("stop", () => {
        resolve();
      });
    });
  }

  async function buildAudioTrackBundle(video) {
    const AudioContextCtor = global.AudioContext || global.webkitAudioContext;
    if (typeof AudioContextCtor !== "function") {
      return {
        tracks: [],
        cleanup: () => {},
      };
    }

    let audioContext = null;
    let sourceNode = null;
    let gainNode = null;
    let destinationNode = null;

    try {
      audioContext = new AudioContextCtor();
      if (typeof audioContext.resume === "function" && audioContext.state === "suspended") {
        await audioContext.resume();
      }

      sourceNode = audioContext.createMediaElementSource(video);
      gainNode = audioContext.createGain();
      gainNode.gain.value = 1;
      destinationNode = audioContext.createMediaStreamDestination();
      sourceNode.connect(gainNode);
      gainNode.connect(destinationNode);

      return {
        tracks: destinationNode.stream.getAudioTracks(),
        cleanup: () => {
          try {
            sourceNode?.disconnect?.();
          } catch (_) {}
          try {
            gainNode?.disconnect?.();
          } catch (_) {}
          try {
            destinationNode?.disconnect?.();
          } catch (_) {}
          try {
            audioContext?.close?.();
          } catch (_) {}
        },
      };
    } catch (_) {
      try {
        sourceNode?.disconnect?.();
      } catch (_) {}
      try {
        gainNode?.disconnect?.();
      } catch (_) {}
      try {
        destinationNode?.disconnect?.();
      } catch (_) {}
      try {
        audioContext?.close?.();
      } catch (_) {}
      return {
        tracks: [],
        cleanup: () => {},
      };
    }
  }

  function computeMediaPlacement(video, media, width, height) {
    const fit = String(media?.fit || "cover").toLowerCase() === "contain" ? "contain" : "cover";
    const videoWidth = Math.max(1, Number(video.videoWidth || width));
    const videoHeight = Math.max(1, Number(video.videoHeight || height));
    const canvasAspect = width / height;
    const videoAspect = videoWidth / videoHeight;

    let drawWidth = width;
    let drawHeight = height;
    if (fit === "contain") {
      if (videoAspect > canvasAspect) {
        drawWidth = width;
        drawHeight = width / videoAspect;
      } else {
        drawHeight = height;
        drawWidth = height * videoAspect;
      }
    } else if (videoAspect > canvasAspect) {
      drawHeight = height;
      drawWidth = height * videoAspect;
    } else {
      drawWidth = width;
      drawHeight = width / videoAspect;
    }

    const scale = Math.max(0.1, Number(media?.scale || 1));
    drawWidth *= scale;
    drawHeight *= scale;

    const offsetX = Number(media?.offsetX || 0);
    const offsetY = Number(media?.offsetY || 0);

    const x = (width - drawWidth) / 2 + offsetX;
    const y = (height - drawHeight) / 2 + offsetY;
    return { x, y, drawWidth, drawHeight };
  }

  function drawVideoFrame(ctx, video, slide, width, height) {
    const media = getVideoBackgroundApi()?.ensureSlideMedia?.(slide) || slide?.backgroundMedia || {};
    const placement = computeMediaPlacement(video, media, width, height);
    ctx.drawImage(video, placement.x, placement.y, placement.drawWidth, placement.drawHeight);
  }

  async function renderVideoSlideToBlob(options = {}) {
    const slide = options.slide;
    const width = Math.max(1, Number(options.width || 1080));
    const height = Math.max(1, Number(options.height || 1350));
    const renderOverlayFrame = typeof options.renderOverlayFrame === "function"
      ? options.renderOverlayFrame
      : () => {};
    const backgroundApi = getVideoBackgroundApi();
    const source = backgroundApi?.getVideoSource?.(slide) || "";

    if (!source) {
      throw new Error("Video slide is missing a playable source");
    }

    const mimeType = getSupportedRecorderMimeType();
    if (!mimeType) {
      throw new Error("This browser cannot export MP4 video slides yet");
    }

    const media = backgroundApi?.ensureSlideMedia?.(slide) || slide?.backgroundMedia || {};
    const video = await createVideoElement(source);
    const sourceDurationMs = Math.max(
      0,
      Number(media.sourceDurationMs || Math.round((video.duration || 0) * 1000) || 0)
    );
    const trimStartMs = Math.max(0, Number(media.trimStartMs || 0));
    const trimDurationMs = Math.max(0, Number(media.trimDurationMs || 0));
    const maxDurationMs = Number.isFinite(options?.maxDurationMs)
      ? Math.max(3000, Number(options.maxDurationMs))
      : 0;
    let clipEndMs = trimDurationMs > 0
      ? trimStartMs + trimDurationMs
      : (sourceDurationMs || trimStartMs);
    if (maxDurationMs > 0) {
      clipEndMs = Math.min(clipEndMs, trimStartMs + maxDurationMs);
    }
    const clipDurationMs = Math.max(0, clipEndMs - trimStartMs);

    if (clipDurationMs < 3000) {
      throw new Error("Instagram video clips must be at least 3 seconds");
    }
    if (clipDurationMs > 15 * 60 * 1000) {
      throw new Error("Instagram video clips must be 15 minutes or shorter");
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Could not create video export canvas");

    const canvasStream = canvas.captureStream(FRAME_RATE);
    const audioBundle = await buildAudioTrackBundle(video);
    const stream = new MediaStream([
      ...canvasStream.getVideoTracks(),
      ...audioBundle.tracks,
    ]);
    const recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: VIDEO_BITS_PER_SECOND,
    });
    const chunks = [];
    const stopPromise = waitForRecorderStop(recorder, chunks);

    const renderFrame = () => {
      ctx.clearRect(0, 0, width, height);
      drawVideoFrame(ctx, video, slide, width, height);
      renderOverlayFrame(ctx);
    };

    video.currentTime = trimStartMs / 1000;
    await waitForSeek(video);
    renderFrame();

    let rafId = 0;
    let exportFinished = false;

    const stopRecording = async () => {
      if (exportFinished) return;
      exportFinished = true;
      if (rafId) {
        global.cancelAnimationFrame(rafId);
      }
      video.pause?.();
      if (recorder.state !== "inactive") {
        recorder.stop();
      }
    };

    const loop = () => {
      if (exportFinished) return;
      renderFrame();
      const currentMs = Math.max(0, Math.round((video.currentTime || 0) * 1000));
      if (currentMs >= clipEndMs) {
        stopRecording();
        return;
      }
      rafId = global.requestAnimationFrame(loop);
    };

    recorder.start(100);
    const playPromise = video.play?.();
    if (playPromise?.catch) {
      await playPromise.catch(() => {});
    }
    rafId = global.requestAnimationFrame(loop);

    global.setTimeout(() => {
      stopRecording();
    }, clipDurationMs + 400);

    await stopPromise;
    canvasStream.getTracks().forEach((track) => track.stop());
    stream.getAudioTracks().forEach((track) => track.stop());
    audioBundle.cleanup();

    if (!chunks.length) {
      throw new Error("Video export produced no media data");
    }

    return new Blob(chunks, { type: mimeType });
  }

  global.EditorVideoExport = {
    isVideoSlide,
    canRecordMp4,
    getSupportedRecorderMimeType,
    renderVideoSlideToBlob,
  };
})(window);
