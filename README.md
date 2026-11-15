# Ahmed Oukhchine — Portfolio

Bilingual (English / French) portfolio for Ahmed Oukhchine, focused on cybersecurity, network supervision and software engineering.

Built with **React 19 + Vite 8 + Tailwind CSS 4 + Framer Motion + react-i18next**.

> Current status: **Phase 1 — Project Initialization**. The homepage is intentionally a temporary foundation preview. The real navigation and hero arrive in Phase 2A.

## Requirements

- Node.js 20.19+ or 22.12+ (Vite 8 requirement)
- npm 10+

### Windows / PowerShell note

If PowerShell blocks `npm.ps1`, use `npm.cmd` instead:

```powershell
npm.cmd install
npm.cmd run dev
```

## Setup

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |
| `npm run check:i18n` | Verify that EN and FR translation keys match |

## Project structure

```text
portfolio/
├─ public/
│  └─ favicon.svg
├─ reference/                 # ignored by Git — CV and visual references
├─ scripts/
│  └─ check-i18n.mjs
├─ src/
│  ├─ components/
│  │  ├─ brand/               # BrandMark
│  │  ├─ i18n/                # LanguageToggle
│  │  ├─ layout/              # SiteHeader
│  │  └─ ui/                  # Button, Badge, Container, Reveal, SkipLink
│  ├─ hooks/
│  │  └─ useLanguageSync.js   # lang attribute + translated document metadata
│  ├─ i18n/
│  │  ├─ index.js
│  │  └─ locales/
│  │     ├─ en.json
│  │     └─ fr.json
│  ├─ pages/
│  │  └─ FoundationPage.jsx   # temporary Phase 1 preview
│  ├─ styles/
│  │  └─ index.css            # Tailwind import, design tokens, base styles
│  ├─ utils/
│  │  └─ cn.js
│  ├─ App.jsx
│  └─ main.jsx
├─ index.html
├─ package.json
├─ vite.config.js
└─ PROJECT_STATUS.md
```

## Internationalization

- All visible strings live in `src/i18n/locales/en.json` and `src/i18n/locales/fr.json`.
- The language toggle persists the visitor's choice in `localStorage` under `portfolio-language`.
- `?lng=fr` or `?lng=en` can force a language for testing or sharing.
- `useLanguageSync` updates `<html lang>` and the document title/description when the language changes.
- French copy was written during development and is marked for the owner's review in `PROJECT_STATUS.md`.

## Design tokens

Design tokens are defined in `src/styles/index.css` using Tailwind CSS 4's `@theme` block. This keeps color, typography, radius, shadow and easing decisions in one place and exposes them as normal Tailwind utilities.

## Notes for the next phases

- Do not add GSAP or another animation library without approval.
- Keep every visible string in the translation files.
- Respect `prefers-reduced-motion` in every new animation.
- Update `PROJECT_STATUS.md` at the end of every approved phase.
