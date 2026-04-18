(function initCoverInsetLiveEditor(global) {
  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function toCanvasScale(canvas, width, height) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: width / Math.max(1, rect.width),
      y: height / Math.max(1, rect.height),
    };
  }

  function clientToCanvasPoint(event, canvas, width, height) {
    const rect = canvas.getBoundingClientRect();
    const scale = toCanvasScale(canvas, width, height);
    return {
      x: (event.clientX - rect.left) * scale.x,
      y: (event.clientY - rect.top) * scale.y,
    };
  }

  function createEditor(options = {}) {
    const {
      canvas,
      width = 1080,
      height = 1350,
      minRadius = 50,
      maxRadius = 420,
      minScale = 0.2,
      maxScale = 3.5,
      isEnabled = () => false,
      getInsetState = () => null,
      setInsetState = () => {},
      onModeChange = () => {},
      onChange = () => {},
    } = options;

    if (!canvas) {
      return { refresh: () => {}, destroy: () => {} };
    }

    let dragState = null;
    let pointerMeta = null;

    function updateCursor() {
      const inset = getInsetState() || {};
      const mode = String(inset.mode || "").toLowerCase();
      canvas.style.cursor = isEnabled() && mode !== "off" ? (dragState ? "grabbing" : "grab") : "default";
    }

    function applyPatch(patch = {}) {
      const current = getInsetState() || {};
      const next = {
        ...current,
        ...patch,
      };
      next.radius = clamp(Number(next.radius) || minRadius, minRadius, maxRadius);
      next.imgScale = clamp(Number(next.imgScale) || 1, minScale, maxScale);
      setInsetState(next);
      onChange(next);
    }

    function onPointerDown(event) {
      if (!isEnabled()) return;
      if (event.pointerType !== "touch" && event.button !== 0) return;
      const inset = getInsetState();
      if (!inset) return;

      const coverInsetApi = global.EditorCoverInset;
      if (!coverInsetApi?.hitTestPoint) return;
      const point = clientToCanvasPoint(event, canvas, width, height);
      const pointerX = point.x;
      const pointerY = point.y;
      const hitInset = coverInsetApi.hitTestPoint(inset, pointerX, pointerY);
      const currentMode = String(inset.mode || "").toLowerCase();
      if (!hitInset) {
        if (currentMode !== "off") {
          applyPatch({ mode: "off" });
          onModeChange("off");
        }
        updateCursor();
        return;
      }

      const activeMode = currentMode === "off" ? "circle" : currentMode;
      if (currentMode === "off") {
        applyPatch({ mode: activeMode });
        onModeChange(activeMode);
      }
      pointerMeta = {
        pointerId: event.pointerId,
        startMode: currentMode,
        moved: false,
      };

      dragState = {
        mode: activeMode,
        startClientX: event.clientX,
        startClientY: event.clientY,
        startCircleX: Number(inset.circleX) || 0,
        startCircleY: Number(inset.circleY) || 0,
        startImgOffsetX: Number(inset.imgOffsetX) || 0,
        startImgOffsetY: Number(inset.imgOffsetY) || 0,
      };
      canvas.setPointerCapture(event.pointerId);
      updateCursor();
      event.preventDefault();
    }

    function onPointerMove(event) {
      if (!dragState || !isEnabled()) return;
      const inset = getInsetState();
      if (!inset) return;
      const factor = toCanvasScale(canvas, width, height);
      const dx = (event.clientX - dragState.startClientX) * factor.x;
      const dy = (event.clientY - dragState.startClientY) * factor.y;
      if (pointerMeta && pointerMeta.pointerId === event.pointerId) {
        if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
          pointerMeta.moved = true;
        }
      }
      if (dragState.mode === "circle") {
        applyPatch({
          circleX: dragState.startCircleX + dx,
          circleY: dragState.startCircleY + dy,
        });
      } else if (dragState.mode === "image") {
        applyPatch({
          imgOffsetX: dragState.startImgOffsetX + dx,
          imgOffsetY: dragState.startImgOffsetY + dy,
        });
      }
      event.preventDefault();
    }

    function endPointer(event) {
      const inset = getInsetState();
      const coverInsetApi = global.EditorCoverInset;
      if (
        inset &&
        coverInsetApi?.hitTestPoint &&
        pointerMeta &&
        pointerMeta.pointerId === event.pointerId &&
        !pointerMeta.moved
      ) {
        const point = clientToCanvasPoint(event, canvas, width, height);
        const hitInset = coverInsetApi.hitTestPoint(inset, point.x, point.y);
        if (hitInset) {
          if (pointerMeta.startMode === "circle") {
            applyPatch({ mode: "image" });
            onModeChange("image");
          } else if (pointerMeta.startMode === "image") {
            applyPatch({ mode: "circle" });
            onModeChange("circle");
          }
        }
      }
      if (canvas.hasPointerCapture(event.pointerId)) {
        canvas.releasePointerCapture(event.pointerId);
      }
      dragState = null;
      pointerMeta = null;
      updateCursor();
    }

    function onWheel(event) {
      if (!isEnabled()) return;
      const inset = getInsetState();
      const mode = String(inset?.mode || "").toLowerCase();
      if (mode === "off") return;
      if (!inset) return;
      const zoomFactor = Math.exp(-event.deltaY * 0.0015);
      if (mode === "circle") {
        applyPatch({ radius: (Number(inset.radius) || minRadius) * zoomFactor });
      } else if (mode === "image") {
        applyPatch({ imgScale: (Number(inset.imgScale) || 1) * zoomFactor });
      }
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

  global.CoverInsetLiveEditor = {
    createEditor,
  };
})(window);
