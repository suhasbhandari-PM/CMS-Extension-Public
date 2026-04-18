(function initEditorMobileShare(global) {
  const DEFAULT_GALLERY_VIEWER_URL = "https://suhastpml.github.io/CMS-QR-Code/";

  function normalizeMediaType(value) {
    return String(value || "").toLowerCase() === "video" ? "video" : "image";
  }

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normalizeMediaItems(items) {
    if (!Array.isArray(items)) return [];
    return items
      .map((item) => {
        const url = String(item?.url || "").trim();
        if (!url) return null;
        return {
          type: normalizeMediaType(item?.type),
          url,
        };
      })
      .filter(Boolean);
  }

  function buildGalleryHtml({ title, imageUrls, mediaItems, articleUrl = "", generatedAt = "" } = {}) {
    const safeTitle = escapeHtml(title || "Instagram Carousel");
    const safeArticleUrl = String(articleUrl || "").trim();
    const generatedLabel = escapeHtml(generatedAt || new Date().toISOString());
    const normalizedItems = normalizeMediaItems(mediaItems);
    const fallbackImages = Array.isArray(imageUrls)
      ? imageUrls.filter(Boolean).map((url) => ({ type: "image", url }))
      : [];
    const items = normalizedItems.length ? normalizedItems : fallbackImages;

    const slidesMarkup = items
      .map((item, index) => {
        const safeUrl = escapeHtml(item.url);
        const number = index + 1;
        const mediaMarkup =
          item.type === "video"
            ? `<video class="slide-media" src="${safeUrl}" controls playsinline preload="metadata"></video>`
            : `<img class="slide-media" src="${safeUrl}" alt="Slide ${number}" loading="lazy" />`;
        return `
          <li class="slide">
            <a class="image-link" href="${safeUrl}" target="_blank" rel="noopener noreferrer">
              ${mediaMarkup}
            </a>
            <div class="slide-meta">Slide ${number} · ${item.type === "video" ? "Video" : "Image"}</div>
          </li>`;
      })
      .join("\n");

    const articleLinkMarkup = safeArticleUrl
      ? `<p class="read-more"><a href="${escapeHtml(
          safeArticleUrl
        )}" target="_blank" rel="noopener noreferrer">Read full article</a></p>`
      : "";

    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${safeTitle}</title>
  <style>
    :root { color-scheme: light; }
    body {
      margin: 0;
      padding: 16px;
      font-family: Georgia, "Times New Roman", serif;
      background: #f6f7f9;
      color: #1d232a;
    }
    .wrap {
      max-width: 860px;
      margin: 0 auto;
      background: #ffffff;
      border: 1px solid #dde2e8;
      border-radius: 12px;
      padding: 14px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
    }
    h1 {
      margin: 0 0 8px;
      font-size: 20px;
      line-height: 1.3;
    }
    .hint {
      margin: 0 0 12px;
      font-size: 13px;
      color: #4f5b66;
    }
    .read-more {
      margin: 0 0 12px;
      font-size: 13px;
    }
    .read-more a { color: #005f73; text-decoration: none; }
    .read-more a:hover { text-decoration: underline; }
    .slides {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      gap: 12px;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    }
    .slide {
      border: 1px solid #d7dde4;
      border-radius: 10px;
      background: #ffffff;
      overflow: hidden;
    }
    .image-link { display: block; }
    .slide-media {
      display: block;
      width: 100%;
      height: auto;
      aspect-ratio: 4 / 5;
      object-fit: cover;
      background: #f0f2f5;
    }
    .slide-meta {
      font-size: 12px;
      color: #4f5b66;
      padding: 8px 10px;
      border-top: 1px solid #edf1f5;
    }
    .footer {
      margin-top: 12px;
      font-size: 11px;
      color: #6f7c88;
    }
  </style>
</head>
<body>
  <main class="wrap">
    <h1>${safeTitle}</h1>
    <p class="hint">Open each slide and save it to your phone. Then upload from the Instagram mobile app.</p>
    ${articleLinkMarkup}
    <ul class="slides">
      ${slidesMarkup}
    </ul>
    <div class="footer">Generated: ${generatedLabel}</div>
  </main>
</body>
</html>`;
  }

  function buildQrImageUrl(url, size = 220) {
    const normalized = String(url || "").trim();
    if (!normalized) return "";
    const numericSize = Number(size);
    const safeSize = Number.isFinite(numericSize)
      ? Math.max(120, Math.min(640, Math.round(numericSize)))
      : 220;
    return `https://api.qrserver.com/v1/create-qr-code/?size=${safeSize}x${safeSize}&data=${encodeURIComponent(
      normalized
    )}`;
  }

  function encodeBase64UrlUtf8(value) {
    const bytes = new TextEncoder().encode(String(value || ""));
    let binary = "";
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
    }
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  }

  function buildGalleryViewerUrl({
    viewerBaseUrl = DEFAULT_GALLERY_VIEWER_URL,
    title,
    imageUrls,
    mediaItems,
    articleUrl = "",
    generatedAt = "",
    manifest = null,
  } = {}) {
    const base = String(viewerBaseUrl || "").trim();
    if (!base) throw new Error("Missing gallery viewer URL");
    const normalizedManifest = manifest && typeof manifest === "object" ? manifest : null;

    const payload = {};
    if (normalizedManifest) {
      const baseUrl = String(normalizedManifest.baseUrl || "").trim().replace(/\/+$/g, "");
      if (!baseUrl) throw new Error("Missing manifest base URL");
      if (!/^https?:\/\//i.test(baseUrl)) throw new Error("Invalid manifest base URL");
      const manifestItems = Array.isArray(normalizedManifest.items) ? normalizedManifest.items : [];
      if (manifestItems.length) {
        payload.manifest = {
          baseUrl,
          items: manifestItems
            .map((item) => {
              const file = String(item?.file || "").trim().replace(/^\/+/, "");
              if (!file) return null;
              return {
                type: normalizeMediaType(item?.type),
                file,
              };
            })
            .filter(Boolean)
            .slice(0, 20),
        };
        if (!payload.manifest.items.length) {
          throw new Error("Invalid manifest items");
        }
      } else {
        const count = Number(normalizedManifest.count);
        if (!Number.isFinite(count) || count < 1) throw new Error("Invalid manifest count");
        payload.manifest = {
          baseUrl,
          count: Math.min(20, Math.round(count)),
        };
      }
    } else {
      const normalizedItems = normalizeMediaItems(mediaItems);
      if (normalizedItems.length) {
        payload.mediaItems = normalizedItems.slice(0, 20);
      } else {
        const urls = Array.isArray(imageUrls) ? imageUrls.filter(Boolean) : [];
        if (!urls.length) throw new Error("No image URLs available");
        payload.imageUrls = urls;
      }
      const normalizedTitle = String(title || "").trim();
      if (normalizedTitle) {
        payload.title = normalizedTitle.slice(0, 120);
      }
      const normalizedArticleUrl = String(articleUrl || "").trim();
      if (normalizedArticleUrl) {
        payload.articleUrl = normalizedArticleUrl;
      }
      const normalizedGeneratedAt = String(generatedAt || "").trim();
      if (normalizedGeneratedAt) {
        payload.generatedAt = normalizedGeneratedAt;
      }
    }
    const encodedPayload = encodeBase64UrlUtf8(JSON.stringify(payload));
    const galleryUrl = new URL(base);
    galleryUrl.searchParams.set("payload", encodedPayload);
    return galleryUrl.toString();
  }

  // Backward-compatible alias.
  function buildGalleryFunctionUrl(options = {}) {
    return buildGalleryViewerUrl(options);
  }

  global.EditorMobileShare = {
    buildGalleryHtml,
    buildQrImageUrl,
    buildGalleryViewerUrl,
    buildGalleryFunctionUrl,
  };
})(window);
