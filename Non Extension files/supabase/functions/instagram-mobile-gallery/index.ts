type MediaType = "image" | "video";

type GalleryMediaItem = {
  type?: MediaType | string;
  url?: string;
  file?: string;
};

type GalleryPayload = {
  title?: string;
  imageUrls?: string[];
  mediaItems?: GalleryMediaItem[];
  manifest?: {
    baseUrl?: string;
    count?: number;
    items?: GalleryMediaItem[];
  };
  articleUrl?: string;
  generatedAt?: string;
};

const MAX_MEDIA_COUNT = 20;
const MAX_PAYLOAD_LENGTH = 32000;

function buildCorsHeaders(origin: string) {
  return {
    "Access-Control-Allow-Origin": origin || "*",
    "Access-Control-Allow-Headers": "authorization,apikey,content-type",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
  };
}

function escapeHtml(value: string) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function decodeBase64UrlUtf8(value: string) {
  const normalized = String(value || "")
    .replace(/-/g, "+")
    .replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function parsePayload(encodedPayload: string | null): GalleryPayload {
  if (!encodedPayload) throw new Error("Missing payload");
  if (encodedPayload.length > MAX_PAYLOAD_LENGTH) {
    throw new Error("Payload is too large");
  }

  const decoded = decodeBase64UrlUtf8(encodedPayload);
  const parsed = JSON.parse(decoded);
  if (!parsed || typeof parsed !== "object") throw new Error("Invalid payload");
  return parsed as GalleryPayload;
}

function normalizeMediaType(value: unknown): MediaType {
  return String(value || "").toLowerCase() === "video" ? "video" : "image";
}

function safeHttpUrl(value: unknown): string {
  const url = String(value || "").trim();
  if (!url) return "";
  if (!url.startsWith("http://") && !url.startsWith("https://")) return "";
  return url;
}

function sanitizeUrls(urls: unknown): string[] {
  if (!Array.isArray(urls)) return [];
  return urls
    .map((item) => safeHttpUrl(item))
    .filter(Boolean)
    .slice(0, MAX_MEDIA_COUNT);
}

function sanitizeDirectMediaItems(items: unknown) {
  if (!Array.isArray(items)) return [];
  return items
    .map((item) => {
      const url = safeHttpUrl((item as GalleryMediaItem)?.url);
      if (!url) return null;
      return {
        type: normalizeMediaType((item as GalleryMediaItem)?.type),
        url,
        file: String((item as GalleryMediaItem)?.file || "").trim(),
      };
    })
    .filter(Boolean)
    .slice(0, MAX_MEDIA_COUNT);
}

function resolveManifestMediaItems(manifest: unknown) {
  if (!manifest || typeof manifest !== "object") return [];
  const baseUrl = safeHttpUrl((manifest as { baseUrl?: string }).baseUrl).replace(/\/+$/g, "");
  if (!baseUrl) return [];

  const manifestItems = Array.isArray((manifest as { items?: GalleryMediaItem[] }).items)
    ? (manifest as { items?: GalleryMediaItem[] }).items || []
    : [];
  if (manifestItems.length) {
    return manifestItems
      .map((item) => {
        const file = String(item?.file || "").trim().replace(/^\/+/, "");
        if (!file) return null;
        return {
          type: normalizeMediaType(item?.type),
          url: `${baseUrl}/${file}`,
          file,
        };
      })
      .filter(Boolean)
      .slice(0, MAX_MEDIA_COUNT);
  }

  const count = Number((manifest as { count?: number }).count);
  if (!Number.isFinite(count) || count < 1) return [];
  const safeCount = Math.min(MAX_MEDIA_COUNT, Math.round(count));
  const urls: Array<{ type: MediaType; url: string; file: string }> = [];
  for (let i = 1; i <= safeCount; i += 1) {
    const file = `s${String(i).padStart(2, "0")}.jpg`;
    urls.push({
      type: "image",
      url: `${baseUrl}/${file}`,
      file,
    });
  }
  return urls;
}

function resolvePayloadMediaItems(payload: GalleryPayload) {
  const directItems = sanitizeDirectMediaItems(payload.mediaItems);
  if (directItems.length) return directItems;

  const directUrls = sanitizeUrls(payload.imageUrls);
  if (directUrls.length) {
    return directUrls.map((url) => ({ type: "image" as const, url, file: "" }));
  }

  return resolveManifestMediaItems(payload.manifest);
}

function buildGalleryHtml(payload: GalleryPayload) {
  const title = escapeHtml(payload.title || "Instagram Carousel");
  const articleUrl = safeHttpUrl(payload.articleUrl);
  const generatedAt = escapeHtml(payload.generatedAt || new Date().toISOString());
  const mediaItems = resolvePayloadMediaItems(payload);

  const slidesMarkup = mediaItems
    .map((item, index) => {
      const safeUrl = escapeHtml(item.url);
      const number = index + 1;
      const mediaMarkup =
        item.type === "video"
          ? `<video class="slide-media" src="${safeUrl}" controls playsinline preload="metadata"></video>`
          : `<img class="slide-media" src="${safeUrl}" alt="Slide ${number}" loading="lazy" />`;
      return `
        <li class="slide">
          <a class="media-link" href="${safeUrl}" target="_blank" rel="noopener noreferrer">
            ${mediaMarkup}
          </a>
          <div class="slide-meta">Slide ${number} - ${item.type === "video" ? "Video" : "Image"}</div>
        </li>`;
    })
    .join("\n");

  const readMoreMarkup = articleUrl
    ? `<p class="read-more"><a href="${escapeHtml(
        articleUrl,
      )}" target="_blank" rel="noopener noreferrer">Read full article</a></p>`
    : "";

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${title}</title>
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
    .media-link { display: block; }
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
    <h1>${title}</h1>
    <p class="hint">Open each slide or clip and save it to your phone. Then upload from the Instagram mobile app.</p>
    ${readMoreMarkup}
    <ul class="slides">
      ${slidesMarkup}
    </ul>
    <div class="footer">Generated: ${generatedAt}</div>
  </main>
</body>
</html>`;
}

function htmlResponse(status: number, body: string, origin: string) {
  const htmlBlob = new Blob([body], { type: "text/html; charset=utf-8" });
  return new Response(htmlBlob, {
    status,
    headers: {
      "Cache-Control": "no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
      ...buildCorsHeaders(origin),
    },
  });
}

function errorPage(message: string) {
  return `<!doctype html><html><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /><title>Mobile Gallery Error</title></head><body style="font-family:Georgia,serif;padding:16px"><h1 style="margin:0 0 8px">Mobile gallery unavailable</h1><p style="margin:0">${escapeHtml(
    message,
  )}</p></body></html>`;
}

Deno.serve((req) => {
  const origin = req.headers.get("origin") || "";

  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        ...buildCorsHeaders(origin),
        "Access-Control-Max-Age": "86400",
      },
    });
  }

  if (req.method !== "GET") {
    return htmlResponse(405, errorPage("Method not allowed"), origin);
  }

  try {
    const url = new URL(req.url);
    const payload = parsePayload(url.searchParams.get("payload"));
    const mediaItems = resolvePayloadMediaItems(payload);
    if (!mediaItems.length) {
      throw new Error("No valid media URLs found");
    }
    return htmlResponse(
      200,
      buildGalleryHtml(payload),
      origin,
    );
  } catch (error) {
    return htmlResponse(
      400,
      errorPage(error instanceof Error ? error.message : "Invalid request"),
      origin,
    );
  }
});
