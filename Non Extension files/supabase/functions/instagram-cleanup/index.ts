// Supabase Edge Function: instagram-cleanup
// Supports:
// - scoped folder cleanup: { baseFolder: "YYYY-MM-DD/<runId>" }
// - manual full cleanup: { deleteAll: true }
// - scheduled retention cleanup: { deleteOlderThanHours: 24 }

const SUPABASE_URL = Deno.env.get("IG_SUPABASE_URL") || "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("IG_SERVICE_ROLE_KEY") || "";
const BUCKET = Deno.env.get("IG_BUCKET") || "instagram-temp";
const CRON_SECRET = Deno.env.get("IG_CLEANUP_SECRET") || "";

type StorageEntry = { name: string; id?: string | null };

function jsonResponse(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "authorization,apikey,content-type,x-cleanup-secret",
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

function hasValidCleanupSecret(req: Request) {
  if (!CRON_SECRET) return false;
  const headerSecret = req.headers.get("x-cleanup-secret") || "";
  const authHeader = req.headers.get("authorization") || "";
  const bearerSecret = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  return headerSecret === CRON_SECRET || bearerSecret === CRON_SECRET;
}

async function authorizeRequest(req: Request, body: Record<string, unknown>) {
  const wantsRetentionCleanup =
    Number.isFinite(Number(body?.deleteOlderThanHours)) &&
    Number(body?.deleteOlderThanHours) > 0;

  if (wantsRetentionCleanup && hasValidCleanupSecret(req)) {
    return "secret";
  }

  await requireValidUser(req);
  return "user";
}

async function listObjects(prefix: string) {
  const response = await fetch(
    `${SUPABASE_URL}/storage/v1/object/list/${BUCKET}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ prefix, limit: 1000, offset: 0 }),
    }
  );
  const data = await response.json().catch(() => []);
  if (!response.ok) {
    const msg = data?.message || response.statusText;
    throw new Error(msg);
  }
  return Array.isArray(data) ? data : [];
}

async function deleteObjects(paths: string[]) {
  const response = await fetch(
    `${SUPABASE_URL}/storage/v1/object/${BUCKET}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ prefixes: paths }),
    }
  );
  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(text || response.statusText);
  }
}

async function listAllFiles(prefix = ""): Promise<string[]> {
  const entries: StorageEntry[] = await listObjects(prefix);
  const files: string[] = [];

  for (const entry of entries) {
    const name = entry?.name;
    if (!name) continue;
    const nextPrefix = prefix ? `${prefix}/${name}` : name;
    if (entry.id) {
      files.push(nextPrefix);
    } else {
      const nested = await listAllFiles(nextPrefix);
      files.push(...nested);
    }
  }

  return files;
}

function normalizeFolderPrefix(value: unknown) {
  return String(value || "")
    .replace(/^\/+/, "")
    .replace(/\/+$/, "")
    .trim();
}

async function deletePaths(paths: string[]) {
  if (!paths.length) return 0;

  const chunkSize = 1000;
  for (let i = 0; i < paths.length; i += chunkSize) {
    const chunk = paths.slice(i, i + chunkSize);
    await deleteObjects(chunk);
  }

  return paths.length;
}

async function deleteAllFiles() {
  const files = await listAllFiles("");
  return { deleted: await deletePaths(files) };
}

async function deleteFolder(prefix: string) {
  const normalizedPrefix = normalizeFolderPrefix(prefix);
  if (!normalizedPrefix) {
    throw new Error("Missing baseFolder");
  }

  const files = await listAllFiles(normalizedPrefix);
  return {
    deleted: await deletePaths(files),
    foldersDeleted: files.length ? 1 : 0,
    scope: normalizedPrefix,
  };
}

function parseFolderTimestamp(folder: string) {
  const normalized = normalizeFolderPrefix(folder);
  const [, runId = ""] = normalized.split("/", 2);
  if (runId) {
    const runIdTimestamp = Number.parseInt(runId, 36);
    if (Number.isFinite(runIdTimestamp) && runIdTimestamp > 0) {
      return runIdTimestamp;
    }
  }

  const [datePart = ""] = normalized.split("/", 1);
  const dateTimestamp = Date.parse(`${datePart}T00:00:00.000Z`);
  return Number.isFinite(dateTimestamp) ? dateTimestamp : NaN;
}

function getFolderPrefixFromPath(path: string) {
  const parts = String(path || "").split("/").filter(Boolean);
  if (parts.length < 2) return "";
  return `${parts[0]}/${parts[1]}`;
}

async function deleteFoldersOlderThanHours(hours: number) {
  const thresholdMs = Math.max(1, hours) * 60 * 60 * 1000;
  const now = Date.now();
  const files = await listAllFiles("");
  const folders = new Map<string, string[]>();

  for (const file of files) {
    const folder = getFolderPrefixFromPath(file);
    if (!folder) continue;
    const existing = folders.get(folder) || [];
    existing.push(file);
    folders.set(folder, existing);
  }

  let deleted = 0;
  let foldersDeleted = 0;

  for (const [folder, folderFiles] of folders.entries()) {
    const createdAt = parseFolderTimestamp(folder);
    if (!Number.isFinite(createdAt)) continue;
    if (now - createdAt < thresholdMs) continue;
    deleted += await deletePaths(folderFiles);
    foldersDeleted += 1;
  }

  return { deleted, foldersDeleted };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return jsonResponse(200, { ok: true });
  }

  try {
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
    }

    const body = await req.json().catch(() => ({}));
    await authorizeRequest(req, body);

    const baseFolder = normalizeFolderPrefix(body?.baseFolder);
    const deleteAll = body?.deleteAll === true;
    const retentionHours = Number(body?.deleteOlderThanHours);

    if (baseFolder) {
      const result = await deleteFolder(baseFolder);
      return jsonResponse(200, { success: true, ...result });
    }

    if (deleteAll) {
      const result = await deleteAllFiles();
      return jsonResponse(200, {
        success: true,
        ...result,
        scope: "all",
      });
    }

    if (Number.isFinite(retentionHours) && retentionHours > 0) {
      const result = await deleteFoldersOlderThanHours(retentionHours);
      return jsonResponse(200, {
        success: true,
        ...result,
        scope: `older-than-${retentionHours}-hours`,
      });
    }

    return jsonResponse(400, {
      error:
        "Provide baseFolder, deleteAll=true, or deleteOlderThanHours for retention cleanup",
    });
  } catch (error) {
    return jsonResponse(400, { error: error?.message || String(error) });
  }
});
