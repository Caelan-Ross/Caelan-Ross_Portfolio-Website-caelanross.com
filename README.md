# Caelan Ross | Portfolio (v3.0)

Personal portfolio for Caelan Ross, Greenfield Full Stack Developer. Content is presented as an **editorial ledger**: graphite and ember palette, Instrument Serif display type, Inter for reading copy, JetBrains Mono for metadata, and hairline structure instead of a generic card stack.

**Live site**: [caelanross.netlify.app](https://caelanross.netlify.app)

## What's new in v3.0

- **Editorial ledger redesign**: Rebuilt from the ground up with a graphite and ember palette, Instrument Serif / Inter / JetBrains Mono typography, hairline structure, and WCAG AA+ contrast across all text tokens.
- **Modern toolchain**: Migrated from Create React App and MUI v5 to Vite 8, React 18, strict TypeScript, React Router 7, and hand-written CSS tokens.
- **Typed single-source content**: Moved site details, projects, experience, and skills into `app/src/data/` so Home, Projects, Skills, Contact, and tests all read the same records.
- **Content and UX fixes**: Removed the unrelated `gcal-embed` link from the Self-Hosted Homelab project, replaced drifting date-offset skill years with explicit values across 8 categories and 46 skills, added accessible mobile navigation with scroll-lock cleanup on resize, sticky-header anchor offsets, and a 15-second EmailJS request timeout with a direct `mailto:` fallback.
- **Automated verification**: Added GitHub Actions CI, Dependabot, ESLint, strict TypeScript checking, unit tests (Vitest + Testing Library), and Playwright end-to-end tests across desktop Chromium, mobile Chromium (Pixel 7), and mobile WebKit (iPhone 14) with axe-core accessibility scans.

## Design documentation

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
| `/privacy` | Privacy policy covering cookieless Cloudflare Web Analytics, EmailJS, and Netlify logs |
| `*` | Friendly 404 with a route back home |

## Tech stack

- **Framework**: React 18 + TypeScript (strict), built with Vite 8
- **Routing**: React Router 7 (client-side routes with SPA fallback)
- **Styling**: Hand-written CSS with design tokens (`app/src/styles/tokens.css`, `app/src/styles/base.css`), with no UI framework
- **Contact**: Direct EmailJS REST API call with client-side validation and request timeout
- **Unit tests**: Vitest + Testing Library + user-event
- **E2E tests**: Playwright (desktop Chromium and mobile) + axe-core accessibility scans

## Getting started

Requires Node.js 22.22+ (or 24+) and npm.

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
| `npm run dev` | Start the Vite dev server on port 3000 |
| `npm run build` | Type-check and build to `app/build/` |
| `npm run preview` | Serve the production build locally on port 4173 |
| `npm run lint` | Run ESLint (TypeScript + React hooks rules) |
| `npm run typecheck` | Run `tsc --noEmit` |
| `npm test` | Run unit tests (Vitest + Testing Library) |
| `npm run test:watch` | Run unit tests in watch mode |
| `npm run test:e2e` | Build, serve on `127.0.0.1:4173`, and run Playwright + axe-core |

Playwright browsers are pinned to `@playwright/test@1.66.1`. Run `npx playwright install chromium webkit` once if the matching browser builds are not already installed.

### Contact form configuration

The contact form posts directly to the EmailJS REST API. It ships with the original site's public EmailJS credentials as defaults, and you can override them with a `.env` file in `app/` (see `app/.env.example`):

```dotenv
VITE_EMAILJS_SERVICE_ID=service_am3pm6d
VITE_EMAILJS_TEMPLATE_ID=template_zt0o7i3
VITE_EMAILJS_PUBLIC_KEY=DwHZcS0TXC7xPA8xH
```

These values are public client identifiers, not secrets. The template parameter names (`name`, `email`, `subject`, `message`) match the existing EmailJS template.

### Search verification and analytics

Google Search Console verification and Cloudflare Web Analytics are opt-in via Vite environment variables (set in Netlify under **Site configuration -> Environment variables**, ideally scoped to **Production**):

```dotenv
VITE_GOOGLE_SITE_VERIFICATION=your-html-tag-content-value
VITE_CLOUDFLARE_WEB_ANALYTICS_TOKEN=your-cloudflare-beacon-token
```

When unset, both tags are omitted cleanly from `index.html`. The Cloudflare Web Analytics beacon is only injected during production builds (`vite build`), never in `vite dev`.

## Deployment

Netlify serves the SPA:

- **Base directory**: `app`
- **Build command**: `npm run build`
- **Publish directory**: `app/build` (or `build` relative to the base directory)
- **SPA routing & static route HTML**: `app/vite.config.ts` emits per-route static HTML (`projects.html`, `skills.html`, `contact.html`, `privacy.html`, `404.html`) with route-specific meta/OG tags, served via `app/public/_redirects` and a Netlify Edge Function (`app/netlify/edge-functions/strip-trailing-slash.ts`) for canonical 301 trailing-slash redirects.

## Contact

- Website: https://caelanross.netlify.app
- Email: caelan.ross@gmail.com
- GitHub: https://github.com/Caelan-Ross
- LinkedIn: https://www.linkedin.com/in/caelan-ross

---

*Last updated: December 2026 (v3.0)*
