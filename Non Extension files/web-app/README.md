# CMS Tools Web App

Hosted web-app scaffold for the `web-app` branch.

## Purpose

This folder is the first Cloudflare Pages target for moving the editor and workflow UI out of the Chrome extension.

Current intended split:

- Extension:
  - CMS button injection inside Quintype
  - story extraction from the CMS page
  - extension-side authorization gate
- Hosted web app:
  - editor UI
  - infographic/carousel/reel workflows
  - upload and posting UI
  - future handoff/grant validation

## Cloudflare Pages Setup

Use the official Static HTML deployment path.

Recommended project settings:

- Production branch: `web-app`
- Root directory: `Non Extension files/web-app`
- Build command: `exit 0`
- Build output directory: `.`

Cloudflare Pages docs:

- https://developers.cloudflare.com/pages/framework-guides/deploy-anything/
- https://developers.cloudflare.com/pages/configuration/build-configuration/

## Handoff Contract

This starter reads incoming handoff payloads from either:

- `?payload=<base64-json>`
- `sessionStorage.cmsToolsPayload`

That keeps the first iteration simple while the extension-to-web-app bridge is designed.

## Local Preview

Because this is a plain static app, you can preview it with any static file server.

Example:

```powershell
cd "Non Extension files\\web-app"
python -m http.server 8788
```
