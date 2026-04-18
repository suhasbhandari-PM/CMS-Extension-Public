<INSTRUCTIONS>
When the extension is updated (code, assets, permissions, flows, or configuration),
update EXTENSION.md in the same change set to reflect the latest architecture.

Keep EXTENSION.md structured and cheap to edit:
- Prefer short sections and stable summaries over long change-history paragraphs.
- Use headings/subheadings when a topic grows instead of appending more text to one bullet.
- Keep bullets concise; if a bullet starts becoming a wall of text, split it into smaller bullets or a dedicated subsection.
- Document behavior, limits, config, and file ownership; avoid recording every visual tweak unless it changes workflow or architecture.

When fixing Kannada text mojibake in embeds, use targeted replacement from the known-good original source text.
Replace only the text nodes (headings, labels, body copy, stat values, and bullet glyphs) and avoid re-encoding
or bulk charset conversions that can turn characters into ?.

Keep functions modularized when required: if a function/module grows beyond maintainable scope, split by
responsibility into focused files/functions while preserving behavior.

Before changing `editor/editor.js`, first check whether the change can be implemented by using or extending an
existing modular function/module (or adding a new focused module) instead of adding logic directly to `editor/editor.js`.

Rollout rule for new features:
- Any newly added feature must be implemented as tester-only first by default.
- Do not widen a new feature to editorial or broader roles/users unless the user explicitly confirms that rollout.
- After shipping a new tester-only feature, ask the user whether it can be moved to editorial access before making that change.
- Whenever preparing to merge or ship changes to `main` or `master`, explicitly ask the user which tester-only features, if any, should be moved to editorial access as part of that rollout.

When pushing changes, use split push rules:
- Changes to the QR viewer page `index.html` must be committed/pushed to `https://github.com/SuhasTPML/CMS-QR-Code` (`main`).
- All extension repository changes must be committed/pushed to `https://github.com/SuhasTPML/CMS-Extension` (current working branch).
- Do not mix these into a single repo push.
</INSTRUCTIONS>
