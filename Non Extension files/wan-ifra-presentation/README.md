# WAN IFRA Presentation Workspace

## Structure
- `wan ifra presentation.md`: presentation script.
- `examples/article-type-examples.json`: DH examples (one record per infographic article type).
- `examples/article-type-examples-pv.json`: Prajavani examples (one record per infographic article type).
- `examples/articles/*.md`: full article drafts mapped to each type.
- `outputs/infographics/*.html`: generated infographic embeds.
- `outputs/instagram/*.post.json`: generated Instagram post payloads (caption + image URL placeholders).
- `scripts/build-type-assets.js`: generates infographic + Instagram payload outputs for all types.
- `scripts/post-instagram-by-type.js`: posts all generated Instagram payloads (dry-run by default).

## Generate Assets
Run:

```bash
node wan-ifra-presentation/scripts/build-type-assets.js
```

This creates infographic HTML and Instagram payload files for:
- `explainer`
- `comparison`
- `timeline`
- `howto`
- `brief`
- `general`

For multi-publication outputs, files are written as:
- `outputs/infographics/dh.<type>.html`
- `outputs/infographics/prajavani.<type>.html`
- `outputs/instagram/dh.<type>.post.json`
- `outputs/instagram/prajavani.<type>.post.json`

Backward-compatible DH aliases are also written (for example `outputs/infographics/explainer.html`).

## Instagram Posting
Dry-run (no posting):

```bash
node wan-ifra-presentation/scripts/post-instagram-by-type.js
```

Live posting (requires valid `Non Extension files/insta/config.json` and real image URLs in payloads):

```bash
node wan-ifra-presentation/scripts/post-instagram-by-type.js --post
```
