(() => {
  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function createLiveImageEditor(options = {}) {
    const {
      canvas,
      width = 1080,
      height = 1350,
      minScale = 0.2,
      maxScale = 2.4,
      isEnabled = () => true,
      getTransform = () => ({ x: 0, y: 0, scale: 1 }),
      setTransform = () => {},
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

    function applyTransform(next) {
      const current = getTransform() || { x: 0, y: 0, scale: 1 };
      const x = Number.isFinite(next?.x) ? next.x : Number(current.x || 0);
      const y = Number.isFinite(next?.y) ? next.y : Number(current.y || 0);
      const rawScale = Number.isFinite(next?.scale) ? next.scale : Number(current.scale || 1);
      const scale = clamp(rawScale, minScale, maxScale);
      setTransform({ x, y, scale });
      onTransformChange({ x, y, scale });
    }

    function onPointerDown(event) {
      if (!isEnabled()) return;
      if (event.pointerType !== "touch" && event.button !== 0) return;

      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (!dragState) {
        const transform = getTransform() || { x: 0, y: 0, scale: 1 };
        dragState = {
          startPointerX: event.clientX,
          startPointerY: event.clientY,
          startX: Number(transform.x || 0),
          startY: Number(transform.y || 0),
          startScale: Number(transform.scale || 1),
        };
      }
      canvas.setPointerCapture(event.pointerId);
      updateCursor();
      event.preventDefault();
    }

    function onPointerMove(event) {
      if (!dragState) return;
      if (!pointers.has(event.pointerId)) return;
      if (!isEnabled()) return;

      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      const factor = toCanvasScale();
      const dx = (event.clientX - dragState.startPointerX) * factor.x;
      const dy = (event.clientY - dragState.startPointerY) * factor.y;
      applyTransform({
        x: dragState.startX + dx,
        y: dragState.startY + dy,
        scale: dragState.startScale,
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
      const current = getTransform() || { x: 0, y: 0, scale: 1 };
      const factor = Math.exp(-event.deltaY * 0.0015);
      applyTransform({
        x: Number(current.x || 0),
        y: Number(current.y || 0),
        scale: Number(current.scale || 1) * factor,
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

  window.HeroLiveImageEditor = { createLiveImageEditor };
})();
