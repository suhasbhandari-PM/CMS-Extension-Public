const SUPABASE_URL = Deno.env.get("IG_SUPABASE_URL") || "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("IG_SERVICE_ROLE_KEY") || "";
const TARGET_BUCKET = Deno.env.get("IG_BUCKET") || "instagram-temp";

type StorageEntry = {
  id?: string | null;
  name?: string | null;
  metadata?: Record<string, unknown> | null;
};

type BucketEntry = {
  id?: string | null;
  name?: string | null;
};

function jsonResponse(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "authorization,apikey,content-type",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
    },
  });
}

async function requireValidUser(req: Request) {
  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  if (!token) {
    throw new Error("Missing Authorization bearer token");
  }

  const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    method: "GET",
    headers: {
      apikey: SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(text || "Invalid JWT");
  }
}

async function listBuckets(): Promise<BucketEntry[]> {
  const response = await fetch(`${SUPABASE_URL}/storage/v1/bucket`, {
    method: "GET",
    headers: {
      apikey: SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
    },
  });
  const data = await response.json().catch(() => []);
  if (!response.ok) {
    const message = data?.message || response.statusText;
    throw new Error(message);
  }
  return Array.isArray(data) ? data : [];
}

async function listObjects(bucket: string, prefix: string): Promise<StorageEntry[]> {
  const response = await fetch(`${SUPABASE_URL}/storage/v1/object/list/${bucket}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ prefix, limit: 1000, offset: 0 }),
  });
  const data = await response.json().catch(() => []);
  if (!response.ok) {
    const message = data?.message || response.statusText;
    throw new Error(message);
  }
  return Array.isArray(data) ? data : [];
}

function getEntrySize(entry: StorageEntry) {
  const metadata = entry?.metadata || {};
  const rawSize =
    metadata?.size ??
    metadata?.contentLength ??
    metadata?.content_length ??
    metadata?.["Content-Length"] ??
    0;
  const numericSize = Number(rawSize);
  return Number.isFinite(numericSize) && numericSize > 0 ? numericSize : 0;
}

async function measureBucketUsage(bucket: string, prefix = ""): Promise<{ bytes: number; files: number }> {
  const entries = await listObjects(bucket, prefix);
  let bytes = 0;
  let files = 0;

  for (const entry of entries) {
    const name = String(entry?.name || "").trim();
    if (!name) continue;
    const nextPrefix = prefix ? `${prefix}/${name}` : name;
    if (entry?.id) {
      bytes += getEntrySize(entry);
      files += 1;
      continue;
    }
    const nested = await measureBucketUsage(bucket, nextPrefix);
    bytes += nested.bytes;
    files += nested.files;
  }

  return { bytes, files };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return jsonResponse(200, { ok: true });
  }

  if (req.method !== "GET") {
    return jsonResponse(405, { error: "Method not allowed" });
  }

  try {
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
    }

    await requireValidUser(req);

    const buckets = await listBuckets();
    let projectUsedBytes = 0;
    let projectFileCount = 0;
    let bucketUsedBytes = 0;
    let bucketFileCount = 0;

    for (const bucket of buckets) {
      const bucketId = String(bucket?.id || bucket?.name || "").trim();
      if (!bucketId) continue;
      const usage = await measureBucketUsage(bucketId);
      projectUsedBytes += usage.bytes;
      projectFileCount += usage.files;
      if (bucketId === TARGET_BUCKET) {
        bucketUsedBytes = usage.bytes;
        bucketFileCount = usage.files;
      }
    }

    return jsonResponse(200, {
      success: true,
      bucket: TARGET_BUCKET,
      bucketUsedBytes,
      bucketFileCount,
      projectUsedBytes,
      projectFileCount,
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    return jsonResponse(400, { error: error instanceof Error ? error.message : String(error) });
  }
});
