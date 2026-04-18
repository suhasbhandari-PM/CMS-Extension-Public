import io
import io
import json
import math
import os
import textwrap
import urllib.request

from PIL import Image, ImageDraw, ImageFont


BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LLM_DIR = os.path.join(BASE_DIR, "llm-responses")
OUT_DIR = os.path.join(BASE_DIR, "carousels")
ASSETS_DIR = os.path.join(BASE_DIR, "assets")
FONTS_DIR = os.path.join(ASSETS_DIR, "fonts")

WIDTH = 1080
HEIGHT = 1350
MARGIN = 80

TEAL = (0, 145, 172)
TEAL_DARK = (0, 106, 126)
TEAL_DEEP = (0, 75, 95)
TEAL_MUTED = (0, 95, 115)
LIGHT_TEAL = (230, 247, 250)
CARD_BG = (245, 245, 245)
LABEL_GREY = (102, 102, 102)
TEXT_DARK = (28, 28, 28)

FONT_SOURCES = {
    "PlayfairDisplay[wght].ttf": "https://raw.githubusercontent.com/google/fonts/main/ofl/playfairdisplay/PlayfairDisplay%5Bwght%5D.ttf",
    "RobotoSlab[wght].ttf": "https://raw.githubusercontent.com/google/fonts/main/apache/robotoslab/RobotoSlab%5Bwght%5D.ttf",
}


def ensure_fonts():
    os.makedirs(FONTS_DIR, exist_ok=True)
    for name, url in FONT_SOURCES.items():
        path = os.path.join(FONTS_DIR, name)
        if os.path.exists(path):
            continue
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req) as resp:
            data = resp.read()
        with open(path, "wb") as f:
            f.write(data)


def load_font(name, size):
    path = os.path.join(FONTS_DIR, name)
    return ImageFont.truetype(path, size=size)


def load_image(url):
    if not url:
        return None
    try_urls = [url]
    if url.lower().endswith(".avif"):
        try_urls.append(url + "?format=jpg")
        try_urls.append(url + "?w=1600&auto=format")
    for u in try_urls:
        try:
            req = urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req) as resp:
                data = resp.read()
            return Image.open(io.BytesIO(data)).convert("RGBA")
        except Exception:
            continue
    return None


def cover_fit(img, width, height, scale_override=1.0, offset_x=0, offset_y=0):
    if img is None:
        return None
    src_w, src_h = img.size
    scale = max(width / src_w, height / src_h) * scale_override
    new_w = int(math.ceil(src_w * scale))
    new_h = int(math.ceil(src_h * scale))
    img = img.resize((new_w, new_h), Image.LANCZOS)
    left = int((new_w - width) / 2 - offset_x)
    top = int((new_h - height) / 2 - offset_y)
    return img.crop((left, top, left + width, top + height))


def apply_overlay(base, alpha=160):
    overlay = Image.new("RGBA", base.size, (0, 0, 0, alpha))
    return Image.alpha_composite(base, overlay)


def apply_bottom_gradient(base, max_alpha=210):
    grad = Image.new("RGBA", base.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(grad)
    for y in range(base.size[1]):
        alpha = int(max_alpha * (y / base.size[1]))
        draw.line([(0, y), (base.size[0], y)], fill=(0, 0, 0, alpha))
    return Image.alpha_composite(base, grad)


def apply_vertical_gradient_area(base, top, bottom, max_alpha=210):
    top = max(0, int(top))
    bottom = min(base.size[1], int(bottom))
    if bottom <= top:
        return base
    grad = Image.new("RGBA", base.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(grad)
    height = bottom - top
    for i in range(height):
        alpha = int(max_alpha * (i / max(1, height - 1)))
        y = top + i
        draw.line([(0, y), (base.size[0], y)], fill=(0, 0, 0, alpha))
    return Image.alpha_composite(base, grad)


def wrap_text(text, font, max_width, draw):
    text = (text or "").replace("\u0019", "'")
    words = text.split()
    lines = []
    line = []
    for word in words:
        test = " ".join(line + [word])
        bbox = draw.textbbox((0, 0), test, font=font)
        if bbox[2] <= max_width:
            line.append(word)
        else:
            if line:
                lines.append(" ".join(line))
            line = [word]
    if line:
        lines.append(" ".join(line))
    return lines


def wrap_text_to_fit(text, font, max_width, max_lines, draw):
    if max_lines <= 0:
        return []
    lines = wrap_text(text, font, max_width, draw)
    if len(lines) <= max_lines:
        return lines
    lines = lines[:max_lines]
    last = lines[-1]
    ellipsis = "..."
    while last:
        candidate = (last.rstrip() + ellipsis) if not last.endswith(ellipsis) else last
        if draw.textbbox((0, 0), candidate, font=font)[2] <= max_width:
            lines[-1] = candidate
            return lines
        last = last[:-1]
    lines[-1] = ellipsis
    return lines

def truncate_text(text, font, max_width, draw):
    if not text:
        return ""
    if draw.textbbox((0, 0), text, font=font)[2] <= max_width:
        return text
    ellipsis = "..."
    for i in range(len(text), 0, -1):
        candidate = text[:i].rstrip() + ellipsis
        if draw.textbbox((0, 0), candidate, font=font)[2] <= max_width:
            return candidate
    return ellipsis


def draw_multiline(draw, lines, font, x, y, line_height, fill):
    for line in lines:
        draw.text((x, y), line, font=font, fill=fill)
        y += line_height
    return y


def draw_card(base, box, fill, outline=None, radius=22):
    overlay = Image.new("RGBA", base.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    draw.rounded_rectangle(
        box,
        radius=radius,
        fill=fill,
        outline=outline,
        width=2 if outline else 0,
    )
    return Image.alpha_composite(base, overlay)


def build_slides(data):
    article = data.get("article", {})
    headline = article.get("headline") or data.get("headline") or "Untitled"
    summary = data.get("summary", "")
    key_points = data.get("keyPoints", []) or []
    stats = data.get("statistics", []) or []
    section_titles = data.get("sectionTitles", []) or []
    article_type = (data.get("articleType") or "general").lower()
    if article_type in ("brief", "general"):
        article_type = "explainer"

    slides = []
    slides.append(
        {
            "type": "cover",
            "headline": headline,
            "summary": summary,
        }
    )

    if article_type == "comparison":
        left_title = section_titles[0] if len(section_titles) > 0 else "Side A"
        right_title = section_titles[1] if len(section_titles) > 1 else "Side B"
        left, right = [], []
        for i, kp in enumerate(key_points[:8]):
            (left if i % 2 == 0 else right).append(kp)
        slides.append(
            {
                "type": "comparison",
                "leftTitle": left_title,
                "rightTitle": right_title,
                "leftPoints": left,
                "rightPoints": right,
            }
        )
    elif article_type == "explainer":
        key_points = key_points[:6]
        chunks = [key_points[i : i + 2] for i in range(0, len(key_points), 2)]
        for idx, chunk in enumerate(chunks):
            slides.append(
                {
                    "type": "explainer",
                    "title": "Key points" if idx == 0 else "More points",
                    "points": chunk,
                    "centerSingle": len(chunk) == 1,
                }
            )
    elif article_type == "timeline":
        key_points = key_points[:8]
        for i in range(0, len(key_points), 2):
            chunk = []
            for idx, kp in enumerate(key_points[i : i + 2]):
                item = dict(kp)
                item["stepIndex"] = i + idx + 1
                chunk.append(item)
            slides.append(
                {
                    "type": "timeline",
                    "title": "Timeline",
                    "points": chunk,
                    "hasPrev": i > 0,
                    "hasNext": i + 2 < len(key_points),
                }
            )
    elif article_type == "howto":
        key_points = key_points[:8]
        for i in range(0, len(key_points), 2):
            chunk = []
            for idx, kp in enumerate(key_points[i : i + 2]):
                item = dict(kp)
                item["stepIndex"] = i + idx + 1
                chunk.append(item)
            slides.append(
                {
                    "type": "steps",
                    "title": "Steps",
                    "points": chunk,
                    "hasPrev": i > 0,
                    "hasNext": i + 2 < len(key_points),
                }
            )
    else:
        chunk_size = 2 if article_type in ("brief", "general") else 3
        limit = 6 if article_type == "brief" else 7 if article_type == "general" else len(key_points)
        key_points = key_points[:limit]
        chunks = [key_points[i : i + chunk_size] for i in range(0, len(key_points), chunk_size)]
        chunks = chunks[:2] if chunks else []
        for idx, chunk in enumerate(chunks):
            slides.append(
                {
                    "type": "explainer" if article_type in ("brief", "general") else "bullets",
                    "title": "Key points" if idx == 0 else "More points",
                    "points": chunk,
                    "centerSingle": len(chunk) == 1 if article_type in ("brief", "general") else False,
                }
            )

    if stats:
        slides.append({"type": "stats", "title": "Key stats", "stats": stats[:5]})

    if len(slides) == 1:
        limit = 6 if article_type == "brief" else 7 if article_type == "general" else 3
        slides.append(
            {
                "type": "bullets",
                "title": "Key points",
                "points": key_points[:limit],
            }
        )

    return slides


def render_cover(base, hero, slide, fonts):
    headline_font = fonts["headline"]
    summary_font = fonts["summary"]

    if hero is None:
        base.paste((24, 24, 24, 255), (0, 0, base.size[0], base.size[1]))
    else:
        base = Image.alpha_composite(base, hero)

    bottom_top = int(HEIGHT * 0.55)
    bottom_bottom = HEIGHT
    base = apply_vertical_gradient_area(base, bottom_top - 80, bottom_bottom, max_alpha=235)
    draw = ImageDraw.Draw(base)
    max_width = WIDTH - (MARGIN * 2)

    summary_text = slide.get("summary", "") or ""

    area_top = int(HEIGHT * 0.55)
    area_bottom = HEIGHT - MARGIN
    area_height = max(0, area_bottom - area_top)

    max_headline_lines = max(1, min(4, area_height // 90))
    headline_lines = wrap_text_to_fit(slide["headline"], headline_font, max_width, max_headline_lines, draw)
    headline_height = len(headline_lines) * 90

    remaining_height = area_height - headline_height - 18
    max_summary_lines = 0
    if remaining_height > 0:
        max_summary_lines = max(1, remaining_height // 56)
    summary_lines = wrap_text_to_fit(summary_text, summary_font, max_width, max_summary_lines, draw) if summary_text else []

    summary_height = len(summary_lines) * 56
    block_height = headline_height + (18 if summary_lines else 0) + summary_height
    text_top_padding = 50
    y = area_top + text_top_padding

    y = draw_multiline(draw, headline_lines, headline_font, MARGIN, y, 90, (255, 255, 255, 255))
    if summary_lines:
        y += 18
        draw_multiline(draw, summary_lines, summary_font, MARGIN, y, 56, (240, 240, 240, 255))

    return base


def render_bullets(base, hero, slide, fonts):
    if hero is None:
        base.paste((20, 20, 20, 255), (0, 0, base.size[0], base.size[1]))
    else:
        base = Image.alpha_composite(base, hero)
    base = apply_overlay(base, alpha=210)
    draw = ImageDraw.Draw(base)

    title_font = fonts["title_lg"]
    body_font = fonts["body"]

    title = slide.get("title", "Key points")
    draw.text((MARGIN, 120), title, font=title_font, fill=TEAL)

    y = MARGIN + 200
    max_width = WIDTH - (MARGIN * 2)
    for kp in slide.get("points", []):
        label = kp.get("title", "")
        detail = kp.get("detail", "")
        line = f"{label}: {detail}" if detail else label
        lines = wrap_text(line, body_font, max_width - 60, draw)
        card_h = max(90, 28 + len(lines) * 52)
        base = draw_card(base, (MARGIN, y, WIDTH - MARGIN, y + card_h), fill=CARD_BG)
        draw = ImageDraw.Draw(base)
        draw.ellipse((MARGIN + 16, y + 24, MARGIN + 32, y + 40), fill=TEAL)
        _ = draw_multiline(draw, lines, body_font, MARGIN + 44, y + 18, 52, TEXT_DARK)
        y += card_h + 18

    return base


def render_explainer(base, hero, slide, fonts):
    if hero is None:
        base.paste((20, 20, 20, 255), (0, 0, base.size[0], base.size[1]))
    else:
        base = Image.alpha_composite(base, hero)
    draw = ImageDraw.Draw(base)

    draw.rectangle((0, 0, WIDTH, HEIGHT), fill=(0, 0, 0, 210))

    title_font = fonts["title_lg"]
    body_font = fonts["body_lg"]
    number_font = fonts["badge"]

    max_width = WIDTH - (MARGIN * 2)
    points = slide.get("points", [])
    if not points:
        return base

    draw.text((MARGIN, 120), "Key points", font=fonts["title_lg"], fill=TEAL)

    block_heights = []
    for kp in points:
        label = kp.get("title", "")
        detail = kp.get("detail", "")
        title_lines = wrap_text_to_fit(label, title_font, max_width, 3, draw)
        detail_lines = wrap_text(detail, body_font, max_width, draw)[:3]
        h = (len(title_lines) * 82) + (9 if detail_lines else 0) + (len(detail_lines) * 68) + 24
        block_heights.append(h)

    available = HEIGHT - (MARGIN * 2)
    content_height = sum(block_heights)
    gaps = len(points) + 1
    gap = max(24, int((available - content_height) / gaps)) if content_height < available else 24
    y = MARGIN + gap + 80
    if slide.get("centerSingle") and len(points) == 1:
        y = int((HEIGHT - content_height) / 2)

    for idx, kp in enumerate(points, start=1):
        label = kp.get("title", "")
        detail = kp.get("detail", "")
        title_lines = wrap_text_to_fit(label, title_font, max_width, 3, draw)
        detail_lines = wrap_text(detail, body_font, max_width, draw)[:3]
        y += 6
        y = draw_multiline(draw, title_lines, title_font, MARGIN, y, 82, (255, 255, 255, 255))
        if detail_lines:
            y += 9
            y = draw_multiline(draw, detail_lines, body_font, MARGIN, y, 68, (220, 220, 220, 255))
        y += gap

    return base


def get_steps_entry_y(slide, draw):
    if not slide or slide.get("type") != "steps":
        return None
    points = slide.get("points", [])
    if not points:
        return None

    heading_font = load_font("PlayfairDisplay[wght].ttf", 64)
    detail_font = load_font("RobotoSlab[wght].ttf", 40)

    top_y = MARGIN + 220
    bottom_y = HEIGHT - MARGIN
    available_h = max(0, bottom_y - top_y)
    left_x = MARGIN + 140
    right_x = WIDTH - MARGIN - 140
    radius = 34

    if len(points) == 1:
        positions = [top_y + available_h / 2]
    else:
        positions = [top_y + available_h * 0.25, top_y + available_h * 0.75]

    first = points[0]
    step_index = first.get("stepIndex", 1)
    is_left = step_index % 2 == 1
    x = left_x if is_left else right_x
    y = positions[0]
    text_x = x + radius + 28 if is_left else MARGIN
    max_width = WIDTH - MARGIN - text_x if is_left else x - radius - 28 - MARGIN

    title_lines = wrap_text_to_fit(first.get("title", ""), heading_font, max_width, 2, draw)
    detail_lines = wrap_text_to_fit(first.get("detail", ""), detail_font, max_width, 3, draw)
    title_line_height = 72
    title_h = len(title_lines) * title_line_height
    detail_h = len(detail_lines) * 52
    total_h = title_h + (10 if detail_lines else 0) + detail_h
    text_y = y - total_h / 2
    return text_y + title_line_height / 2


def render_steps(base, hero, slide, fonts, next_slide=None):
    if hero is None:
        base.paste((18, 18, 18, 255), (0, 0, base.size[0], base.size[1]))
    else:
        base = Image.alpha_composite(base, hero)
    base = apply_overlay(base, alpha=210)
    draw = ImageDraw.Draw(base)

    title_font = fonts["title_lg"]
    title = slide.get("title", "Steps")
    draw.text((MARGIN, 120), title, font=title_font, fill=TEAL)

    points = slide.get("points", [])
    if not points:
        return base

    heading_font = load_font("PlayfairDisplay[wght].ttf", 64)
    detail_font = load_font("RobotoSlab[wght].ttf", 40)

    top_y = MARGIN + 220
    bottom_y = HEIGHT - MARGIN
    available_h = max(0, bottom_y - top_y)
    left_x = MARGIN + 140
    right_x = WIDTH - MARGIN - 140
    radius = 34

    if len(points) == 1:
        positions = [top_y + available_h / 2]
    else:
        positions = [top_y + available_h * 0.25, top_y + available_h * 0.75]

    layouts = []
    for idx, kp in enumerate(points, start=1):
        step_index = kp.get("stepIndex", idx)
        is_left = step_index % 2 == 1
        x = left_x if is_left else right_x
        y = positions[idx - 1]

        title = kp.get("title", "")
        detail = kp.get("detail", "")
        text_x = x + radius + 28 if is_left else MARGIN
        max_width = WIDTH - MARGIN - text_x if is_left else x - radius - 28 - MARGIN

        title_lines = wrap_text_to_fit(title, heading_font, max_width, 2, draw)
        detail_lines = wrap_text_to_fit(detail, detail_font, max_width, 3, draw) if detail else []
        title_line_height = 72
        title_h = len(title_lines) * title_line_height
        detail_h = len(detail_lines) * 52
        total_h = title_h + (10 if detail_lines else 0) + detail_h
        text_y = y - total_h / 2
        circle_y = text_y + title_line_height / 2

        layouts.append(
            {
                "step_index": step_index,
                "is_left": is_left,
                "x": x,
                "y": y,
                "text_x": text_x,
                "title_lines": title_lines,
                "detail_lines": detail_lines,
                "title_line_height": title_line_height,
                "text_y": text_y,
                "circle_y": circle_y,
            }
        )

    left_edge_x = 0
    right_edge_x = WIDTH

    entry_y = positions[0]
    if slide.get("hasPrev") and layouts:
        first = layouts[0]
        draw.line((left_edge_x, first["circle_y"], first["x"], first["circle_y"]), fill=TEAL, width=6)

    for i in range(len(layouts) - 1):
        start = layouts[i]
        end = layouts[i + 1]
        mid_y = (start["circle_y"] + end["circle_y"]) / 2
        draw.line((start["x"], start["circle_y"], start["x"], mid_y), fill=TEAL, width=6)
        draw.line((start["x"], mid_y, end["x"], mid_y), fill=TEAL, width=6)
        draw.line((end["x"], mid_y, end["x"], end["circle_y"]), fill=TEAL, width=6)

    next_entry_y = get_steps_entry_y(next_slide, draw) if next_slide else None

    if slide.get("hasNext") and layouts:
        last = layouts[-1]
        exit_x = right_edge_x - 2
        draw.line((last["x"], last["circle_y"], exit_x, last["circle_y"]), fill=TEAL, width=6)
        draw.line(
            (exit_x, last["circle_y"], exit_x, next_entry_y if next_entry_y is not None else entry_y),
            fill=TEAL,
            width=6,
        )

    for layout in layouts:
        x = layout["x"]
        circle_y = layout["circle_y"]
        label = str(layout["step_index"])

        draw.ellipse((x - radius, circle_y - radius, x + radius, circle_y + radius), fill=TEAL)
        label_w = draw.textlength(label, font=fonts["badge"])
        label_bbox = fonts["badge"].getbbox(label)
        label_h = label_bbox[3] - label_bbox[1]
        draw.text(
            (x - label_w / 2, circle_y - label_h / 2),
            label,
            font=fonts["badge"],
            fill=(255, 255, 255, 255),
        )

        text_y = draw_multiline(
            draw,
            layout["title_lines"],
            heading_font,
            layout["text_x"],
            layout["text_y"],
            layout["title_line_height"],
            (255, 255, 255, 255),
        )
        if layout["detail_lines"]:
            text_y += 10
            _ = draw_multiline(
                draw, layout["detail_lines"], detail_font, layout["text_x"], text_y, 52, (220, 220, 220, 255)
            )

    return base


def get_timeline_entry_y(slide, draw):
    if not slide or slide.get("type") != "timeline":
        return None
    proxy = dict(slide)
    proxy["type"] = "steps"
    return get_steps_entry_y(proxy, draw)


def render_timeline(base, hero, slide, fonts, next_slide=None):
    proxy = dict(slide)
    proxy["type"] = "steps"
    return render_steps(base, hero, proxy, fonts, next_slide)


def render_comparison(base, hero, slide, fonts):
    if hero is None:
        base.paste((14, 14, 14, 255), (0, 0, base.size[0], base.size[1]))
    else:
        base = Image.alpha_composite(base, hero)
    base = apply_overlay(base, alpha=210)
    draw = ImageDraw.Draw(base)

    title_font = fonts["title_lg"]
    body_font = fonts["body"]

    left_title = slide.get("leftTitle", "Side A")
    right_title = slide.get("rightTitle", "Side B")

    col_width = (WIDTH - (MARGIN * 2) - 40) // 2
    left_x = MARGIN
    right_x = MARGIN + col_width + 40
    y = MARGIN + 200

    draw.text((left_x, 120), left_title, font=title_font, fill=TEAL)
    draw.text((right_x, 120), right_title, font=title_font, fill=TEAL)

    left_points = slide.get("leftPoints", [])
    right_points = slide.get("rightPoints", [])
    max_rows = max(len(left_points), len(right_points))
    for i in range(max_rows):
        if i < len(left_points):
            kp = left_points[i]
            line = kp.get("title", "")
            detail = kp.get("detail", "")
            text = f"{line}: {detail}" if detail else line
            lines = wrap_text(text, body_font, col_width - 32, draw)
            card_h = max(90, 24 + len(lines) * 48)
            base = draw_card(base, (left_x, y, left_x + col_width, y + card_h), fill=CARD_BG)
            draw = ImageDraw.Draw(base)
            _ = draw_multiline(draw, lines, body_font, left_x + 16, y + 16, 48, TEXT_DARK)
        if i < len(right_points):
            kp = right_points[i]
            line = kp.get("title", "")
            detail = kp.get("detail", "")
            text = f"{line}: {detail}" if detail else line
            lines = wrap_text(text, body_font, col_width - 32, draw)
            card_h = max(90, 24 + len(lines) * 48)
            base = draw_card(base, (right_x, y, right_x + col_width, y + card_h), fill=CARD_BG)
            draw = ImageDraw.Draw(base)
            _ = draw_multiline(draw, lines, body_font, right_x + 16, y + 16, 48, TEXT_DARK)
        y += 110

    return base


def render_stats(base, hero, slide, fonts):
    if hero is None:
        base.paste((12, 12, 12, 255), (0, 0, base.size[0], base.size[1]))
    else:
        base = Image.alpha_composite(base, hero)
    base = apply_overlay(base, alpha=210)
    draw = ImageDraw.Draw(base)

    title_font = fonts["title_lg"]
    value_font = fonts["stat_value"]
    label_font = fonts["stat_label"]

    title = slide.get("title", "Key stats")
    draw.text((MARGIN, 120), title, font=title_font, fill=TEAL)

    stats = slide.get("stats", [])
    if not stats:
        return base

    gap = 26
    top_y = MARGIN + 200
    bottom_y = HEIGHT - MARGIN
    available_h = max(0, bottom_y - top_y)
    full_w = WIDTH - (MARGIN * 2)
    half_w = (WIDTH - (MARGIN * 2) - gap) // 2

    def draw_stat_card(stat, x, y, width, height, value_size, label_size):
        nonlocal base
        base = draw_card(
            base,
            (x, y, x + width, y + height),
            fill=(10, 10, 10, 140),
            outline=(255, 255, 255, 40),
        )
        draw = ImageDraw.Draw(base)
        draw.rectangle((x + 18, y + 18, x + 26, y + height - 18), fill=TEAL)
        value = stat.get("value", "")
        label = stat.get("label", "")
        value_lines = wrap_text(value, value_font, width - 90, draw)
        label_lines = wrap_text(label, label_font, width - 140, draw)
        value_block = len(value_lines) * (value_size + 12)
        label_block = len(label_lines) * (label_size + 16)
        total_block = value_block + 6 + label_block
        vy = y + (height - total_block) / 2
        vy = draw_multiline(draw, value_lines, value_font, x + 46, vy, value_size + 12, (255, 255, 255, 255))
        vy += 6
        _ = draw_multiline(draw, label_lines, label_font, x + 46, vy, label_size + 16, (220, 220, 220, 255))

    count = min(len(stats), 5)
    half_h = max(180, int((available_h - gap) / 2))

    if count == 1:
        card_h = min(260, available_h)
        y = top_y + int((available_h - card_h) / 2)
        draw_stat_card(stats[0], MARGIN, y, full_w, card_h, 128, 34)
    elif count == 2:
        card_h = int((available_h - gap) / 2)
        draw_stat_card(stats[0], MARGIN, top_y, full_w, card_h, 128, 34)
        draw_stat_card(stats[1], MARGIN, top_y + card_h + gap, full_w, card_h, 128, 34)
    elif count == 3:
        card_h = half_h
        draw_stat_card(stats[0], MARGIN, top_y, full_w, card_h, 128, 34)
        row_y = top_y + card_h + gap
        draw_stat_card(stats[1], MARGIN, row_y, half_w, card_h, 104, 30)
        draw_stat_card(stats[2], MARGIN + half_w + gap, row_y, half_w, card_h, 104, 30)
    elif count == 4:
        card_h = half_h
        draw_stat_card(stats[0], MARGIN, top_y, half_w, card_h, 104, 30)
        draw_stat_card(stats[1], MARGIN + half_w + gap, top_y, half_w, card_h, 104, 30)
        row_y = top_y + card_h + gap
        draw_stat_card(stats[2], MARGIN, row_y, half_w, card_h, 104, 30)
        draw_stat_card(stats[3], MARGIN + half_w + gap, row_y, half_w, card_h, 104, 30)
    else:
        full_card_h = min(240, int(available_h * 0.35))
        draw_stat_card(stats[0], MARGIN, top_y, full_w, full_card_h, 128, 34)
        grid_top = top_y + full_card_h + gap
        grid_h = max(180, int((available_h - full_card_h - gap) / 2))
        draw_stat_card(stats[1], MARGIN, grid_top, half_w, grid_h, 104, 30)
        draw_stat_card(stats[2], MARGIN + half_w + gap, grid_top, half_w, grid_h, 104, 30)
        row_y = grid_top + grid_h + gap
        draw_stat_card(stats[3], MARGIN, row_y, half_w, grid_h, 104, 30)
        draw_stat_card(stats[4], MARGIN + half_w + gap, row_y, half_w, grid_h, 104, 30)

    return base


def render_slide(slide, hero, next_slide=None):
    base = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 255))
    hero_fit = None
    if hero is not None:
        scale = slide.get("heroScale", 1.0)
        offset_x = slide.get("heroOffsetX", 0)
        offset_y = slide.get("heroOffsetY", 0)
        hero_fit = cover_fit(hero, WIDTH, HEIGHT, scale, offset_x, offset_y)

    fonts = {
        "headline": load_font("PlayfairDisplay[wght].ttf", 76),
        "summary": load_font("PlayfairDisplay[wght].ttf", 40),
        "title": load_font("PlayfairDisplay[wght].ttf", 56),
        "title_xl": load_font("PlayfairDisplay[wght].ttf", 112),
        "title_lg": load_font("PlayfairDisplay[wght].ttf", 84),
        "title_small": load_font("PlayfairDisplay[wght].ttf", 40),
        "body": load_font("RobotoSlab[wght].ttf", 36),
        "body_xl": load_font("RobotoSlab[wght].ttf", 72),
        "body_lg": load_font("RobotoSlab[wght].ttf", 54),
        "stat_value": load_font("PlayfairDisplay[wght].ttf", 52),
        "stat_label": load_font("RobotoSlab[wght].ttf", 30),
        "label": load_font("RobotoSlab[wght].ttf", 22),
        "badge": load_font("RobotoSlab[wght].ttf", 20),
    }

    slide_type = slide["type"]
    if slide_type == "cover":
        return render_cover(base, hero_fit, slide, fonts)
    if slide_type == "bullets":
        return render_bullets(base, hero_fit, slide, fonts)
    if slide_type == "explainer":
        return render_explainer(base, hero_fit, slide, fonts)
    if slide_type == "steps":
        return render_steps(base, hero_fit, slide, fonts, next_slide)
    if slide_type == "timeline":
        return render_timeline(base, hero_fit, slide, fonts, next_slide)
    if slide_type == "comparison":
        return render_comparison(base, hero_fit, slide, fonts)
    if slide_type == "stats":
        return render_stats(base, hero_fit, slide, fonts)

    return base


def load_json(path):
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def main():
    ensure_fonts()
    os.makedirs(OUT_DIR, exist_ok=True)
    for name in sorted(os.listdir(LLM_DIR)):
        if not name.endswith(".json"):
            continue
        path = os.path.join(LLM_DIR, name)
        data = load_json(path)
        article = data.get("article", {})
        hero_url = article.get("heroImageUrl")
        hero = load_image(hero_url)
        slides = build_slides(data)

        base_name = os.path.splitext(name)[0]
        out_dir = os.path.join(OUT_DIR, base_name)
        os.makedirs(out_dir, exist_ok=True)
        for idx, slide in enumerate(slides, start=1):
            next_slide = slides[idx] if idx < len(slides) else None
            image = render_slide(slide, hero, next_slide)
            out_path = os.path.join(out_dir, f"slide-{idx:02d}.png")
            image.convert("RGB").save(out_path, "PNG")

        print(f"{name}: {len(slides)} slides -> {out_dir}")


if __name__ == "__main__":
    main()
