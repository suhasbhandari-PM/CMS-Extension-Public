// Supabase Edge Function: instagram-post
// Receives
// {
//   mediaItems?: { type: "image" | "video", url: string }[],
//   imageUrls?: string[],
//   caption?: string,
//   publication?: "dh" | "prajavani",
//   target?: "testing"
// }
// and posts either to the publication-specific Instagram account or to the dedicated testing account.
// Uses the Instagram Login token flow, so requests go to graph.instagram.com.

const IG_API_VERSION = Deno.env.get("IG_API_VERSION") || "v25.0";
const IG_ACCOUNT_ID = Deno.env.get("IG_ACCOUNT_ID") || "";
const IG_ACCESS_TOKEN = Deno.env.get("IG_ACCESS_TOKEN") || "";
const IG_GRAPH_HOST = Deno.env.get("IG_GRAPH_HOST") || "https://graph.instagram.com";
const BUILD = "instagram-progress-v1";

const BASE_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization,apikey,content-type",
};

type PublicationKey = "dh" | "prajavani";
type InstagramTargetKey = PublicationKey | "testing";

type InstagramRuntimeConfig = {
  accountId: string;
  accessToken: string;
  publication: PublicationKey;
  target: InstagramTargetKey;
};

type InstagramMediaItem = {
  type: "image" | "video";
  url: string;
};

type InstagramStepError = Error & {
  source?: string;
  details?: Record<string, unknown>;
};

type PublishingLimitInfo = {
  quotaUsage: number | null;
  quotaTotal: number | null;
  quotaDuration: number | null;
};

type InstagramProgressEvent = {
  phase: string;
  message: string;
  detail?: string | null;
  percent?: number | null;
  statusCode?: string | null;
  attempt?: number | null;
  maxAttempts?: number | null;
};

type InstagramProgressWriter = {
  emitProgress: (event: InstagramProgressEvent) => void;
  emitResult: (body: Record<string, unknown>) => void;
  emitError: (body: Record<string, unknown>) => void;
};

function jsonResponse(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...BASE_HEADERS,
    },
  });
}

function streamResponse(stream: ReadableStream<Uint8Array>) {
  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
      ...BASE_HEADERS,
    },
  });
}

function createProgressWriter(): InstagramProgressWriter & { stream: ReadableStream<Uint8Array> } {
  const encoder = new TextEncoder();
  let controller: ReadableStreamDefaultController<Uint8Array> | null = null;
  let closed = false;

  const stream = new ReadableStream<Uint8Array>({
    start(nextController) {
      controller = nextController;
    },
    cancel() {
      closed = true;
      controller = null;
    },
  });

  const push = (payload: Record<string, unknown>) => {
    if (closed || !controller) return;
    controller.enqueue(encoder.encode(`${JSON.stringify(payload)}\n`));
  };

  const close = () => {
    if (closed || !controller) return;
    closed = true;
    controller.close();
    controller = null;
  };

  return {
    stream,
    emitProgress(event) {
      push({ type: "progress", progress: event });
    },
    emitResult(body) {
      push({ type: "result", result: body });
      close();
    },
    emitError(body) {
      push({ type: "error", error: body });
      close();
    },
  };
}

function debugLog(event: string, details: Record<string, unknown> = {}) {
  console.log(JSON.stringify({ scope: "instagram-post", event, ...details }));
}

function normalizeProgressPercent(value: number | null | undefined) {
  if (!Number.isFinite(value)) return null;
  return Math.max(0, Math.min(100, Math.round(Number(value))));
}

function makeStepError(
  source: string,
  message: string,
  details: Record<string, unknown> = {}
): InstagramStepError {
  const error = new Error(message) as InstagramStepError;
  error.source = source;
  error.details = details;
  return error;
}

function summarizeInstagramError(data: any) {
  const error = data?.error || {};
  return {
    message: error?.message || null,
    type: error?.type || null,
    code: error?.code ?? null,
    error_subcode: error?.error_subcode ?? null,
    error_user_title: error?.error_user_title || null,
    error_user_msg: error?.error_user_msg || null,
    is_transient: error?.is_transient ?? null,
    fbtrace_id: error?.fbtrace_id || null,
  };
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function coerceNumber(value: unknown): number | null {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function normalizePublishingLimitInfo(data: any): PublishingLimitInfo | null {
  const root = Array.isArray(data?.data) && data.data[0]
    ? data.data[0]
    : data && typeof data === "object"
      ? data
      : null;
  if (!root) return null;

  const quotaUsage = coerceNumber(root?.quota_usage);
  const quotaTotal = coerceNumber(root?.config?.quota_total);
  const quotaDuration = coerceNumber(root?.config?.quota_duration);

  if (quotaUsage === null && quotaTotal === null && quotaDuration === null) {
    return null;
  }

  return {
    quotaUsage,
    quotaTotal,
    quotaDuration,
  };
}

function formatQuotaWindow(limit: PublishingLimitInfo | null) {
  const seconds = limit?.quotaDuration ?? null;
  if (!seconds || seconds <= 0) return "24-hour rolling window";
  const hours = seconds / 3600;
  if (Number.isInteger(hours)) {
    return `${hours}-hour rolling window`;
  }
  return `${hours.toFixed(1)}-hour rolling window`;
}

function buildPublishingLimitMessage(limit: PublishingLimitInfo | null) {
  const usage = limit?.quotaUsage;
  const total = limit?.quotaTotal;
  const windowLabel = formatQuotaWindow(limit);
  if (usage !== null && total !== null) {
    return `Instagram content publishing limit reached for this account (${usage}/${total} posts in the ${windowLabel}). Wait for older posts to age out, then try again.`;
  }
  return "Instagram content publishing limit reached for this account. Wait and try again later.";
}

function isTooManyActionsMessage(message: string) {
  const text = String(message || "").toLowerCase();
  return text.includes("too many actions") ||
    text.includes("temporarily blocked") ||
    text.includes("try again later");
}

function buildTooManyActionsMessage(limit: PublishingLimitInfo | null) {
  const usage = limit?.quotaUsage;
  const total = limit?.quotaTotal;
  const windowLabel = formatQuotaWindow(limit);
  if (usage !== null && total !== null) {
    return `Instagram temporarily blocked this account for too many automated actions. Current API publishing usage is ${usage}/${total} posts in the ${windowLabel}. Wait before retrying and avoid repeated rapid test posts.`;
  }
  return "Instagram temporarily blocked this account for too many automated actions. Wait before retrying and avoid repeated rapid test posts.";
}

function getPublishingLimitFromError(error: InstagramStepError) {
  const raw = error?.details?.publishingLimit as Record<string, unknown> | undefined;
  if (!raw || typeof raw !== "object") return null;
  return {
    quotaUsage: coerceNumber(raw?.quotaUsage),
    quotaTotal: coerceNumber(raw?.quotaTotal),
    quotaDuration: coerceNumber(raw?.quotaDuration),
  } as PublishingLimitInfo;
}

function getFriendlyInstagramErrorMessage(
  error: InstagramStepError,
  limit: PublishingLimitInfo | null
) {
  const instagram = error?.details?.instagram as Record<string, unknown> | undefined;
  const message = String(
    instagram?.error_user_msg ||
      instagram?.message ||
      error?.message ||
      "Instagram publish failed"
  );
  if (
    typeof limit?.quotaUsage === "number" &&
    typeof limit?.quotaTotal === "number" &&
    limit.quotaUsage >= limit.quotaTotal
  ) {
    return buildPublishingLimitMessage(limit);
  }
  if (isTooManyActionsMessage(message)) {
    return buildTooManyActionsMessage(limit);
  }
  return message;
}

function getPublicationKey(publication: unknown): PublicationKey {
  return String(publication || "dh").toLowerCase() === "prajavani" ? "prajavani" : "dh";
}

function getPublicationSecretSuffix(publication: PublicationKey) {
  return publication === "prajavani" ? "PRAJAVANI" : "DH";
}

function getInstagramTargetKey(target: unknown, publication: unknown): InstagramTargetKey {
  return String(target || "").toLowerCase() === "testing"
    ? "testing"
    : getPublicationKey(publication);
}

function resolveRuntimeConfig(target: unknown, publication: unknown): InstagramRuntimeConfig {
  const pub = getPublicationKey(publication);
  const resolvedTarget = getInstagramTargetKey(target, pub);

  if (resolvedTarget === "testing") {
    const accountId = IG_ACCOUNT_ID;
    const accessToken = IG_ACCESS_TOKEN;

    if (!accountId) {
      throw new Error('Missing testing Instagram account id. Set IG_ACCOUNT_ID.');
    }
    if (!accessToken) {
      throw new Error('Missing testing Instagram access token. Set IG_ACCESS_TOKEN.');
    }

    return {
      accountId,
      accessToken,
      publication: pub,
      target: resolvedTarget,
    };
  }

  const suffix = getPublicationSecretSuffix(pub);
  const accountId = Deno.env.get(`IG_ACCOUNT_ID_${suffix}`) || "";
  const accessToken = Deno.env.get(`IG_ACCESS_TOKEN_${suffix}`) || "";

  if (!accountId) {
    throw new Error(
      `Missing Instagram account id for publication "${pub}". Set IG_ACCOUNT_ID_${suffix}.`
    );
  }
  if (!accessToken) {
    throw new Error(
      `Missing Instagram access token for publication "${pub}". Set IG_ACCESS_TOKEN_${suffix}.`
    );
  }

  return {
    accountId,
    accessToken,
    publication: pub,
    target: resolvedTarget,
  };
}

function graphUrl(path: string) {
  return `${IG_GRAPH_HOST}/${IG_API_VERSION}/${path}`;
}

async function fetchPublishingLimit(config: InstagramRuntimeConfig) {
  const params = new URLSearchParams();
  params.set("fields", "config,quota_usage");
  params.set("access_token", config.accessToken);

  const response = await fetch(
    `${graphUrl(`${config.accountId}/content_publishing_limit`)}?${params.toString()}`,
    { method: "GET" }
  );
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    debugLog("instagram-api-error", {
      source: "content_publishing_limit",
      status: response.status,
      error: summarizeInstagramError(data),
    });
    throw makeStepError(
      "content_publishing_limit",
      data?.error?.message || "Failed to check Instagram publishing limit",
      {
        status: response.status,
        instagram: summarizeInstagramError(data),
      }
    );
  }

  const limit = normalizePublishingLimitInfo(data);
  debugLog("instagram-api-success", {
    source: "content_publishing_limit",
    status: response.status,
    quotaUsage: limit?.quotaUsage ?? null,
    quotaTotal: limit?.quotaTotal ?? null,
    quotaDuration: limit?.quotaDuration ?? null,
  });
  return limit;
}

function ensurePublishingQuotaAvailable(limit: PublishingLimitInfo | null) {
  if (
    typeof limit?.quotaUsage === "number" &&
    typeof limit?.quotaTotal === "number" &&
    limit.quotaUsage >= limit.quotaTotal
  ) {
    throw makeStepError("content_publishing_limit", buildPublishingLimitMessage(limit), {
      quotaUsage: limit.quotaUsage,
      quotaTotal: limit.quotaTotal,
      quotaDuration: limit.quotaDuration,
    });
  }
}

async function createMediaContainer(
  config: InstagramRuntimeConfig,
  imageUrl: string,
  caption: string,
  isCarouselItem = false
) {
  const params = new URLSearchParams();
  params.set("image_url", imageUrl);
  if (caption) params.set("caption", caption);
  if (isCarouselItem) params.set("is_carousel_item", "true");
  params.set("access_token", config.accessToken);

  const response = await fetch(
    graphUrl(`${config.accountId}/media`),
    {
      method: "POST",
      body: params,
    }
  );
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const msg = data?.error?.message || "Failed to create media container";
    debugLog("instagram-api-error", {
      source: "create_image_container",
      status: response.status,
      imageUrl,
      error: summarizeInstagramError(data),
    });
    throw makeStepError("create_image_container", msg, {
      status: response.status,
      imageUrl,
      instagram: summarizeInstagramError(data),
    });
  }
  debugLog("instagram-api-success", {
    source: "create_image_container",
    status: response.status,
    imageUrl,
    containerId: data?.id || null,
  });
  return data?.id as string;
}

async function createVideoContainer(
  config: InstagramRuntimeConfig,
  videoUrl: string,
  caption: string,
  isCarouselItem = false
) {
  const params = new URLSearchParams();
  params.set("video_url", videoUrl);
  if (caption) params.set("caption", caption);
  if (isCarouselItem) params.set("is_carousel_item", "true");
  params.set("media_type", "VIDEO");
  params.set("access_token", config.accessToken);

  const response = await fetch(
    graphUrl(`${config.accountId}/media`),
    {
      method: "POST",
      body: params,
    }
  );
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const msg = data?.error?.message || "Failed to create video container";
    debugLog("instagram-api-error", {
      source: "create_video_container",
      status: response.status,
      videoUrl,
      error: summarizeInstagramError(data),
    });
    throw makeStepError("create_video_container", msg, {
      status: response.status,
      videoUrl,
      instagram: summarizeInstagramError(data),
    });
  }
  debugLog("instagram-api-success", {
    source: "create_video_container",
    status: response.status,
    videoUrl,
    containerId: data?.id || null,
  });
  return data?.id as string;
}

async function waitForContainerReady(
  config: InstagramRuntimeConfig,
  creationId: string,
  options: {
    progress?: InstagramProgressWriter | null;
    pendingMessage?: string;
    detailPrefix?: string;
    percentStart?: number;
    percentEnd?: number;
  } = {}
) {
  const maxAttempts = 5;
  const delayMs = 60_000;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const params = new URLSearchParams();
    params.set("fields", "status_code,status");
    params.set("access_token", config.accessToken);

    const response = await fetch(
      `${graphUrl(creationId)}?${params.toString()}`,
      { method: "GET" }
    );
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const msg = data?.error?.message || "Failed to check media container status";
      debugLog("instagram-api-error", {
        source: "wait_container_ready",
        status: response.status,
        creationId,
        attempt: attempt + 1,
        error: summarizeInstagramError(data),
      });
      throw makeStepError("wait_container_ready", msg, {
        status: response.status,
        creationId,
        attempt: attempt + 1,
        instagram: summarizeInstagramError(data),
      });
    }

    const statusCode = String(data?.status_code || "").toUpperCase();
    debugLog("container-status", {
      source: "wait_container_ready",
      creationId,
      attempt: attempt + 1,
      statusCode,
      status: data?.status || null,
    });
    const progressPercent =
      normalizeProgressPercent(
        (options.percentStart ?? 66) +
          (((attempt + 1) / maxAttempts) * ((options.percentEnd ?? 90) - (options.percentStart ?? 66)))
      ) ?? undefined;
    const detailParts = [];
    if (options.detailPrefix) detailParts.push(String(options.detailPrefix));
    detailParts.push(`Attempt ${attempt + 1} of ${maxAttempts}`);
    detailParts.push(`Instagram status: ${statusCode || "PENDING"}`);
    options.progress?.emitProgress({
      phase: "waiting_for_processing",
      message: options.pendingMessage || "Waiting for Instagram processing...",
      detail: detailParts.join(" - "),
      percent: progressPercent,
      statusCode: statusCode || null,
      attempt: attempt + 1,
      maxAttempts,
    });
    if (statusCode === "FINISHED" || statusCode === "PUBLISHED") {
      return;
    }
    if (statusCode === "ERROR" || statusCode === "EXPIRED") {
      throw makeStepError(
        "wait_container_ready",
        `Instagram video processing failed with status ${statusCode}`,
        {
          creationId,
          attempt: attempt + 1,
          statusCode,
          status: data?.status || null,
        }
      );
    }

    if (attempt < maxAttempts - 1) {
      await sleep(delayMs);
    }
  }

  throw makeStepError("wait_container_ready", "Instagram video processing timed out", {
    creationId,
    maxAttempts,
    delayMs,
  });
}

async function publishContainer(config: InstagramRuntimeConfig, creationId: string) {
  const params = new URLSearchParams();
  params.set("creation_id", creationId);
  params.set("access_token", config.accessToken);

  const response = await fetch(
    graphUrl(`${config.accountId}/media_publish`),
    {
      method: "POST",
      body: params,
    }
  );
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const msg = data?.error?.message || "Failed to publish media";
    debugLog("instagram-api-error", {
      source: "publish_container",
      status: response.status,
      creationId,
      error: summarizeInstagramError(data),
    });
    throw makeStepError("publish_container", msg, {
      status: response.status,
      creationId,
      instagram: summarizeInstagramError(data),
    });
  }
  debugLog("instagram-api-success", {
    source: "publish_container",
    status: response.status,
    creationId,
    mediaId: data?.id || null,
  });
  return data?.id as string;
}

async function createCarousel(
  config: InstagramRuntimeConfig,
  mediaItems: InstagramMediaItem[],
  caption: string,
  options: {
    progress?: InstagramProgressWriter | null;
  } = {}
) {
  const children: string[] = [];
  const totalItems = mediaItems.length;
  const childPercentStart = 42;
  const childPercentRange = 28;
  for (let index = 0; index < mediaItems.length; index += 1) {
    const item = mediaItems[index];
    const itemLabel = `Item ${index + 1} of ${totalItems}`;
    const itemPercentBase = childPercentStart + (index / Math.max(1, totalItems)) * childPercentRange;
    options.progress?.emitProgress({
      phase: "creating_media_container",
      message: totalItems > 1
        ? `Creating Instagram ${item.type} container ${index + 1}/${totalItems}...`
        : "Creating Instagram media container...",
      detail: `${itemLabel} - ${item.type === "video" ? "Video item" : "Image item"}`,
      percent: normalizeProgressPercent(itemPercentBase),
    });
    let childId = "";
    if (item.type === "video") {
      childId = await createVideoContainer(config, item.url, "", true);
      await waitForContainerReady(config, childId, {
        progress: options.progress,
        pendingMessage: `Waiting for Instagram to process ${itemLabel.toLowerCase()}...`,
        detailPrefix: itemLabel,
        percentStart: itemPercentBase + 4,
        percentEnd: itemPercentBase + Math.max(10, childPercentRange / Math.max(1, totalItems)),
      });
    } else {
      childId = await createMediaContainer(config, item.url, "", true);
    }
    children.push(childId);
  }
  debugLog("carousel-children-ready", {
    childCount: children.length,
    children,
  });
  options.progress?.emitProgress({
    phase: "carousel_children_ready",
    message: "Instagram carousel items ready.",
    detail: `${children.length} item${children.length === 1 ? "" : "s"} prepared`,
    percent: 74,
  });

  const params = new URLSearchParams();
  params.set("media_type", "CAROUSEL");
  params.set("children", children.join(","));
  if (caption) params.set("caption", caption);
  params.set("access_token", config.accessToken);

  options.progress?.emitProgress({
    phase: "creating_carousel_container",
    message: "Creating Instagram carousel container...",
    detail: `${children.length} child container${children.length === 1 ? "" : "s"} attached`,
    percent: 82,
  });

  const response = await fetch(
    graphUrl(`${config.accountId}/media`),
    {
      method: "POST",
      body: params,
    }
  );
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const msg = data?.error?.message || "Failed to create carousel container";
    debugLog("instagram-api-error", {
      source: "create_carousel_container",
      status: response.status,
      childCount: children.length,
      error: summarizeInstagramError(data),
    });
    throw makeStepError("create_carousel_container", msg, {
      status: response.status,
      childCount: children.length,
      instagram: summarizeInstagramError(data),
    });
  }
  debugLog("instagram-api-success", {
    source: "create_carousel_container",
    status: response.status,
    childCount: children.length,
    containerId: data?.id || null,
  });
  return data?.id as string;
}

function clampImageList(imageUrls: string[]) {
  if (imageUrls.length > 10) return imageUrls.slice(0, 10);
  return imageUrls;
}

function normalizeMediaItems(body: Record<string, unknown>) {
  const directItems = Array.isArray(body?.mediaItems) ? body.mediaItems : [];
  const normalized = directItems
    .map((item) => {
      const type = String(item?.type || "").toLowerCase() === "video" ? "video" : "image";
      const url = String(item?.url || "").trim();
      if (!url) return null;
      return { type, url } as InstagramMediaItem;
    })
    .filter(Boolean) as InstagramMediaItem[];

  if (normalized.length) {
    return normalized.slice(0, 10);
  }

  const imageUrls = Array.isArray(body?.imageUrls) ? body.imageUrls : [];
  return clampImageList(
    imageUrls.map((url) => String(url || "").trim()).filter(Boolean)
  ).map((url) => ({ type: "image", url } as InstagramMediaItem));
}

async function executeInstagramPost(
  body: Record<string, unknown>,
  options: { progress?: InstagramProgressWriter | null } = {}
) {
  let publishingLimit: PublishingLimitInfo | null = null;
  const mediaItems = normalizeMediaItems(body);
  const caption = typeof body?.caption === "string" ? body.caption : "";
  const runtimeConfig = resolveRuntimeConfig(body?.target, body?.publication);
  const resolveOnly = body?.resolveOnly === true;
  const progress = options.progress || null;

  debugLog("request-start", {
    build: BUILD,
    resolveOnly,
    publication: runtimeConfig.publication,
    target: runtimeConfig.target,
    mediaCount: mediaItems.length,
    mediaTypes: mediaItems.map((item) => item.type),
  });

  if (resolveOnly) {
    return {
      success: true,
      build: BUILD,
      accountId: runtimeConfig.accountId,
      publication: runtimeConfig.publication,
      target: runtimeConfig.target,
    };
  }

  try {
    if (mediaItems.length === 0) {
      throw makeStepError("request_validation", "No mediaItems provided");
    }

    progress?.emitProgress({
      phase: "request_received",
      message: "Instagram request received.",
      detail: `${mediaItems.length} media item${mediaItems.length === 1 ? "" : "s"} queued for publish`,
      percent: 28,
    });

    progress?.emitProgress({
      phase: "checking_publish_limit",
      message: "Checking Instagram publishing limits...",
      detail: "Validating account publish quota before creating containers",
      percent: 32,
    });

    try {
      publishingLimit = await fetchPublishingLimit(runtimeConfig);
    } catch (error) {
      const limitError = error as InstagramStepError;
      debugLog("publishing-limit-check-skipped", {
        source: limitError?.source || "content_publishing_limit",
        message: limitError?.message || String(error),
        details: limitError?.details || null,
      });
      publishingLimit = null;
    }
    ensurePublishingQuotaAvailable(publishingLimit);

    const limited = mediaItems;
    let mediaId = "";

    if (limited.length === 1) {
      const item = limited[0];
      debugLog("single-media-flow", {
        build: BUILD,
        itemType: item.type,
        url: item.url,
      });
      progress?.emitProgress({
        phase: "creating_media_container",
        message: item.type === "video"
          ? "Creating Instagram video container..."
          : "Creating Instagram image container...",
        detail: item.type === "video"
          ? "Sending video metadata to Instagram"
          : "Sending image metadata to Instagram",
        percent: 46,
      });
      const containerId = item.type === "video"
        ? await createVideoContainer(runtimeConfig, item.url, caption, false)
        : await createMediaContainer(runtimeConfig, item.url, caption, false);
      if (item.type === "video") {
        await waitForContainerReady(runtimeConfig, containerId, {
          progress,
          pendingMessage: "Waiting for Instagram to process the video...",
          detailPrefix: "Single video post",
          percentStart: 58,
          percentEnd: 86,
        });
      } else {
        progress?.emitProgress({
          phase: "media_container_ready",
          message: "Instagram media container ready.",
          detail: "Image container accepted by Instagram",
          percent: 74,
        });
      }
      progress?.emitProgress({
        phase: "publishing_media",
        message: "Publishing to Instagram...",
        detail: "Sending final publish request",
        percent: 92,
      });
      mediaId = await publishContainer(runtimeConfig, containerId);
    } else {
      debugLog("carousel-flow", {
        build: BUILD,
        mediaCount: limited.length,
        mediaTypes: limited.map((item) => item.type),
      });
      progress?.emitProgress({
        phase: "preparing_carousel",
        message: "Preparing Instagram carousel...",
        detail: `${limited.length} items will be attached to one carousel post`,
        percent: 38,
      });
      const containerId = await createCarousel(runtimeConfig, limited, caption, {
        progress,
      });
      debugLog("carousel-parent-created", {
        build: BUILD,
        containerId,
      });
      progress?.emitProgress({
        phase: "carousel_container_ready",
        message: "Instagram carousel container created.",
        detail: "Waiting for Instagram to finish processing the parent carousel",
        percent: 86,
      });
      await waitForContainerReady(runtimeConfig, containerId, {
        progress,
        pendingMessage: "Waiting for Instagram to process the carousel...",
        detailPrefix: "Carousel parent",
        percentStart: 86,
        percentEnd: 94,
      });
      progress?.emitProgress({
        phase: "publishing_media",
        message: "Publishing carousel to Instagram...",
        detail: "Sending final carousel publish request",
        percent: 96,
      });
      mediaId = await publishContainer(runtimeConfig, containerId);
    }

    progress?.emitProgress({
      phase: "completed",
      message: "Instagram post published.",
      detail: `Media ID ${mediaId}`,
      percent: 100,
    });

    return {
      success: true,
      build: BUILD,
      mediaId,
      accountId: runtimeConfig.accountId,
      publication: runtimeConfig.publication,
      target: runtimeConfig.target,
    };
  } catch (error) {
    if (publishingLimit) {
      const stepError = error as InstagramStepError;
      stepError.details = {
        ...(stepError?.details || {}),
        publishingLimit,
      };
    }
    throw error;
  }
}

Deno.serve(async (req) => {
  console.log("instagram-post invoked");
  if (req.method === "OPTIONS") {
    return jsonResponse(200, { ok: true });
  }

  const body = await req.json().catch(() => ({}));
  const streamProgress = body?.streamProgress === true;

  if (streamProgress) {
    const writer = createProgressWriter();
    (async () => {
      try {
        const result = await executeInstagramPost(body, { progress: writer });
        writer.emitResult(result);
      } catch (error) {
        const stepError = error as InstagramStepError;
        const friendlyMessage = getFriendlyInstagramErrorMessage(
          stepError,
          getPublishingLimitFromError(stepError)
        );
        debugLog("request-error", {
          source: stepError?.source || "unknown",
          message: friendlyMessage,
          rawMessage: stepError?.message || String(error),
          details: stepError?.details || null,
        });
        writer.emitError({
          error: friendlyMessage,
          source: stepError?.source || "unknown",
          details: stepError?.details || null,
          build: BUILD,
        });
      }
    })();
    return streamResponse(writer.stream);
  }

  try {
    const result = await executeInstagramPost(body);
    return jsonResponse(200, result);
  } catch (error) {
    const stepError = error as InstagramStepError;
    const friendlyMessage = getFriendlyInstagramErrorMessage(
      stepError,
      getPublishingLimitFromError(stepError)
    );
    debugLog("request-error", {
      source: stepError?.source || "unknown",
      message: friendlyMessage,
      rawMessage: stepError?.message || String(error),
      details: stepError?.details || null,
    });
    return jsonResponse(400, {
      error: friendlyMessage,
      source: stepError?.source || "unknown",
      details: stepError?.details || null,
      build: BUILD,
    });
  }
});
