# Collapsed Infographic vs Extension-Generated HTML (Design Diff)

## Scope
- Extension side compared: `renderGeneralTemplateForExtension` output in `background.js`.
- Collapsed side compared: `collapsed infographic.html`.
- Note: Extension also generates other article-type layouts (`comparison`, `timeline`, `howto`, `brief`, `explainer`), which structurally differ even more from collapsed.

## 1) Selector Presence Diff

### Present in `collapsed infographic.html` but absent in extension-generated general template
- `.dh-inline-infographic .inf-disclaimer`
- `.dh-inline-infographic .inf-collapsible`
- `.dh-inline-infographic .inf-summary`
- `.dh-inline-infographic .inf-summary::-webkit-details-marker`
- `.dh-inline-infographic .inf-summary::marker`
- `.dh-inline-infographic .inf-collapsed-card`
- `.dh-inline-infographic .inf-collapsed-title`
- `.dh-inline-infographic .inf-collapsed-subtitle`
- `.dh-inline-infographic .inf-collapsed-text`
- `.dh-inline-infographic .inf-collapsed-title,.dh-inline-infographic .inf-collapsed-subtitle`
- `.dh-inline-infographic .inf-toggle-shell`
- `.dh-inline-infographic .inf-collapsed-btn`
- `.dh-inline-infographic .inf-less`
- `.dh-inline-infographic details[open] .inf-more`
- `.dh-inline-infographic details[open] .inf-less`
- `.dh-inline-infographic .inf-body`
- `.dh-inline-infographic .inf-summary:focus-visible`
- `.dh-inline-infographic .inf-arrow`
- `.dh-inline-infographic .inf-summary:hover .inf-collapsed-card`
- `.dh-inline-infographic .inf-summary:hover .inf-toggle-shell`
- `.dh-inline-infographic .inf-summary:hover .inf-arrow`
- `.dh-inline-infographic .inf-header-toggle`
- `.dh-inline-infographic .inf-summary .embed-header`
- `.dh-inline-infographic details[open] .inf-collapsed-card`
- `.dh-inline-infographic details[open] .inf-summary`
- `.dh-inline-infographic details[open] .inf-summary .embed-header`
- `.dh-inline-infographic details[open] .inf-header-toggle`
- `.dh-inline-infographic details[open] .inf-header-toggle:hover`
- `.dh-inline-infographic details[open] .inf-header-toggle .inf-arrow`
- `.dh-inline-infographic details[open] .inf-header-toggle:hover .inf-arrow`

### Present in extension-generated general template but absent in collapsed
- None (for selector names).

## 2) Shared Selector Property Diff

### `.dh-inline-infographic` (root container)
- Extension-generated:
  - No decorative border animation.
  - No `position: relative`.
- Collapsed:
  - `position: relative`.
  - `border: 2px solid transparent`.
  - Gradient border via layered `background` and `background-size`.
  - `animation: inf-border-move 6s linear infinite`.
  - Additional `@keyframes inf-border-move`.

### `.dh-inline-infographic .stats-grid`
- Extension-generated:
  - `padding: 4px 18px 10px`.
- Collapsed:
  - `padding: 4px 18px 4px`.
- Visual effect: collapsed has less bottom whitespace under stats.

### Shared selectors with effectively same base design (PV theme path)
- `.dh-inline-infographic .embed-header`
- `.dh-inline-infographic .embed-header h2`
- `.dh-inline-infographic .main-concept`
- `.dh-inline-infographic .main-concept-title`
- `.dh-inline-infographic .main-concept-text`
- `.dh-inline-infographic .section-label`
- `.dh-inline-infographic .section-label.stats-section`
- `.dh-inline-infographic .general-grid`
- `.dh-inline-infographic .general-card`
- `.dh-inline-infographic .general-title`
- `.dh-inline-infographic .general-body`
- `.dh-inline-infographic .general-card:hover`
- `.dh-inline-infographic .stat-card`
- `.dh-inline-infographic .stat-value`
- `.dh-inline-infographic .stat-label`
- `.dh-inline-infographic .stat-card:hover`

## 3) Mobile Rule Diff (`@media (max-width:700px)`)

### Extension-generated general template changes only
- `.general-card { flex: 1 1 100% }`
- `.stat-card { flex: 1 1 calc(33.333% - 6px); min-width: 100px }`

### Collapsed adds all of the above plus extra mobile compaction/toggle rules
- Side padding reductions from `18px` to `12px` on:
  - `.main-concept`
  - `.section-label`
  - `.section-label.stats-section`
  - `.general-grid`
  - `.stats-grid`
  - `.inf-disclaimer`
- Collapsed header/toggle compacting:
  - `.inf-collapsed-text { padding: 12px }`
  - `.inf-collapsed-title { font-size: 18px }`
  - `.inf-collapsed-subtitle { font-size: 13.5px }`
  - `.inf-toggle-shell` width shrinks to `50px`
  - Open-state summary grid changes to `1fr 50px`
  - Open-state header right padding becomes `12px`
  - Open-state arrow column width becomes `50px`

## 4) HTML Structure Diff (Design-Critical)

### Extension-generated general template structure
- Always expanded:
  - Root card
  - `.embed-header`
  - `.main-concept`
  - `.section-label`
  - `.general-grid`
  - optional stats section from `renderStatsSection`

### Collapsed structure
- Collapsible-first using semantic details/summary:
  - `<details class="inf-collapsible">`
  - `<summary class="inf-summary">` with collapsed teaser card and arrow shell.
  - On open: teaser hides, full header appears in a 2-column row (`headline | arrow column`).
  - Body content wrapped in `.inf-body`.
  - Disclaimer footer present (`.inf-disclaimer`).

## 5) Interaction Design Diff
- Extension-generated: card hover interactions only (general cards and stat cards).
- Collapsed: adds explicit expand/collapse interaction states:
  - summary hover styling,
  - arrow motion and rotation,
  - open-state arrow panel color/hover changes,
  - keyboard focus-visible ring on summary.

## 6) Content Rendering Nuance (Affects Look)
- Extension-generated cards render bullet as inline text prefix in title string.
- Collapsed sample wraps bullet and editable text in separate spans (`.inf-bullet`, `.inf-editable-text`) in sample markup.
- This can alter spacing/alignment consistency during editing or reflow.

## 7) Implementation Plan: Roll Out Collapsible Design Across All Templates

### Goal
- Make all extension infographic templates default to the new collapsible interaction pattern used in `collapsed infographic.html`.
- Standardize mobile side paddings and open-state header/toggle behavior for consistent rendering across widths.

### Phase 1: Shared Collapsible Wrapper + Shared CSS
- Create a shared renderer helper in `background.js` (for example `renderCollapsibleInfographicShell`) that wraps template body content with:
  - `<details class="inf-collapsible">`
  - `<summary class="inf-summary">` collapsed teaser + arrow shell
  - `.inf-body` expanded content container
- Centralize common collapse/toggle CSS once (instead of repeating in each template string):
  - `.inf-collapsed-card`, `.inf-toggle-shell`, `.inf-header-toggle`, `.inf-arrow`, open-state selectors, focus styles, hover styles.
- Move shared desktop/mobile spacing values into constants to avoid drift:
  - Desktop horizontal spacing: `18px`
  - Mobile horizontal spacing: `12px`
  - Toggle width desktop/mobile: `58px / 50px`

### Phase 2: Apply Wrapper to Each Template Renderer
- Update each template renderer to output its existing body inside the shared collapsible shell:
  - `renderExplainerTemplateForExtension`
  - `renderComparisonTemplateForExtension`
  - `renderTimelineTemplateForExtension`
  - `renderHowToTemplateForExtension`
  - `renderBriefTemplateForExtension`
  - `renderGeneralTemplateForExtension`
- Keep each template's inner section/layout class names intact (`key-points-grid`, `comparison-grid`, `timeline-list`, `steps-list`, `brief-grid`, `general-grid`) so only outer interaction model changes.

### Phase 3: Mobile Padding Standardization
- For all templates, align mobile paddings to collapsed design rules at `@media (max-width:700px)`:
  - `.main-concept`, `.section-label`, `.section-label.stats-section`, primary content grid/list container, `.stats-grid`, disclaimer.
  - Reduce side paddings from `18px` to `12px`.
- Ensure open-state header row uses fixed two-column structure on mobile:
  - `grid-template-columns: 1fr 50px`
  - headline block right padding `12px`
  - arrow column width `50px`, `align-self: stretch`, full-height click area.

### Phase 4: Content + Label Handling
- Keep current dynamic label flow (`getLabels(publication)`) and theme flow (`getTheme(publication)`).
- Ensure collapsed teaser title/subtitle text is publication-aware:
  - DH: English copy
  - PV: Kannada copy
- Keep Kannada text replacement targeted (text nodes only) and avoid broad encoding conversions.

### Phase 5: QA Matrix
- Verify each template in both publications (`dh`, `prajavani`) at minimum widths:
  - `320px`, `360px`, `375px`, `390px`, `768px`, desktop.
- Validate interaction states:
  - Collapsed default state.
  - Expand/collapse via click and keyboard.
  - Open-state arrow column full header height.
  - Hover/focus visuals.
- Validate layout integrity:
  - No unintended two-column conversion of body content.
  - Cards/lists preserve prior per-template layout rules.
  - Stats/disclaimer spacing matches spec.

### Phase 6: Documentation + Release Hygiene
- Update `EXTENSION.md` in the same change set when code changes are made, documenting:
  - new shared collapsible renderer helper,
  - affected template functions,
  - responsive spacing/toggle rules,
  - publication-specific teaser copy behavior.

### Suggested Delivery Order
1. Implement shared shell and CSS.
2. Migrate `general` template first (reference implementation).
3. Migrate remaining five templates.
4. Apply mobile padding normalization across all templates.
5. Run QA matrix and fix regressions.
6. Update documentation and ship.
