# CMS Editorial Tooling — Chrome Extension Suite

A Chrome extension suite built for editorial workflows at Deccan Herald and Prajavani. Integrates directly into the Quintype CMS to provide AI-powered SEO generation, infographic creation, and social publishing workflows.

> **Note:** This is a sanitised public copy of the production repository, shared for reference and portfolio purposes. API keys and credentials have been replaced with placeholders. The production version is maintained separately and is not represented here.

---

## Features

### SEO Generation
Pulls live article content from the active CMS page, sends it to an LLM with publication-specific prompts (configured per publication via Google Sheets), and pastes the generated SEO metadata back into CMS fields — one click, no copy-paste.

### Infographic Generation
Detects article type, selects the appropriate branded template, generates an infographic via LLM, and opens it in a built-in editor. Editors can tweak text, regenerate, and export without leaving the CMS. Outputs are cached by story path so revisiting a story retrieves the saved infographic instantly.

### Social Publishing Pipeline
Upstream infographic data or structured article content flows into a carousel editor. Editors build and arrange slides, then either:
- Post directly to Instagram and Facebook via API
- Convert the carousel into an animated reel using Remotion

Supports mixed image/video slides, role-based posting controls (DH, PV, test accounts), and account confirmation before going live.

### Hosted Web App
A companion hosted web app provides the carousel editor, reel export, and auth bridge for the extension. Auth sessions are shared between the extension and the hosted editor via a secure handoff flow.

---

## Setup

### Extension
1. Clone the repo
2. Copy `Extension Files/supabase-config.js` and replace `YOUR_SUPABASE_ANON_KEY` and `YOUR_PROJECT_REF` with your Supabase project credentials
3. Load the `Extension Files/` folder as an unpacked extension in Chrome (`chrome://extensions` → Load unpacked)

### Reel Renderer
The reel renderer is a Remotion-based Node.js server. See `Non Extension files/reel-renderer/` for setup instructions.

### Supabase Functions
Instagram posting and cleanup are handled by Supabase Edge Functions in `Non Extension files/supabase/functions/`. Deploy with the Supabase CLI.

---

## Configuration

Publication-specific SEO and infographic prompts are managed via Google Sheets. Set the Sheet ID in the extension options page. Prompt tabs are read per publication (DH / PV) at runtime.
