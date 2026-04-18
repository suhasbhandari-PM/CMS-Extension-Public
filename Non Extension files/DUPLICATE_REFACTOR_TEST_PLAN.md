# Duplicate Refactor Test Plan

## Goal
Validate that moving duplicated logic into `shared-utils.js` did not change runtime behavior across popup, options, content script, editor, or background flows.

## Scope
- Shared helpers:
  - Publication key + storage keys
  - Default SEO prompt
  - Default infographic prompt body
  - Supabase config lookup
  - Supabase refresh-token session refresh
  - Editable-embed cleanup before copy
- Updated script loading:
  - `background.js` imports `shared-utils.js`
  - `manifest.json` content scripts load `shared-utils.js` before `content.js`
  - `popup.html`, `settings.html`, and `editor/index.html` load `shared-utils.js`

## Pre-Test Setup
1. Open `chrome://extensions`.
2. Turn on Developer mode.
3. Click **Reload** on this extension.
4. Open extension service worker logs:
   - `chrome://extensions` -> extension -> **Service worker** -> **Inspect views**
5. Keep one Quintype story edit page open for content-script tests.

## Smoke Checks
1. Open popup and verify it renders without console errors.
2. Open settings page and verify both tabs render (`SEO & Logs`, `Infographic Builder`) without errors.
3. Open editor from popup and verify canvas + controls render without errors.
4. On a Quintype manage page, verify tool buttons appear.

## Publication Flow Checks
1. In popup, switch publication to `PV`.
2. Close and reopen popup.
3. Expected: `PV` remains selected.
4. Open settings page.
5. Expected: settings logic reflects `PV` publication (prompt source/model area loads normally).
6. Open editor.
7. Expected: editor applies PV theme (same behavior as before refactor).
8. Repeat steps for `DH`.

## Prompt Fallback Checks
1. Open settings page.
2. In DevTools Console, clear prompt keys (optional):
   - `chrome.storage.sync.remove(['seoPrompt_dh','seoPromptVersion_dh','seoModel_dh','infPrompt_dh','infPromptVersion_dh','infModel_dh'])`
3. Reload settings page.
4. Expected:
   - SEO prompt area shows default SEO prompt text.
   - Infographic prompt area shows default infographic prompt body.

## SEO Generation Regression
1. On a Quintype story edit page, click **Create SEO**.
2. Wait for response and then click **Paste SEO** if required by your flow.
3. Expected:
   - No runtime error.
   - SEO fields populate as before.
   - JSON and legacy key-value parsing behavior remains unchanged.

## Infographic Generation + Copy Regression
1. On a Quintype story page, click **Create Infographic**.
2. Edit some text in the sidebar preview.
3. Click **Copy edited infographic embed**.
4. Paste output into a plain text editor.
5. Expected:
   - Copied HTML does not include edit-only attributes:
     - `contenteditable`
     - `data-editable`
     - `data-original-text`
     - `data-cleared`
   - `details.inf-collapsible` is copied without `open`.
   - No `inf-builder-control` nodes remain in copied HTML.

## Supabase Session Refresh Regression
1. Log in from popup.
2. In DevTools on any extension page (`popup`, `settings`, or `editor`), inspect session before forcing expiry:
```js
const before = (await chrome.storage.local.get('supabase_session')).supabase_session;
console.log('before', {
  hasAccess: !!before?.access_token,
  hasRefresh: !!before?.refresh_token,
  accessPrefix: before?.access_token?.slice(0, 16),
});
```
3. Force an expired access token while preserving refresh token:
```js
const data = await chrome.storage.local.get('supabase_session');
data.supabase_session.access_token = 'force-expired-token';
await chrome.storage.local.set(data);
console.log('forced expired token');
```
4. Trigger one of these actions:
   - Editor: refresh infographics list / fetch infographic by ID / cleanup
   - Content flow that calls background Supabase writes
5. Verify token and storage were refreshed:
```js
const after = (await chrome.storage.local.get('supabase_session')).supabase_session;
console.log('after', {
  hasAccess: !!after?.access_token,
  hasRefresh: !!after?.refresh_token,
  accessPrefix: after?.access_token?.slice(0, 16),
  changed: after?.access_token !== 'force-expired-token',
});
```
6. Expected:
   - Session refresh succeeds automatically when refresh token exists.
   - Action retries and continues normally.
   - `chrome.storage.local.supabase_session` gets updated (`changed: true` in check above).

## Background Worker Checks
1. In service worker console, run:
   - `typeof self.SeoExtensionShared`
2. Expected:
   - Result is `"object"`.
3. Trigger `getPromptFromSheet` and `getInfographicPromptFromSheet` from settings refresh buttons.
4. Optional storage verification in DevTools console:
```js
await chrome.storage.sync.get([
  'seoPromptVersion_dh',
  'seoPromptVersion_prajavani',
  'infPromptVersion_dh',
  'infPromptVersion_prajavani'
]);
```
5. Expected:
   - No `ReferenceError` for moved helper functions.
   - Prompt refresh still updates storage and UI.

## Negative / Error Handling Checks
1. Temporarily clear `SUPABASE_URL` or `SUPABASE_ANON_KEY` in `supabase-config.js`.
2. Reload extension.
3. Open popup/editor and attempt auth-dependent actions.
4. Expected:
   - Existing "Missing Supabase config" style errors still appear.
   - No crash loops.
5. Restore config and reload extension.

## Pass Criteria
- All flows above work without new console errors.
- Publication and prompt behavior matches pre-refactor behavior.
- Copied embed HTML remains clean and collapsed by default.
- Supabase refresh-token retry paths still succeed.
