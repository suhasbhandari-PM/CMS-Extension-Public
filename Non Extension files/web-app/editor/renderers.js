// Renderers extracted from editor.js (phase 1 modularization)

function shouldRenderBackgroundLayer() {
  return isRenderLayerEnabled("background");
}

function shouldRenderTitleLayer() {
  return isRenderLayerEnabled("title");
}

function shouldRenderHeadingLayer() {
  return isRenderLayerEnabled("heading");
}

function shouldRenderBodyLayer() {
  return isRenderLayerEnabled("body");
}

function shouldRenderChromeLayer() {
  return isRenderLayerEnabled("chrome");
}

function shouldRenderArrowLayer() {
  return isRenderLayerEnabled("arrow");
}

function renderCover(slide, hero) {
  const article = getCurrentArticle();
  const hasVideoBackground = Boolean(window.EditorVideoBackground?.isVideoBackgroundSlide?.(slide));
  const showDhCoverAccent = activePublication === "dh";
  const coverAccentWidth = showDhCoverAccent ? 8 : 0;
  const coverAccentGap = showDhCoverAccent ? 24 : 0;
  const coverAccentInset = showDhCoverAccent ? 8 : 0;
  const coverTextX = MARGIN + coverAccentWidth + coverAccentGap;
  const coverSectionX = showDhCoverAccent ? coverTextX : MARGIN;
  if (shouldRenderBackgroundLayer() && hero && !hasVideoBackground) {
    const { x, y, scale } = getHeroTransform(slide);
    drawHeroCover(
      hero,
      x,
      y,
      scale,
      slide?.heroFitMode
    );
  } else if (shouldRenderBackgroundLayer() && !hasVideoBackground) {
    ctx.fillStyle = "#111111";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
  }
  const bandTop = Math.floor(HEIGHT * 0.55);

  const offset = slide.offsetY || 0;
  const areaTop = bandTop + offset;
  const areaBottom = HEIGHT - MARGIN + offset;
  const maxWidth = WIDTH - coverTextX - MARGIN - 80;

  const sectionText = sanitizeText(slide.section || "");
  const hasSection = Boolean(sectionText);
  const sectionFontSize = 30;
  const titleScale = Number.isFinite(slide?.coverTitleScale) ? slide.coverTitleScale : 1;
  const summaryScale = Number.isFinite(slide?.coverSummaryScale) ? slide.coverSummaryScale : 1;
  const coverTitleFontSize = Math.round(76 * titleScale);
  const coverTitleLineHeight = Math.round(90 * titleScale);
  const coverSummaryFontSize = Math.round(40 * summaryScale);
  const coverSummaryLineHeight = Math.round(56 * summaryScale);
  const sectionPadX = 20;
  const sectionPadY = 10;
  const sectionGap = hasSection ? 20 : 0;
  let sectionBoxWidth = 0;
  let sectionBoxHeight = 0;
  if (hasSection) {
    ctx.font = `700 ${sectionFontSize}px ${getBodyFontFamily()}`;
    sectionBoxWidth = Math.ceil(ctx.measureText(sectionText).width + sectionPadX * 2);
    sectionBoxHeight = sectionFontSize + sectionPadY * 2;
  }

  ctx.fillStyle = "#ffffff";
  ctx.font = `700 ${coverTitleFontSize}px ${getHeadingFontFamily()}`;
  const headlineLines = wrapLinesToFit(ctx, slide.headline || "", maxWidth, 4);
  const headlineHeight = headlineLines.length * coverTitleLineHeight;
  const firstHeadlineAscent = headlineLines.length
    ? ctx.measureText(headlineLines[0]).actualBoundingBoxAscent || 0
    : 0;

  ctx.font = `400 ${coverSummaryFontSize}px ${getHeadingFontFamily()}`;
  const summaryLines = wrapLinesToFit(ctx, slide.summary || "", maxWidth, 4);
  const summaryHeight = summaryLines.length * coverSummaryLineHeight;

  const blockHeight =
    (hasSection ? sectionBoxHeight + sectionGap : 0) +
    headlineHeight +
    (summaryLines.length ? 18 : 0) +
    summaryHeight;
  const textTopPadding = 50;
  const headlineBlockTop = areaTop + textTopPadding + (hasSection ? sectionBoxHeight + sectionGap : 0);
  let y = areaTop + textTopPadding;
  let firstTextTop = y;
  let textBlockTop = headlineBlockTop;
  if (hasSection) {
    const headlineTop = areaTop + textTopPadding + sectionBoxHeight + sectionGap;
    firstTextTop = areaTop + textTopPadding;
    y = headlineTop + firstHeadlineAscent;
  } else if (headlineLines.length) {
    firstTextTop = y - firstHeadlineAscent;
    textBlockTop = firstTextTop;
  } else if (summaryLines.length) {
    ctx.font = `400 ${coverSummaryFontSize}px ${getHeadingFontFamily()}`;
    const firstSummaryMetrics = ctx.measureText(summaryLines[0]);
    firstTextTop = y - (firstSummaryMetrics.actualBoundingBoxAscent || 0);
    textBlockTop = firstTextTop;
  }
  if (!headlineLines.length && hasSection && summaryLines.length) {
    ctx.font = `400 ${coverSummaryFontSize}px ${getHeadingFontFamily()}`;
    const firstSummaryMetrics = ctx.measureText(summaryLines[0]);
    textBlockTop = headlineBlockTop + 18 - (firstSummaryMetrics.actualBoundingBoxAscent || 0);
  }

  const rectTop = Math.floor(firstTextTop);
  const gradientTop = rectTop - state.coverGradientHeight;
  if (shouldRenderBackgroundLayer()) {
    applyGradientArea(ctx, gradientTop, rectTop, state.coverGradientAlpha);
    ctx.fillStyle = `rgba(0, 0, 0, ${state.coverGradientAlpha / 255})`;
    const rectY = Math.max(0, rectTop);
    const rectBottom = HEIGHT;
    ctx.fillRect(0, rectY, WIDTH, rectBottom - rectY);
  }

  let lastLineText = "";
  let lastLineY = y;
  if (hasSection && shouldRenderHeadingLayer()) {
    const sectionY = firstTextTop;
    const previousBaseline = ctx.textBaseline;
    ctx.fillStyle = COLORS.teal;
    ctx.fillRect(coverSectionX, sectionY, sectionBoxWidth, sectionBoxHeight);
    ctx.fillStyle = "#ffffff";
    ctx.font = `700 ${sectionFontSize}px ${getBodyFontFamily()}`;
    if (activePublication === "prajavani") {
      const metrics = ctx.measureText(sectionText);
      const ascent = metrics.actualBoundingBoxAscent || sectionFontSize * 0.75;
      const descent = metrics.actualBoundingBoxDescent || sectionFontSize * 0.25;
      const baselineY = sectionY + (sectionBoxHeight + ascent - descent) / 2;
      ctx.textBaseline = "alphabetic";
      ctx.fillText(sectionText, coverSectionX + sectionPadX, baselineY);
    } else {
      ctx.textBaseline = "top";
      ctx.fillText(sectionText, coverSectionX + sectionPadX, sectionY + sectionPadY);
    }
    ctx.textBaseline = previousBaseline;
  }
  if (shouldRenderHeadingLayer()) {
    ctx.font = `700 ${coverTitleFontSize}px ${getHeadingFontFamily()}`;
    ctx.fillStyle = getCoverHeadlineColor();
    headlineLines.forEach((line) => {
      ctx.fillText(line, coverTextX, y);
      lastLineText = line;
      lastLineY = y;
      y += coverTitleLineHeight;
    });
  } else {
    y += headlineLines.length * coverTitleLineHeight;
  }

  if (summaryLines.length && shouldRenderBodyLayer()) {
    y += 18;
    ctx.font = `400 ${coverSummaryFontSize}px ${getHeadingFontFamily()}`;
    ctx.fillStyle = "#f0f0f0";
    summaryLines.forEach((line) => {
      ctx.fillText(line, coverTextX, y);
      lastLineText = line;
      lastLineY = y;
      y += coverSummaryLineHeight;
    });
  } else if (summaryLines.length) {
    y += 18 + summaryLines.length * coverSummaryLineHeight;
  }

  if (shouldRenderChromeLayer() && window.EditorCoverInset && article) {
    const inset = window.EditorCoverInset.ensureInArticle(article, {
      width: WIDTH,
      height: HEIGHT,
    });
    window.EditorCoverInset.drawCoverInset(ctx, inset);
    window.EditorCoverInset.drawSelectionOverlay(ctx, inset);
  }

  const metrics = lastLineText ? ctx.measureText(lastLineText) : null;
  const textBottomY = metrics ? lastLineY + (metrics.actualBoundingBoxDescent || 0) : y;
  if (showDhCoverAccent && (headlineLines.length || summaryLines.length) && shouldRenderHeadingLayer()) {
    ctx.save();
    ctx.strokeStyle = COLORS.teal;
    ctx.lineWidth = coverAccentWidth;
    ctx.lineCap = "square";
    ctx.beginPath();
    ctx.moveTo(MARGIN + coverAccentInset, textBlockTop);
    ctx.lineTo(MARGIN + coverAccentInset, textBottomY);
    ctx.stroke();
    ctx.restore();
  }
  if (shouldRenderArrowLayer()) {
    drawCarouselArrow(textBottomY);
  }
  if (shouldRenderChromeLayer()) {
    drawAutoLogo();
  }

  return {
    top: areaTop,
    height: Math.max(blockHeight, 120),
  };
}

function getSlideTextScales(slide) {
  const titleScale = Number.isFinite(slide?.nonCoverTitleScale) ? slide.nonCoverTitleScale : 1;
  const bodyScale = Number.isFinite(slide?.nonCoverBodyScale) ? slide.nonCoverBodyScale : 1;
  const pointTitleScale = Number.isFinite(slide?.nonCoverPointTitleScale)
    ? slide.nonCoverPointTitleScale
    : titleScale;
  return {
    title: Math.max(0.7, Math.min(1.6, titleScale)),
    pointTitle: Math.max(0.7, Math.min(1.6, pointTitleScale)),
    body: Math.max(0.7, Math.min(1.6, bodyScale)),
  };
}

function renderListicleItem(slide, hero) {
  const article = getCurrentArticle();
  const textScale = getSlideTextScales(slide);
  const titleFontSize = Math.round(72 * textScale.title);
  const titleLineHeight = Math.round(82 * textScale.title);
  const labelFontSize = Math.round(40 * textScale.title);
  const labelLineHeight = Math.round(46 * textScale.title);
  const bodyFontSize = Math.round(40 * textScale.body);
  const bodyLineHeight = Math.round(54 * textScale.body);
  const hasVideoBackground = Boolean(window.EditorVideoBackground?.isVideoBackgroundSlide?.(slide));
  const storyTemplate = String(
    article?.data?.sourceStoryTemplate || article?.data?.storyTemplate || ""
  ).toLowerCase();
  const isHoroscopeContainSlide =
    storyTemplate === "horoscope" && String(slide?.heroFitMode || "").toLowerCase() === "contain";
  if (shouldRenderBackgroundLayer() && hero && !hasVideoBackground) {
    const { x, y, scale } = getHeroTransform(slide);
    const fitMode = String(slide?.heroFitMode || "").toLowerCase();
    if (fitMode === "contain") {
      const cardFillColor = /^#[0-9a-f]{6}$/i.test(article?.data?.horoscopeCardFillColor || "")
        ? article.data.horoscopeCardFillColor
        : "#ffffff";
      const fillImage = article?.horoscopeHeroFillImage || article?.heroImage || null;
      const bgTransform = isHoroscopeContainSlide
        ? getHeroTransform(slide, article)
        : {
            x: Number.isFinite(article?.heroOffsetX) ? article.heroOffsetX : 0,
            y: Number.isFinite(article?.heroOffsetY) ? article.heroOffsetY : 0,
            scale: Number.isFinite(article?.heroScale) ? article.heroScale : 1,
          };
      const bgOffsetX = Number.isFinite(bgTransform?.x) ? bgTransform.x : 0;
      const bgOffsetY = Number.isFinite(bgTransform?.y) ? bgTransform.y : 0;
      const bgScale = Number.isFinite(bgTransform?.scale) ? bgTransform.scale : 1;
      if (fillImage) {
        const bgRect = getHeroDrawRect(fillImage, bgOffsetX, bgOffsetY, bgScale, "cover");
        if (bgRect) {
          ctx.drawImage(fillImage, bgRect.x, bgRect.y, bgRect.w, bgRect.h);
        } else {
          ctx.fillStyle = cardFillColor;
          ctx.fillRect(0, 0, WIDTH, HEIGHT);
        }
      } else {
        ctx.fillStyle = cardFillColor;
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
      }

      // For horoscope sign slides, drag/zoom edits the background image only.
      const iconRect = isHoroscopeContainSlide
        ? getHeroDrawRect(hero, 0, 0, 1, "contain")
        : getHeroDrawRect(hero, x, y, scale, "contain");
      if (iconRect) {
        const cardRadius = Math.max(4, iconRect.w * 0.015);
        ctx.fillStyle = cardFillColor;
        drawRoundedRect(ctx, iconRect.x, iconRect.y, iconRect.w, iconRect.h, cardRadius);
        ctx.fill();

        const maskCanvas = document.createElement("canvas");
        maskCanvas.width = WIDTH;
        maskCanvas.height = HEIGHT;
        const maskCtx = maskCanvas.getContext("2d");
        if (maskCtx) {
          maskCtx.drawImage(hero, iconRect.x, iconRect.y, iconRect.w, iconRect.h);

          if (fillImage) {
            const bgRect = getHeroDrawRect(fillImage, bgOffsetX, bgOffsetY, bgScale, "cover");
            if (bgRect) {
              maskCtx.globalCompositeOperation = "source-in";
              maskCtx.drawImage(fillImage, bgRect.x, bgRect.y, bgRect.w, bgRect.h);
              maskCtx.globalCompositeOperation = "source-over";
            }
          }

          ctx.drawImage(maskCanvas, 0, 0);
        }
      }
    } else {
      const slideHeroUrl = String(slide?.heroUrl || "").trim();
      const articleHeroUrl = String(article?.heroUrl || "").trim();
      const isStoryUrlArticle = String(article?.data?.loadSource || "").toLowerCase() === "story-url";
      const useStoryHeroFallback =
        Boolean(slide?.useStoryHeroFallback) ||
        !slideHeroUrl ||
        Boolean(articleHeroUrl && slideHeroUrl === articleHeroUrl);
      const rawFallbackOpacity = Number(article?.data?.storyUrlFallbackHeroOpacity);
      const fallbackOpacity = Number.isFinite(rawFallbackOpacity)
        ? Math.max(0, Math.min(255, rawFallbackOpacity))
        : 255;
      if (isStoryUrlArticle && useStoryHeroFallback && fallbackOpacity < 255) {
        ctx.save();
        ctx.globalAlpha = fallbackOpacity / 255;
        drawHeroCover(hero, x, y, scale, slide?.heroFitMode);
        ctx.restore();
      } else {
        drawHeroCover(hero, x, y, scale, slide?.heroFitMode);
      }
    }
  } else if (shouldRenderBackgroundLayer() && !hasVideoBackground) {
    ctx.fillStyle = "#111111";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
  }

  const offset = slide.offsetY || 0;
  const headingColor = getCoverHeadlineColor();
  const maxWidth = WIDTH - MARGIN * 2 - 60;
  const hasTitleText = typeof slide.title === "string"
    ? slide.title.trim().length > 0
    : typeof slide.sourceTitle === "string" && slide.sourceTitle.trim().length > 0;
  const titleText = hasTitleText
    ? sanitizeText(typeof slide.title === "string" ? slide.title : slide.sourceTitle || "")
    : "";
  const itemNum = Number(slide.itemNumber);
  const isAlwaysUnnumberedTemplate =
    storyTemplate === "horoscope" || storyTemplate === "visual-story";
  const isToggleableNumberingTemplate =
    storyTemplate === "listicle" || storyTemplate === "photo";
  const hideItemNumbering =
    isAlwaysUnnumberedTemplate ||
    (isToggleableNumberingTemplate && Boolean(article?.data?.hideItemNumbering));
  const hasItemNum = !hideItemNumbering && Number.isFinite(itemNum) && itemNum > 0;
  const itemLabel = hasItemNum ? String(itemNum).padStart(2, "0") : "";
  const titleLineLimit = clampNumber(
    article?.data?.storyUrlTitleWords,
    STORY_URL_TITLE_WORDS_MIN,
    STORY_URL_TITLE_WORDS_MAX,
    STORY_URL_TITLE_WORDS_DEFAULT
  );
  const bodyLineLimit = clampNumber(
    article?.data?.storyUrlBodyWords,
    STORY_URL_BODY_WORDS_MIN,
    STORY_URL_BODY_WORDS_MAX,
    STORY_URL_BODY_WORDS_DEFAULT
  );

  ctx.font = `700 ${titleFontSize}px ${getHeadingFontFamily()}`;
  const titleLines = titleText
    ? clampLinesWithEllipsis(ctx, titleText, maxWidth, titleLineLimit)
    : [];
  const labelHeight = hasItemNum ? labelLineHeight : 0;
  const labelGap = hasItemNum && titleLines.length ? 14 : 0;
  const titleHeight = titleLines.length * titleLineHeight;
  const showBody = typeof window.EditorVideoSlideInsertion?.shouldShowBodyField === "function"
    ? window.EditorVideoSlideInsertion.shouldShowBodyField(article, slide)
    : Boolean(article?.data?.includeItemBodyText);
  const bodyText = showBody ? sanitizeText(slide.body || "") : "";
  ctx.font = `400 ${bodyFontSize}px ${getBodyFontFamily()}`;
  const bodyLines = bodyText
    ? clampLinesWithEllipsis(ctx, bodyText, maxWidth, bodyLineLimit)
    : [];
  const bodyGap = bodyLines.length ? 20 : 0;
  const bodyHeight = bodyLines.length * bodyLineHeight;
  const contentHeight = labelHeight + labelGap + titleHeight + bodyGap + bodyHeight;

  const textBottom = HEIGHT - MARGIN + offset;
  const textTop = textBottom - contentHeight;
  const bandTop = Math.max(0, textTop - 44);
  const gradientHeight = Math.max(120, Number(state.coverGradientHeight) || 180);
  const gradientTop = Math.max(0, bandTop - gradientHeight);
  const bandOverlayAlpha = Math.max(0, Math.min(255, Number(state.nonCoverOverlayAlpha) || 220));

  if (shouldRenderBackgroundLayer()) {
    applyGradientArea(ctx, gradientTop, bandTop, bandOverlayAlpha);
    ctx.fillStyle = `rgba(0, 0, 0, ${bandOverlayAlpha / 255})`;
    ctx.fillRect(0, bandTop, WIDTH, HEIGHT - bandTop);
  }

  const previousBaseline = ctx.textBaseline;
  ctx.textBaseline = "top";
  let y = textTop;
  if (hasItemNum && shouldRenderTitleLayer()) {
    ctx.font = `600 ${labelFontSize}px ${getHeadingFontFamily()}`;
    ctx.fillStyle = headingColor;
    ctx.fillText(itemLabel, MARGIN, y);
  }
  y += labelHeight + labelGap;
  if (shouldRenderTitleLayer()) {
    ctx.fillStyle = headingColor;
  }
  const safeLines = titleLines.length ? titleLines : [" "];
  if (shouldRenderTitleLayer()) {
    ctx.font = `700 ${titleFontSize}px ${getHeadingFontFamily()}`;
    safeLines.forEach((line) => {
      ctx.fillText(line, MARGIN, y);
      y += titleLineHeight;
    });
  } else {
    y += safeLines.length * titleLineHeight;
  }
  if (bodyLines.length && shouldRenderBodyLayer()) {
    y += bodyGap;
    ctx.font = `400 ${bodyFontSize}px ${getBodyFontFamily()}`;
    ctx.fillStyle = "#f0f0f0";
    bodyLines.forEach((line) => {
      ctx.fillText(line, MARGIN, y);
      y += bodyLineHeight;
    });
  } else if (bodyLines.length) {
    y += bodyGap + bodyLines.length * bodyLineHeight;
  }
  ctx.textBaseline = previousBaseline;

  if (shouldRenderChromeLayer()) {
    drawAutoLogo();
  }
  return { top: bandTop, height: HEIGHT - bandTop };
}

function renderOutro(slide) {
  const content = getOutroContent();
  const article = getCurrentArticle();
  const hero = article?.heroImage || null;

  ctx.save();
  if (shouldRenderBackgroundLayer() && hero) {
    const { x, y, scale } = getHeroTransform(slide);
    drawHeroCover(hero, x, y, scale, slide?.heroFitMode);
  } else if (shouldRenderBackgroundLayer()) {
    ctx.fillStyle = "#111111";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
  }
  if (shouldRenderBackgroundLayer()) {
    applyNonCoverGradientOverlay(0, state.outroOverlayAlpha);
  }

  const logoCenterY = Math.round(HEIGHT * 0.2);
  const badgeWidth = activePublication === "prajavani" ? 200 : 220;
  const logoBoxSize = shouldRenderChromeLayer()
    ? drawCenteredLogoBadge(badgeWidth, logoCenterY)
    : 0;

  const maxTextWidth = WIDTH - 300;
  const headline = sanitizeText(content.headline || "");
  const subhead = sanitizeText(content.subhead || "");
  const titleSize = activePublication === "prajavani" ? 80 : 76;
  const subSize = activePublication === "prajavani" ? 44 : 48;
  const titleLine = Math.round(titleSize * 1.6);
  const subLine = Math.round(subSize * 1.85);
  let y = logoCenterY + (logoBoxSize ? logoBoxSize / 2 + 170 : 300);

  ctx.textAlign = "center";
  ctx.textBaseline = "top";

  const explicitHeadlineLines = headline
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const titleLines = explicitHeadlineLines.length
    ? explicitHeadlineLines
    : wrapLines(ctx, headline, maxTextWidth);
  if (shouldRenderHeadingLayer()) {
    ctx.font = `700 ${titleSize}px ${getHeadingFontFamily()}`;
    ctx.fillStyle = COLORS.tealLight;
    titleLines.forEach((line) => {
      ctx.fillText(line, WIDTH / 2, y);
      y += titleLine;
    });
  } else {
    y += titleLines.length * titleLine;
  }

  if (subhead && shouldRenderBodyLayer()) {
    y += 80;
    ctx.font = `400 ${subSize}px ${getBodyFontFamily()}`;
    ctx.fillStyle = "rgba(255,255,255,0.88)";
    const subLines = wrapLines(ctx, subhead, maxTextWidth);
    subLines.forEach((line) => {
      ctx.fillText(line, WIDTH / 2, y);
      y += subLine;
    });
  } else if (subhead) {
    y += 80;
    const subLines = wrapLines(ctx, subhead, maxTextWidth);
    y += subLines.length * subLine;
  }

  ctx.restore();
  return { top: 0, height: HEIGHT };
}

function renderBullets(slide, hero) {
  const article = getCurrentArticle();
  const hasVideoBackground = Boolean(window.EditorVideoBackground?.isVideoBackgroundSlide?.(slide));
  const textScale = getSlideTextScales(slide, article);
  const headingSize = Math.round(84 * textScale.title);
  const bodySize = Math.round(36 * textScale.body);
  const bodyLineHeight = Math.round(52 * textScale.body);
  const cardGap = Math.max(12, Math.round(18 * textScale.body));
  const bulletRadius = Math.max(6, Math.round(8 * textScale.body));
  const offset = slide.offsetY || 0;
  if (shouldRenderBackgroundLayer() && hero && !hasVideoBackground) {
    const { x, y, scale } = getHeroTransform(slide);
    drawHeroCover(hero, x, y, scale, slide?.heroFitMode);
  }
  if (shouldRenderBackgroundLayer()) {
    applyNonCoverGradientOverlay(offset);
  }
  let y = MARGIN + 200 + offset;
  if (shouldRenderHeadingLayer()) {
    ctx.font = `700 ${headingSize}px ${getHeadingFontFamily()}`;
    ctx.fillStyle = COLORS.tealLight;
    ctx.fillText(slide.title, MARGIN, 120);
  }

  const points = Array.isArray(slide?.points) ? slide.points : [];
  points.forEach((kp, pointIndex) => {
    const text = kp.detail ? `${kp.title}: ${kp.detail}` : kp.title;
    ctx.font = `400 ${bodySize}px ${getBodyFontFamily()}`;
    const lines = wrapLines(ctx, text, WIDTH - MARGIN * 2 - 60);
    const cardHeight = Math.max(90, 28 + lines.length * bodyLineHeight);
    if (shouldRenderBodyLayer() || shouldRenderIndexedPointLayer(pointIndex)) {
      ctx.fillStyle = COLORS.card;
      drawRoundedRect(ctx, MARGIN, y, WIDTH - MARGIN * 2, cardHeight, 22);
      ctx.fill();
      ctx.fillStyle = COLORS.teal;
      ctx.beginPath();
      ctx.arc(MARGIN + 24, y + Math.round(32 * textScale.body), bulletRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = COLORS.textDark;
      let ly = y + Math.round(18 * textScale.body);
      lines.forEach((line) => {
        ctx.fillText(line, MARGIN + 44, ly + Math.round(32 * textScale.body));
        ly += bodyLineHeight;
      });
    }
    y += cardHeight + cardGap;
  });

  if (shouldRenderChromeLayer()) {
    drawAutoLogo();
  }

  return { top: MARGIN + offset, height: y - MARGIN - offset };
}

function renderExplainer(slide, hero) {
  const article = getCurrentArticle();
  const hasVideoBackground = Boolean(window.EditorVideoBackground?.isVideoBackgroundSlide?.(slide));
  const textScale = getSlideTextScales(slide, article);
  const headingSize = Math.round(84 * textScale.title);
  const pointTitleSize = Math.round(84 * textScale.pointTitle);
  const pointTitleLineHeight = Math.round(100 * textScale.pointTitle);
  const pointDetailSize = Math.round(54 * textScale.body);
  const pointDetailLineHeight = Math.round(68 * textScale.body);
  const detailTopGap = Math.max(6, Math.round(9 * textScale.body));
  const detailBaselineOffset = Math.round(28 * textScale.body);
  if (shouldRenderBackgroundLayer() && hero && !hasVideoBackground) {
    const { x, y, scale } = getHeroTransform(slide);
    drawHeroCover(hero, x, y, scale, slide?.heroFitMode);
  }
  const offset = slide.offsetY || 0;
  if (shouldRenderBackgroundLayer()) {
    applyNonCoverGradientOverlay(offset);
  }

  if (shouldRenderHeadingLayer()) {
    ctx.font = `700 ${headingSize}px ${getHeadingFontFamily()}`;
    ctx.fillStyle = COLORS.tealLight;
    ctx.fillText(getActiveLabels().keyPoints, MARGIN, 120);
  }

  const points = slide.points || [];
  if (!points.length) {
    if (shouldRenderChromeLayer()) {
      drawAutoLogo();
    }
    return { top: MARGIN + offset, height: HEIGHT - MARGIN - offset };
  }

  const maxWidth = WIDTH - MARGIN * 2;
  const blockHeights = points.map((kp) => {
    ctx.font = `700 ${pointTitleSize}px ${getHeadingFontFamily()}`;
    const titleLines = wrapLinesToFit(ctx, kp.title || "", maxWidth, 3);
    ctx.font = `400 ${pointDetailSize}px ${getBodyFontFamily()}`;
    const detailLines = wrapLinesToFit(ctx, kp.detail || "", maxWidth, 3);
    return (
      titleLines.length * pointTitleLineHeight +
      (detailLines.length ? detailTopGap : 0) +
      detailLines.length * pointDetailLineHeight +
      24
    );
  });
  const available = HEIGHT - MARGIN * 2;
  const contentHeight = blockHeights.reduce((sum, h) => sum + h, 0);
  const gapCount = points.length + 1;
  const gap = contentHeight < available ? Math.max(24, Math.floor((available - contentHeight) / gapCount)) : 24;

  let y = MARGIN + gap + offset + 80;
  if (slide.centerSingle && points.length === 1) {
    y = Math.floor((HEIGHT - contentHeight) / 2) + offset;
  }
  const contentTop = y;

  slide.points.forEach((kp, idx) => {
    ctx.font = `700 ${pointTitleSize}px ${getHeadingFontFamily()}`;
    const titleLines = wrapLinesToFit(ctx, kp.title || "", maxWidth, 3);
    ctx.font = `400 ${pointDetailSize}px ${getBodyFontFamily()}`;
    const detailLines = wrapLinesToFit(ctx, kp.detail || "", maxWidth, 3);
    y += 6;
    const revealThisPoint = shouldRenderIndexedPointLayer(idx);
    if (shouldRenderTitleLayer() || revealThisPoint) {
      ctx.font = `700 ${pointTitleSize}px ${getHeadingFontFamily()}`;
      ctx.fillStyle = "#ffffff";
      titleLines.forEach((line) => {
        ctx.fillText(line, MARGIN, y);
        y += pointTitleLineHeight;
      });
    } else {
      y += titleLines.length * pointTitleLineHeight;
    }
    if (detailLines.length && (shouldRenderBodyLayer() || revealThisPoint)) {
      ctx.font = `400 ${pointDetailSize}px ${getBodyFontFamily()}`;
      ctx.fillStyle = "#e0e0e0";
      y += detailTopGap;
      detailLines.forEach((line) => {
        ctx.fillText(line, MARGIN, y + detailBaselineOffset);
        y += pointDetailLineHeight;
      });
    } else if (detailLines.length) {
      y += detailTopGap + detailLines.length * pointDetailLineHeight;
    }
    y += gap;
  });

  if (shouldRenderChromeLayer()) {
    drawAutoLogo();
  }

  const contentHeightRendered = Math.max(0, y - contentTop);
  return { top: contentTop, height: contentHeightRendered };
}

function getStepsEntryY(slide) {
  if (!slide || slide.type !== "steps" || !slide.points || !slide.points.length) return null;
  const textScale = getSlideTextScales(slide);
  const stepTitleSize = Math.round(64 * textScale.title);
  const stepDetailSize = Math.round(40 * textScale.body);
  const titleLineHeight = Math.round(72 * textScale.title);
  const detailLineHeight = Math.round(52 * textScale.body);
  const detailTopGap = Math.max(6, Math.round(10 * textScale.body));
  const offset = slide.offsetY || 0;
  const topY = MARGIN + 220 + offset;
  const bottomY = HEIGHT - MARGIN + offset;
  const availableH = Math.max(0, bottomY - topY);
  const leftX = MARGIN + 140;
  const rightX = WIDTH - MARGIN - 140;
  const radius = 34;
  const positions =
    slide.points.length === 1
      ? [topY + availableH / 2]
      : [topY + availableH * 0.25, topY + availableH * 0.75];

  const first = slide.points[0];
  const stepIndex = first.stepIndex || 1;
  const isLeft = stepIndex % 2 === 1;
  const x = isLeft ? leftX : rightX;
  const y = positions[0];
  const textX = isLeft ? x + radius + 28 : MARGIN;
  const maxWidth = isLeft ? WIDTH - MARGIN - textX : x - radius - 28 - MARGIN;

  ctx.font = `700 ${stepTitleSize}px ${getHeadingFontFamily()}`;
  const titleLines = wrapLinesToFit(ctx, first.title || "", maxWidth, 2);
  ctx.font = `400 ${stepDetailSize}px ${getBodyFontFamily()}`;
  const detailLines = wrapLinesToFit(ctx, first.detail || "", maxWidth, 3);
  const titleHeight = titleLines.length * titleLineHeight;
  const detailHeight = detailLines.length * detailLineHeight;
  const totalHeight = titleHeight + (detailLines.length ? detailTopGap : 0) + detailHeight;
  const textY = y - totalHeight / 2;
  return textY + titleLineHeight / 2;
}

function getTimelineEntryY(slide) {
  if (!slide || slide.type !== "timeline" || !slide.points || !slide.points.length) return null;
  const proxy = { ...slide, type: "steps" };
  return getStepsEntryY(proxy);
}

function renderSteps(slide, hero, nextEntryY) {
  const article = getCurrentArticle();
  const hasVideoBackground = Boolean(window.EditorVideoBackground?.isVideoBackgroundSlide?.(slide));
  const textScale = getSlideTextScales(slide, article);
  const headingSize = Math.round(84 * textScale.title);
  const stepTitleSize = Math.round(64 * textScale.title);
  const stepDetailSize = Math.round(40 * textScale.body);
  const titleLineHeight = Math.round(72 * textScale.title);
  const detailLineHeight = Math.round(52 * textScale.body);
  const detailTopGap = Math.max(6, Math.round(10 * textScale.body));
  const stepLabelSize = Math.max(18, Math.round(26 * textScale.body));
  const stepLabelBaselineOffset = Math.round(9 * textScale.body);
  const offset = slide.offsetY || 0;
  if (shouldRenderBackgroundLayer() && hero && !hasVideoBackground) {
    const { x, y, scale } = getHeroTransform(slide);
    drawHeroCover(hero, x, y, scale, slide?.heroFitMode);
  }
  if (shouldRenderBackgroundLayer()) {
    applyNonCoverGradientOverlay(offset);
  }
  if (shouldRenderHeadingLayer()) {
    ctx.font = `700 ${headingSize}px ${getHeadingFontFamily()}`;
    ctx.fillStyle = COLORS.tealLight;
    ctx.fillText(slide.title, MARGIN, 120);
  }

  const points = slide.points || [];
  if (!points.length) {
    if (shouldRenderChromeLayer()) {
      drawAutoLogo();
    }
    return { top: MARGIN + offset, height: HEIGHT - MARGIN - (MARGIN + offset) };
  }

  const topY = MARGIN + 220 + offset;
  const bottomY = HEIGHT - MARGIN + offset;
  const availableH = Math.max(0, bottomY - topY);
  const leftX = MARGIN + 140;
  const rightX = WIDTH - MARGIN - 140;
  const radius = 34;

  const positions =
    points.length === 1
      ? [topY + availableH / 2]
      : [topY + availableH * 0.25, topY + availableH * 0.75];

  const leftEdgeX = 0;
  const rightEdgeX = WIDTH;

  const layouts = points.map((kp, idx) => {
    const stepIndex = kp.stepIndex || idx + 1;
    const isLeft = stepIndex % 2 === 1;
    const x = isLeft ? leftX : rightX;
    const y = positions[idx];
    const title = kp.title || "";
    const detail = kp.detail || "";
    const textX = isLeft ? x + radius + 28 : MARGIN;
    const maxWidth = isLeft
      ? WIDTH - MARGIN - textX
      : x - radius - 28 - MARGIN;

    ctx.font = `700 ${stepTitleSize}px ${getHeadingFontFamily()}`;
    const titleLines = wrapLinesToFit(ctx, title, maxWidth, 2);
    ctx.font = `400 ${stepDetailSize}px ${getBodyFontFamily()}`;
    const detailLines = wrapLinesToFit(ctx, detail, maxWidth, 3);
    const titleHeight = titleLines.length * titleLineHeight;
    const detailHeight = detailLines.length * detailLineHeight;
    const totalHeight = titleHeight + (detailLines.length ? detailTopGap : 0) + detailHeight;
    const textY = y - totalHeight / 2;
    const circleY = textY + titleLineHeight / 2;

    return {
      stepIndex,
      isLeft,
      x,
      y,
      textX,
      maxWidth,
      titleLines,
      detailLines,
      titleLineHeight,
      textY,
      circleY,
    };
  });

  const entryY = positions[0];
  if (shouldRenderBodyLayer()) {
    ctx.strokeStyle = COLORS.teal;
    ctx.lineWidth = 6;
    ctx.lineCap = "round";

    if (slide.hasPrev && layouts.length) {
      const first = layouts[0];
      ctx.beginPath();
      ctx.moveTo(leftEdgeX, first.circleY);
      ctx.lineTo(first.x, first.circleY);
      ctx.stroke();
    }

    for (let i = 0; i < layouts.length - 1; i += 1) {
      const start = layouts[i];
      const end = layouts[i + 1];
      const midY = (start.circleY + end.circleY) / 2;
      ctx.beginPath();
      ctx.moveTo(start.x, start.circleY);
      ctx.lineTo(start.x, midY);
      ctx.lineTo(end.x, midY);
      ctx.lineTo(end.x, end.circleY);
      ctx.stroke();
    }

    if (slide.hasNext && layouts.length) {
      const last = layouts[layouts.length - 1];
      ctx.beginPath();
      ctx.moveTo(last.x, last.circleY);
      const exitX = rightEdgeX - 2;
      ctx.lineTo(exitX, last.circleY);
      ctx.lineTo(exitX, nextEntryY ?? entryY);
      ctx.stroke();
    }
  }

  layouts.forEach((layout) => {
    const {
      stepIndex,
      isLeft,
      x,
      textX,
      maxWidth,
      titleLines,
      detailLines,
      titleLineHeight,
      textY,
      circleY,
    } = layout;
    const label = String(stepIndex);

    if (shouldRenderBodyLayer()) {
      ctx.fillStyle = COLORS.teal;
      ctx.beginPath();
      ctx.arc(x, circleY, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = `700 ${stepLabelSize}px ${getBodyFontFamily()}`;
      const labelWidth = ctx.measureText(label).width;
      ctx.fillText(label, x - labelWidth / 2, circleY + stepLabelBaselineOffset);
    }

    let drawY = textY;
    if (shouldRenderTitleLayer()) {
      ctx.font = `700 ${stepTitleSize}px ${getHeadingFontFamily()}`;
      ctx.fillStyle = "#ffffff";
      titleLines.forEach((line) => {
        const lineWidth = ctx.measureText(line).width;
        const drawX = isLeft ? textX : textX + maxWidth - lineWidth;
        ctx.fillText(line, drawX, drawY);
        drawY += titleLineHeight;
      });
    } else {
      drawY += titleLines.length * titleLineHeight;
    }

    if (detailLines.length && shouldRenderBodyLayer()) {
      drawY += detailTopGap;
      ctx.font = `400 ${stepDetailSize}px ${getBodyFontFamily()}`;
      ctx.fillStyle = "#e0e0e0";
      detailLines.forEach((line) => {
        const lineWidth = ctx.measureText(line).width;
        const drawX = isLeft ? textX : textX + maxWidth - lineWidth;
        ctx.fillText(line, drawX, drawY);
        drawY += detailLineHeight;
      });
    } else if (detailLines.length) {
      drawY += detailTopGap + detailLines.length * detailLineHeight;
    }
  });

  if (shouldRenderChromeLayer()) {
    drawAutoLogo();
  }

  return { top: topY, height: bottomY - topY };
}

function renderTimeline(slide, hero, nextEntryY) {
  const proxy = { ...slide, type: "steps" };
  return renderSteps(proxy, hero, nextEntryY);
}

function renderComparison(slide, hero) {
  const article = getCurrentArticle();
  const hasVideoBackground = Boolean(window.EditorVideoBackground?.isVideoBackgroundSlide?.(slide));
  const textScale = getSlideTextScales(slide, article);
  const headingSize = Math.round(84 * textScale.title);
  const sectionTitleSize = Math.round(64 * textScale.title);
  const sectionTitleLine = Math.round(76 * textScale.title);
  const cardTitleSize = Math.round(52 * textScale.title);
  const cardTitleLine = Math.round(60 * textScale.title);
  const cardDetailSize = Math.round(40 * textScale.body);
  const cardDetailLine = Math.round(52 * textScale.body);
  const cardDetailTopGap = Math.max(6, Math.round(10 * textScale.body));
  const offset = slide.offsetY || 0;
  if (shouldRenderBackgroundLayer() && hero && !hasVideoBackground) {
    const { x, y, scale } = getHeroTransform(slide);
    drawHeroCover(hero, x, y, scale, slide?.heroFitMode);
  }
  if (shouldRenderBackgroundLayer()) {
    applyNonCoverGradientOverlay(offset);
  }
  const cardRadius = 28;
  const leftColor = "#E84A8A";
  const rightColor = "#9ACD32";
  const labels = getActiveLabels();
  const comparisonHeading = sanitizeText(labels?.keyDifferences || "Side-by-side");

  if (shouldRenderHeadingLayer()) {
    ctx.font = `700 ${headingSize}px ${getHeadingFontFamily()}`;
    ctx.fillStyle = COLORS.tealLight;
    ctx.fillText(comparisonHeading, MARGIN, 120);
  }

  const points = slide.points || [];
  if (!points.length) {
    if (shouldRenderChromeLayer()) {
      drawAutoLogo();
    }
    return { top: MARGIN + offset, height: HEIGHT - MARGIN - (MARGIN + offset) };
  }

  const topY = MARGIN + 220 + offset;
  const bottomY = HEIGHT - MARGIN + offset;
  const availableH = Math.max(0, bottomY - topY);
  const positions =
    points.length === 1
      ? [topY + availableH / 2]
      : [topY + availableH * 0.25, topY + availableH * 0.75];
  const cardInset = 140;
  const cardWidth = WIDTH - MARGIN * 2 - cardInset;
  const leftX = MARGIN;
  const rightX = WIDTH - MARGIN - cardWidth;

  const getGlassCardHeight = (point, width) => {
    if (!point) return 0;
    const title = point.title || "";
    const detail = point.detail || "";
    ctx.font = `700 ${cardTitleSize}px ${getHeadingFontFamily()}`;
    const titleLines = wrapLines(ctx, title, width - 60);
    ctx.font = `400 ${cardDetailSize}px ${getBodyFontFamily()}`;
    const detailLines = wrapLines(ctx, detail, width - 60);
    const titleHeight = titleLines.length ? titleLines.length * cardTitleLine : 0;
    const detailHeight = detailLines.length ? detailLines.length * cardDetailLine : 0;
    const gap = titleLines.length && detailLines.length ? cardDetailTopGap : 0;
    return Math.max(150, 80 + titleHeight + gap + detailHeight);
  };

  const renderGlassCard = (point, x, y, width, color, align, isLeft) => {
    if (!point) return 0;
    const title = point.title || "";
    const detail = point.detail || "";
    ctx.font = `700 ${cardTitleSize}px ${getHeadingFontFamily()}`;
    const titleLines = wrapLines(ctx, title, width - 60);
    ctx.font = `400 ${cardDetailSize}px ${getBodyFontFamily()}`;
    const detailLines = wrapLines(ctx, detail, width - 60);
    const titleHeight = titleLines.length ? titleLines.length * cardTitleLine : 0;
    const detailHeight = detailLines.length ? detailLines.length * cardDetailLine : 0;
    const gap = titleLines.length && detailLines.length ? cardDetailTopGap : 0;
    const cardHeight = Math.max(150, 80 + titleHeight + gap + detailHeight);
    if (shouldRenderBodyLayer()) {
      ctx.save();
      ctx.fillStyle = isLeft ? "#FFE4EC" : "#E8F5E8";
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      drawRoundedRect(ctx, x, y, width, cardHeight, cardRadius);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    let ly = y + 80;
    if (titleLines.length && shouldRenderTitleLayer()) {
      ctx.font = `700 ${cardTitleSize}px ${getHeadingFontFamily()}`;
      ctx.fillStyle = "#1c1c1c";
      titleLines.forEach((line) => {
        const lineWidth = ctx.measureText(line).width;
        const drawX = align === "right" ? x + width - 30 - lineWidth : x + 30;
        ctx.fillText(line, drawX, ly);
        ly += cardTitleLine;
      });
    } else if (titleLines.length) {
      ly += titleLines.length * cardTitleLine;
    }
    if (detailLines.length && shouldRenderBodyLayer()) {
      ly += titleLines.length ? cardDetailTopGap : 0;
      ctx.font = `400 ${cardDetailSize}px ${getBodyFontFamily()}`;
      ctx.fillStyle = "#333333";
      detailLines.forEach((line) => {
        const lineWidth = ctx.measureText(line).width;
        const drawX = align === "right" ? x + width - 30 - lineWidth : x + 30;
        ctx.fillText(line, drawX, ly);
        ly += cardDetailLine;
      });
    } else if (detailLines.length) {
      ly += (titleLines.length ? cardDetailTopGap : 0) + detailLines.length * cardDetailLine;
    }
    return cardHeight;
  };

  // Render cards with alternating layout
  const layouts = points.map((point, idx) => {
    const pointIndex = point.pointIndex || idx + 1;
    const isLeft = pointIndex % 2 === 1;
    const x = isLeft ? leftX : rightX;
    const y = positions[idx];
    const color = isLeft ? leftColor : rightColor;
    const align = isLeft ? "left" : "right";
    const cardH = getGlassCardHeight(point, cardWidth);
    const cardY = y - cardH / 2;
    return { point, x, y, color, align, cardH, cardY, isLeft };
  });

  // Draw section title labels above/below cards
  const headingLine = sectionTitleLine;
  const headingMaxWidth = cardWidth;

  layouts.forEach((layout) => {
    const { point, x, color, align, cardH, cardY, isLeft } = layout;
    const titleText = isLeft ? slide.leftTitle : slide.rightTitle;

    // Set font before measuring and drawing title
    ctx.font = `700 ${sectionTitleSize}px ${getHeadingFontFamily()}`;
    const titleLines = wrapLinesToFit(ctx, titleText || "", headingMaxWidth, 1);

    if (shouldRenderTitleLayer()) {
      ctx.fillStyle = color;
      if (isLeft) {
        const titleY = cardY - 24;
        titleLines.forEach((line, idx) => {
          ctx.fillText(line, x, titleY - (titleLines.length - 1 - idx) * headingLine);
        });
      } else {
        const titleY = cardY + cardH + headingLine;
        titleLines.forEach((line, idx) => {
          const lineWidth = ctx.measureText(line).width;
          const drawX = x + headingMaxWidth - lineWidth;
          ctx.fillText(line, drawX, titleY + idx * headingLine);
        });
      }
    }

    renderGlassCard(point, x, cardY, cardWidth, color, align, isLeft);
  });

  if (shouldRenderChromeLayer()) {
    drawAutoLogo();
  }

  const topBound = MARGIN + offset;
  const bottomBound = HEIGHT - MARGIN + offset;
  return { top: topBound, height: bottomBound - topBound };
}

function renderStats(slide, hero) {
  const offset = slide.offsetY || 0;
  const hasVideoBackground = Boolean(window.EditorVideoBackground?.isVideoBackgroundSlide?.(slide));
  const hasKannadaText = (value) => /[\u0C80-\u0CFF]/.test(String(value || ""));
  if (shouldRenderBackgroundLayer() && hero && !hasVideoBackground) {
    const { x, y, scale } = getHeroTransform(slide);
    drawHeroCover(hero, x, y, scale, slide?.heroFitMode);
  }
  if (shouldRenderBackgroundLayer()) {
    applyNonCoverGradientOverlay(offset);
  }

  const valueScale = Number.isFinite(slide.statsValueScale) ? slide.statsValueScale : 1;
  const labelScale = Number.isFinite(slide.statsLabelScale) ? slide.statsLabelScale : 1;
  const logoMetrics = getAutoLogoBadgeMetrics();
  const titleSafeRight = logoMetrics ? logoMetrics.boxX - 20 : WIDTH - MARGIN;
  const titleMaxWidth = Math.max(280, titleSafeRight - MARGIN);
  const headingLines = (() => {
    ctx.font = `700 84px ${getHeadingFontFamily()}`;
    const titleLines = wrapLines(ctx, slide.title || "", titleMaxWidth);
    return (titleLines.length ? titleLines : [""]).slice(0, 2);
  })();
  const headingBaseY = 120;
  const headingLineHeight = 88;
  if (shouldRenderHeadingLayer()) {
    ctx.font = `700 84px ${getHeadingFontFamily()}`;
    ctx.fillStyle = COLORS.tealLight;
    headingLines.forEach((line, idx) => {
      ctx.fillText(line, MARGIN, headingBaseY + idx * headingLineHeight);
    });
  }

  const gap = 26;
  const stats = slide.stats || [];
  const topY = MARGIN + 200 + offset;
  const bottomY = HEIGHT - MARGIN + offset;
  const availableH = Math.max(0, bottomY - topY);
  const fullW = WIDTH - MARGIN * 2;
  const halfW = (WIDTH - MARGIN * 2 - gap) / 2;

  if (!stats.length) {
    if (shouldRenderChromeLayer()) {
      drawAutoLogo();
    }
    return { top: MARGIN + offset, height: HEIGHT - MARGIN - (MARGIN + offset) };
  }

  const drawCard = (stat, x, cardY, width, height, valueSize, labelSize, statIndex) => {
    const prevBaseline = ctx.textBaseline;
    ctx.textBaseline = "top";
    if (shouldRenderBodyLayer() || shouldRenderIndexedPointLayer(statIndex)) {
      ctx.fillStyle = "rgba(10,10,10,0.55)";
      drawRoundedRect(ctx, x, cardY, width, height, 28);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.15)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = COLORS.teal;
      ctx.fillRect(x + 18, cardY + 18, 8, height - 36);
    }

    ctx.font = `700 ${valueSize}px ${getHeadingFontFamily()}`;
    ctx.fillStyle = "#ffffff";
    const valueLines = wrapLines(ctx, stat.value || "", width - 90);
    ctx.font = `400 ${labelSize}px ${getBodyFontFamily()}`;
    const labelWrapWidth = Math.max(120, width - 200);
    const labelLines = wrapLines(ctx, stat.label || "", labelWrapWidth);
    const valueLabelGap = hasKannadaText(stat.value) || hasKannadaText(stat.label) ? 16 : 6;
    const valueBlock = valueLines.length * (valueSize + 12);
    const labelBlock = labelLines.length * (labelSize + 16);
    const totalBlock = valueBlock + valueLabelGap + labelBlock;
    let vy = cardY + (height - totalBlock) / 2;
    if (shouldRenderBodyLayer() || shouldRenderIndexedPointLayer(statIndex)) {
      ctx.font = `700 ${valueSize}px ${getHeadingFontFamily()}`;
      ctx.fillStyle = "#ffffff";
      valueLines.forEach((line) => {
        ctx.fillText(line, x + 46, vy);
        vy += valueSize + 12;
      });
      ctx.font = `400 ${labelSize}px ${getBodyFontFamily()}`;
      ctx.fillStyle = "#e0e0e0";
      vy += valueLabelGap;
      labelLines.forEach((line) => {
        ctx.fillText(line.toUpperCase(), x + 46, vy);
        vy += labelSize + 16;
      });
    }
    ctx.textBaseline = prevBaseline;
  };

  const count = Math.min(stats.length, 5);
  const halfH = Math.max(180, Math.floor((availableH - gap) / 2));

  if (count === 1) {
    const cardH = Math.min(260, availableH);
    const yStart = topY + Math.floor((availableH - cardH) / 2);
    drawCard(
      stats[0],
      MARGIN,
      yStart,
      fullW,
      cardH,
      Math.round(128 * valueScale),
      Math.round(34 * labelScale),
      0
    );
  } else if (count === 2) {
    const cardH = Math.floor((availableH - gap) / 2);
    drawCard(
      stats[0],
      MARGIN,
      topY,
      fullW,
      cardH,
      Math.round(128 * valueScale),
      Math.round(34 * labelScale),
      0
    );
    drawCard(
      stats[1],
      MARGIN,
      topY + cardH + gap,
      fullW,
      cardH,
      Math.round(128 * valueScale),
      Math.round(34 * labelScale),
      1
    );
  } else if (count === 3) {
    const cardH = halfH;
    drawCard(
      stats[0],
      MARGIN,
      topY,
      fullW,
      cardH,
      Math.round(128 * valueScale),
      Math.round(34 * labelScale),
      0
    );
    const bottomYStart = topY + cardH + gap;
    drawCard(
      stats[1],
      MARGIN,
      bottomYStart,
      halfW,
      cardH,
      Math.round(104 * valueScale),
      Math.round(30 * labelScale),
      1
    );
    drawCard(
      stats[2],
      MARGIN + halfW + gap,
      bottomYStart,
      halfW,
      cardH,
      Math.round(104 * valueScale),
      Math.round(30 * labelScale),
      2
    );
  } else if (count === 4) {
    const cardH = halfH;
    drawCard(
      stats[0],
      MARGIN,
      topY,
      halfW,
      cardH,
      Math.round(104 * valueScale),
      Math.round(30 * labelScale),
      0
    );
    drawCard(
      stats[1],
      MARGIN + halfW + gap,
      topY,
      halfW,
      cardH,
      Math.round(104 * valueScale),
      Math.round(30 * labelScale),
      1
    );
    const rowY = topY + cardH + gap;
    drawCard(
      stats[2],
      MARGIN,
      rowY,
      halfW,
      cardH,
      Math.round(104 * valueScale),
      Math.round(30 * labelScale),
      2
    );
    drawCard(
      stats[3],
      MARGIN + halfW + gap,
      rowY,
      halfW,
      cardH,
      Math.round(104 * valueScale),
      Math.round(30 * labelScale),
      3
    );
  } else {
    const fullCardH = Math.min(240, Math.floor(availableH * 0.35));
    drawCard(
      stats[0],
      MARGIN,
      topY,
      fullW,
      fullCardH,
      Math.round(128 * valueScale),
      Math.round(34 * labelScale),
      0
    );
    const gridTop = topY + fullCardH + gap;
    const gridH = Math.max(180, Math.floor((availableH - fullCardH - gap) / 2));
    drawCard(
      stats[1],
      MARGIN,
      gridTop,
      halfW,
      gridH,
      Math.round(104 * valueScale),
      Math.round(30 * labelScale),
      1
    );
    drawCard(
      stats[2],
      MARGIN + halfW + gap,
      gridTop,
      halfW,
      gridH,
      Math.round(104 * valueScale),
      Math.round(30 * labelScale),
      2
    );
    const rowY = gridTop + gridH + gap;
    drawCard(
      stats[3],
      MARGIN,
      rowY,
      halfW,
      gridH,
      Math.round(104 * valueScale),
      Math.round(30 * labelScale),
      3
    );
    drawCard(
      stats[4],
      MARGIN + halfW + gap,
      rowY,
      halfW,
      gridH,
      Math.round(104 * valueScale),
      Math.round(30 * labelScale),
      4
    );
  }

  if (shouldRenderChromeLayer()) {
    drawAutoLogo();
  }

  return { top: MARGIN + offset, height: HEIGHT - MARGIN - (MARGIN + offset) };
}
