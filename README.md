# Caelan Ross | Portfolio

Personal portfolio for Caelan Ross, Greenfield Full Stack Developer. Content is presented as an **editorial ledger**: graphite and ember, Instrument Serif display type, Inter for reading copy, JetBrains Mono for metadata, and hairline structure instead of a generic card stack.

**Live site**: [caelanross.netlify.app](https://caelanross.netlify.app)

## Design

The redesign was decided before implementation and validated against the previous site:

- [Design system and decision record](./docs/design/DESIGN.md)
- [Concept board](./docs/design/concepts.html): baseline, chosen direction, and two rejected alternatives, with live contrast checks
- [Repository review](./docs/review.md): findings and redesign requirements from the previous CRA/MUI site

## Pages

| Route | Content |
|---|---|
| `/` | Hero and at-a-glance dossier, About, two featured projects, all three experience entries, five core skills |
| `/projects` | All seven projects, filterable by All / Professional / Personal, with expandable technical details and repository links for public projects only |
| `/skills` | Eight categories and 46 skills with explicit years of hands-on use |
| `/contact` | Contact details and a validated contact form delivered through EmailJS |
| `*` | Friendly 404 with a route back home |

All content lives in typed modules under `app/src/data/` (`site.ts`, `projects.ts`, `experience.ts`, `skills.ts`) so the home page, projects page, and tests read from the same records.

## Tech stack

- **Framework**: React 18 + TypeScript (strict), built with Vite 8
- **Routing**: React Router 7 (client-side routes with SPA fallback)
- **Styling**: hand-written CSS with design tokens (`app/src/styles/tokens.css`, `base.css`), with no UI framework
- **Contact**: direct EmailJS REST call with native validation
- **Unit tests**: Vitest + Testing Library + user-event
- **E2E tests**: Playwright (desktop Chromium and mobile) + axe-core accessibility scans

## Getting started

Requires Node.js 20.19+ (or 22.12+) and npm.

```bash
git clone https://github.com/Caelan-Ross/Caelan-Ross_Portfolio-Website-caelanross.com.git
cd Caelan-Ross_Portfolio-Website-caelanross.com/app
npm install
npm run dev
```

Visit `http://localhost:3000`.

### Scripts (run from `app/`)

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check and build to `app/build/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | ESLint (TypeScript + React hooks rules) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Unit tests (53) |
| `npm run test:e2e` | Build, serve on `127.0.0.1:4173`, and run Playwright (29) |

Playwright browsers are pinned to `@playwright/test@1.66.1`. Run `npx playwright install chromium` once if the matching Chromium build is not already installed.

### Contact form configuration

The contact form posts directly to the EmailJS REST API. It ships with the original site's public EmailJS credentials as defaults, and you can override them with a `.env` file in `app/` (see `app/.env.example`):

```dotenv
VITE_EMAILJS_SERVICE_ID=service_am3pm6d
VITE_EMAILJS_TEMPLATE_ID=template_zt0o7i3
VITE_EMAILJS_PUBLIC_KEY=DwHZcS0TXC7xPA8xH
```

These values are public client identifiers, not secrets. The template parameter names (`name`, `email`, `subject`, `message`) match the existing EmailJS template.

## Deployment

Netlify serves the SPA:

- **Base directory**: `app`
- **Build command**: `npm run build`
- **Publish directory**: `app/build` (or `build` relative to the base directory)
- **SPA fallback**: `app/public/_redirects` (`/* /index.html 200`)

## Content corrections from the previous site

- Removed the unrelated `gcal-embed` repository link from the Self-Hosted Homelab project, so internal projects now render without a repository action.
- Replaced the drifting date-offset skill-year calculation with explicit `years` values across 8 categories and 46 skills.
- Featured projects now come from the single project data source instead of duplicated markup.
- Removed unused dependencies, dead CSS bundles, root lockfile, and CRA boilerplate.

## Contact

- Website: https://caelanross.netlify.app
- Email: caelan.ross@gmail.com
- GitHub: https://github.com/Caelan-Ross

---

*Last updated: December 2026*
