# Privacy Policy for CMS Tools (Chrome Extension)

Effective date: February 10, 2026  
Last updated: March 12, 2026

The Printers Mysore Pvt Ltd ("we", "our", "us") provides the CMS Tools Chrome Extension and related backend services used for supported editorial workflows. This Privacy Policy explains what data the extension and connected services handle, how it is used, and with whom it is shared.

## 1. Scope

This policy applies to data handled when authorized users use supported Quintype CMS workflows, including SEO generation, infographic and carousel creation, clipboard actions, optional Instagram posting, and optional mobile-share workflows.

## 2. Data We Handle

### A) Account and authentication data
- Email and password entered in the extension login form.
- Supabase authentication session tokens and related session metadata.

Purpose:
- To authenticate users and maintain signed-in session state.

Storage:
- Stored in Chrome extension local storage as `supabase_session`.

### B) Editorial content and metadata
- Story headline, body, slug, source URL, and related metadata from supported CMS pages.
- SEO text or JSON you explicitly paste from the clipboard when using SEO workflows.
- Article and media metadata used for infographic and carousel workflows, such as hero image URLs and story card content.

Purpose:
- To generate SEO fields, infographic outputs, and editor-ready carousel content.
- To paste SEO fields back into CMS when requested.

### C) Generated assets and temporary workflow files
- Generated infographic and carousel data.
- Temporary rendered image files uploaded for Instagram posting or mobile-share workflows.
- Public image URLs created from temporary storage when you choose to publish or open a mobile-share flow.

Purpose:
- To support image export, optional direct Instagram posting, and optional QR/mobile-share workflows.

### D) User settings and operational data
- Active publication selection.
- Prompt, model, and workflow configuration settings.
- Extension logs and limited debugging metadata.
- Cache data used to reduce repeated processing.

Purpose:
- To run the extension correctly, keep the active publication in sync, troubleshoot issues, and reduce repeated API work.

Storage:
- Stored in Chrome sync storage and local storage, depending on the setting or cache type.

### E) Optional Instagram posting data
- Image URLs and captions you explicitly submit for posting.
- Publication routing data used to choose the configured Instagram destination.

Purpose:
- To publish content through the configured Instagram posting backend.

## 3. How We Use Data

We use handled data only to provide the extension's features and supporting operations:
- Authenticate users.
- Generate SEO and infographic output through configured backend services.
- Copy or paste content at your request.
- Load publication-specific prompt and model configuration.
- Save or update infographic-related backend records where configured.
- Upload temporary images for export, QR/mobile-share, or Instagram workflows.
- Publish content to Instagram only when you explicitly trigger a posting action.
- Maintain logs and cache for functionality, reliability, and troubleshooting.

## 4. Data Sharing and Third Parties

The extension shares data only with services required for the above features:
- Supabase, for authentication, database access, storage, and Edge Functions.
- OpenRouter, through a Supabase Edge Function proxy, for AI generation requests.
- Google Sheets, when published prompt sheets are configured as prompt sources.
- Quintype and related CMS/public endpoints, for story and media retrieval.
- Instagram Graph API, through the configured posting backend, only when you use Instagram-related features.

We do not sell personal data.

## 5. Chrome Extension Permissions and Why They Are Needed

- `storage`: save session state, settings, logs, and cache.
- `clipboardRead`: read SEO content when you explicitly use paste workflows.
- `clipboardWrite`: copy generated or processed content when you explicitly use copy workflows.
- Host permissions: access configured CMS, Supabase, Google Sheets, Instagram, and related media endpoints needed for supported workflows.

## 6. Retention

- Local extension data remains until you log out, clear extension data, or uninstall the extension.
- Synced settings remain until you change or remove them.
- Backend records, caches, or temporary image files remain in the configured backend until deleted by automated cleanup, manual cleanup, or backend retention practices.

## 7. Security

Data is transmitted over HTTPS/TLS endpoints used by the extension and its connected services. Authentication tokens are stored in Chrome extension storage and used for authenticated requests. When you use Instagram posting or mobile-share workflows, temporary image files may be exposed through public URLs so that Instagram or a mobile device can access them.

## 8. Your Choices

You can:
- Log out of the extension to remove active session state.
- Clear logs from settings where that option is available.
- Use cleanup actions for temporary Instagram/mobile-share images when provided.
- Remove the extension to stop local data handling and remove extension-stored data.
- Contact us to request deletion of backend-stored records where applicable.

## 9. Children

The extension is not directed to children under 13, and we do not knowingly collect personal data from children.

## 10. Changes to This Policy

We may update this Privacy Policy from time to time. When we do, we will update the "Last updated" date above.

## 11. Contact

Developer/Company: The Printers Mysore Pvt Ltd  
Email: suhas.bhandari@printersmysore.co.in
