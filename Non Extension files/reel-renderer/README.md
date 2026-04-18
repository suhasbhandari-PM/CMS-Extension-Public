# CMS Reel Renderer

This service is the local Remotion backend for Reel video export from the CMS extension.

## Purpose

- Accept normalized reel payloads from the extension
- Persist render jobs in Supabase
- Render MP4 output using Remotion
- Upload finished videos to Supabase Storage
- Return render status back to the extension

## Current State

This folder currently contains:

- an Express API skeleton
- Supabase-backed render job persistence
- a shared reel payload schema
- Remotion composition files and timing helpers
- a server-side Remotion bundle -> render -> Supabase upload path

The service now creates render jobs in Supabase, renders an MP4 with Remotion, uploads the output to Supabase Storage, and returns the public output URL through the job status API. The remaining work is around richer scene templates and extension-side integration.

## Planned Endpoints

- `GET /health`
- `POST /render-reel`
- `GET /render-status/:jobId` (UUID job id)

## Environment Variables

- `PORT`
- `RENDER_SHARED_SECRET`
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `SUPABASE_REEL_BUCKET`
- `SUPABASE_REEL_JOBS_TABLE` (optional, default `reel_render_jobs`)
- `RENDER_ALLOWED_ORIGINS` (optional, comma-separated extra origins for local CORS allowlist)

## Local Environment File

- Create a local file named `.env.local` in this folder.
- `.env.local` is gitignored.
- Start from `.env.example` and fill in your real values.

Example:

```bash
cp .env.example .env.local
```

## Development Run

```bash
npm install
npm run dev
```

### Windows helpers

- `Start Reel Renderer.bat`
  - reuses system Node.js 20+ when available
  - otherwise downloads a portable Node.js 20 runtime into `.runtime/node` without requiring admin access
  - installs missing dependencies
  - starts the local renderer in a dedicated PowerShell window
  - writes the shell PID to `.renderer-shell.pid`
- `Stop Reel Renderer.bat`
  - closes the PowerShell window launched by the start script when the PID file is available
  - also kills any remaining listener on port `3100` as a fallback

## Deployment Mode

- Local renderer only (runs on editor machines)
- Default URL expected by editor clients: `http://127.0.0.1:3100`
- Default CORS allowlist includes:
  - `chrome-extension://*`
  - `http://127.0.0.1`
  - `http://localhost`
  - `https://cms-extension.pages.dev` (including branch subdomains)

## Required Supabase Table

Use a table like this:

```sql
create table if not exists public.reel_render_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  publication text not null,
  status text not null check (status in ('queued', 'processing', 'completed', 'failed')),
  payload jsonb not null,
  output_url text,
  error text,
  render_service text not null default 'render',
  render_version text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

## Next Implementation Steps

1. Expand the composition set beyond the current baseline scene template.
2. Improve scene styling, typography, and animation parity with the extension editor.
3. Add extension-side payload export and job polling.
4. Add richer asset handling for publication logos, cover/outro variants, and optional audio.
