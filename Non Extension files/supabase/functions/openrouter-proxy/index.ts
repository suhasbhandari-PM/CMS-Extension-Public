const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";
const DEFAULT_MODEL = "openai/gpt-4o";
const OPENROUTER_API_KEY = Deno.env.get("OPENROUTER_API_KEY") || "";
const OPENROUTER_API_KEY_DH = Deno.env.get("OPENROUTER_API_KEY_DH") || "";
const OPENROUTER_API_KEY_PV = Deno.env.get("OPENROUTER_API_KEY_PV") || "";
const OPENROUTER_API_KEY_SEO = Deno.env.get("OPENROUTER_API_KEY_SEO") || "";
const OPENROUTER_API_KEY_SEO_DH = Deno.env.get("OPENROUTER_API_KEY_SEO_DH") || "";
const OPENROUTER_API_KEY_SEO_PV = Deno.env.get("OPENROUTER_API_KEY_SEO_PV") || "";
const OPENROUTER_API_KEY_INFOGRAPHIC = Deno.env.get("OPENROUTER_API_KEY_INFOGRAPHIC") || "";
const OPENROUTER_API_KEY_INFOGRAPHIC_DH =
  Deno.env.get("OPENROUTER_API_KEY_INFOGRAPHIC_DH") || "";
const OPENROUTER_API_KEY_INFOGRAPHIC_PV =
  Deno.env.get("OPENROUTER_API_KEY_INFOGRAPHIC_PV") || "";

const ALLOWED_ORIGINS = (Deno.env.get("ALLOWED_ORIGINS") || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

function buildCorsHeaders(origin: string) {
  const allowOrigin =
    ALLOWED_ORIGINS.length === 0
      ? "*"
      : ALLOWED_ORIGINS.includes(origin)
        ? origin
        : ALLOWED_ORIGINS[0];

  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Headers": "authorization,apikey,content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };
}

function jsonResponse(status: number, body: Record<string, unknown>, origin: string) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...buildCorsHeaders(origin),
    },
  });
}

function errorResponse(
  status: number,
  message: string,
  origin: string,
  extra?: Record<string, unknown>,
) {
  return jsonResponse(status, { error: message, ...(extra || {}) }, origin);
}

function normalizePublication(publication: string) {
  const pub = (publication || "").toLowerCase();
  if (pub === "prajavani" || pub === "pv") return "pv";
  if (pub === "dh" || pub === "deccanherald") return "dh";
  return "";
}

function normalizeFeature(feature: string) {
  const value = (feature || "").toLowerCase();
  if (value === "seo") return "seo";
  if (value.includes("infographic")) return "infographic";
  return "";
}

function resolveApiKey(publication: string, feature: string) {
  const pub = normalizePublication(publication);
  const feat = normalizeFeature(feature);

  if (feat === "seo") {
    if (pub === "pv") return OPENROUTER_API_KEY_SEO_PV || OPENROUTER_API_KEY_SEO;
    if (pub === "dh") return OPENROUTER_API_KEY_SEO_DH || OPENROUTER_API_KEY_SEO;
  }

  if (feat === "infographic") {
    if (pub === "pv") {
      return OPENROUTER_API_KEY_INFOGRAPHIC_PV || OPENROUTER_API_KEY_INFOGRAPHIC;
    }
    if (pub === "dh") {
      return OPENROUTER_API_KEY_INFOGRAPHIC_DH || OPENROUTER_API_KEY_INFOGRAPHIC;
    }
  }

  if (pub === "pv") {
    return OPENROUTER_API_KEY_PV || OPENROUTER_API_KEY;
  }
  if (pub === "dh") {
    return OPENROUTER_API_KEY_DH || OPENROUTER_API_KEY;
  }
  return OPENROUTER_API_KEY;
}

Deno.serve(async (req) => {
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

  if (req.method !== "POST") {
    return errorResponse(405, "Method not allowed", origin);
  }

  if (ALLOWED_ORIGINS.length > 0 && origin && !ALLOWED_ORIGINS.includes(origin)) {
    return errorResponse(403, "Origin not allowed", origin);
  }

  const body = await req.json().catch(() => ({}));
  const messages = Array.isArray(body?.messages) ? body.messages : null;
  if (!messages || messages.length === 0) {
    return errorResponse(400, "Missing messages array", origin);
  }

  const apiKey = resolveApiKey(
    typeof body?.publication === "string" ? body.publication : "",
    typeof body?.feature === "string" ? body.feature : "",
  );
  if (!apiKey) {
    return errorResponse(
      500,
      "Missing OpenRouter API key (set OPENROUTER_API_KEY or per-feature/per-publication keys)",
      origin,
    );
  }

  const model =
    typeof body?.model === "string" && body.model.trim()
      ? body.model.trim()
      : DEFAULT_MODEL;

  const payload: Record<string, unknown> = { model, messages };
  const optionalKeys = [
    "temperature",
    "top_p",
    "max_tokens",
    "response_format",
    "frequency_penalty",
    "presence_penalty",
    "seed",
  ];
  for (const key of optionalKeys) {
    if (body?.[key] !== undefined) {
      payload[key] = body[key];
    }
  }

  const headers: Record<string, string> = {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
  };

  const referer = typeof body?.referer === "string" ? body.referer.trim() : "";
  if (referer) {
    headers["HTTP-Referer"] = referer;
    headers["Referer"] = referer;
  }

  const title = typeof body?.title === "string" ? body.title.trim() : "";
  if (title) {
    headers["X-Title"] = title;
  }

  const response = await fetch(OPENROUTER_API_URL, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const msg =
      data?.error?.message ||
      data?.error ||
      data?.message ||
      `OpenRouter error: ${response.status}`;
    return errorResponse(response.status, msg, origin, { details: data });
  }

  return jsonResponse(200, data, origin);
});
