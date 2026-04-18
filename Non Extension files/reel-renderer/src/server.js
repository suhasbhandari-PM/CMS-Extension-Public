import dotenv from "dotenv";
import express from "express";
import { createRenderJob, getRenderJob, startQueuedJob } from "./lib/jobs.js";
import { reelRenderRequestSchema } from "./remotion/schema.js";

dotenv.config({ path: ".env.local" });
dotenv.config();

const app = express();
const port = Number(process.env.PORT || 3000);
const sharedSecret = String(process.env.RENDER_SHARED_SECRET || "").trim();
const serviceVersion = "render-remotion-v1";
const allowedOriginPrefixes = [
  "chrome-extension://",
  "http://127.0.0.1",
  "http://localhost",
];
const hostedWebappOriginPattern = /^https:\/\/([a-z0-9-]+\.)?cms-extension\.pages\.dev$/i;
const allowedExactOrigins = new Set(
  String(process.env.RENDER_ALLOWED_ORIGINS || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
);
allowedExactOrigins.add("https://cms-extension.pages.dev");

function isUuid(value) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    String(value || "").trim(),
  );
}

function applyCorsHeaders(req, res) {
  const origin = String(req.get("origin") || "").trim();
  if (!origin) return;
  const allowed =
    allowedOriginPrefixes.some((prefix) => origin.startsWith(prefix)) ||
    allowedExactOrigins.has(origin) ||
    hostedWebappOriginPattern.test(origin);
  if (!allowed) return;
  res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, x-render-secret");
}

app.use((req, res, next) => {
  applyCorsHeaders(req, res);
  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }
  next();
});
app.use(express.json({ limit: "2mb" }));

function requireSharedSecret(req, res, next) {
  if (!sharedSecret) {
    return res.status(500).json({
      error: "Missing RENDER_SHARED_SECRET",
    });
  }
  const header = String(req.get("x-render-secret") || "").trim();
  if (!header || header !== sharedSecret) {
    return res.status(401).json({
      error: "Invalid render secret",
    });
  }
  next();
}

app.get("/health", (_req, res) => {
  res.json({
    ok: true,
    service: "cms-reel-renderer",
    version: serviceVersion,
  });
});

app.post("/render-reel", requireSharedSecret, async (req, res) => {
  try {
    const parsed = reelRenderRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: "Invalid reel payload",
        details: parsed.error.flatten(),
      });
    }

    const requestPayload = {
      ...parsed.data,
      requestMeta: {
        submittedAt: new Date().toISOString(),
        renderService: "render",
        renderVersion: serviceVersion,
      },
    };

    const job = await createRenderJob(requestPayload);
    startQueuedJob(job.id).catch((error) => {
      console.error("Render job failed", {
        jobId: job.id,
        message: error?.message || String(error),
      });
    });

    return res.status(202).json({
      jobId: job.id,
      status: job.status,
      version: serviceVersion,
    });
  } catch (error) {
    console.error("render-reel request failed", {
      message: error?.message || String(error),
    });
    return res.status(500).json({
      error: error?.message || "Failed to queue render job",
    });
  }
});

app.get("/render-status/:jobId", requireSharedSecret, async (req, res) => {
  try {
    const jobId = String(req.params.jobId || "").trim();
    if (!isUuid(jobId)) {
      return res.status(400).json({
        error: "Invalid render job id",
      });
    }

    const job = await getRenderJob(jobId);
    if (!job) {
      return res.status(404).json({
        error: "Render job not found",
      });
    }

    return res.json({
      jobId: job.id,
      status: job.status,
      outputUrl: job.outputUrl,
      error: job.error,
      progress: job.progress || null,
      createdAt: job.createdAt,
      updatedAt: job.updatedAt,
      version: serviceVersion,
    });
  } catch (error) {
    console.error("render-status request failed", {
      jobId: req.params.jobId,
      message: error?.message || String(error),
    });
    return res.status(500).json({
      error: error?.message || "Failed to fetch render status",
    });
  }
});

app.listen(port, () => {
  console.log(`cms-reel-renderer listening on ${port}`);
});
