(function initCmsToolsWebApp() {
  const DEMO_PAYLOAD = {
    publicationName: "Deccan Herald",
    sectionName: "Technology",
    authorName: "CMS Tools Migration",
    headline: "Hosted web app handoff preview for CMS Tools",
    subheadline:
      "This demo payload shows how the hosted Pages app can display story context before the full editor migration is wired.",
    storyUrl: "https://cms-extension.pages.dev/",
    body:
      "The extension will continue to own CMS injection and authorization while this hosted app takes over editor, rendering, and publishing workflows.\n\nThe first milestone is a stable article handoff with clear diagnostics and a visible preview state.",
    heroImage: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80",
    tags: ["pages", "handoff", "migration"],
  };

  let currentPayloadSource = "none";

  function decodeBase64Json(raw) {
    if (!raw) return null;
    try {
      const normalized = raw.replace(/-/g, "+").replace(/_/g, "/");
      const padded = normalized + "=".repeat((4 - (normalized.length % 4 || 4)) % 4);
      return JSON.parse(atob(padded));
    } catch (_error) {
      return null;
    }
  }

  function getPayloadFromQuery() {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get("payload");
    return decodeBase64Json(raw);
  }

  function getPayloadFromSessionStorage() {
    try {
      const raw = window.sessionStorage.getItem("cmsToolsPayload");
      return raw ? JSON.parse(raw) : null;
    } catch (_error) {
      return null;
    }
  }

  function resolvePayload() {
    const queryPayload = getPayloadFromQuery();
    if (queryPayload) {
      currentPayloadSource = "query";
      return queryPayload;
    }

    const storagePayload = getPayloadFromSessionStorage();
    if (storagePayload) {
      currentPayloadSource = "sessionStorage";
      return storagePayload;
    }

    currentPayloadSource = "none";
    return null;
  }

  function setEnvironmentLabel() {
    const el = document.getElementById("environmentLabel");
    if (!el) return;
    const hostname = window.location.hostname || "";
    if (hostname.endsWith(".pages.dev")) {
      el.textContent = "Cloudflare Pages preview/production";
      return;
    }
    if (hostname === "localhost" || hostname === "127.0.0.1") {
      el.textContent = "Local development";
      return;
    }
    el.textContent = hostname || "Unknown host";
  }

  function normalizeArray(value) {
    if (Array.isArray(value)) return value.filter(Boolean);
    if (typeof value === "string" && value.trim()) return [value.trim()];
    return [];
  }

  function getFirstDefined(source, keys) {
    for (const key of keys) {
      const value = key.split(".").reduce((acc, part) => {
        if (!acc || typeof acc !== "object") return undefined;
        return acc[part];
      }, source);
      if (value !== undefined && value !== null && value !== "") {
        return value;
      }
    }
    return null;
  }

  function stripHtml(value) {
    if (typeof value !== "string") return "";
    const template = document.createElement("template");
    template.innerHTML = value;
    return (template.content.textContent || "").replace(/\s+\n/g, "\n").trim();
  }

  function formatBytes(text) {
    const bytes = new Blob([text]).size;
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  function deriveStoryModel(payload) {
    const rawTitle = getFirstDefined(payload, [
      "headline",
      "title",
      "story.title",
      "story.headline",
    ]);
    const rawDek = getFirstDefined(payload, [
      "subheadline",
      "summary",
      "excerpt",
      "dek",
      "story.summary",
      "seo.description",
    ]);
    const rawBody = getFirstDefined(payload, [
      "body",
      "story.body",
      "text",
      "content",
      "plainText",
      "story.text",
    ]);
    const rawPublication = getFirstDefined(payload, [
      "publicationName",
      "publication.name",
      "publication.slug",
      "site.slug",
    ]);
    const rawSection = getFirstDefined(payload, [
      "sectionName",
      "section.name",
      "section.slug",
      "story.section",
    ]);
    const rawStoryUrl = getFirstDefined(payload, [
      "storyUrl",
      "url",
      "story.url",
      "canonicalUrl",
    ]);

    const authorCandidates = [
      ...normalizeArray(getFirstDefined(payload, ["authorName", "author", "story.author"])),
      ...normalizeArray(getFirstDefined(payload, ["authors", "story.authors"])).map((author) => {
        if (typeof author === "string") return author;
        return getFirstDefined(author, ["name", "title"]) || "";
      }),
    ].filter(Boolean);

    const bodyText = stripHtml(typeof rawBody === "string" ? rawBody : JSON.stringify(rawBody || ""));
    const paragraphs = bodyText
      .split(/\n{2,}/)
      .map((entry) => entry.trim())
      .filter(Boolean)
      .slice(0, 5);

    const images = [
      getFirstDefined(payload, ["heroImage", "hero_image", "image", "story.heroImage"]),
      ...normalizeArray(getFirstDefined(payload, ["images", "story.images", "media"])).map((item) => {
        if (typeof item === "string") return item;
        return getFirstDefined(item, ["url", "src", "signedUrl"]) || "";
      }),
    ].filter(Boolean);

    const tags = normalizeArray(getFirstDefined(payload, ["tags", "story.tags"]))
      .map((item) => {
        if (typeof item === "string") return item;
        return getFirstDefined(item, ["name", "label", "slug"]) || "";
      })
      .filter(Boolean);

    return {
      title: rawTitle || "No article payload yet",
      dek:
        rawDek ||
        "This panel will show title, summary, author, section, story body, and asset context from Quintype.",
      publication: rawPublication || "No publication",
      section: rawSection || "No section",
      author: authorCandidates[0] || "No author",
      storyUrl: rawStoryUrl || "",
      paragraphs,
      tags,
      images,
      wordCount: bodyText ? bodyText.split(/\s+/).filter(Boolean).length : 0,
    };
  }

  function setText(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  }

  function setBadge(state, text) {
    const badge = document.getElementById("handoffBadge");
    if (!badge) return;
    badge.dataset.state = state;
    badge.textContent = text;
  }

  function renderStory(payload) {
    const story = deriveStoryModel(payload || {});
    const storyBody = document.getElementById("storyBody");
    const storyMeta = document.getElementById("storyMeta");
    const storyLink = document.getElementById("storyLink");

    setText("publicationChip", story.publication);
    setText("sectionChip", story.section);
    setText("authorChip", story.author);
    setText("storyTitle", story.title);
    setText("storyDek", story.dek);

    if (storyMeta) {
      const metaBits = [
        story.wordCount ? `${story.wordCount} words` : "Word count pending",
        story.images.length ? `${story.images.length} asset reference${story.images.length > 1 ? "s" : ""}` : "No assets yet",
        story.tags.length ? `${story.tags.length} tag${story.tags.length > 1 ? "s" : ""}` : "No tags yet",
      ];
      storyMeta.innerHTML = metaBits.map((item) => `<span>${item}</span>`).join("");
    }

    if (storyBody) {
      if (!story.paragraphs.length) {
        storyBody.innerHTML =
          "<p>Article body will appear here after the extension sends story text or plain-text content.</p>";
      } else {
        storyBody.innerHTML = story.paragraphs.map((paragraph) => `<p>${paragraph}</p>`).join("");
      }
    }

    if (storyLink) {
      if (story.storyUrl) {
        storyLink.href = story.storyUrl;
        storyLink.textContent = "Open source story";
        storyLink.classList.remove("story-link-disabled");
      } else {
        storyLink.href = "#";
        storyLink.textContent = "Story URL unavailable";
        storyLink.classList.add("story-link-disabled");
      }
    }

    setText(
      "storyOverline",
      payload && currentPayloadSource !== "none"
        ? `${story.publication} handoff from ${currentPayloadSource}`
        : "No story loaded"
    );
  }

  function renderPayload(payload) {
    const view = document.getElementById("payloadView");
    if (!view) return;

    if (!payload) {
      setBadge("empty", "No payload");
      setText("handoffHeadline", "Waiting for extension");
      setText(
        "handoffSummary",
        "Open this app from the extension with a story payload or use sessionStorage.cmsToolsPayload while wiring the bridge."
      );
      setText("payloadSourceValue", "None");
      setText("payloadStateValue", "Idle");
      setText("payloadSizeValue", "0 B");
      setText("articleStateValue", "Waiting");
      setText(
        "storyState",
        "Waiting for extension handoff. The hosted app is ready to display article context once the bridge is wired."
      );
      renderStory(null);
      view.textContent =
        "No CMS handoff payload found.\n\nExpected sources:\n- ?payload=<base64-json>\n- sessionStorage.cmsToolsPayload";
      return;
    }

    const serialized = JSON.stringify(payload, null, 2);
    setBadge("ok", "Payload detected");
    setText("handoffHeadline", "Story handoff ready");
    setText(
      "handoffSummary",
      "The hosted app has decoded article context and can now be used as the bridge target for the extension migration."
    );
    setText("payloadSourceValue", currentPayloadSource);
    setText("payloadStateValue", "Decoded");
    setText("payloadSizeValue", formatBytes(serialized));
    setText("articleStateValue", "Preview ready");
    setText(
      "storyState",
      "Article context loaded. This is the state the hosted editor should receive before rendering templates and publishing flows."
    );
    renderStory(payload);
    view.textContent = serialized;
  }

  function persistPayload(payload) {
    try {
      window.sessionStorage.setItem("cmsToolsPayload", JSON.stringify(payload));
    } catch (_error) {
      // Ignore storage failures in preview mode.
    }
  }

  function clearPayload() {
    try {
      window.sessionStorage.removeItem("cmsToolsPayload");
    } catch (_error) {
      // Ignore storage failures in preview mode.
    }
    currentPayloadSource = "none";
    renderPayload(null);
  }

  function wireButtons() {
    const loadDemoButton = document.getElementById("loadDemoButton");
    const clearPayloadButton = document.getElementById("clearPayloadButton");

    if (loadDemoButton) {
      loadDemoButton.addEventListener("click", () => {
        currentPayloadSource = "demo";
        persistPayload(DEMO_PAYLOAD);
        renderPayload(DEMO_PAYLOAD);
      });
    }

    if (clearPayloadButton) {
      clearPayloadButton.addEventListener("click", clearPayload);
    }
  }

  function wireMessageBridge() {
    window.addEventListener("message", (event) => {
      const data = event && event.data;
      if (!data || typeof data !== "object") return;

      const incomingPayload =
        data.type === "cms-tools-handoff"
          ? data.payload
          : data.payload && data.source === "cms-tools-extension"
            ? data.payload
            : null;

      if (!incomingPayload) return;

      currentPayloadSource = "postMessage";
      persistPayload(incomingPayload);
      renderPayload(incomingPayload);
    });
  }

  setEnvironmentLabel();
  wireButtons();
  wireMessageBridge();
  renderPayload(resolvePayload());
})();
