# Design system: "Editorial ledger"

Status: decided and applied on `feat/portfolio-redesign` (branched from `redesign/v2`). This document is the source of truth for the redesign.

## 1. Process: decide first, test against the current layout, then build

Before touching application code, four directions were rendered with identical content (hero, experience rows, project card, skill tags, footer) in [`concepts.html`](./concepts.html):

- **00: Baseline**: the current site (GitHub-dark surface, blue→violet gradient headline, rounded cards, Space Mono everywhere).
- **A: Editorial ledger**: graphite + ember, serif display, mono metadata, hairline structure.
- **B: Terminal grid**: acid lime on near-black, all-monospace, dense grid texture.
- **C: Paper index**: porcelain light theme + cobalt, print-like serif editorial.

Rendered outputs are checked in: `concept-desktop.png`, `concept-mobile.png`, `concept-a.png`, `audit.png`.
The audit table in the board computes WCAG relative-luminance contrast live in the browser.

### Evaluation

| Criterion | 00 Baseline | A Editorial ledger | B Terminal grid | C Paper index |
|---|---|---|---|---|
| Distinctive vs. typical dev portfolios | Low (GitHub clone aesthetic) | **High** (warm serif + mono tension is rare and confident) | High, but leans on a familiar "hacker terminal" trope | High (editorial light themes stand out) |
| Reading comfort for dense project copy | Medium (small type, Space Mono headings, low-contrast chips) | **High** (17px Inter at 1.65, 62ch measure, serif reserved for display) | Low (monospace body slows scanning) | High |
| Scannability / hierarchy | Medium (everything is a rounded card) | **High** (hairlines, numbered sections, mono labels separate structure from content) | Medium (grid lines and brackets compete with content) | High |
| Fit with the content (insurance systems, C#/SQL, homelab) | Neutral | **Strong** ("engineering as a precise document") | Strong | Strong, but lighter tone softens the infrastructure/backend story |
| Continuity with the existing dark identity | N/A | **Keeps dark, evolves it** | Keeps dark | Breaks it |
| Accessibility headroom | Low (tiny chips, hidden scrollbars, #666 text) | **High** (every text pairing ≥ 6.4:1 in final tokens) | High | Medium-high (5.6:1 muted margin) |
| Risk of looking dated in 2 years | High | **Low** (typographic, not trend-driven) | Medium (acid accent is a trend) | Low |

**Decision: A (Editorial ledger).** C was the runner-up, and B was rejected for reading comfort. A keeps the site's dark identity while replacing every generic signal (gradient headline, blue glow, rounded card stack) with an editorial system that reads like a well-set technical document.

### What the audit changed

- Decorative hairlines (`--line` #262b32, 1.7:1 on the page) **fail** the 3:1 UI-boundary target. They are therefore used only as decorative rules. Every interactive boundary (inputs, menu button, ghost button hover edge) uses `--line-strong` #5b6470, which measures 3.32:1 on `--bg` and 3.05:1 on `--surface`.
- Accent text on the elevated surface measures 6.43:1, so the accent may be used for small text on cards, not just large headings.

## 2. Design philosophy

1. **Content is the interface.** No decorative chrome, no gradients-for-their-own-sake, no glassmorphism. Hairline rules, numbered sections and whitespace do the structural work.
2. **Two-typeface tension.** An editorial display serif (Instrument Serif) gives the name and section titles a voice. A technical monospace (JetBrains Mono) labels metadata, indices and dates, while Inter carries all reading copy. Serif is never used for body text.
3. **One accent, used as signal.** Ember `#ff6a3d` marks only: the surname, section indices, active navigation, primary actions, focus rings, links on hover. If everything is blue, nothing is.
4. **Structure without boxes.** Sections are separated by full-bleed hairlines, and lists are ledgers of rows. Cards appear only where an object genuinely needs containment (projects, contact form, dossier).
5. **Motion explains state, nothing else.** Hover/focus transitions (160 ms), a one-off hero entrance, and a subtle arrow nudge. All disabled under `prefers-reduced-motion: reduce`.
6. **Accessible by construction.** Visible `:focus-visible` rings, skip link, semantic landmarks, `aria-expanded`/`aria-controls` disclosures, live regions for filter and form results, 44px minimum touch targets, AA contrast on every text token, native scrollbars preserved.

## 3. Palette (final tokens)

| Token | Value | Contrast | Use |
|---|---|---|---|
| `--bg` | `#08090b` | N/A | Page background |
| `--bg-elevated` | `#0e1013` | N/A | Input fields, inset panels |
| `--surface` | `#12151a` | N/A | Cards, dossier, form |
| `--surface-2` | `#171b21` | N/A | Hover surface |
| `--line` | `#262b32` | 1.74:1 | Decorative hairlines only |
| `--line-strong` | `#5b6470` | 3.32:1 (bg), 3.05:1 (surface) | Interactive boundaries |
| `--ink` | `#f2efe9` | 17.36:1 | Primary text |
| `--muted` | `#a3a8af` | 8.33:1 / 7.65:1 | Secondary text |
| `--accent` | `#ff6a3d` | 7.00:1 / 6.43:1 | Signal: indices, links, active state |
| `--accent-hover` | `#ff835d` | 8.2:1 | Hover state for accent text |
| `--accent-ink` | `#1b0b06` | 6.73:1 on accent | Text on filled accent buttons |
| `--danger` | `#ff8b8b` | 8.12:1 on surface | Form errors |
| `--success` | `#8fd6a0` | 10.71:1 on surface | Success confirmation |

Surface radiance: a single low-opacity ember radial wash (`rgba(255,106,61,.10)`) sits top-right of the hero over a barely visible 64px technical grid (`rgba(242,239,233,.025)`).

## 4. Typography

| Role | Family | Size | Notes |
|---|---|---|---|
| Display / h1 | Instrument Serif 400 (+ italic) | `clamp(4rem, 11vw, 9rem)` | line-height .86, tracking -.025em, surname in italic ember |
| Section / h2 | Instrument Serif 400 | `clamp(2rem, 4vw, 3rem)` | paired with mono index and hairline rule |
| Card title (h3) | Instrument Serif 400 | 1.5–1.75rem | |
| Experience role | Instrument Serif 400 | 1.5rem | |
| Lede | Inter 400 | 1.15–1.3rem | max 46ch |
| Body | Inter 400 | 17px / 1.65 | max 65ch |
| Meta / labels | JetBrains Mono 400/500 | 10.5–12px | uppercase, tracking .14–.18em |

Fonts load from Google Fonts with `preconnect` and `display=swap`. Fallbacks are Georgia/Times, Segoe UI/system-ui, and Consolas/monospace.

## 5. Layout & spacing

- Container: `max-width: 1240px`, gutter `clamp(20px, 5vw, 48px)`.
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128.
- Breakpoints: 640px (compact → comfortable), 860px (tablet → desktop grid/menu), 1080px (wide).
- Sticky 64px header with translucent blurred background and hairline underline (no fixed-position content offset hacks).
- Section rhythm: `padding-block: clamp(56px, 8vw, 104px)` with a full-bleed top hairline. Section header grid is `index | title | rule | action`.
- Corners: 2px on chips/inputs/buttons, 4px on cards. No drop shadows at rest.

## 6. Component rules

- **Buttons**: primary = filled ember with dark ink, min-height 44px, arrow nudges 3px on hover. Ghost = hairline `line-strong` border. Text links use underline offset with accent on hover.
- **Dossier**: definition list, hairline rows, mono uppercase keys, right-aligned values.
- **Project card**: index + status badge top row, serif title, mono subtitle/date, overview, tech chips, footer with "Technical details" disclosure (`aria-expanded`, `aria-controls`) and repository link when public. Cards flex so footers align across the grid.
- **Filters**: underline tabs with `aria-pressed` and counts. Result count is announced via `aria-live="polite"`.
- **Skill ledger**: two-column category blocks with definition rows of skill + explicit years, category indexed `01–08` instead of emoji.
- **Contact form**: visible labels, 16px inputs (prevents iOS zoom), custom validation with `aria-invalid` + `aria-describedby`, errors focus the first invalid field, status message in a live region, submitting state disables the button.
- **Header**: brand returns home. Desktop nav uses mono uppercase links with ember active state. Below 860px a 44px menu button opens a full-width editorial panel (serif links), closes on route change/Escape/desktop resize, locks body scroll, and restores focus.

## 7. Information architecture

Routes are preserved so existing links and the Netlify SPA redirect keep working:

| Route | Content |
|---|---|
| `/` | Hero + dossier, About, Selected work (2 featured), Experience, Skills preview |
| `/projects` | All 7 projects with category filters (All / Professional / Personal) |
| `/skills` | 8 categories, 46 skills with explicit years |
| `/contact` | Contact details + validated form (EmailJS REST endpoint) |
| `*` | Accessible 404 |

Content lives in typed modules under `app/src/data/` (`site.ts`, `projects.ts`, `experience.ts`, `skills.ts`), so the home feature and the projects page read the same project records.

## 8. Deliberate corrections to baseline content

- Removed the wrong repository link on "Self-Hosted Homelab Infrastructure" (it pointed to `gcal-embed`, an unrelated repo). The card now renders without a repo action.
- Replaced the drifting date-offset skill-year calculation with explicit `years` values derived from the previous formula at the time of the redesign (baseline date 2024-01-13 plus offsets, evaluated December 2026).
- Featured project data is no longer duplicated. Home reads `PROJECTS` by id.
- The dead CSS bundles, unused dependencies, empty root lockfile, and CRA boilerplate README are removed.

## 9. Verification plan

- `npm run lint`: ESLint flat config (TypeScript + React hooks).
- `npm run typecheck`: `tsc --noEmit`, strict.
- `npm test`: Vitest + Testing Library covering data integrity, project disclosure/filtering, contact validation/submission states, mobile menu behaviour, and 404.
- `npm run test:e2e`: Playwright against the production build covering navigation, project filtering and disclosures, skills, contact success/error with the EmailJS endpoint intercepted, mobile menu, resume link, and axe accessibility scans on every route at desktop and mobile widths.

### Results (December 2026)

- Unit tests: 9 files, 53 tests passing.
- E2E tests: 29 tests passing (desktop Chromium at 1440×900 and mobile Chromium on a Pixel 7 profile).
- Axe: zero detectable violations on all five routes, expanded project details, and mobile with the menu open.
- Visual QA: desktop (1440) and mobile (390) full-page captures checked. Fixed a specificity bug that left the header résumé button visible at mobile widths.
