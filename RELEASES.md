# Release Notes

High-level feature history for the CMS Editorial Tooling Chrome Extension.

---

## Phase 1 — One-Click SEO Extension

- Initial Chrome extension for Quintype CMS
- Content scraping from active CMS page
- LLM-powered SEO generation (GPT-4o-mini, later upgraded to GPT-4o)
- Sheet-driven prompt refresh via Google Sheets options UI
- Extension and toolbar icons, manifest configuration

---

## Phase 2 — Infographic Generation

- AI-powered infographic generation from CMS article content
- Article-type detection and template selection
- Scroll-triggered animations in generated infographics
- Editable infographic preview with live editing
- Supabase database integration for saving and retrieving infographics
- Infographic caching by story path — retrieves saved output instead of regenerating
- Sheet-driven prompt tabs per publication (DH / PV)
- Require sheet prompts before generating SEO or infographics

---

## Phase 3 — Multi-Publication Support and Prompt Governance

- Per-publication prompt tabs and sheet model support
- PV-specific SEO prompt refinements and headline/slug behavior
- Publication-specific outro slide styling (DH / PV)
- OpenRouter proxy via Supabase for per-feature model keys
- Infographic prompt tabs in popup and options UI

---

## Phase 4 — Instagram Carousel and Posting

- Instagram carousel builder integrated into the extension editor
- Direct Instagram posting via Instagram Graph API
- Role-based posting controls (DH, PV, test accounts)
- Account confirmation modal before going live
- Mixed image/video slide support
- Instagram upload and backend cleanup flow
- Supabase storage for temporary carousel media
- Post confirmation and progress tracking

---

## Phase 5 — Editor Modularisation

- Refactored editor into dedicated modules: slide model builder, UI controls, text utilities, load modal, database controller, renderers, story fetch logic
- Story URL load flow with line-based ellipsis controls
- Live hero image editor with zoom controls
- Listicle-to-carousel input and media resolver for Instagram/YouTube thumbnails
- Visual-story support and cover section tag

---

## Phase 6 — Infographic Template Expansion

- Collapsible infographic shell across all templates
- Horoscope carousel with fill controls and URL hero presets
- Comparison layout with paired points structure
- Stats size sliders and typography controls
- Cover inset image with live circle/image editing
- Non-cover overlay opacity control

---

## Phase 7 — Remotion Reel Pipeline

- Remotion-based reel rendering server (Render-hosted)
- Reel render jobs managed via Supabase table
- Reel export available to users with Instagram posting role
- Animated counting dots on carousel progress bar
- Editor sidebar redesign with grouping, readouts, and cleaner actions
- Video background editing and video slide support

---

## Phase 8 — Hosted Web App and Auth Bridge

- Hosted web app scaffold (GitHub Pages) as companion to extension
- Hosted carousel editor and reel export surfaces
- Auth bridge: extension session handed off to hosted editor via secure token flow
- Synced logout between hosted app and extension session
- Hosted Instagram direct posting using JWT from hosted auth
- CMS auth-error handling and login action toasts

---

## Phase 9 — Varta Setu Checker and Additional Modules

- Varta Setu fact-checking module integrated into extension
- Normalized PV publication alias handling
- App shell navigation and home links across hosted pages
- Simplified webapp home and hardened checker bridge fallback
- Reel export restricted to local renderer only

---

## Phase 10 — Editor UX Refinements

- Explainer point heading slider
- Sidebar slider value readouts
- DH editor typography and cover accent updates
- Listicle number color fixes and reset-default behavior
- Hero override acting on current slide with URL/file support
