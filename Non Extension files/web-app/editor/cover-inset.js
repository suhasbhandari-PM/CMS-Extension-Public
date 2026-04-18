(function initEditorCoverInset(global) {
  const DEFAULTS = {
    enabled: false,
    url: "",
    mode: "off",
    circleX: 820,
    circleY: 280,
    radius: 140,
    imgOffsetX: 0,
    imgOffsetY: 0,
    imgScale: 1,
    image: null,
  };

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function toFinite(value, fallback) {
    const numeric = Number(value);
    return Number.isFinite(numeric) ? numeric : fallback;
  }

  function normalizeMode(value) {
    const mode = String(value || "").toLowerCase();
    if (mode === "circle" || mode === "image") return mode;
    return "off";
  }

  function nextMode(current) {
    const mode = normalizeMode(current);
    if (mode === "off") return "circle";
    if (mode === "circle") return "image";
    return "circle";
  }

  function normalizeInset(raw, options = {}) {
    const width = Number(options.width) || 1080;
    const height = Number(options.height) || 1350;
    const minRadius = Number(options.minRadius) || 50;
    const maxRadius = Number(options.maxRadius) || 420;
    const minScale = Number(options.minScale) || 0.2;
    const maxScale = Number(options.maxScale) || 3.5;

    const circleX = clamp(
      toFinite(raw?.circleX, DEFAULTS.circleX),
      0,
      width
    );
    const circleY = clamp(
      toFinite(raw?.circleY, DEFAULTS.circleY),
      0,
      height
    );

    return {
      enabled: Boolean(raw?.enabled),
      url: String(raw?.url || ""),
      mode: normalizeMode(raw?.mode),
      circleX,
      circleY,
      radius: clamp(toFinite(raw?.radius, DEFAULTS.radius), minRadius, maxRadius),
      imgOffsetX: toFinite(raw?.imgOffsetX, 0),
      imgOffsetY: toFinite(raw?.imgOffsetY, 0),
      imgScale: clamp(toFinite(raw?.imgScale, 1), minScale, maxScale),
      image: raw?.image || null,
    };
  }

  function toDataShape(inset) {
    return {
      enabled: Boolean(inset?.enabled),
      url: String(inset?.url || ""),
      mode: normalizeMode(inset?.mode),
      circleX: toFinite(inset?.circleX, DEFAULTS.circleX),
      circleY: toFinite(inset?.circleY, DEFAULTS.circleY),
      radius: toFinite(inset?.radius, DEFAULTS.radius),
      imgOffsetX: toFinite(inset?.imgOffsetX, 0),
      imgOffsetY: toFinite(inset?.imgOffsetY, 0),
      imgScale: toFinite(inset?.imgScale, 1),
    };
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function ensureInArticle(article, options = {}) {
    if (!article || typeof article !== "object") return null;
    if (!article.data || typeof article.data !== "object") {
      article.data = {};
    }
    const fromData = article.data.coverInset && typeof article.data.coverInset === "object"
      ? article.data.coverInset
      : {};
    const merged = {
      ...DEFAULTS,
      ...fromData,
      ...(article.coverInset && typeof article.coverInset === "object" ? article.coverInset : {}),
    };
    article.coverInset = normalizeInset(merged, options);
    article.data.coverInset = toDataShape(article.coverInset);
    return article.coverInset;
  }

  function syncToData(article) {
    if (!article || typeof article !== "object") return;
    if (!article.data || typeof article.data !== "object") {
      article.data = {};
    }
    if (!article.coverInset || typeof article.coverInset !== "object") {
      article.data.coverInset = toDataShape(DEFAULTS);
      return;
    }
    article.data.coverInset = toDataShape(article.coverInset);
  }

  function isEnabledForCover(inset) {
    return Boolean(inset?.enabled && inset?.image);
  }

  function drawCoverInset(ctx, inset) {
    if (!ctx || !isEnabledForCover(inset)) return;
    const image = inset.image;
    const radius = Math.max(2, Number(inset.radius) || DEFAULTS.radius);
    const diameter = radius * 2;

    const baseScale = Math.max(diameter / image.width, diameter / image.height);
    const finalScale = baseScale * (Number(inset.imgScale) || 1);
    const drawW = image.width * finalScale;
    const drawH = image.height * finalScale;
    const drawX = inset.circleX - drawW / 2 + (Number(inset.imgOffsetX) || 0);
    const drawY = inset.circleY - drawH / 2 + (Number(inset.imgOffsetY) || 0);

    ctx.save();
    ctx.beginPath();
    ctx.arc(inset.circleX, inset.circleY, radius, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(image, drawX, drawY, drawW, drawH);
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.95)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(inset.circleX, inset.circleY, radius, 0, Math.PI * 2);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  function hitTestPoint(inset, x, y) {
    if (!inset) return false;
    const dx = Number(x) - Number(inset.circleX || 0);
    const dy = Number(y) - Number(inset.circleY || 0);
    const radius = Number(inset.radius || DEFAULTS.radius);
    return dx * dx + dy * dy <= radius * radius;
  }

  function drawSelectionOverlay(ctx, inset) {
    if (!ctx || !inset || !isEnabledForCover(inset)) return;
    const mode = normalizeMode(inset.mode);
    if (mode === "off") return;
    const radius = Math.max(2, Number(inset.radius) || DEFAULTS.radius);
    const cx = Number(inset.circleX) || 0;
    const cy = Number(inset.circleY) || 0;
    const overlayColor = mode === "circle" ? "rgba(46,204,113,0.95)" : "rgba(52,152,219,0.95)";
    const label = mode === "circle" ? "CIRCLE" : "IMAGE";

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.lineWidth = 1;
    const left = cx - radius;
    const top = cy - radius;
    const step = (radius * 2) / 4;
    for (let i = 1; i <= 3; i += 1) {
      const x = left + step * i;
      const y = top + step * i;
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x, top + radius * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(left + radius * 2, y);
      ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = overlayColor;
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = '700 22px "Roboto Slab", serif';
    const textWidth = Math.ceil(ctx.measureText(label).width);
    const padX = 12;
    const padY = 8;
    const boxW = textWidth + padX * 2;
    const boxH = 30 + padY;
    const boxX = cx - boxW / 2;
    const boxY = Math.max(14, cy - radius - boxH - 12);
    ctx.fillStyle = "rgba(0,0,0,0.7)";
    drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 10);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillText(label, boxX + padX, boxY + 24);
    ctx.restore();
  }

  global.EditorCoverInset = {
    ensureInArticle,
    normalizeInset,
    normalizeMode,
    nextMode,
    syncToData,
    isEnabledForCover,
    hitTestPoint,
    drawCoverInset,
    drawSelectionOverlay,
  };
})(window);
