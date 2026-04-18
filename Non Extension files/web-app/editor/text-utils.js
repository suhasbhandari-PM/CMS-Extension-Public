(function initEditorTextUtils(global) {
  function sanitizeText(text) {
    if (!text) return "";
    return String(text).replace(/\u0019/g, "'");
  }

  function clampNumber(value, min, max, fallback) {
    const num = Number(value);
    if (!Number.isFinite(num)) return fallback;
    return Math.max(min, Math.min(max, Math.round(num)));
  }

  function wrapLines(ctx, text, maxWidth) {
    const normalized = sanitizeText(text).replace(/\r/g, "");
    const paragraphs = normalized.split("\n");
    const lines = [];

    paragraphs.forEach((paragraph, paragraphIndex) => {
      const words = String(paragraph || "").trim().split(/\s+/).filter(Boolean);
      if (!words.length) {
        lines.push("");
      } else {
        let line = [];
        words.forEach((word) => {
          const test = [...line, word].join(" ");
          const width = ctx.measureText(test).width;
          if (width <= maxWidth) {
            line.push(word);
          } else {
            if (line.length) {
              lines.push(line.join(" "));
            }
            line = [word];
          }
        });
        if (line.length) lines.push(line.join(" "));
      }

      if (paragraphIndex < paragraphs.length - 1 && lines.length === 0) {
        lines.push("");
      }
    });

    return lines;
  }

  function clampLinesWithEllipsis(ctx, text, maxWidth, maxLines) {
    const lines = wrapLines(ctx, text, maxWidth);
    const limit = Math.max(1, Number(maxLines) || 1);
    if (!lines.length) return [];
    if (lines.length <= limit) return lines;
    const visible = lines.slice(0, limit);
    const ellipsis = "...";
    let last = String(visible[limit - 1] || "").trim();
    if (!last) {
      visible[limit - 1] = ellipsis;
      return visible;
    }

    let candidate = `${last}${ellipsis}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      visible[limit - 1] = candidate;
      return visible;
    }

    const words = last.split(/\s+/).filter(Boolean);
    while (words.length > 1) {
      words.pop();
      candidate = `${words.join(" ")}${ellipsis}`;
      if (ctx.measureText(candidate).width <= maxWidth) {
        visible[limit - 1] = candidate;
        return visible;
      }
    }

    while (last.length > 1) {
      last = last.slice(0, -1).trimEnd();
      candidate = `${last}${ellipsis}`;
      if (ctx.measureText(candidate).width <= maxWidth) {
        visible[limit - 1] = candidate;
        return visible;
      }
    }

    visible[limit - 1] = ellipsis;
    return visible;
  }

  function wrapLinesToFit(ctx, text, maxWidth, _maxLines) {
    if (!text) return [];
    return wrapLines(ctx, sanitizeText(text), maxWidth);
  }

  global.EditorTextUtils = {
    sanitizeText,
    clampNumber,
    wrapLines,
    clampLinesWithEllipsis,
    wrapLinesToFit,
  };

  // Expose helpers globally so renderer/editor scripts can use identifiers directly.
  global.sanitizeText = sanitizeText;
  global.clampNumber = clampNumber;
  global.wrapLines = wrapLines;
  global.clampLinesWithEllipsis = clampLinesWithEllipsis;
  global.wrapLinesToFit = wrapLinesToFit;
})(window);
