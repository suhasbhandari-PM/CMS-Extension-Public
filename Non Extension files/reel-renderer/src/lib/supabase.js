import { createClient } from "@supabase/supabase-js";

function requireEnv(name) {
  const value = String(process.env[name] || "").trim();
  if (!value) {
    throw new Error(`Missing ${name}`);
  }
  return value;
}

export function getSupabaseAdminClient() {
  return createClient(
    requireEnv("SUPABASE_URL"),
    requireEnv("SUPABASE_SERVICE_ROLE_KEY"),
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    },
  );
}

export function getReelJobsTableName() {
  return String(process.env.SUPABASE_REEL_JOBS_TABLE || "reel_render_jobs").trim();
}

export function getReelBucketName() {
  return String(process.env.SUPABASE_REEL_BUCKET || "reel-renders").trim();
}
