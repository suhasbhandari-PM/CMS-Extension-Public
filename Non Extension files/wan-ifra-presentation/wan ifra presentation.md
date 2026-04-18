# From Story to Structured Impact: One-Click Infographics for Every Newsroom

## Slide 1 - Title Visual
Layout:
1. Left side: screenshot/visual of plain article text or bullet-heavy summary.
2. Right side: screenshot/visual of the generated infographic.
3. Center/Top: presentation title.

Speaker line:
1. "This is the same story shown in two forms: plain text vs structured visual storytelling."

## Slide 2 - Problem Statement
Why we need structured content:
1. The content is not the problem; format is the bottleneck.
2. Readers, especially mobile-first younger audiences, scan quickly and need clarity at a glance.
3. Generic text articles often bury key takeaways in dense narrative flow, increasing effort and drop-off.
4. Summaries are trying to reduce time-to-understanding so the same journalism can shine.

How publishers have tried to solve it:
1. Most publishers stop at plain paragraph summaries.
2. The next level is basic bullet-point summaries.
3. At best, this improves brevity, but it usually does not add structure (hierarchy, sequence, comparison) needed for high-impact understanding.

## Slide 3 - How We Are Solving It
1. We generate structured analysis from the article, not just generic bullets.
2. We map that structure into template-aware outputs (explainer, comparison, timeline, how-to, brief, general).
3. We run this inside the CMS flow via extension actions so editors do not leave their publishing workflow.
4. Editors can review and edit the generated result before publishing, maintaining editorial control.
5. Generated metadata is stored and reused for downstream outputs like Instagram carousels.

## Slide 4 - What the Infographic Contains
1. Headline: The main story angle shown as the top identifier of the infographic.
2. In one line summary: A single-line takeaway that captures the core message quickly.
3. Key points: 3-6 structured points that change by template type (explainer = core ideas, comparison = parallel left-right pairs, timeline = chronological events, how-to = ordered steps, brief = compact facts, general = flexible highlights).
4. Section titles: Template-aware labels that group the points into meaningful blocks.
5. Key statistics: Quantitative highlights extracted only from values explicitly present in the article.
6. Collapsed summary header + expand interaction: A compact preview state that expands to full content on click.
7. AI disclaimer footer: A transparency line indicating AI-assisted processing with editorial review context.

## Slide 5 - Workflow Integration
Now we have a functionality to convert articles into nice infographics. How do we integrate this into editorial workflow? This is where our AI built extension to add this to our CMS. The extension injects action buttons directly into CMS story pages so editors can run generation without leaving the article workflow.

## Demo
## Demo CMS Links (DH)
- Brief (Budget): https://dh-sandbox.quintype.com/story/b77c1471-d394-47ad-a91c-de117fda358a
- Explainer (Water Stress): https://dh-sandbox.quintype.com/story/df44ccdf-aa13-47c8-8bac-4a193299e0c7

## End-to-End Workflow
1. Editorial user opens an article and finalizes the story with hero image.
2. User clicks `Create Infographic` in the extension.
3. The extension generates and shows infographic preview to the editor.
4. Generated embed HTML is auto-copied to clipboard.
5. Editor can live-edit headline/content directly in preview before publishing.
6. The infographic record is saved to the database with metadata, including hero image reference, for downstream reuse.
If the preview looks good:
1. Embed code is already copied to clipboard.
2. Editor chooses placement in the article.
3. Editor pastes embed and publishes.

## Slide 6 - DH links by template:
- How-to: https://dh-sandbox-web.quintype.io/education/how-to-verify-a-viral-claim-before-sharing-1400234
- General: https://dh-sandbox-web.quintype.io/education/what-to-watch-in-the-next-quarter-for-digital-newsrooms-1400235
- Brief: https://dh-sandbox-web.quintype.io/education/union-budget-quick-brief-what-changed-this-year-1400236
- Timeline: https://dh-sandbox-web.quintype.io/education/how-indias-ev-policy-evolved-over-the-last-decade-1400237
- Comparison: https://dh-sandbox-web.quintype.io/education/metro-vs-bus-priority-what-improves-commute-time-faster-1400238
- Explainer: https://dh-sandbox-web.quintype.io/education/why-bengalurus-water-stress-is-becoming-a-year-round-issue-1400239

## Infographic Builder (Manual Authoring Mode)
If editorial users want custom content beyond auto-generated output:
1. Open Infographic Builder.
2. Create and edit infographic manually.
3. Copy final embed and publish.


## Slide 7 - Publication Toggle (DH / PV)
1. Publication is selected from the extension popup toggle.
2. This changes prompt/model selection and language behavior.
3. It also switches template styling and brand behavior (colors, typography, collapsed copy).
4. Same editorial flow, publication-specific output.


## Template Showcase
Show all available in-article infographic templates and explain where each template is best suited.

PV links by template:
- Brief: https://prajavani-web.qtstage.io/testsection/budget-242115
- How-to: https://prajavani-web.qtstage.io/testsection/fake_news-242112
- Timeline: https://prajavani-web.qtstage.io/testsection/ev-242111
- Comparison: https://prajavani-web.qtstage.io/testsection/metro_vs_bus-242110
- Explainer: https://prajavani-web.qtstage.io/testsection/water_issues-242109
- General: https://prajavani-web.qtstage.io/testsection/digital-news-242108



## Slide 8 - Cost Per Generation
Mini phrase: `Small tokens, big scale`

Current setup:
1. Current model in use is `openai/gpt-4o`.
2. Cost is driven by tokens.
3. Input tokens (article title + body + prompt): `~1,500`.
4. Output tokens (content used for infographic creation): `~320`.

Estimated cost per generation:
1. PV reference: around `0.008 USD` (`~0.75 INR`).
2. DH reference: around `0.007 USD` (`~0.66 INR`).

At scale (`500` articles/day):
1. PV: `~375 INR/day`.
2. DH: `~330 INR/day`.
3. Practical planning view: usually under `400 INR/day`.

Why this stays efficient:
1. LLM is used only for structured analysis output (`JSON`), not full design generation.
2. HTML is created inside the extension using predefined templates, so layout/presentation does not consume additional model tokens.

## Slide 9 - Scale up Cost
3. Monthly planning formula: `monthly cost = avg cost per generation x monthly generations`.
4. Even at scale, per-generation cost remains manageable for newsroom usage.
If we switch models, expected per-generation cost (same token profile):

| Model | Est. USD / generation | Est. INR / generation (at 94 INR/USD) |
|---|---:|---:|
| `gpt-5-pro` | `0.058554` | `5.504` |
| `gpt-4o` | `0.006672` | `0.627` |
| `gpt-4.1` | `0.005337` | `0.502` |
| `gpt-5` | `0.004880` | `0.459` |
| `gpt-4.1-mini` | `0.001067` | `0.100` |
| `gpt-5-mini` | `0.000976` | `0.092` |
| `gpt-4o-mini` | `0.000400` | `0.038` |
| `gpt-4.1-nano` | `0.000267` | `0.025` |
| `gpt-5-nano` | `0.000195` | `0.018` |



Demo this flow.

## Slide 10 - Quality Control at Scale
If output quality needs tuning:
1. Update prompt/model in Google Sheet.
2. Use extension refresh action to fetch latest prompt config.
3. Users get improved output without extension reinstall.

Show the sheet and refresh flow in demo.

## Slide 11 - Beyond Infographics: Instagram Carousel Creation
Once infographic data is generated, it can power social outputs too.

Important linkage: infographic data generated in the earlier step is stored in the database, and the Instagram creator reads that same stored analysis/metadata as its content source.

Demo:
1. Generate Instagram carousel from article data.
2. Show database record linkage (infographic content + hero image reference).
3. Change photo.
4. Adjust hero image position/scale.
5. Edit slide content.

## Slide 12 - Future Scope
1. Personalized Feed Experience
   Description: Build a personalized feed populated with article-based Instagram carousels.
   Instruction: open `wan-ifra-presentation/carousel-feed.static.html` to demo the Instagram-style feed experience.
2. Direct Social Publishing
   Description: Post generated Instagram carousels directly to official Instagram pages via API.
3. Automated Infographic Generation
   Description: After editorial approval, automate infographic generation for all eligible articles on the site.
4. Model And Prompt Optimization
   Description: Run thorough testing across model and prompt combinations to maximize data accuracy.

## Demo Links (Published)
- Brief: https://prajavani-web.qtstage.io/testsection/budget-242115
- How-to: https://prajavani-web.qtstage.io/testsection/fake_news-242112
- Timeline: https://prajavani-web.qtstage.io/testsection/ev-242111
- Comparison: https://prajavani-web.qtstage.io/testsection/metro_vs_bus-242110
- Explainer: https://prajavani-web.qtstage.io/testsection/water_issues-242109
- General: https://prajavani-web.qtstage.io/testsection/digital-news-242108

## Demo Links (DH Sandbox)
- How-to: https://dh-sandbox-web.quintype.io/education/how-to-verify-a-viral-claim-before-sharing-1400234
- General: https://dh-sandbox-web.quintype.io/education/what-to-watch-in-the-next-quarter-for-digital-newsrooms-1400235
- Brief: https://dh-sandbox-web.quintype.io/education/union-budget-quick-brief-what-changed-this-year-1400236
- Timeline: https://dh-sandbox-web.quintype.io/education/how-indias-ev-policy-evolved-over-the-last-decade-1400237
- Comparison: https://dh-sandbox-web.quintype.io/education/metro-vs-bus-priority-what-improves-commute-time-faster-1400238
- Explainer: https://dh-sandbox-web.quintype.io/education/why-bengalurus-water-stress-is-becoming-a-year-round-issue-1400239

