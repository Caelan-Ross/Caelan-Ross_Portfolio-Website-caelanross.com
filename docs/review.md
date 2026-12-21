# Repository review: baseline (main @ f3194aa)

Scope: every tracked file in `app/` (source, styles, public assets, build setup) and the repository root.
Date: 20 December 2026.

## What works

- Content is strong and specific: 3 roles, 7 detailed projects with real outcomes, categorised skills, and a clear personal narrative.
- Routing is simple and predictable (`/`, `/skills`, `/projects`, `/contact`, catch-all 404) with a Netlify SPA fallback in `app/public/_redirects`.
- Contact form has client-side validation and a working EmailJS integration. A résumé PDF and custom favicon ship in `public/`.
- `build/` is correctly untracked, and dependencies are few for the feature set.

## Findings

### High

| # | Finding | Where | Impact |
|---|---------|-------|--------|
| H1 | No tests of any kind (unit, component, or end-to-end) and no lint/typecheck script wired up. | `app/package.json`, repo-wide | Every content or dependency change is unverified. The broken mobile nav and wrong repo link (below) went unnoticed. |
| H2 | Mobile navigation is unusable. Five links sit in a single non-wrapping row inside a fixed 60px bar. Below ~520px they overflow/overlap the logo, and there is no menu button. | `app/src/components/navbar.js:73` | Primary navigation is broken on phones. |
| H3 | Unmaintained toolchain: Create React App (`react-scripts@5`) is archived, with Webpack 5, MUI v5, and no TypeScript. | `app/package.json` | Slow builds, growing incompatibility with modern React, no type safety. |
| H4 | Design tokens are duplicated as inline hex values (`#58a6ff`, `#161b22`, `#30363d`, `#8b949e`, …) across ~8 components while `theme.js` only defines part of the palette. | `app/src/theme.js`, all components | The visual system cannot be changed consistently. Drift is already visible (two different section-heading implementations). |
| H5 | Dead weight: `bootstrap.min.css` (156 KB), `animate.css` (77 KB), and `contactForm.css` (231 KB) are tracked but never imported. Unused dependencies: `bootstrap`, `mui`, `react-datetime`, `dotenv`. | `app/src/styles/`, `app/package.json` | ~464 KB of dead CSS in the repo, misleading stack documentation, slower installs. |

### Medium

| # | Finding | Where | Impact |
|---|---------|-------|--------|
| M1 | Wrong project link: "Self-Hosted Homelab Infrastructure" points at `github.com/Caelan-Ross/gcal-embed`. | `app/src/components/projects.js:217` | Visitors are sent to an unrelated repository. |
| M2 | Skills years are computed from a hardcoded `2024-01-13` date plus per-skill offsets. The value silently drifts and is displayed only after an effect runs. | `app/src/components/skills.js:9-15` | Opaque and fragile. The numbers change meaning over time without review. |
| M3 | Featured project on the home page duplicates the Pre-Authorized Credit record already in `projects.js`. | `app/src/pages/home.js:85`, `app/src/components/projects.js:243` | The two copies have different tech lists and can diverge further. |
| M4 | Accessibility: scrollbars are hidden globally, with no `:focus-visible` styles, no skip link, no `aria-expanded`/`aria-controls` on expandable "Technical details" buttons, low-contrast skill years (`#666` on `#161b22`, ≈2.9:1), chip text as small as 0.62rem, and animations that ignore `prefers-reduced-motion`. | `app/src/App.js:14`, `app/src/components/projects.js:122`, `app/src/components/skills.js:115` | Keyboard, low-vision and motion-sensitive users are disadvantaged. |
| M5 | The logo is a raster PNG with baked-in text and is not a link home. | `app/src/components/navbar.js:67` | Blurry on HiDPI, dead branding, inconsistent navigation. |
| M6 | Every page re-implements its own container with different padding rules. `skills.js` and `projects.js` use raw `pl: 4`/`px: 4` instead of the page container. | `app/src/pages/*.js`, `app/src/components/skills.js`, `app/src/components/projects.js` | Inconsistent alignment across routes and breakpoints. |
| M7 | ESLint is not run by any script, targets only `.js` (no TS/JSX-specific config), and the flat config is used with ESLint 8 where it is not the default. | `app/package.json`, `app/eslint.config.mjs` | Lint status is effectively unknown. |
| M8 | EmailJS credentials are hard-coded in the component and the browser SDK is bundled for a single POST request. Errors are swallowed into one generic message with no logging/status distinction. | `app/src/components/contactForm.js:70` | Configuration cannot vary per environment, and the bundle is heavier. |

### Low

| # | Finding | Where | Impact |
|---|---------|-------|--------|
| L1 | Root `package-lock.json` is an empty lockfile (`"packages": {}`). | repo root | Confusing. Looks like the project root has dependencies when none exist. |
| L2 | Two READMEs (root and `app/`) document a stack that no longer matches the repo. `app/README.md` is the untouched CRA boilerplate. | `README.md`, `app/README.md` | Misleading onboarding. |
| L3 | Missing SEO/social metadata: no Open Graph/Twitter tags, canonical URL, or structured data. `theme-color` is `#000000` rather than the background. | `app/public/index.html` | Weak link previews and search presentation. |
| L4 | Fonts are requested without `preconnect`. Space Mono is applied to nearly all headings, reducing scanability of long technical text. | `app/public/index.html`, `app/src/theme.js` | Slower font load and a monotonous typographic hierarchy. |
| L5 | 404 page uses `min-height: 100vh` inside a layout that already has a header and footer. | `app/src/pages/nopage.js:12` | Guaranteed vertical overflow. |
| L6 | Navbar is fixed (`position="fixed"`) while pages compensate with their own top padding. Any page that forgets it slides under the bar. | `app/src/components/navbar.js:50` | Fragile layout coupling. |
| L7 | `home.js` imports `Divider`/`Collapse` and is a 444-line file mixing data, section headings, card, and page layout. | `app/src/pages/home.js` | Content and presentation are coupled, making it hard to reuse the project record. |

## Root cause

The site grew incrementally around a single dark GitHub-inspired theme. Content, presentation, and styling live in the same large component files, and nothing enforces or verifies behaviour. A ground-up rebuild is warranted rather than incremental patching.

## Redesign requirements derived from this review

1. Content lives in typed data modules, and the home feature pulls the same records as the Projects page.
2. One token-driven design system, no duplicated hex values, no dead CSS.
3. Mobile-first navigation with an accessible menu, and no scrollbar hiding.
4. Visible focus states, semantic headings, `aria-expanded` disclosures, reduced-motion support, WCAG AA contrast.
5. Correct, verified project links and explicit, honest skill years.
6. Modern toolchain: Vite + React + TypeScript, with Vite build output kept at `app/build` so the existing Netlify publish directory still works.
7. Unit tests (Vitest + Testing Library), end-to-end tests (Playwright), and automated accessibility checks.
