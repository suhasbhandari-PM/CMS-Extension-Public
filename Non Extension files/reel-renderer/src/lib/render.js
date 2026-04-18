import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { getReelBucketName, getSupabaseAdminClient } from "./supabase.js";

const REMOTION_ENTRY = fileURLToPath(new URL("../remotion/index.jsx", import.meta.url));
const SERVICE_VERSION = "render-remotion-v1";
const RENDER_TIMEOUT_MS = Number(process.env.REEL_RENDER_TIMEOUT_MS || 300000);
let bundlePromise = null;

function logRenderEvent(event, details = {}) {
  console.log(JSON.stringify({
    scope: "reel-renderer",
    event,
    ...details,
  }));
}

function emitProgress(onProgress, patch = {}) {
  if (typeof onProgress !== "function") return;
  onProgress(patch);
}

function getBundleLocation() {
  if (!bundlePromise) {
    logRenderEvent("bundle-start");
    bundlePromise = bundle({
      entryPoint: REMOTION_ENTRY,
      onProgress: ({ progress }) => {
        if (typeof progress === "number") {
          logRenderEvent("bundle-progress", { progress });
        }
      },
    }).then((result) => {
      logRenderEvent("bundle-ready", { serveUrl: result });
      return result;
    });
  }
  return bundlePromise;
}

function buildOutputPath(job) {
  const createdAt = new Date(job.createdAt || Date.now());
  const yyyy = String(createdAt.getUTCFullYear());
  const mm = String(createdAt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(createdAt.getUTCDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}/${job.id}.mp4`;
}

async function uploadRenderedVideo(job, localFilePath) {
  const supabase = getSupabaseAdminClient();
  const bucket = getReelBucketName();
  const objectPath = buildOutputPath(job);
  logRenderEvent("upload-start", {
    jobId: job.id,
    bucket,
    objectPath,
  });
  const buffer = await readFile(localFilePath);
  const { error } = await supabase.storage.from(bucket).upload(objectPath, buffer, {
    cacheControl: "3600",
    contentType: "video/mp4",
    upsert: true,
  });

  if (error) {
    throw new Error(`Failed to upload rendered MP4: ${error.message}`);
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(objectPath);
  logRenderEvent("upload-done", {
    jobId: job.id,
    bucket,
    objectPath,
    outputUrl: data.publicUrl,
  });
  return {
    outputPath: objectPath,
    outputUrl: data.publicUrl,
  };
}

export async function renderReelJob(job, options = {}) {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), "cms-reel-render-"));
  const outputLocation = path.join(tempDir, `${job.id}.mp4`);
  const onProgress = options?.onProgress;

  try {
    emitProgress(onProgress, {
      stage: "bundling",
      message: "Bundling Remotion project",
      percent: 5,
    });
    logRenderEvent("job-start", {
      jobId: job.id,
      publication: job.publication,
      sceneCount: Array.isArray(job.payload?.scenes) ? job.payload.scenes.length : 0,
      tempDir,
      outputLocation,
    });
    const serveUrl = await getBundleLocation();
    const inputProps = job.payload;
    emitProgress(onProgress, {
      stage: "composition",
      message: "Preparing composition",
      percent: 20,
    });
    logRenderEvent("select-composition-start", {
      jobId: job.id,
      compositionId: "ReelComposition",
    });
    const composition = await selectComposition({
      serveUrl,
      id: "ReelComposition",
      inputProps,
    });
    logRenderEvent("select-composition-done", {
      jobId: job.id,
      compositionId: composition.id,
      durationInFrames: composition.durationInFrames,
      fps: composition.fps,
      width: composition.width,
      height: composition.height,
    });

    logRenderEvent("render-start", {
      jobId: job.id,
      outputLocation,
    });
    emitProgress(onProgress, {
      stage: "rendering",
      message: "Rendering video",
      percent: 28,
    });
    const renderPromise = renderMedia({
      serveUrl,
      composition,
      codec: "h264",
      outputLocation,
      inputProps,
      concurrency: 1,
      onProgress: (progress) => {
        const renderPercent = Number.isFinite(progress?.progress)
          ? Math.max(28, Math.min(92, Math.round(28 + progress.progress * 64)))
          : 28;
        emitProgress(onProgress, {
          stage: "rendering",
          message: `Rendering video ${Math.round((progress?.progress || 0) * 100)}%`,
          percent: renderPercent,
          render: {
            renderedFrames: progress?.renderedFrames ?? 0,
            encodedFrames: progress?.encodedFrames ?? 0,
            stitchStage: progress?.stitchStage || "encoding",
            progress: progress?.progress ?? 0,
          },
        });
      },
      chromiumOptions: {
        gl: "swiftshader",
      },
    });
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => {
        reject(new Error(`Render timed out after ${RENDER_TIMEOUT_MS}ms`));
      }, RENDER_TIMEOUT_MS);
    });
    await Promise.race([renderPromise, timeoutPromise]);
    logRenderEvent("render-done", {
      jobId: job.id,
      outputLocation,
    });
    emitProgress(onProgress, {
      stage: "uploading",
      message: "Uploading rendered MP4",
      percent: 94,
    });

    const upload = await uploadRenderedVideo(job, outputLocation);
    logRenderEvent("job-completed", {
      jobId: job.id,
      outputUrl: upload.outputUrl,
      renderVersion: SERVICE_VERSION,
    });
    emitProgress(onProgress, {
      stage: "completed",
      message: "Render completed",
      percent: 100,
    });
    return {
      ...upload,
      renderVersion: SERVICE_VERSION,
    };
  } catch (error) {
    emitProgress(onProgress, {
      stage: "failed",
      message: error?.message || String(error),
      percent: 100,
    });
    logRenderEvent("job-failed", {
      jobId: job.id,
      message: error?.message || String(error),
      stack: error?.stack || null,
    });
    throw error;
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
}
