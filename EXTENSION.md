# Extension Architecture

Last updated: 2026-04-08

## Overview
- Extension display name: `CMS Tools`
- Current packaged version: `5`
- Chrome Manifest V3 extension for Quintype CMS helpers, SEO generation, infographic generation, and Instagram carousel workflows
- Main entry points:
  - background service worker
  - content script
  - popup
  - options page

## Repository Layout
- Runtime extension files live under `Extension Files/`.
- Vendored UI assets for extension-owned pages live under `Extension Files/vendor/`.
- Non-runtime helper code, Supabase functions, test scripts, and reference HTML live under `Non Extension files/`.
- Hosted web-app scaffolding for the extension split now lives under `Non Extension files/web-app/`.
- Code-graph maintenance lives in `scripts/rebuild_code_graph.py`.
- Generated code-graph outputs live under `graphify-out/`.

## Code Graph
- Repo-specific graph rebuild command: `python scripts/rebuild_code_graph.py`
- Scope:
  - git-tracked code files only
  - no images or doc ingestion
  - adds inferred architecture edges for message flow, HTTP/service boundaries, and hosted-editor module coordination
- Primary outputs:
  - `graphify-out/graph.html`
  - `graphify-out/graph.json`
  - `graphify-out/GRAPH_REPORT.md`
  - `graphify-out/analysis.json`
  - `graphify-out/community-labels.json`
- Intended use:
  - fast architecture review before codebase-level changes
  - refresh after tracked-code changes that alter runtime boundaries, major flows, or module ownership
- Current limitation:
  - default `graphify` rebuild/watch behavior is not the source of truth for this repo because the local script applies custom subsystem labels and inferred architecture links

## Runtime Map
### Extension Shell
- `manifest.json`
  - MV3 config, permissions, host permissions, popup, options page, service worker, content scripts
- `background.js`
  - central runtime coordinator
  - loads publication-specific prompts
  - calls Supabase edge functions
  - renders infographic HTML
  - caches infographic analysis
  - routes Instagram post requests
  - handles retry/refresh logic for Supabase writes
  - hosted bridge handlers for auth session sync and hosted editor publication sync
- `content.js`
  - injects Quintype CMS UI
  - scrapes article content
  - triggers SEO and infographic flows
  - pastes SEO fields back into the CMS
  - manages the CMS-side injected buttons and infographic preview sidebar
  - uses API-first story extraction with DOM fallback
- `popup.html` + `popup.js`
  - hosted-auth launcher and extension session/logout controls
  - active publication toggle
  - publication toggle bridge that refreshes open hosted editor tabs with the selected publication
  - entry links to editor and settings
- `settings.html` + `settings.js`
  - options UI for prompt/model viewing, refresh, logs, and infographic preview
  - uses locally vendored `oat` tabs/alerts from `vendor/oat/`
- `shared-utils.js`
  - shared publication helpers
  - storage key helpers
  - SEO/infographic prompt error helpers and infographic sample defaults
  - Supabase config/session helpers
  - editable embed cleanup

### Hosted Editor Runtime
- `Non Extension files/web-app/editor/index.html` + `Non Extension files/web-app/editor/editor.js`
  - editor shell, state, event wiring, rendering orchestration, posting/export actions
- `Non Extension files/web-app/editor/renderers.js`
  - slide render functions for all supported slide types
- `Non Extension files/web-app/editor/slide-model.js`
  - shared slide-building logic
- `Non Extension files/web-app/editor/ui-controls.js`
  - sidebar control visibility and sync helpers
- `Non Extension files/web-app/editor/slide-background-override.js`
  - controller for `Hero Image Override (Current Slide)` URL/file upload and clear behavior
  - keeps per-slide override state in-memory and restores original slide hero on clear
- `Non Extension files/web-app/editor/story-fetch.js`
  - story URL normalization and fetch helpers
- `Non Extension files/web-app/editor/load-modal.js`
  - modal state and load flow for Database and Story URL sources
- `Non Extension files/web-app/editor/story-extractor.js` + `Non Extension files/web-app/editor/listicle-media.js`
  - card/media extraction for Story URL content
- `Non Extension files/web-app/editor/infographic-creator.js`
  - converts fetched story data into editor article/slide state
- `Non Extension files/web-app/editor/story-carousel-slides.js`
  - add/delete/reset logic for Story URL item slides
- `Non Extension files/web-app/editor/carousel-policy-modal.js`
  - blocking policy popup for export/upload limits
- `Non Extension files/web-app/editor/mobile-share.js`
  - gallery URL and QR helpers for mobile-share flow
- `Non Extension files/web-app/editor/instagram-direct-post.js`
  - focused helper for direct Instagram publish requests from the editor
- `Non Extension files/web-app/editor/instagram-post-progress.js`
  - focused controller for direct-post progress UI, percentage fill, and detail text
- `Non Extension files/web-app/editor/live-image-editor.js`
  - live drag/zoom hero editing
- `Non Extension files/web-app/editor/cover-inset.js` + `Non Extension files/web-app/editor/cover-inset-editor.js`
  - optional cover inset state and interactions
- `Non Extension files/web-app/editor/text-utils.js`
  - shared wrapping/clamping/sanitizing helpers

### Support Assets
- `Non Extension files/web-app/editor/Arrow for carousel.svg`
  - cover arrow graphic
- `Non Extension files/web-app/editor/PV-White-source.svg`, `Non Extension files/web-app/editor/PV-logo-badge.svg`, `Non Extension files/web-app/editor/DH-White-source.png`, `Non Extension files/web-app/editor/DH-logo-badge.svg`
  - hosted publication logo assets used by the editor
- `Non Extension files/mobile-gallery-viewer/index.html`
  - static mobile gallery viewer for QR/mobile workflow
- `Non Extension files/supabase/functions/instagram-mobile-gallery`
  - HTML-serving edge function for gallery viewing
- `Non Extension files/supabase/.env.example`
  - tracked local CLI deploy template for Supabase auth token and project ref
- `Non Extension files/supabase/.env.local`
  - gitignored local Supabase CLI token/project-ref file used only for manual deploys from this workspace
- `Non Extension files/web-app/index.html`
  - hosted landing shell with bridge diagnostics plus a launch point for the hosted editor route
- `Non Extension files/web-app/editor/`
  - hosted copy of the current Instagram editor shell and browser-side editor modules
- `Non Extension files/web-app/chrome-shim.js`
  - browser shim for `chrome.storage` and minimal `chrome.runtime` behavior so the copied editor can run outside the extension
- `Non Extension files/web-app/web-auth.js`
  - shared hosted auth helpers for stored session access, JWT checks, and login/editor redirects
- `Non Extension files/web-app/editor-auth-guard.js`
  - hosted editor gate that redirects to `/login/` when no usable hosted session is present
- `Non Extension files/web-app/login/index.html`
  - hosted email/password login route for the web-app auth flow
- `Non Extension files/web-app/login/login.js`
  - hosted login controller that authenticates against Supabase and stores the session for the hosted editor
- `Non Extension files/web-app/shared-utils.js`
  - hosted copy of shared browser helpers used by the editor
- `Non Extension files/web-app/supabase-config.js`
  - hosted copy of browser Supabase config used by the editor shell
- `Non Extension files/web-app/bridge-links.js`
  - shared helper that preserves bridge query params (`bridge`, `extId`, `publication`, `source`) on app-shell links marked with `data-preserve-bridge`
- `Non Extension files/web-app/assets/app.js`
  - legacy payload-inspector harness (kept in repo but not loaded by the current homepage shell)
- `Non Extension files/web-app/assets/styles.css`
  - standalone hosted app styling for the landing shell, preview panels, and diagnostics UI
- `Non Extension files/web-app/varta-setu-checker/`
  - hosted Varta Setu Checker module for publication-aware `syndicated-print` story scans
- `Non Extension files/web-app/_headers` + `Non Extension files/web-app/_redirects`
  - Cloudflare Pages response headers and SPA fallback config
- `Non Extension files/web-app/README.md`
  - Pages deployment settings and the current extension-to-web-app split
- `Non Extension files/wan-ifra-presentation`
  - static reference/demo carousel feed assets
- `Non Extension files/collapsed infographic.html`
  - reference collapsible infographic embed

## Permissions
- `storage`
  - prompt settings, active publication, logs, caches, auth state
- `clipboardRead` / `clipboardWrite`
  - SEO and infographic clipboard operations
- `externally_connectable`
  - allows `https://cms-extension.pages.dev/*` to sync hosted auth session into extension storage
- Host permissions
  - Quintype CMS/public endpoints
  - Supabase
  - Google Sheets
  - Instagram and YouTube thumbnail hosts used by media extraction

## Data Storage
- `chrome.storage.sync`
  - `activePublication`
  - publication-specific SEO prompt/version/model keys
  - publication-specific infographic prompt/version/model keys
- `chrome.storage.local`
  - `supabase_session`
  - `infographicCache`
  - `extensionLogs`
  - editor-side Supabase calls now refresh expired access tokens before DB/storage/function requests and clear `supabase_session` if refresh fails
- Supabase `infographics`
  - `article_id` currently stores the CMS story URL path
  - existing infographic reuse is keyed by publication + `article_id`

## External Services
- Supabase
  - auth
  - storage
  - edge functions
  - infographic persistence
- OpenRouter
  - SEO and infographic generation via `openrouter-proxy`
- Quintype
  - story extraction from CMS and FE endpoints
- Google Sheets
  - publication-specific prompt source of truth
- Instagram Graph API
  - direct publishing via Supabase edge function

## Core Flows
### SEO Generation
1. `content.js` extracts the article from Quintype.
2. `background.js` loads the active publication and publication-specific stored prompt/model.
3. If no SEO prompt exists in storage for that publication, generation fails with an explicit `refresh from Google Sheet` error.
4. `background.js` calls `openrouter-proxy`.
5. `content.js` pastes normalized SEO fields back into the CMS.

### Infographic Generation
1. `content.js` sends article content to `background.js`.
2. `background.js` first checks Supabase for an existing infographic row for the same publication and current story path (`article_id`).
3. If a saved row exists, the stored `response_json` is rendered back into the CMS sidebar for editing instead of generating a new infographic.
4. CMS explainer infographic previews render the stored `response_json.keyPoints` in DB order, capped at 6 points, without removing summary-overlap points.
5. If no saved row exists, `background.js` loads the publication-specific stored infographic prompt/model.
5. If no infographic prompt exists in storage for that publication, generation fails with an explicit `refresh from Google Sheet` error.
6. `background.js` builds the infographic prompt for the active publication.
7. `background.js` calls `openrouter-proxy` and parses JSON.
8. `background.js` renders infographic HTML and caches the analysis.
9. Supabase persistence is retried on transient failures and refreshed on auth expiry.
10. Closing the CMS infographic preview clears the in-memory preview/sidebar state; reopening the story loads from DB again via `Create Infographic`.
11. When a saved infographic is reopened, the CMS flow still copies the embed HTML to clipboard but the browser alert/toast now indicates that a saved infographic was loaded.
12. CMS-side infographic preview now supports explicit regeneration that bypasses saved DB/cache reuse, generates a fresh infographic, and updates the existing DB record when one already exists for that story/publication.

### CMS Buttons
- `content.js` injects the CMS tools button stack on story manage pages.
- The CMS page currently uses the original static injected button stack with a simple click toggle on the screen edge.
- The CMS button block and infographic sidebar use very high z-index values so they stay above the Quintype page UI.
- Current CMS buttons:
  - `Create Infographic`
  - `Create SEO`
  - `Copy Content`
  - `Paste SEO`
- CMS auth-failure UX:
  - when CMS actions fail with login-required/login-expired errors, toast warnings now include an inline `Log in` action that opens hosted login via extension bridge
- Current CMS toggle behavior:
  - a small right-edge chevron button toggles the stack open or closed
  - expanded state places the action buttons below the edge toggle
  - collapsed state shows only the edge toggle
  - action buttons keep their original `cms-tool-button` styling; only the edge toggle uses custom chrome
  - there is no white wrapper panel behind the expanded button stack
  - the chevron/button block is offset lower on the screen than the old centered position
  - no hover logic or auto-collapse timers are used in the CMS page

### CMS Infographic Sidebar
- Infographic preview opens in a fixed right sidebar inside the CMS page.
- Sidebar footer actions now are:
  - `Copy edited embed`
  - `Regenerate`
  - `Reset`
- `Regenerate` forces a fresh infographic generation instead of loading the previously saved/shared record or local cache.

### Editor Workflow
1. User opens the standalone editor from the popup.
2. Editor loads active publication and publication-specific fonts/theme.
3. Content is loaded from either:
   - Supabase Database
   - Story URL
4. Slide state is rendered to canvas and edited via sidebar controls plus live drag/zoom interactions.
  - `Hero Image Override (Current Slide)` now applies only to the currently selected slide (URL or local upload), not globally to the full article hero.
  - this per-slide override is currently tester-only by role (`canAccessTesterOnlyFeatures`) and should be explicitly promoted before editorial rollout.
  - listicle item numbering now follows the same heading color as the slide title.
5. User exports, mobile-shares, or directly posts depending on slide count and selected action.

### Hosted Web App Scaffold
- Branch `web-app` introduces the first hosted-app shell under `Non Extension files/web-app/`.
- Current intent:
  - web app hosts the sign-in UI and the hosted Insta editor surface
  - extension stores the returned auth grant/session needed to unlock CMS button features inside Quintype
  - hosted app becomes the standalone Insta editor and future non-CMS workflow surface
- Current scaffold is plain static HTML/CSS/JS so it can deploy to Cloudflare Pages without a framework build step.
- Current hosted shell behavior:
  - `/` is the app shell homepage (`CMS Tools Homepage`) with only required module links: editor, login, and Varta Setu Checker
  - simple `Home` button is shown on hosted login/editor pages (`/login/`, `/editor/`) without a full top nav bar; in editor it is pinned top-left to avoid overlap with export controls
  - bridge-aware links on the homepage preserve `bridge`, `extId`, `publication`, and `source` query params via `bridge-links.js`
- Current hosted checker route:
  - `web-app/varta-setu-checker/` scans `syndicated-print` stories with publication-aware hosts
  - `DH` toggle resolves to `https://www.deccanherald.com`
  - `PV` toggle resolves to `https://www.prajavani.net`
  - publication query values `publication=dh|prajavani|pv` are normalized so `pv` also resolves to Prajavani
  - checker bridge resolution now accepts `extId` from URL and also falls back to a stored/default extension id, reducing manual `bridge=1&extId=...` dependency for CORS-safe API fetch
  - bridge warning on checker is shown on actual fetch failure (CORS/bridge failure), not pre-emptively on initial load
- Current hosted editor route:
  - `web-app/editor/` is the active Instagram editor surface used by the extension popup
  - it relies on `chrome-shim.js` so storage-backed editor settings can run in a normal browser using localStorage
  - it uses `editor-auth-guard.js` to redirect unauthenticated users to `web-app/login/`
  - Story URL API fetch in hosted editor uses extension bridge action `fetchCmsApiFromWebapp` when `bridge=1` + `extId` are present, so `/api/*` calls resolve through extension background without browser CORS failures
  - direct Instagram posting and Instagram target-resolution now call Supabase `instagram-post` directly from the hosted editor with the stored hosted `supabase_session` bearer token
  - hosted Instagram progress updates now come from browser-side NDJSON stream parsing in `web-app/editor/instagram-direct-post.js` and feed the existing progress bar/detail UI
- Target behavior:
  - when CMS features need auth, the extension should launch web-app login rather than hosting a separate extension login UI
  - after web-app login succeeds, the extension should store the returned grant/session locally
  - CMS button clicks stay inside the extension and are gated by that stored extension-side auth state
  - the hosted app should open as an Insta editor surface, not as a CMS story-details viewer by default
  - production web-app entry should be `login -> editor` when no valid web session exists, or direct to editor when already authenticated
- Current hosted auth implementation:
  - extension popup launch to hosted editor now uses bridge query params only (`bridge=1`, `extId`, `next`) and no longer passes session tokens in URL hash/fragments
  - extension popup login action now launches hosted `/login/` (instead of local popup credential submit) with bridge params: `source=extension`, `bridge=1`, `extId=<extension-id>`, and publication-aware `next`
  - background `openLoginPopup` requests from CMS/content now open hosted `/login/` in a tab with the same bridge params
  - hosted auth bootstrap uses stored session + extension bridge sync and no longer consumes auth tokens from URL fragments
  - `web-app/login/` signs in with Supabase email/password using the same project config as the extension
  - successful hosted login stores `supabase_session` in the hosted chrome-shim storage so the copied editor can reuse the current session logic
  - when bridge params are present, hosted login also sends `setSupabaseSessionFromWebapp` / `clearSupabaseSessionFromWebapp` to the extension using `chrome.runtime.sendMessage(extId, ...)`
  - hosted login bridge also requests `getSupabaseSessionFromWebapp` so login/editor state can mirror extension session truth when bridge mode is active
  - extension `background.js` accepts those bridge messages only from `cms-extension.pages.dev` and writes/removes `chrome.storage.local.supabase_session`
  - hosted editor guard now attempts `getSupabaseSessionFromWebapp` bridge sync before redirecting to login, so extension-launched editor tabs can restore hosted auth state without URL token handoff
  - same external bridge channel now also supports hosted editor story fetch proxy (`fetchCmsApiFromWebapp`) limited to allowed CMS hosts and `/api/*` endpoints
  - extension popup logout now triggers background `syncHostedWebappLogout`, which opens a short-lived hidden hosted `/login/?syncLogout=1...` bridge tab to clear hosted local session storage too
  - extension popup listens to storage changes so auth status updates immediately after hosted login/logout sync
  - opening `web-app/editor/` without a stored session redirects to `web-app/login/`
  - opening `web-app/login/` validates the stored session (including refresh-token recovery for expired access tokens) before deciding signed-in state
  - opening `web-app/login/` with a valid hosted session shows continue/logout actions and hides credential fields
  - opening `web-app/editor/` now runs the same usable-session check (valid token or successful refresh) before redirecting to login
  - the extension popup now opens the hosted editor URL and passes publication context; hosted routes normalize `publication=dh|prajavani|pv` so `pv` resolves to Prajavani theme/hosts
- CMS-side and popup-side auth gating now use the shared extension `supabase_session` that can be populated by hosted login bridge sync.
- when hosted bridge mode is active, extension session is treated as source of truth and hosted login reconciles/clears hosted session if extension session is missing.
- editor status lines that report login-required/login-expired errors now show an inline `Log in` hyperlink that reopens hosted login (or triggers extension login popup bridge) directly from the error state.

### Instagram Workflow
1. Slides are rendered as JPGs or MP4s depending on slide media.
2. Depending on action:
   - direct publish (hosted web editor) -> media uploads to Supabase, then browser code calls `instagram-post` directly with bearer auth and streams progress
   - QR/mobile share -> media uploads to Supabase, then editor builds a gallery URL and QR
3. Cleanup can remove temporary media from the `instagram-temp` bucket.

## Editor Notes
### Content Sources
- Load modal has two tabs:
  - `Database`
  - `Story URL`
- Database tab saved-infographic rows now show:
  - selectable headline text
  - CMS `article_id`
  - created timestamp
  - separate `Load` button per row
- Supported Story URL conversion targets:
  - `listicle`
  - `photo`
  - `visual-story`
  - `horoscope`
- Article dropdown is removed; editor is effectively single-article at a time.

### Rendering and Controls
- Publication drives colors, fonts, and outro copy.
- Cover slide supports:
  - optional `Section`
  - publication-aware headline styling
  - DH-only brand-blue left accent line spanning the headline/subheadline text block
  - DH cover `Section` tag aligns with the text column rather than the accent line
  - hero overlay controls
  - optional cover inset image
- DH rendered slides now use `Montserrat` for both heading and body text; editor chrome typography remains unchanged.
- Text-driven non-cover slides now keep per-slide `Heading size` and `Description size` controls across supported slide types, including Story URL/listicle item slides instead of only database-backed slides.
- Database-backed `explainer` slides expose a `Point heading size` sidebar control so the slide label (`Key points`) no longer shares sizing with point titles.
- Sidebar range controls now show their live numeric value on the right, including text-size sliders added through the shared editor range helper.
- Main preview supports live hero drag and wheel zoom.
- Multiline sidebar text fields preserve explicit line breaks.
- Progress bar is rendered across the top of every slide.
- Outro slide is auto-generated per publication.

### Story URL-Specific Behavior
- `Include item body text` and ellipsis controls appear only for Story URL content.
- Single text-only cards are treated as title-only; the same text is not duplicated into the body.
- Numbering rules vary by template:
  - `horoscope` and `visual-story` hide numbering
  - `listicle` and `photo` can remove numbering
- Story URL item slides support:
  - add slide after
  - delete slide
  - reset all slides
- Horoscope Story URL flow has specialized sign icon, background, and card-fill handling.

### Export and Posting Policy
- Persistent editor actions now are:
  - `Export All JPGs`
  - floating `Export All JPGs`
  - `Post to DH Insta` / `Post to PV Insta`
  - `Test Post to IG`
  - `Cleanup Instagram Images`
- Removed persistent sidebar actions:
  - `Export JPG`
  - `Upload to Supabase`
- Slide-count policy:
  - `1-10` slides: direct export allowed, direct posting buttons allowed
  - `11-20` slides: popup-only `Upload to Supabase for Mobile QR`
  - `>20` slides: blocked
- Direct publish buttons reuse the same Supabase upload helper before calling the edge function.
- Direct publish (`<=10`) auto-cleans its uploaded Supabase folder after a successful Instagram post.
- Direct publish flow now uses a single in-flight guard in the editor so repeated button clicks do not start parallel publish attempts or consume quota twice.
- While a direct Instagram post is in progress, browser refresh/tab-close now triggers the standard beforeunload confirmation prompt.
- During the Instagram posting stage, the editor now shows:
  - streamed backend milestones such as publish-limit check, container creation, carousel assembly, processing wait, and final publish
  - an estimated percentage bar driven by those milestones and Instagram polling attempts
- QR/mobile-share uploads (`11-20`) rely on a scheduled Supabase cleanup job to remove folders older than `24 hours`.
- QR/mobile-share viewer payloads use:
  - legacy `manifest.count` for image-only galleries targeting the GitHub Pages viewer
  - typed `manifest.items` entries such as `{ "type": "image" | "video", "file": "s01.jpg" | "s02.mp4" }` for mixed-media galleries targeting the Supabase edge-function viewer
- Instagram posting roles are loaded from `public.user_roles` in Supabase:
  - `test` -> testing account only
  - `dh_edit` -> testing account + live DH
  - `pv_edit` -> testing account + live PV
- Role rules are enforced in both:
  - editor UI button visibility
  - hosted `instagram-post` calls (`resolveOnly` and direct-post publish requests) that use the caller's Supabase bearer token
  - extension `background.js` runtime-message path for `postToInstagram` and `getInstagramPostTargetInfo` where that path is still used
- Direct publish buttons now show a browser-side confirmation modal that names the target account and resolved Instagram account ID before posting:
  - `DH Instagram account`
  - `PV Instagram account`
  - `Instagram test account`
- Instagram direct-post captions now use the article title plus hashtags only; the story URL is not appended to the caption or preview editor.
- The outgoing direct-post caption is sanitized before publish so the current article URL is stripped even if it reappears in an edited draft.
- Direct-post confirmation modal:
  - users with role `test`, `dh_edit`, or `pv_edit` get a caption-preview version of the confirmation modal for direct Instagram posting
  - the modal shows a post preview plus editable `Caption` and `Hashtags` fields
  - edited text is used for the outgoing direct-post request
  - longer caption-preview content scrolls inside the modal while keeping the action buttons visible
- Mixed-media mobile QR upload:
  - users with role `test`, `dh_edit`, or `pv_edit` can use mixed image/video `Upload to Supabase for Mobile QR`
  - mixed-media QR/mobile-share links use the GitHub Pages viewer at `https://suhastpml.github.io/CMS-QR-Code/`
  - users with role `test`, `dh_edit`, or `pv_edit` now see a live Supabase storage-usage panel in the editor `Admin` section
  - the panel shows total file-storage used across project buckets, estimated remaining against the current `1 GB` Free-plan assumption, and `instagram-temp` bucket usage

### Other UI Notes
- Dev mode and manual `Load LLM JSON` are removed from the editor.
- Supabase `Refresh list` is shown next to the Supabase label.
- Admin section can now refresh live Supabase storage usage for any assigned Instagram posting role.
- Options page no longer owns a separate publication selector; it follows the popup toggle.

## Prompt Sheets
### SEO Prompt Sheet
- One Google Sheet with two tabs:
  - `DH`
  - `PV`
- `background.js` maps publication to the correct sheet tab gid.
- Prompt/model values are stored per publication.
- There is no built-in SEO prompt fallback.
- If no stored SEO prompt exists, the Settings page shows an OAT-styled danger alert and SEO generation is blocked until `Refresh Prompt from Google Sheet` succeeds.
- Refresh diagnostics:
  - background logs the publication and final CSV URL used for fetch
  - background logs the selected prompt version/model when a row is chosen
  - if Google redirects the published CSV URL to login or blocks anonymous access, the extension returns a specific public-access error instead of only `Failed to fetch`
  - if no enabled sheet row exists, background logs whether the extension kept an existing stored prompt or has no prompt available

## Reel Video Plan
### Goal
- Let editors use the existing extension editor to create both Instagram carousels and reel videos from the same story setup.
- Keep the same visual system across both outputs:
  - cover/outro structure
  - badge placement
  - spacing
  - publication fonts and colors
  - body text sizing for non-cover slides
- Avoid building two separate editing systems that drift apart over time.

### Product Model
- There is one editor and two output formats:
  - `Carousel`
  - `Reel`
- Reel should not be treated as a separate editing mode.
- Reel should be treated as an export flow from the same editor state.
- Target user flow:
  1. editor loads and edits content once
  2. user chooses `Export Reel`
  3. extension builds the Reel payload from current editor state
  4. extension opens a Reel preview modal
  5. user confirms from the modal
  6. user chooses:
     - `Post to Insta`
     - `Export Video`
- This keeps editing format-agnostic and moves output-specific behavior into the export confirmation surface.

### Current Reel Export Flow
- First shipped Reel flow is local-renderer-backed and export-first.
- Current editor action:
  - `Export Reel`
  - Current availability:
    - Reel export is available to any user with an Instagram posting role
    - users with Supabase role `test`, `dh_edit`, or `pv_edit` can see and run `Export Reel`
    - the role check is enforced both in editor UI visibility and again when the export flow starts
- Current Reel preview modal supports:
  - render status
  - MP4 preview player
  - `Open rendered video`
  - `Export Video`
- Current limit:
  - Reel direct posting to Instagram is not wired yet
  - the modal is currently preview/export only
- Current visual-source rule:
  - image-based slides are now exported as grouped scene layers from the editor canvas before Remotion composes the video
  - the current grouped layer set is:
    - `background`
    - `chrome`
    - `heading`
    - `title`
    - `body`
  - for slides with more than two points/stats, the extension now exports dynamic `point-1`, `point-2`, `point-3`... layers instead of one combined content block
    - this keeps fonts, spacing, logo placement, badges, and slide layout aligned with the editor preview while allowing staged reveals in Remotion
  - stats cards now apply a larger value-to-description gap when the stat value or label contains Kannada text, so Kannada stat slides do not look cramped
  - Reel progress is now rendered as a continuous full-video progress bar in Remotion instead of relying on the static per-slide editor progress bar
    - the Reel progress bar uses publication brand colors:
      - DH: `#0091ac`
    - Prajavani: `#b82831`
  - current reveal order is:
    - logo/chrome first
    - page heading second
    - inner point titles/content after that
    - for multi-point slides, each exported `point-n` layer appears one after the other within the same slide and is distributed across the scene duration instead of using one shared body block
    - on cover slides, the carousel arrow now appears after the other cover elements instead of arriving with the logo
  - current `9:16` Reel framing still uses width-fit placement, so the finalized `4:5` editor slide fills the Reel width and remains vertically centered
  - video-background slides still use the older single rendered scene asset fallback until the video export path is split into layered overlays too
  - Reel video-background slide exports now cap the baked MP4 scene asset to the estimated scene duration instead of exporting the full source clip
  - when a Reel scene already has a rendered asset or rendered layers, the payload builder no longer uploads the original local background media blob to Supabase just to mirror it in `backgroundMedia`
- Current default local renderer settings:
  - URL: `http://127.0.0.1:3100`
  - shared secret: none by default in editor client (`reelRendererSecret` can be set in storage)
  - default render timeout: `300000ms`
- Local start/stop scripts:
  - `Non Extension files/reel-renderer/Start Reel Renderer.bat`
  - `Non Extension files/reel-renderer/Stop Reel Renderer.bat`
  - `Extension Files/reel-renderer.zip` is treated as a local packaging artifact and is not tracked by Git
  - the start script now prefers system Node.js `20+`, but can bootstrap a portable local Node runtime into `Non Extension files/reel-renderer/.runtime/node` when Node is missing
  - the start script now writes the launched PowerShell PID to `Non Extension files/reel-renderer/.renderer-shell.pid`
  - the stop script first closes that recorded shell process tree and then kills any remaining listener on port `3100` as a fallback
- Optional extension storage overrides:
  - `reelRendererSecret`
- Current Reel extension files:
  - `editor/reel-export-model.js`
  - `editor/reel-render-client.js`
  - `editor/reel-preview-modal.js`
  - `editor/renderers.js`
  - `Non Extension files/reel-renderer/src/remotion/ReelComposition.jsx`

### Recommendation
- Keep the extension editor as the source of truth for content and styling.
- Add a reel export path that sends a normalized slide payload to a video renderer.
- Use Remotion as the main video renderer instead of trying to do the full reel pipeline only inside the browser canvas stack.

### Why This Approach Is Better
- The current extension already has strong carousel editing primitives:
  - slide generation in `editor/slide-model.js`
  - canvas render rules in `editor/renderers.js`
  - story-url slide mutation helpers in `editor/story-carousel-slides.js`
  - video-background helpers in `editor/video-background.js`
  - browser-side video recording logic in `editor/video-export.js`
- Browser-only video export is fine for short technical cases like recording a prepared canvas or a single video-backed slide, but it becomes harder to maintain for:
  - word-by-word text reveals
  - data-driven scene durations
  - audio sync
  - transitions
  - reliable MP4 output across environments
  - future caption and voiceover workflows
- Remotion is better suited for timeline-based video composition, while the extension is already the right place for editing story content and brand controls.

### Target Architecture
- Extension editor:
  - loads story data
  - builds slides
  - lets editors modify text, image crop, offsets, size scales, and branding controls
  - exports a reel JSON payload
- Shared reel payload:
  - one normalized schema representing the final video scenes
  - contains text, image references, publication theme, timing hints, and per-slide style controls
- Reel renderer:
  - consumes the reel payload
  - renders MP4 output using Remotion
  - keeps motion behavior and timing logic separate from editorial editing logic
- Hosted web app:
  - becomes the future home for the Insta editor UI and non-CMS workflows
  - can be deployed independently on Cloudflare Pages
  - should host the shared login screen plus the editor routes
  - should return the grant/session data the extension needs for CMS-side unlock after successful login
  - does not need CMS article payload by default unless a later feature explicitly launches the editor from a story

### Source Of Truth Rules
- The extension remains the authority for:
  - locally stored auth grant/state used to unlock CMS-side button features
  - CMS page detection and in-page feature gating
  - Quintype-specific extraction and CMS-side actions
  - story content
  - slide order
  - publication theme
  - image selection
  - crop and offset values
  - per-slide title/body scale controls
  - badge/logo rules
- The hosted web app becomes the authority for:
  - login UI and hosted session bootstrap
  - Insta editor routing and hosted session state
  - non-CMS editor UI flow
  - future hosted export and publish surface
- The video renderer becomes the authority for:
  - animation
  - scene timing
  - transitions
  - video-specific progress bar behavior
  - motion treatment of still images
  - audio and caption timing in later phases

### Shared Schema Requirements
- Create one normalized reel schema that can be produced by the extension and consumed by Remotion.
- Minimum payload fields:
  - publication
  - story id or source url
  - output format metadata
  - aspect ratio
  - cover scene
  - content scenes
  - outro scene
  - theme values
  - logo asset references
  - scene-level text scale controls
  - hero image transform values
  - optional background media values
- Scene-level fields should include:
  - `type`
  - `headline`
  - `body`
  - `kicker` or `label`
  - `imageUrl` or asset reference
  - `heroFitMode`
  - `heroOffsetX`
  - `heroOffsetY`
  - `heroScale`
  - `titleScale`
  - `bodyScale`
  - `overlayAlpha`
  - `offsetY`
  - optional `backgroundMedia`
- Publication-level fields should include:
  - heading font family
  - body font family
  - teal, light teal, dark teal, and deep teal values
  - light and dark logo assets
  - outro copy

### Styling Alignment Rules
- Cover styling should continue to mirror the current editor cover logic from `editor/renderers.js`.
- Non-cover text should match the current editor defaults unless explicitly overridden by slide controls.
- Current non-cover editor reference for body text:
  - `40px` font size
  - `54px` line height
- Reel renderer should treat those as the default for story bodies and evidence bullets so the reel feels like the same brand system in motion.

### Data-Driven Timing Rules
- Reel timing must be derived from the actual text and animation pace, not from fixed scene lengths.
- Required behavior:
  - title reveal speed affects title duration
  - body reveal starts only after title reveal finishes
  - sequential bullets wait for the previous bullet to finish
  - each scene gets a small hold after the last text reveal
- The renderer should compute:
  - per-scene duration
  - cumulative scene start frames
  - total composition duration
- The extension should not hardcode frame counts. It may pass timing preferences, but the renderer should calculate the final duration.

### Extension Changes
### Phase 1: Data Export
- Add a reel export builder in the extension that converts current editor state into the shared reel schema.
- Likely touchpoints:
  - `editor/slide-model.js`
  - `editor/story-carousel-slides.js`
  - `editor/editor.js`
  - a new helper such as `editor/reel-export-model.js`
- Responsibilities:
  - normalize current article and slide state
  - preserve per-slide scale controls
  - preserve current image transform values
  - preserve publication-specific logo and outro settings
  - emit clean JSON for video rendering

### Phase 2: Editor UI
- Add a new user action in the editor:
  - `Export Reel`
- Keep this separate from:
  - `Export All JPGs`
  - direct Instagram carousel posting
- Do not add a second Reel editing panel in the main editor.
- Reel-specific behavior should appear in the Reel export/preview modal instead of turning the editor into a second tool.
- Only add reel-specific controls if they are truly output-specific and cannot be inferred from current editor state.
- Current implementation:
  - `Export Reel` lives alongside the existing carousel actions in `editor/index.html`
  - preview state is handled by the Reel preview modal, not by inline editor controls

### Phase 3: Preview Handshake
- First implementation should support payload export and Reel preview before post/download actions.
- Recommended Reel preview flow:
  1. extension prepares reel payload
  2. extension sends payload to the local renderer
  3. extension polls job status
  4. when render completes, a Reel preview modal opens
  5. editor reviews the rendered MP4
  6. editor confirms:
     - `Post to Insta`
     - `Export Video`
- This keeps the editing logic in one place while avoiding a fragile browser-only video timeline inside the extension.
- Current implementation:
  - extension checks local renderer health first
  - extension uploads local-only source media to Supabase when a Reel scene references blob URLs
  - extension starts a render job and polls `/render-status/:jobId`
  - the same preview modal is updated until the render completes or fails

### Phase 4: Render Pipeline
- Preferred render strategy:
  - Remotion project renders the final MP4
- Current repo scaffold:
  - `Non Extension files/reel-renderer/` contains the local Remotion renderer service
  - current scaffold includes:
    - Express API endpoints for `POST /render-reel` and `GET /render-status/:jobId`
    - shared payload validation
    - Supabase-backed `reel_render_jobs` persistence
    - `reel_render_jobs` is backend-only: RLS enabled, no public policies, and `anon`/`authenticated` table access revoked in the bundled SQL
    - starter Remotion composition files
    - server-side Remotion bundle -> render -> Supabase upload path
    - structured renderer logs with `scope: "reel-renderer"` for:
      - job row creation
      - bundle start/progress/ready
      - composition selection
      - render start/end
      - upload start/end
      - completion/failure
    - local `.env.local` support for running the renderer on editor machines
- Deployment mode:
  - local renderer only
- Renderer responsibilities:
  - load referenced images
  - load referenced videos when scenes specify `backgroundMedia.type = "video"`
  - apply publication theme
  - animate text
  - animate still images
  - calculate total duration
  - produce MP4 output
- Local renderer access rules:
  - extension manifest includes localhost host permissions for `http://127.0.0.1/*` and `http://localhost/*`
  - local renderer accepts Reel requests from `chrome-extension://*`, `http://127.0.0.1*`, and `http://localhost*` origins

### Phase 5: Delivery
- After MP4 render, support one or more of:
  - local download
  - upload to Supabase storage
  - handoff to mobile share flow
  - later, direct Instagram reel posting if business rules and API support are approved
- Recommended production flow:
  1. extension exports a normalized reel payload
  2. payload is sent to the local renderer service
  3. local renderer creates a `reel_render_jobs` row in Supabase
  4. local renderer renders the MP4
  5. final MP4 is uploaded to Supabase Storage
  6. extension polls job status and receives the final file URL

### Local Renderer Rollout
#### Goal
- Support a first production phase where each editor runs a local Reel renderer on their own machine.
- Keep the local setup as close to one-time and one-click as possible.
- Make the extension diagnose setup problems clearly instead of relying on terminal knowledge.

#### Deployment Model
- Renderer mode:
  - `Local` only
- Default local renderer URL:
  - `http://127.0.0.1:3100`
- The extension should treat the local renderer as a companion service rather than a developer-only script.
- Current implementation matches this local-first path.

#### Hosted Web App Deployment
- Current recommended free host:
  - `Cloudflare Pages`
- Current scaffold location:
  - `Non Extension files/web-app/`
- Recommended Pages project settings for the current static shell:
  - production branch: `web-app`
  - root directory: `Non Extension files/web-app`
  - build command: `exit 0`
  - build output directory: `.`

#### Dummy-Proof Setup Requirements
- Users should not need to:
  - hand-edit env files from scratch
  - discover ports manually
  - read stack traces to understand failures
  - remember terminal commands after initial setup
- Users should ideally do only:
  1. install or unzip the renderer bundle
  2. fill in one config file or one guided setup form
  3. start the local renderer once
  4. use `Check connection` from the extension

#### Local Package Contents
- The local renderer package should include:
  - the renderer service files
  - a checked-in `.env.example`
  - a gitignored `.env.local`
  - a one-click start script
  - a one-click stop script
  - a README with short setup steps only
- Windows-first helper files should be provided:
  - `Start Reel Renderer.bat`
  - `Stop Reel Renderer.bat`
- Current implementation includes both batch files in `Non Extension files/reel-renderer/`.
- If the local renderer remains Node-based, the startup script should:
  - verify Node `20+` exists or bootstrap a local portable runtime
  - verify dependencies are installed
  - start the service on the expected port
  - write logs to a known local file

#### Extension Settings UX
- Add a Reel Renderer section in Settings.
- Required controls:
  - renderer mode selector:
    - `Local`
    - `Hosted`
  - local renderer URL input
  - `Check connection` button
  - `Open setup guide` link
- Required status states:
  - `Connected`
  - `Not running`
  - `Wrong secret`
  - `Missing configuration`
  - `Version mismatch`
  - `Render job failed`

#### Editor UX For Reel Export
- Main editor actions should continue to represent output choices, not editor modes.
- Add a Reel export action alongside current carousel actions.
- Recommended action labels:
  - `Export All JPGs`
  - `Post Carousel`
  - `Export Reel`
- Reel export should open a modal, not a second page or a second editor panel.
- The Reel preview modal should include:
  - render status
  - MP4 preview player
  - file URL or download action
  - `Post to Insta`
  - `Export Video`
  - `Close`
- Existing carousel policy and QR/mobile-share modal logic should remain carousel-specific.
- Reel should not reuse the carousel policy modal.
- Current implementation:
  - modal includes preview, status, open link, and `Export Video`
  - preview modal uses a bounded player shell with a separate footer block so the MP4 player does not overlap status text or action buttons
  - video-backed Reel scenes now preserve source audio when the exported scene asset contains an audio track
  - Reel post action is deferred until a separate Reel Instagram flow exists

#### Extension Connection Checks
- The extension should call:
  - `GET /health`
- The extension should validate:
  - service reachable
  - expected response shape
  - renderer version
- The extension should not start a render job if health check fails.
- The connection test should return a human-readable message, not raw fetch errors.
- Current implementation uses:
  - `GET /health`
  - `POST /render-reel`
  - `GET /render-status/:jobId`
  - renderer status endpoint now validates UUID job ids and returns `400 Invalid render job id` for malformed IDs instead of crashing the local renderer process

#### Local Config Requirements
- `.env.local` should contain:
  - `PORT`
  - `RENDER_SHARED_SECRET`
  - `SUPABASE_URL`
  - `SUPABASE_SERVICE_ROLE_KEY`
  - `SUPABASE_REEL_BUCKET`
  - `SUPABASE_REEL_JOBS_TABLE`
- Optional local renderer CORS extension:
  - `RENDER_ALLOWED_ORIGINS` for extra comma-separated allowed origins
- Local renderer default CORS allowlist includes hosted webapp origin:
  - `https://cms-extension.pages.dev` (including branch subdomains)
- Editor Reel client currently falls back to `reelRendererSecret=abcd1234` when no explicit secret is stored, to match local starter renderer defaults.
- The extension should not expose or manage the service-role key directly in extension storage in the first phase.
- Local config should remain local to the machine running the renderer.

#### Failure Messages
- If local renderer is down:
  - `Local Reel Renderer is not running. Start it and try again.`
- If health check fails:
  - `Local Reel Renderer is not reachable at http://127.0.0.1:3100.`
- If render secret is wrong:
  - `Local Reel Renderer rejected the request. Check the shared secret.`
- If bucket/config is missing:
  - `Local Reel Renderer is running but not fully configured.`
- If local render succeeds but upload fails:
  - surface the storage error directly in the Reel status UI
- Current extension error copy points users to:
  - `Non Extension files/reel-renderer/Start Reel Renderer.bat`
- Current startup helper behavior:
  - can install a local portable Node runtime without admin access when internet access to `nodejs.org` is available
  - still falls back to manual Node setup when the download is blocked or unavailable

#### First-Phase Support Scope
- Supported:
  - one renderer per editor machine
  - one default localhost port
  - manual startup by the editor
  - health check from the extension
  - job polling from the extension
- Not required in phase one:
  - auto-start on login
  - service installation as a background Windows service
  - tray app
  - auto-update mechanism
  - remote fleet management

#### Recommended Evolution
- Phase 1:
  - local renderer per editor machine
  - extension calls localhost
- Phase 2:
  - packaged companion app instead of raw Node service
- Phase 3:
  - hosted shared renderer if runtime stability and capacity are solved

### Browser-Only Fallback
- If a browser-only fallback is required, use the current `editor/video-export.js` stack only for limited use cases.
- Good use cases for browser-only export:
  - single video-background slides
  - internal QA previews
  - emergency fallback when Remotion render is unavailable
- Not recommended as the primary reel system for:
  - multi-scene animated explainers
  - text-reveal-heavy reels
  - long-term editorial production

### Proposed New Modules
- `editor/reel-export-model.js`
  - converts editor state into reel payload JSON
- `editor/reel-actions.js`
  - UI handlers for preview and export actions
- `editor/reel-preview.js`
  - opens preview or dispatches payload to renderer
- `editor/reel-theme.js`
  - centralizes publication theme values needed by both carousel and reel systems
- optional shared schema file:
  - `editor/reel-schema.js`
  - or a cross-project schema package if the renderer is maintained in a separate repo

### Remotion Renderer Scope
- Consume the shared payload.
- Expose a small API for the extension, for example:
  - `POST /render-reel`
  - `GET /render-status/:id`
- Support:
  - cover scene
  - evidence or explainer scenes
  - listicle-style story scenes
  - outro scene
  - publication theme switching
  - dynamic progress bar
  - word-by-word or phrase-by-phrase reveal
  - subtle still-image movement
- Keep renderer-specific timing logic in the video layer, not in the extension UI layer.

### Migration Strategy
- Do not rewrite the carousel editor.
- Add reel support alongside the current carousel system.
- Reuse current slide content and controls wherever possible.
- Start with one supported template:
  - story-url listicle or photo-style scenes
- After the first template is stable, expand to:
  - explainer
  - stats
  - timeline
  - comparison

### Suggested Rollout
1. Define and freeze the shared reel schema.
2. Build payload export from current editor state.
3. Build Remotion renderer for one template and one publication.
4. Match cover, non-cover, and outro styling against the editor.
5. Add preview action from the extension.
6. Add production MP4 export.
7. Expand to more templates and both publications.

### Risks
- Schema drift between extension and renderer if both evolve independently.
- Editors may expect carousel controls to map one-to-one to video behavior when some controls are output-specific.
- Browser-side video export may appear simpler at first but become expensive to maintain as animation complexity grows.
- Font and asset loading differences can cause subtle visual mismatches unless theme and asset references are normalized.

### Mitigations
- Keep one shared schema and version it.
- Keep typography constants and publication theme values in a shared place.
- Add visual QA checks comparing:
  - extension cover
  - extension non-cover slide
  - Remotion cover
  - Remotion non-cover scene
  - Remotion outro
- Start with one template and publication before expanding.

### Success Criteria
- Editor can create a reel without re-entering story content in a second tool.
- Reel output matches extension brand styling closely enough that editors see it as the same product system in video form.
- Scene durations adapt automatically to content length.
- Non-cover body text matches the editor’s visual scale by default.
- Export path is reliable enough for normal newsroom use.

### Infographic Prompt Sheet
- Same structure as SEO prompt sheets.
- Prompt body from the sheet is appended after article metadata/content built by the extension.
- Prompt/model values are stored per publication.
- There is no built-in infographic prompt fallback for generation.
- If no stored infographic prompt exists, the Settings page shows an OAT-styled danger alert in the Infographic Prompt tab and infographic generation is blocked until `Refresh Prompt from Google Sheet` succeeds.
- Refresh diagnostics mirror the SEO prompt flow:
  - publication and CSV URL are logged
  - selected version/model are logged
  - public-sheet/login redirect errors are surfaced explicitly

## Instagram Posting
### Current Targets
- Live publication targets:
  - DH Instagram account
  - Prajavani Instagram account
- Testing target:
  - separate testing Instagram account used only by `Test Post to IG`

### Requirements
- Public image URLs reachable by Meta
- Instagram Business or Creator account
- While unpublished:
  - account must be added as `Instagram Tester`
  - invite must be accepted inside Instagram
- Required permissions:
  - `instagram_business_basic`
  - `instagram_business_content_publish`
- Optional permissions:
  - `instagram_business_manage_messages`
  - `instagram_business_manage_comments`

### Token Model
- Uses Instagram Login, not the old Facebook Page token flow.
- Dashboard-generated token is already long-lived.
- No `fb_exchange_token` step is required.
- `instagram_account_id` is the Instagram user ID, not a Facebook Page ID.

### Local Helper Files
- `Non Extension files/insta/config.example.json`
  - local config shape
- `get-long-lived-token.js`
  - token verification helper
- `get-long-lived-page-token.js`
  - legacy Page-token notice only
- `setup-helper.js`
  - `/me` verification plus unpublished media container test
- `test-connection.js`
  - account-read plus posting-access test
- `verify-permissions.js`
  - `/me` plus `/media` check
- `instagram-poster.js`
  - node-side direct publish helper
- `supabase-storage.js`, `upload-helper.js`
  - storage upload/delete helpers
- Legacy only:
  - `diagnose.js`
  - `check-page.js`
  - `get-page-token.js`
  - `simple-test.js`

### Limits
- Supported formats:
  - JPG
  - PNG
- Aspect ratio: `4:5` to `1.91:1`
- Minimum resolution: `320px`
- Maximum file size: `8MB`
- Direct API publish path is intentionally clamped to `10` images.
- `11-20` slide support in the editor is QR/mobile-share only.

### Video Carousel Plan
#### Product Goal
- Support Instagram carousel items where selected slides use video as the background layer.
- Video should sit behind the same heading, body, labels, branding, and overlays already used for image slides.
- The first target is carousel posting, not Reels.

#### Recommended MVP Scope
- Keep the current carousel editor and posting model.
- Add video as a slide-level media type instead of building a separate video-post workflow.
- Support mixed carousels:
  - image slides rendered to JPG as today
  - video slides exported to MP4
- Keep the existing `<=10` item direct-post policy for API posting.
- Keep `4:5` as the standard output ratio for both images and videos.

#### Current First Slice
- Implemented on the editor branch:
  - all `Add video slide after` actions now insert the same generic `listicle-item` style video slide layout
  - inserted video slides always expose and render both title and body, including when added after the cover slide
  - `Delete this slide` action for non–Story URL video-backed slides in the same slide actions block for any assigned Instagram posting role
  - per-slide `backgroundMedia` state for video metadata
  - video backgrounds now default to `contain` fit so newly loaded videos show fully instead of starting cropped, and replacing a video source resets fit to `contain` instead of inheriting a stale crop
  - Story URL slide sync persists `backgroundMedia`, trim/framing state, and non-cover text scaling through `data.listicleItems`, so video edits survive slide switches and Story URL slide rebuilds
  - local uploaded videos now keep an in-memory asset reference per slide, so the video stays attached even though the browser file input itself cannot retain its selected file across panel rerenders
  - collapsible `Video background` settings panel in the editor
  - preview sound toggle in the `Video background` panel for any assigned Instagram posting role so editors can unmute the local canvas video preview
  - video background controls now use a denser media-control layout so the toolbar, trim rail, and timing readouts fit the editor panel cleanly
  - video preview lifecycle now logs to the browser console with `[VideoBackground]` for source attach/load/play/error debugging
  - video export preserves the already-drawn background frame when rendering overlays, so MP4 slides do not export as black video with text-only overlays
  - browser-side carousel video export now preserves the source video's audio track when the browser can expose it through the local recording pipeline
  - current-slide video preview behind the Story URL foreground chrome
  - direct canvas interactions for video framing:
    - drag to move background video
    - mouse wheel to zoom background video
    - `Reset framing` action in the video panel
  - timeline-style trim controls with live playback time display
  - compact visual trim timeline with:
      - play / pause
      - draggable start / end handles
      - pointer-capture based dragging so trim handles stay attached more reliably while dragging
      - handle clicks now take priority over rail scrubbing, including clicks on the `S` / `E` labels
      - trim selection overlay no longer intercepts handle clicks; handles are layered above the rail visuals
      - start / end handles now use a larger hit target to make drag interactions easier
      - clickable scrub rail
      - moving playhead
  - preview-side validation against Instagram-safe clip limits:
    - minimum 3 seconds
    - maximum 15 minutes
    - 1 GB source file warning when local file size is known
  - browser-side MP4 recording path for video slides when `MediaRecorder` supports MP4
  - typed `mediaItems` upload payload for direct Instagram posting
  - mixed-media QR/mobile-share upload for `11-20` slides using typed manifest items and the GitHub Pages viewer
  - video background editing enabled for:
    - cover slides
    - Story URL item slides
    - database infographic slides (`comparison`, `explainer`, `bullets`, `steps`, `timeline`, `stats`)
- Not implemented yet:
  - persisted remote video asset management beyond current slide metadata

#### Editor Model Changes
- Each slide should support a background media object instead of assuming image-only rendering.
- Suggested slide media shape:
```json
{
  "type": "image | video",
  "url": "",
  "fileName": "",
  "fit": "cover",
  "offsetX": 0,
  "offsetY": 0,
  "scale": 1,
  "trimStartMs": 0,
  "trimDurationMs": 0,
  "muted": true,
  "posterUrl": ""
}
```
- Slide text/layout data should remain independent from background media so templates can work with either image or video.
- Existing text, numbering, labels, and branding should remain in the slide model and render above the media layer.

#### Editor UI Changes
- Add a clear `Add Slide` flow for mixed-media carousels so users can insert a new image or video slide without rewriting the story import.
- Add a per-slide media picker:
  - image upload/select
  - video upload/select
- Add slide-level media controls for video:
  - trim start
  - clip duration
  - reset framing
- Video framing should use direct manipulation on the preview surface instead of crop/focal dropdown controls.
  - drag on canvas to move
  - mouse wheel to zoom
- Video should preview in the editor behind text instead of replacing the text layout.
- Do not put this logic directly into `editor/editor.js` if avoidable; prefer a focused video-background module plus editor integration hooks.
- Inserted slides do not need a new reordering system for this feature.
- Inserted video slides should still be removable and compatible with current numbering and template-specific rules.

#### Story URL Parity Requirement
- Video slides should inherit the same foreground layout used by Story URL Instagram slides.
- Required foreground elements on top of the video background:
  - progress bar
  - publication logo
  - heading
  - body
- The requirement is visual parity with the current Story URL Instagram slide treatment, with only the background media changing from image to video.
- This means video should act as a background layer behind the current slide chrome rather than introducing a new standalone template style.
- For Story URL item slides, explicitly clearing title/body in the editor should keep those fields empty in preview instead of restoring source text fallbacks.
- Cover and database infographic slides also allow the same video background layer, but they keep their native foreground layout/content instead of being converted into Story URL slide styling.

#### Rendering Architecture
- Canvas-only rendering is sufficient for image slides but not for final video slides.
- For video slides, the extension needs two layers:
  - editor preview layer:
    - HTML video element behind foreground text/overlays for authoring
  - export/composition layer:
    - actual video compositing that burns text/branding into the MP4
- A pure preview without video export is not enough for Instagram posting because Instagram needs a finished MP4, not a DOM preview.

#### Export Pipeline
- Image slides:
  - keep current canvas -> JPG export path
- Video slides:
  - load background video
  - composite text/branding overlays into the video
  - export a final MP4 at the same carousel aspect ratio
- Current implementation:
  - uses browser-side canvas recording for video slides
  - attempts to mux the source video's audio track into the recorded MP4 when supported by the browser audio pipeline
  - requires MP4 support from `MediaRecorder`
  - blocks video slide export if the browser cannot record MP4
- Practical export requirement:
  - use a real video composition/export pipeline for slides with video backgrounds
  - do not rely on screenshotting the video frame unless the slide is intentionally meant to be static

#### Posting Pipeline Changes
- Replace the image-only upload payload with a typed media payload.
- Suggested media payload shape from editor to background / edge function:
```json
[
  { "type": "image", "url": "https://..." },
  { "type": "video", "url": "https://..." }
]
```
- `instagram-post` should be extended to:
  - create image child containers with `image_url`
  - create video child containers with `video_url`
  - poll video child status until ready
  - create the parent carousel container with mixed child IDs
  - publish the parent container
- Current implementation:
  - direct `<=10` slide posting accepts mixed `image` / `video` items
  - `11-20` QR/mobile-share upload accepts mixed `image` / `video` items for all Instagram posting roles

#### API Notes
- Carousel video items are supported by Instagram API, but they are asynchronous.
- Video child containers should be treated as processing jobs before the parent carousel is created.
- Reels-specific flow should stay out of this feature unless a separate reel-post path is added later.

#### Storage and Cleanup
- Video uploads should use the same public temporary bucket pattern as image uploads unless a separate bucket is needed for file-size policy reasons.
- Cleanup policy should stay folder-based:
  - immediate cleanup after successful direct publish
  - scheduled retention cleanup for older QR/mobile-share uploads
- If video file sizes exceed current bucket limits, storage policy and bucket limits must be reviewed before rollout.

#### Constraints
- Keep the direct-post cap at `10` total carousel items.
- Use a consistent output ratio across all items in the same carousel.
- Prefer MP4/H.264/AAC for generated video slides.
- Video slides should be introduced first for a narrow template subset before expanding to all templates.

#### Suggested Delivery Order
1. Add slide-level video background model and editor preview.
2. Add per-slide video controls for crop/fit/trim.
3. Build video export/composition for one template family.
4. Extend upload payloads to support mixed media.
5. Extend `instagram-post` for mixed image/video carousel containers.
6. Add validation and user-facing errors for unsupported combinations.
7. Expand support to more templates after one layout is stable.

#### Non-Goals For First Pass
- No music library integration.
- No Reel-first workflow.
- No attempt to animate every existing text slide automatically.
- No support for more than `10` direct-post items.

## Supabase Storage For Instagram Images
### Bucket Setup
- Bucket: `instagram-temp`
- Public: enabled
- File size limit: `10 MB`
- Allowed MIME types:
  - `image/png`
  - `image/jpeg`
  - `image/jpg`
  - `video/mp4` for mixed-media QR/mobile-share uploads

### Storage Policies
```sql
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING ( bucket_id = 'instagram-temp' );

CREATE POLICY "Authenticated Upload"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'instagram-temp'
  AND auth.role() = 'authenticated'
);

CREATE POLICY "Authenticated Delete"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'instagram-temp'
  AND auth.role() = 'authenticated'
);
```

### Usage
- Upload path uses compact keys: `YYYY-MM-DD/<runId>/sNN.jpg` and `YYYY-MM-DD/<runId>/sNN.mp4`
- Gallery viewer uses compact manifest payloads instead of full URL arrays when possible
- Image-only GitHub Pages links keep the legacy `count` manifest for compatibility with the currently deployed QR viewer
- Both mobile gallery viewers support typed manifest items for mixed media:
  - static viewer: `Non Extension files/mobile-gallery-viewer/index.html`
  - edge-function viewer: `instagram-mobile-gallery`
- Cleanup options:
  - immediate folder cleanup after successful direct publish
  - scheduled retention cleanup for QR/mobile-share uploads via Supabase cron
  - manual full-bucket cleanup from the editor button

## Supabase Edge Functions
### `openrouter-proxy`
- Purpose:
  - keep OpenRouter API key server-side
- Main secrets:
  - `OPENROUTER_API_KEY`
  - publication-specific overrides if configured
- Other config:
  - `ALLOWED_ORIGINS`
  - `verify_jwt = false` in function config

### `instagram-post`
- Purpose:
  - single-image or carousel publish to Instagram
- Local deploy helper env:
  - `Non Extension files/supabase/.env.example` documents `SUPABASE_ACCESS_TOKEN` and `SUPABASE_PROJECT_REF`
  - `Non Extension files/supabase/.env.local` is the ignored local file to fill before running CLI deploy commands
- Auth expectations:
  - hosted web-editor requests must include `Authorization: Bearer <supabase access token>`
  - missing or invalid JWT requests are rejected before publish handling
- Response modes:
  - normal JSON response for resolve-only and non-progress callers
  - `application/x-ndjson` progress stream for direct-post callers that request live progress updates
- Debugging:
  - current debug build returns `build`, `source`, and `details` fields on edge-function errors
  - logs step-by-step progress with `scope: "instagram-post"` for:
    - child container creation
    - content publishing limit checks
    - video processing status polling
    - parent carousel status polling before publish
    - carousel container creation
    - final publish
  - progress stream emits user-facing milestones plus estimated percentages derived from those phases and polling attempts
  - Main secrets:
  - live:
    - `IG_ACCOUNT_ID_DH`, `IG_ACCESS_TOKEN_DH`
    - `IG_ACCOUNT_ID_PRAJAVANI`, `IG_ACCESS_TOKEN_PRAJAVANI`
  - testing:
    - `IG_ACCOUNT_ID`, `IG_ACCESS_TOKEN`
- Optional secrets:
  - `IG_API_VERSION` default `v25.0`
  - `IG_GRAPH_HOST` default `https://graph.instagram.com`
- Request payload:
```json
{
  "imageUrls": ["https://..."],
  "caption": "Optional caption",
  "publication": "dh",
  "target": "testing"
}
```
- Selection logic:
  - `target="testing"` -> testing secrets
  - publication `dh` -> DH live secrets
  - publication `prajavani` -> Prajavani live secrets
- There is no fallback between testing and live secrets.
- Runtime host is `graph.instagram.com`.
- Internal flow:
  - preflight check -> `GET /{ig-user-id}/content_publishing_limit`
  - single image -> `/media` -> `/media_publish`
  - carousel -> child `/media` containers -> parent `/media` -> `/media_publish`
  - if quota is exhausted, the function stops before creating containers and returns a quota-specific error
  - video/container status polling is intentionally slower to avoid aggressive repeated Instagram requests

### `instagram-cleanup`
- Purpose:
  - delete one upload folder, perform retention cleanup, or delete the full `instagram-temp` bucket
- Main secrets:
  - `IG_SUPABASE_URL`
  - `IG_SERVICE_ROLE_KEY`
- Optional:
  - `IG_BUCKET`
  - `IG_CLEANUP_SECRET` for scheduled retention calls
- Request modes:
  - `{ "baseFolder": "YYYY-MM-DD/<runId>" }` -> scoped folder cleanup
  - `{ "deleteOlderThanHours": 24 }` -> retention cleanup for folders older than 24 hours
  - `{ "deleteAll": true }` -> manual full-bucket cleanup

### `instagram-storage-usage`
- Purpose:
  - report live storage usage for the editor admin panel
- Main secrets:
  - `IG_SUPABASE_URL`
  - `IG_SERVICE_ROLE_KEY`
- Optional:
  - `IG_BUCKET` default `instagram-temp`
- Behavior:
  - validates the caller's Supabase JWT
  - lists storage buckets with the service role
  - recursively sums file sizes from storage object metadata
  - returns both:
    - total file-storage usage across project buckets
    - `instagram-temp` bucket usage

## Future Scope
- Add multi-account selection in the UI if publication-specific routing stops being enough.
- Add a `Headline Evaluator` flow:
  - prompt and model managed from Settings (publication-aware, same pattern as SEO/Infographic prompts)
  - evaluation request handled by background and routed through Supabase edge function
  - dedicated Supabase env secrets for headline-eval model access (`OPENROUTER_API_KEY_HEADLINE` with optional `..._DH` / `..._PV`)
- Add reasoning/search forwarding only when explicitly enabled.
- Keep cost-sensitive defaults conservative.
