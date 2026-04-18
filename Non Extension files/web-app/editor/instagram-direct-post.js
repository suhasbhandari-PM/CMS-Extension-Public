(function initEditorInstagramDirectPost(global) {
  const DEFAULT_MAX_SLIDES = 10;

  function getSlideCount(article) {
    return Array.isArray(article?.slides) ? article.slides.length : 0;
  }

  function parseProgressLine(line) {
    const text = String(line || "").trim();
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch (_error) {
      return null;
    }
  }

  function emitProgress(options = {}, progress = {}) {
    if (typeof options.onProgress === "function") {
      options.onProgress(progress || {});
    }
  }

  async function readJsonSafe(response) {
    return response.json().catch(async () => {
      const text = await response.text().catch(() => "");
      return text ? { message: text } : {};
    });
  }

  function getResponseErrorMessage(response, data, fallback) {
    const message =
      data?.error_description || data?.error || data?.message || response?.statusText || fallback;
    return String(message || fallback || "Request failed");
  }

  async function readInstagramProgressStream(response, options = {}) {
    const reader = response.body?.getReader?.();
    if (!reader) {
      const data = await readJsonSafe(response);
      if (!response.ok) {
        throw new Error(getResponseErrorMessage(response, data, "Instagram publish failed"));
      }
      return data;
    }

    const decoder = new TextDecoder();
    let buffer = "";
    let finalResult = null;
    let finalError = null;

    const handleEvent = (event) => {
      if (!event || typeof event !== "object") return;
      if (event.type === "progress") {
        emitProgress(options, event.progress || {});
        return;
      }
      if (event.type === "result") {
        finalResult = event.result || event.data || null;
        return;
      }
      if (event.type === "error") {
        finalError = event.error || event.data || { error: "Instagram publish failed" };
      }
    };

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() || "";
      lines.forEach((line) => handleEvent(parseProgressLine(line)));
    }

    buffer += decoder.decode();
    if (buffer.trim()) {
      handleEvent(parseProgressLine(buffer));
    }

    if (finalError) {
      throw new Error(
        getResponseErrorMessage(response, finalError, "Instagram publish failed")
      );
    }

    if (finalResult) {
      return finalResult;
    }

    if (!response.ok) {
      throw new Error(response.statusText || "Instagram publish failed");
    }

    throw new Error("Instagram publish returned no result");
  }

  async function resolveAccessToken(options = {}, allowRefresh = true) {
    const getSession =
      typeof options.getSession === "function" ? options.getSession : null;
    const refreshSession =
      typeof options.refreshSession === "function" ? options.refreshSession : null;

    let session = getSession ? await getSession().catch(() => null) : null;
    let token = String(session?.access_token || "").trim();

    if (!token && allowRefresh && refreshSession) {
      session = await refreshSession().catch(() => null);
      token = String(session?.access_token || "").trim();
    }

    return token;
  }

  async function sendInstagramEdgeRequest(payload, options = {}) {
    const config =
      typeof options.getSupabaseConfig === "function"
        ? options.getSupabaseConfig()
        : options.supabaseConfig;
    const url = String(config?.url || "").trim();
    const key = String(config?.key || "").trim();
    const ok = Boolean(config?.ok && url && key);

    if (!ok) {
      throw new Error("Missing Supabase config");
    }

    let token = await resolveAccessToken(options, true);
    if (!token) {
      throw new Error("Login expired. Please log in again.");
    }

    const send = (authToken) =>
      fetch(`${url}/functions/v1/instagram-post`, {
        method: "POST",
        headers: {
          apikey: key,
          Authorization: `Bearer ${authToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload || {}),
      });

    let response = await send(token);
    if ((response.status === 401 || response.status === 403) && typeof options.refreshSession === "function") {
      const refreshed = await options.refreshSession().catch(() => null);
      token = String(refreshed?.access_token || "").trim();
      if (token) {
        response = await send(token);
      }
    }

    if (response.status === 401 || response.status === 403) {
      if (typeof options.clearSession === "function") {
        await options.clearSession().catch(() => {});
      }
      throw new Error("Login expired. Please log in again.");
    }

    return response;
  }

  async function callInstagramEdgeFunction(payload, options = {}) {
    const normalizedPayload = {
      ...(payload || {}),
      streamProgress: Boolean(options.progressRequestId),
      progressRequestId: options.progressRequestId || payload?.progressRequestId || undefined,
    };

    const response = await sendInstagramEdgeRequest(normalizedPayload, options);
    const contentType = String(response.headers.get("content-type") || "").toLowerCase();
    if (contentType.includes("application/x-ndjson")) {
      return readInstagramProgressStream(response, options);
    }

    const data = await readJsonSafe(response);
    if (!response.ok) {
      throw new Error(getResponseErrorMessage(response, data, "Instagram direct post failed"));
    }
    return data;
  }

  async function resolvePostTargetInfo(options = {}) {
    const result = await callInstagramEdgeFunction(
      {
        publication: options?.publication,
        target: options?.target,
        resolveOnly: true,
      },
      {
        getSupabaseConfig: options?.getSupabaseConfig,
        getSession: options?.getSession,
        refreshSession: options?.refreshSession,
        clearSession: options?.clearSession,
      }
    );

    if (!result?.success) {
      throw new Error(result?.error || "Failed to resolve Instagram target");
    }

    return {
      accountId: result?.accountId ? String(result.accountId) : "",
      publication: result?.publication || options?.publication || "dh",
      target: result?.target || options?.target || "",
    };
  }

  async function runDirectTestUpload(options = {}) {
    const article = options.article;
    const slideCount = getSlideCount(article);
    const maxSlides = Number.isFinite(options.maxSlides)
      ? Math.max(1, Math.round(options.maxSlides))
      : DEFAULT_MAX_SLIDES;

    if (!slideCount) {
      throw new Error("No slides to post");
    }
    if (slideCount > maxSlides) {
      throw new Error(
        `This carousel has ${slideCount} slides. Direct Instagram posting is limited to ${maxSlides}.`
      );
    }

    if (typeof options.ensureLogin === "function") {
      const isLoggedIn = await options.ensureLogin();
      if (!isLoggedIn) {
        return null;
      }
    }

    const supabaseConfig =
      typeof options.getSupabaseConfig === "function" ? options.getSupabaseConfig() : null;
    if (!supabaseConfig?.ok || !supabaseConfig?.url || !supabaseConfig?.key) {
      throw new Error("Missing Supabase config");
    }

    if (typeof options.beforeUpload === "function") {
      options.beforeUpload();
    }

    if (typeof options.awaitFonts === "function") {
      await options.awaitFonts();
    }

    if (typeof options.uploadSlidesToSupabase !== "function") {
      throw new Error("Upload helper unavailable");
    }

    const uploadResult = await options.uploadSlidesToSupabase(
      article,
      supabaseConfig.url,
      supabaseConfig.key,
      { purpose: "instagram-direct" }
    );
    const mediaItems = Array.isArray(uploadResult?.mediaItems)
      ? uploadResult.mediaItems.filter((item) => item && item.url && item.type)
      : [];
    const imageUrls = Array.isArray(uploadResult?.imageUrls)
      ? uploadResult.imageUrls.filter(Boolean)
      : [];
    if (!mediaItems.length) {
      throw new Error("No media uploaded");
    }

    if (typeof options.beforePublish === "function") {
      options.beforePublish({ mediaItems, imageUrls, uploadResult });
    }

    const caption =
      typeof options.buildCaption === "function" ? String(options.buildCaption(article) || "") : "";
    const response = await callInstagramEdgeFunction(
      {
        mediaItems,
        imageUrls,
        caption,
        publication: options.publication,
        target: options.target,
        progressRequestId: options.progressRequestId,
      },
      {
        getSupabaseConfig: options.getSupabaseConfig,
        getSession: options.getSession,
        refreshSession: options.refreshSession,
        clearSession: options.clearSession,
        onProgress: options.onProgress,
        progressRequestId: options.progressRequestId,
      }
    );

    if (!response?.success) {
      throw new Error(response?.error || "Instagram direct post failed");
    }

    return {
      mediaId: response?.mediaId || "",
      mediaItems,
      imageUrls,
      caption,
      uploadResult,
      publication: response?.publication || options.publication || "dh",
      target: response?.target || options.target || options.publication || "dh",
    };
  }

  global.EditorInstagramDirectPost = {
    runDirectUpload: runDirectTestUpload,
    runDirectTestUpload,
    resolvePostTargetInfo,
  };
})(window);
