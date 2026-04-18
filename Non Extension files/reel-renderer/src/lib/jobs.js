import { getReelBucketName, getReelJobsTableName, getSupabaseAdminClient } from "./supabase.js";
import { renderReelJob } from "./render.js";

const RENDER_JOB_PROGRESS = new Map();

function logJobEvent(event, details = {}) {
  console.log(JSON.stringify({
    scope: "reel-renderer",
    event,
    ...details,
  }));
}

function mapJobRow(row) {
  if (!row) return null;
  const progress = RENDER_JOB_PROGRESS.get(row.id) || null;
  return {
    id: row.id,
    userId: row.user_id,
    publication: row.publication,
    status: row.status,
    payload: row.payload,
    outputUrl: row.output_url,
    error: row.error,
    renderService: row.render_service,
    renderVersion: row.render_version,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    progress,
  };
}

function setJobProgress(jobId, patch = {}) {
  if (!jobId) return null;
  const existing = RENDER_JOB_PROGRESS.get(jobId) || {
    stage: "queued",
    message: "Queued",
    percent: 0,
  };
  const next = {
    ...existing,
    ...patch,
  };
  if (!Number.isFinite(next.percent)) {
    next.percent = existing.percent || 0;
  }
  next.percent = Math.max(0, Math.min(100, Math.round(next.percent)));
  RENDER_JOB_PROGRESS.set(jobId, next);
  return next;
}

function getJobDefaults(payload) {
  return {
    user_id: payload.userId || null,
    publication: payload.publication,
    status: "queued",
    payload,
    output_url: null,
    error: null,
    render_service: "render",
    render_version: payload?.requestMeta?.renderVersion || "render-remotion-v1",
  };
}

async function updateJob(jobId, patch) {
  const supabase = getSupabaseAdminClient();
  const table = getReelJobsTableName();
  const { data, error } = await supabase
    .from(table)
    .update(patch)
    .eq("id", jobId)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update render job: ${error.message}`);
  }
  return mapJobRow(data);
}

export async function createRenderJob(payload) {
  const supabase = getSupabaseAdminClient();
  const table = getReelJobsTableName();
  const { data, error } = await supabase
    .from(table)
    .insert(getJobDefaults(payload))
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create render job: ${error.message}`);
  }

  logJobEvent("job-row-created", {
    jobId: data.id,
    publication: data.publication,
    status: data.status,
  });
  setJobProgress(data.id, {
    stage: "queued",
    message: "Queued for rendering",
    percent: 0,
  });
  return mapJobRow(data);
}

export async function getRenderJob(jobId) {
  const supabase = getSupabaseAdminClient();
  const table = getReelJobsTableName();
  const { data, error } = await supabase
    .from(table)
    .select("id, user_id, publication, status, payload, output_url, error, render_service, render_version, created_at, updated_at")
    .eq("id", String(jobId || ""))
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to fetch render job: ${error.message}`);
  }
  return mapJobRow(data);
}

export async function startQueuedJob(jobId) {
  const job = await getRenderJob(jobId);
  if (!job) throw new Error("Job not found");

  logJobEvent("job-processing-start", {
    jobId,
    publication: job.publication,
  });
  setJobProgress(jobId, {
    stage: "preparing",
    message: "Preparing render job",
    percent: 2,
  });
  await updateJob(jobId, {
    status: "processing",
    error: null,
  });

  try {
    const renderResult = await renderReelJob(job, {
      onProgress: (progress) => {
        setJobProgress(jobId, progress);
      },
    });
    await updateJob(jobId, {
      status: "completed",
      output_url: renderResult.outputUrl,
      error: null,
      render_version: renderResult.renderVersion,
    });
    setJobProgress(jobId, {
      stage: "completed",
      message: "Render completed",
      percent: 100,
    });
    logJobEvent("job-row-completed", {
      jobId,
      outputUrl: renderResult.outputUrl,
      renderVersion: renderResult.renderVersion,
    });
  } catch (error) {
    await updateJob(jobId, {
      status: "failed",
      error: error?.message || `Render failed. Bucket "${getReelBucketName()}" is configured but the Remotion render pipeline returned no result.`,
    });
    setJobProgress(jobId, {
      stage: "failed",
      message: error?.message || "Render failed",
      percent: 100,
    });
    logJobEvent("job-row-failed", {
      jobId,
      message: error?.message || String(error),
    });
    throw error;
  }
}
