# PROJECT STATUS — Ahmed Oukhchine Portfolio

Last updated: 25 November 2026

**Current state:** the site has been redesigned as an analyst's console (the "SOC console" redesign below). It replaces the phased layout that Phase 1–3 produced. That redesign is complete and has been through a cleanup pass. **It is not committed yet.**
**Git:** last commit is Phase 3 `d6a1867`. Everything since is uncommitted work in progress.

---

## SOC console redesign (November 2026)

The whole page was rebuilt around SOC work. See README.md for what each section does and how to edit content.

- **Intro:** a WebGL "signal from noise" sequence that lands the name on the hero title. It plays on every visit, can be skipped, and is never shown with reduced motion.
- **Sections:** hero with a 3D analyst badge; whoami (workflow in kinetic type and a dossier card); case files (a pinned 3D carousel); toolkit (a service board and a WebGL constellation); event log (a journey path); contact (a WebGL globe and an escalation ticket form).
- **Between sections:** chapter gates fly the next section's name through a hexagon tunnel. A WebGL background changes shape per section.
- **Fallbacks:** reduced motion, no WebGL or weak devices, and phones each get simpler, complete versions.

### Cleanup pass (25 November 2026)

- 48 source files from the old site were archived to `reference/old-site.zip` (gitignored) and removed from `src/`.
- Unused packages were uninstalled: `@react-three/fiber`, `@react-three/drei`, `framer-motion`, `@fontsource-variable/space-grotesk`.
- Unused styles were pruned: about 110 dead rules plus orphan comments. Unused translation keys were removed (440 → 271, EN and FR still aligned).
- Old backups (`perority/`, `perority.zip`, `src.zip`, `prototypes/`) were moved to `reference/backups/` (gitignored).
- Added a link-preview image (`public/og-image.png`), Open Graph and Twitter tags, Person structured data and a no-JavaScript fallback.
- Added `.env.example` for the contact form endpoint.
- Accessibility: axe-core reports no violations in either theme. Contrast tokens were adjusted (dark `--color-dim`, light `--color-primary`). Tabbing through the case reel now brings the focused case to the centre.

### Still open

1. **Email spelling:** the site uses `ahmed.oukhchine1@gmail.com`; the PDF CV says `ahmed.oukchine1@gmail.com`. Confirm which is right.
2. **Formspree endpoint:** not set, so the contact ticket currently opens the visitor's email app.
3. **Final site address:** once known, make `og:image` absolute and add a canonical link (see README, Deploying).
4. **Project details:** the academic, fast-food and dual-interface projects still show "full case file coming soon"; GitHub links and screenshots are still missing.
5. **Phone and LinkedIn:** not shown; add them in `src/data/contact.js` if wanted.
6. **French copy:** needs a review by a native speaker.
7. **Commit:** the redesign needs committing, on a branch first if preferred.

---

## History: the phased build (Phases 0–3)

The sections below record the original phased plan, kept for reference. Their "approval requested" notes and placeholder list are superseded by **Still open** above.

## Phase tracker

| Phase | Status | Notes |
| --- | --- | --- |
| 0 — Project Analysis & Planning | Analysis completed; design direction approved | The instruction to continue to Phase 2 is treated as approval of the Phase 0 direction. ArtCraft visual reference is still missing. |
| 1 — Project Initialization | Approved and committed | Commit `0e4e15f`. The design system is locked. |
| 2A — Visual Foundation, Navigation & Hero | Approved and published | Navigation, hero layout, mobile menu, responsive behavior, conceptual network visual and placeholder anchors. Commit `57cd3b9`. |
| 2B — Hero Animations & Visual Effects | Approved and published | Staged hero entrance, orbital rings, signal pulses, scanner sweep, pointer parallax, telemetry ping and reduced-motion fallbacks. Commit `f532532`. |
| 3 — About | Implemented; published for review | Profile narrative, strengths, at-a-glance dossier, Observe/Test/Build approach, AO monogram panel and reduced-motion-aware reveals. |
| 4–11 | Not started | Follow the agreed roadmap. Phase 4 starts after Phase 3 approval. |

---

## Phase 0 — Analysis & planning

### Existing project state

- The project folder contained only the CV PDF: `Ahmed_Oukhchine_SOC_N1_CV.pdf`.
- There was no `package.json`, source code, build configuration or project-level Git repository.
- The home directory (`C:\Users\HP`) contains an unrelated, empty Git repository. The portfolio now has its own local repository at the project root.
- The CV was moved to `reference/Ahmed_Oukhchine_SOC_N1_CV.pdf` and `reference/` is excluded from Git because it may contain personal data.

### CV content extracted

- **Name:** Ahmed Oukhchine
- **Positioning:** SOC Analyst N1 / Cybersecurity
- **Location:** Nador, Morocco
- **Email:** `ahmed.oukhchine1@gmail.com` — the PDF CV spells it `ahmed.oukchine1@gmail.com`, but the professional banner in the parent folder uses the `oukhchine` spelling, consistent with the name and GitHub handle. Please confirm before Phase 7.
- **Phone:** kept private (not shown on the site)
- **GitHub:** github.com/ahmed-oukhchine
- **Technical skills:** ICMP, SNMP, network availability monitoring, network topology, Kali Linux, Nmap, Metasploit, Wireshark, OWASP ZAP, JavaScript, Python, Java, PHP, React.js, Node.js, Express.js, Laravel, Git/GitHub, Docker, Postman, Windows Server, Linux
- **Experience:** SIREN network supervision project (2 months); Web Developer Intern at Marchica Lagoon Development Agency (1 month)
- **Projects:** SIREN, Digital Banking Platform, Odoo Real-Time Invoice Integrity Module, plus additional academic projects
- **Education:** DUT Software Engineering and Cybersecurity, EST Nador, 2024–2026; Baccalaureate Physical Sciences and Chemistry, 2024
- **Strengths:** Autonomy, critical thinking, teamwork, adaptability
- **Languages:** Arabic (native), English (good), French (intermediate)
- **CV objective:** Mentions an entry-level SOC Analyst N1 position at TED Concept. Confirm whether this employer-specific objective should appear on the public portfolio or be generalized.

### ArtCraft reference

The ArtCraft screenshot was **not found** in the project folder or in the common Downloads/Pictures locations. The design direction below is therefore based on the written brief (dark futuristic, cybersecurity, network monitoring, creative technology). Once the screenshot is supplied, the visual details can be compared and the design can be adjusted before the design lock.

### Additional reference material found (not explicitly supplied)

While inspecting the parent `insertion/` folder, I found:

- `Ahmed Oukhchine - SOC Analyst N1 Portfolio.pptx` — a 4-slide portfolio deck. It confirms the 2024–2026 DUT path, the 1-month Marchica internship, the 2-month SIREN capstone with the Province of Nador, the SOC Analyst N1 / TED Concept objective, and the project summaries. It does not contain the ArtCraft screenshot.
- `Completed files of 2025 2026/Professionnel/imagge.png` — a professional headshot.
- `Completed files of 2025 2026/Professionnel/Votre texte de paragraphe.png` — a portfolio banner using `ahmed.oukhchine1@gmail.com`.
- `questions.docx` — appears to contain coursework questions, not a project brief.

These are reference-only and are not copied into the repository. Please confirm whether the headshot and the PPTX content should be used in later phases.

### Proposed architecture

- Single-page React application for the main portfolio sections.
- Project case-study views will use client-side routing (React Router, planned for Phase 5A when the detail views are built). It is intentionally not installed yet, to avoid unnecessary dependencies in Phase 1.
- Content separated from presentation:
  - translation files for copy;
  - structured data files for projects, skills, experience and education (to be added in their phases);
  - reusable UI components for presentation.
- Static deployment target (for example Vercel, Netlify or GitHub Pages) in Phase 11.
- No backend. The contact form will use Formspree (or an approved equivalent) only after you provide the endpoint.

### Proposed folder structure

```text
src/
├─ components/
│  ├─ brand/
│  ├─ i18n/
│  ├─ layout/
│  ├─ ui/
│  ├─ hero/          (Phase 2A–2B)
│  ├─ about/         (Phase 3)
│  ├─ skills/        (Phase 4)
│  ├─ projects/      (Phase 5A–5B)
│  ├─ experience/    (Phase 6)
│  └─ contact/       (Phase 7)
├─ data/             (structured project/skill content — later phases)
├─ hooks/
├─ i18n/
│  └─ locales/
├─ pages/
├─ styles/
└─ utils/
```

### Design system proposal

**Direction:** “Operations console meets editorial portfolio.” Dark, calm, precise; cyan signal accents; violet depth; restrained glow; technical mono details used sparingly.

**Color tokens**

| Token | Value | Use |
| --- | --- | --- |
| Canvas | `#05080F` | Page background |
| Canvas soft | `#070D19` | Subtle panels |
| Panel | `#0B1424` | Cards and surfaces |
| Panel raised | `#101C31` | Hover / elevated surfaces |
| Line | `#1B2A44` | Borders and dividers |
| Ink | `#E8EFFF` | Primary text |
| Muted | `#94A6C6` | Secondary text |
| Signal (primary) | `#22D3EE` | CTAs, active states, network highlights |
| Primary strong | `#06B6D4` | Primary hover |
| Depth (secondary) | `#8B5CF6` | Orbital accents, gradients |
| Success | `#34D399` | Healthy / online states |
| Warning | `#FBBF24` | Degraded states |
| Alert | `#FB7185` | Incidents and errors |

**Typography**

- Headings: **Space Grotesk Variable** — technical, geometric, distinctive.
- Body: **Inter Variable** — highly legible for long bilingual copy.
- Mono: system monospace stack — reserved for IP addresses, timestamps and telemetry labels.
- Display scale uses `clamp()` so the hero title adapts fluidly instead of jumping between breakpoints.

**Spacing and shape**

- Tailwind’s 4 px spacing scale is the base system.
- Section rhythm will use `py-16` to `py-24` with generous vertical separation.
- Cards use a `1.25rem` radius; pills use full rounding.
- Borders are thin and low-contrast; depth comes from panel tone and restrained cyan glow.

**Motion direction**

- Purposeful entrance and scroll reveals, orbital motion around the hero, subtle telemetry pulses.
- Framer Motion only; no GSAP.
- All motion must respect `prefers-reduced-motion`. The shared `Reveal` component already disables movement when reduced motion is enabled.
- Animation durations around 200–600 ms for UI feedback and 8–30 s for ambient orbital loops.

### i18n approach

- **react-i18next** + **i18next** + **i18next-browser-languagedetector**.
- One JSON file per language: `src/i18n/locales/en.json`, `fr.json`.
- English is the fallback; the visitor's choice is stored in `localStorage`.
- `<html lang>` updates on every language change.
- A `check:i18n` script verifies that both locales have the same keys.

### Development roadmap

Phase 0 analysis → Phase 1 initialization → 2A visual foundation/navigation/hero layout → 2B hero motion → 3 About → 4 Technical Arsenal → 5A SIREN → 5B other projects → 6 Experience/Education → 7 Contact/Footer → 8 Motion polish → 9 Responsive/accessibility audit → 10 Final testing/SEO → 11 Deployment.

---

## Phase 1 — Implementation summary

### What was implemented

- React 19 + Vite 8 project initialized.
- Tailwind CSS 4 configured through the official `@tailwindcss/vite` plugin.
- Global design tokens defined in `src/styles/index.css` using Tailwind’s `@theme`.
- Self-hosted variable fonts: Inter and Space Grotesk via Fontsource.
- react-i18next configured with English and French resources and language detection.
- Working language toggle with `aria-pressed`, persisted preference and `<html lang>` updates.
- Translated document title and meta description on language change.
- Reusable components: `Container`, `Button`, `Badge`, `Reveal`, `SkipLink`, `BrandMark`, `LanguageToggle`, `SiteHeader`.
- Temporary Phase 1 preview page showing tokens, typography and components in both languages.
- Responsive layout from 320 px upward.
- Reduced-motion support in the shared `Reveal` component and global CSS.
- ESLint flat configuration and an i18n key-parity check.
- Local Git repository initialized on branch `main`.
- `README.md` and this status file.

### Files created / modified

- `package.json` — project metadata, scripts and dependencies.
- `package-lock.json` — generated by npm.
- `vite.config.js` — React and Tailwind plugins, `@` alias.
- `jsconfig.json` — editor path alias support.
- `eslint.config.js` — lint rules for React and scripts.
- `index.html` — document shell, meta tags, favicon.
- `.gitignore` — excludes dependencies, build output, environment files and `reference/`.
- `README.md` — setup, scripts, structure and conventions.
- `PROJECT_STATUS.md` — this file.
- `public/favicon.svg` — network-node monogram.
- `src/main.jsx` — React entry point and font/style imports.
- `src/App.jsx` — app shell, skip link and language sync.
- `src/styles/index.css` — design tokens, base styles, focus styles, reduced-motion rules.
- `src/i18n/index.js` — i18next configuration.
- `src/i18n/locales/en.json` — English copy.
- `src/i18n/locales/fr.json` — French copy.
- `src/hooks/useLanguageSync.js` — document language and metadata synchronization.
- `src/utils/cn.js` — class-name helper.
- `src/components/ui/Container.jsx`
- `src/components/ui/Button.jsx`
- `src/components/ui/Badge.jsx`
- `src/components/ui/Reveal.jsx`
- `src/components/ui/SkipLink.jsx`
- `src/components/brand/BrandMark.jsx`
- `src/components/i18n/LanguageToggle.jsx`
- `src/components/layout/SiteHeader.jsx`
- `src/pages/FoundationPage.jsx` — temporary preview, not the final homepage.
- `scripts/check-i18n.mjs` — translation-key parity check.
- Moved: `reference/Ahmed_Oukhchine_SOC_N1_CV.pdf` (ignored by Git).

### Dependencies and rationale

**Runtime**

- `react`, `react-dom` — UI runtime.
- `framer-motion` — approved animation library.
- `i18next`, `react-i18next`, `i18next-browser-languagedetector` — approved bilingual approach with persistence.
- `react-icons` — one icon package covering UI and future technology-brand icons, avoiding multiple icon dependencies.
- `@fontsource-variable/inter`, `@fontsource-variable/space-grotesk` — self-hosted variable fonts; no third-party font request at runtime.

**Development**

- `vite`, `@vitejs/plugin-react` — build tool and React integration.
- `tailwindcss`, `@tailwindcss/vite` — styling system and Vite integration.
- `eslint`, `@eslint/js`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `globals` — static analysis and React quality checks.

No routing library, form library, GSAP or other animation library is installed.

### Verification performed

- `npm install` — completed successfully; 169 packages installed; `npm audit` reported 0 vulnerabilities.
- `npm run check:i18n` — passed: 47 keys aligned across `en` and `fr`.
- `npm run lint` — passed with no errors or warnings.
- `npm run build` — passed. Output: `index.html` 0.76 kB, CSS 26.42 kB (6.17 kB gzip), JS 440.43 kB (140.78 kB gzip).
- `npm run dev` — Vite 8.3.8 started on `http://127.0.0.1:5173`; the page returned HTTP 200.
- Browser verification with headless Microsoft Edge + Chrome DevTools Protocol:
  - 390 px, 768 px and 1440 px viewports: no horizontal overflow (`scrollWidth === clientWidth` at every width).
  - Language toggle: EN → FR changed `<html lang>`, document title, hero heading and the persisted `portfolio-language` value; reloading kept French.
  - `?lng=fr` and `?lng=en` query parameters force a language for testing/sharing.
  - Reduced-motion emulation (`prefers-reduced-motion: reduce`): the shared reveal wrapper renders at opacity 1 with no hidden inline style.
  - Console: no runtime errors, warnings, or failed network requests were captured.

Run locally:

```powershell
cd C:\Users\HP\Desktop\insertion\portfolio
npm.cmd install
npm.cmd run dev
```

Then open the printed local URL. Use the EN / FR control in the header to switch languages.

Useful checks:

```powershell
npm.cmd run check:i18n
npm.cmd run lint
npm.cmd run build
```

### Known issues / limitations

- The Phase 1 page was a temporary design-token preview and has been replaced by the real homepage shell in Phase 2A.
- The ArtCraft screenshot is still missing, so the visual reference could not be compared.
- The design system is now locked as part of the Phase 1 approval. Changes to colors or typography require explanation and approval.
- Phase 1 is committed as `0e4e15f`.
- No automated browser tests are configured at this stage; verification used headless Microsoft Edge with Chrome DevTools Protocol.

---

## Phase 2A — Implementation summary

### Status

Approved by the owner on 15 November 2026 and published. Phase 2B started after that approval.

### What was implemented

- Fixed site header with brand block, desktop navigation and a translated “Get in touch” CTA.
- Desktop navigation for Home, About, Arsenal, Projects, Experience and Contact.
- Mobile menu for widths below 1024 px:
  - full-height panel below the header;
  - numbered navigation links;
  - language toggle on phones;
  - contact CTA;
  - Escape-to-close, link-click close and body scroll lock;
  - solid background so hero content cannot show through.
- Language toggle in the header from 640 px upward. On phones it is available inside the mobile menu.
- Hero section with:
  - eyebrow badge;
  - bilingual headline and subtitle;
  - primary and secondary CTAs;
  - full-width details strip for location, education and languages;
  - conceptual network visual with SIREN, ICMP, SNMP, SOC and REACT nodes;
  - visual metadata and telemetry footer labels.
- Placeholder anchor cards for About, Arsenal, Projects, Experience and Contact so every navigation link and CTA works before the real sections exist.
- Responsive layout from 320 px upward.
- All visible Phase 2A copy, including the visual node labels, lives in the translation files.
- `FoundationPage` was deleted; `HomePage` is now the application home.
- README and this status file were updated.

### Files created / modified

**Created**

- `src/components/layout/MobileMenu.jsx` — animated mobile navigation with Escape handling and scroll lock.
- `src/components/hero/Hero.jsx` — hero copy, CTAs and details strip.
- `src/components/hero/HeroVisual.jsx` — static conceptual network map prepared for Phase 2B motion.
- `src/components/sections/FutureSections.jsx` — placeholder anchors for later phases.
- `src/pages/HomePage.jsx` — header, main content, hero and placeholders.
- `src/data/navigation.js` — navigation hrefs and translation keys.
- `src/data/futureSections.js` — placeholder section ids, phases and copy keys.

**Modified**

- `src/App.jsx` — renders `HomePage` instead of `FoundationPage`.
- `src/components/layout/SiteHeader.jsx` — fixed header, desktop nav, CTA, language toggle and menu trigger.
- `src/i18n/locales/en.json` — Phase 2A navigation, hero and placeholder copy.
- `src/i18n/locales/fr.json` — French equivalents, marked for review.
- `index.html` — updated default meta description.
- `PROJECT_STATUS.md` — Phase 2A status.
- `README.md` — structure and status updates.

**Deleted**

- `src/pages/FoundationPage.jsx` — temporary Phase 1 preview.

No dependencies were added in Phase 2A.

### Technical decisions

- **Mobile menu is rendered outside the `<header>`.** The header uses `backdrop-blur`; in Chromium this makes the header a containing block for fixed-position descendants. Rendering the full-height menu inside it collapsed the panel to the header height. Moving it to a sibling restores viewport-relative positioning.
- **Responsive visibility uses wrapper elements.** Tailwind orders `.hidden` before `.inline-flex`, so combining `hidden` with a component that already has `inline-flex` left the CTA and language toggle visible on phones. Wrappers with `hidden sm:flex` / `hidden md:block` remove the conflicting display utilities.
- **Details strip spans the full hero width.** Keeping it inside the text column made the education and language values wrap awkwardly at 1024–1440 px. The full-width strip keeps every value on one line.
- **Header tagline is hidden between 1024 and 1279 px.** With the six desktop navigation links, the full “Cybersecurity & Network Supervision” tagline no longer fit at laptop widths. It is fully visible below 1024 px and from 1280 px upward.
- **Hero visual is intentionally static in Phase 2A.** The network map, nodes and footer establish the layout and design; orbital and telemetry motion belong to Phase 2B.
- **Placeholder anchors are deliberate.** Each card uses `scroll-mt-28` so the fixed header does not cover the target. They will be replaced by real sections in Phases 3–7.
- **No new dependencies.** React Icons, Framer Motion, i18next and the Phase 1 components cover Phase 2A.

### Verification performed

- `npm run check:i18n` — passed: **56 keys aligned** across `en` and `fr`.
- `npm run lint` — passed with no errors or warnings.
- `npm run build` — passed.
  - CSS: 37.56 kB (7.79 kB gzip)
  - JS: 450.47 kB (144.02 kB gzip)
- Headless Microsoft Edge + Chrome DevTools Protocol checks:
  - 320, 390, 768, 1024, 1280 and 1440 px: no horizontal overflow.
  - Every desktop navigation link points to an element that exists.
  - Language toggle updates `<html lang>`, document title, hero heading, details and visual labels; the choice persists after reload.
  - Query parameters `?lng=en` and `?lng=fr` select the language.
  - Mobile menu at 390 × 844: starts below the 64 px header, fills the remaining 780 px, locks body scroll, closes on Escape and on link click.
  - Tablet menu at 768 × 1024: starts below the 80 px header, fills the remaining 944 px.
  - Reduced-motion emulation: hero content remains visible with no hidden animation styles.
  - Console: no runtime errors, warnings or failed network requests.
- Visual review at each breakpoint led to fixes for header cramping, tagline truncation, mobile-menu transparency, visual-footer wrapping and the details strip.

### Known issues / limitations

- About, Arsenal, Projects, Experience and Contact are placeholder anchor cards, not real content. Their copy will be replaced in Phases 3–7.
- There is no active-navigation or scroll-spy state yet; planned for the motion/polish phase.
- The mobile menu does not trap focus or declare `aria-modal`; this belongs to the Phase 9 accessibility audit.
- On phones, the language switch is inside the mobile menu rather than the header.
- The header tagline is hidden from 1024 to 1279 px to prevent truncation.
- The hero visual was static in Phase 2A; motion was added in Phase 2B.
- French copy still needs the owner's review.
- Phase 2A is committed as `57cd3b9` and pushed.

---

## Phase 2B — Implementation summary

### Status

Approved by the owner on 15 November 2026. Published as `f532532`, then merged with the owner's remote README revision `1ac1d52` as `640d5a1`. Phase 3 started after that approval.

### What was implemented

- Hero entrance choreography with Framer Motion variants:
  - eyebrow, headline, subtitle and CTAs enter in a staggered sequence;
  - the location, education and language details follow with a shorter stagger;
  - the visual fades in and its internal elements enter around it.
- Ambient hero motion:
  - two large background glows drift slowly in opposite directions;
  - the top hairline breathes between two opacity levels.
- Animated network visual:
  - four concentric rings; the outer dashed ring rotates slowly;
  - cyan and violet satellites orbit at different speeds and directions;
  - all five nodes enter in sequence and float gently;
  - five signal pulses travel from the hub to each node on a loop;
  - the hub emits a soft sonar ring and its dashed inner ring rotates;
  - a thin scanner line sweeps across the map;
  - the footer status dot emits a telemetry ping.
- Pointer parallax on the visual, limited to 3–4° with spring damping; it resets when the pointer leaves.
- Full `prefers-reduced-motion` fallback:
  - no JS ambient loops, entrance offsets, travel pulses, scanner or ping;
  - all hero content renders visible and static;
  - the existing CSS animation guard still stops the badge pulse.
- No copy changes and no new i18n keys: English and French remain aligned at 56 keys.
- No new dependencies.

### Files created / modified

**Modified**

- `src/components/hero/Hero.jsx` — staged copy entrance, drifting background glows, breathing hairline and staggered details strip.
- `src/components/hero/HeroVisual.jsx` — orbital rings, signal pulses, scanner sweep, hub sonar, node float, pointer parallax, status ping and reduced-motion logic.
- `PROJECT_STATUS.md` — Phase 2B status and verification.
- `README.md` — current status line in the Phase 2B commit. The owner's later remote revision (`1ac1d52`) reduced the README to its title and was preserved in the publication merge.

No files were created or deleted. Dependency versions are unchanged.

### Technical decisions

- **The entrance runs once on mount, not `whileInView`.** The hero is already on screen at page load, so an in-view trigger would either fire immediately or leave content hidden if the threshold were missed.
- **Reduced motion is gated in JavaScript, not only CSS.** The global CSS rule stops CSS keyframes, but it cannot cancel Framer Motion's requestAnimationFrame loops. Every ambient loop and pulse is conditionally omitted when `useReducedMotion()` is true.
- **Ambient motion uses transforms and opacity.** Ring rotation, node float, parallax and pulses are composited transforms; the only exception is the single 1px scanner line, which animates `top` across the visual.
- **Pointer parallax is mouse-only.** It checks `event.pointerType`, so touch scrolling is unaffected, and the tilt resets on pointer leave.
- **Decorative motion is hidden from assistive technology.** Rings, line work, pulses, scanner and ping are inside `aria-hidden` regions; the translated node labels remain readable.
- **The design system is unchanged.** No colors, typography tokens, spacing system or locked Phase 1 conventions were modified.

### Verification performed

- `npm run check:i18n` — passed: **56 keys aligned** across `en` and `fr`.
- `npm run lint` — passed with no errors or warnings.
- `npm run build` — passed.
  - CSS: 39.32 kB (7.92 kB gzip)
  - JS: 458.11 kB (146.13 kB gzip)
- Headless Brave (Chromium 157) + Chrome DevTools Protocol:
  - 320, 390, 768, 1024, 1280 and 1440 px: no horizontal overflow; the headline reaches full opacity and no transform after the entrance.
  - Motion sampled 700 ms apart: ring rotation, node float and hub halo all changed; five signal pulses and the footer status ping were present.
  - Pointer moved into the visual: the visual tilted in 3D; moving away returned it to near identity.
  - Language switch EN → FR updated `<html lang>`, the headline and `portfolio-language`; every navigation target still exists.
  - Reduced-motion emulation: `matchMedia` true, headline visible with no transform, ring/node transforms `none` and unchanged over time, zero pulses, zero inline opacity-0 elements.
  - Console: no runtime errors, warnings or failed network requests.
  - Screenshots reviewed at 320, 390, 768 and 1440 px in English, plus French desktop and reduced-motion desktop. Node labels do not overlap at 320 or 768 px.

### Known issues / limitations

- Ambient loops continue while the hero is mounted, even when scrolled out of view. They are slow and subtle; pausing them offscreen is a candidate for the Phase 8 polish if it matters on low-power devices.
- Pointer parallax is intentionally desktop/mouse only.
- The scanner animates `top` on one thin element; every other loop is transform/opacity based.
- Hero motion is decorative and changes no content or layout semantics.
- French copy still needs the owner's review; Phase 2B added no new strings.
- The owner's remote README revision (`1ac1d52`) replaced the long project README with a title-only version; it is preserved. The detailed README remains in Git history and can be restored on request.
- Phase 2B is committed and pushed; Phase 3 started after owner approval.

---

## Phase 3 — Implementation summary

### Status

Implemented, verified and published at the owner's request. Published as `d6a1867`. Phase 4 remains blocked until explicit Phase 3 approval.

### What was implemented

- Real About section at `#about`, replacing the Phase 2A placeholder card.
- Two-column editorial layout:
  - narrative column with section eyebrow, headline, three paragraphs, working strengths and a CTA to the arsenal;
  - profile dossier with an AO monogram, name, role and four at-a-glance facts.
- “Observe. Test. Build.” approach strip with three numbered cards.
- All copy based on CV-confirmed facts:
  - current DUT at EST Nador (2024–2026);
  - baccalaureate in Physical Sciences and Chemistry;
  - two-month SIREN network-supervision project;
  - one-month web development internship at Marchica Lagoon Development Agency;
  - autonomy, critical thinking, teamwork and adaptability;
  - Arabic native, English good, French intermediate.
- No employer-specific TED Concept objective in the public copy; the focus stays general until the owner confirms it.
- Roadmap section updated:
  - About placeholder removed from `futureSections`;
  - four remaining placeholders (Arsenal, Projects, Experience, Contact) now use a 2/4-column grid;
  - eyebrow and description changed to “Roadmap / Sections coming next” in both languages.
- Section reveal uses the shared `Reveal` component; reduced motion renders the content immediately.
- All visible copy lives in `en.json` and `fr.json`; key parity is **83**.
- No new dependencies, no design-token changes and no profile photo.

### Files created / modified

**Created**

- `src/components/about/About.jsx` — the complete About section, dossier panel and approach strip.

**Modified**

- `src/pages/HomePage.jsx` — renders About between the hero and the roadmap.
- `src/data/futureSections.js` — removes the About placeholder.
- `src/components/sections/FutureSections.jsx` — 2/4-column grid for the four remaining cards.
- `src/i18n/locales/en.json` — About copy, roadmap copy and removal of the About placeholder keys.
- `src/i18n/locales/fr.json` — French equivalents, marked for review.
- `PROJECT_STATUS.md` — Phase 3 status and verification.

`README.md` was not modified; the owner's title-only revision remains in place. No files were deleted. No dependency versions changed.

### Technical decisions

- **CV-confirmed facts only.** The narrative stops at what the CV and deck support; the TED Concept-specific objective is not repeated. Exact SIREN and internship months are omitted because they are still unconfirmed.
- **No profile photo.** The headshot has not been approved for use, so the dossier uses an AO monogram framed in the locked design language instead of a placeholder image.
- **About and experience are separated.** About introduces the person and approach; SIREN, the internship, education detail and dates belong to Phases 5A and 6.
- **Placeholder scaffolding shrinks as sections ship.** The About card is removed rather than left as a duplicate anchor, and the remaining cards reflow to a 2/4-column grid.
- **Motion is reused, not added.** About uses the existing `Reveal` component, which disables movement under `prefers-reduced-motion`.
- **Section numbering supports the roadmap.** “01 — Profile” establishes the pattern for the remaining numbered sections.
- **The design system is unchanged.** No color, typography, spacing or radius tokens were modified.

### Verification performed

- `npm run check:i18n` — passed: **83 keys aligned** across `en` and `fr`.
- `npm run lint` — passed with no errors or warnings.
- `npm run build` — passed.
  - CSS: 43.73 kB (8.46 kB gzip)
  - JS: 467.12 kB (148.68 kB gzip)
- Headless Brave (Chromium 157) + Chrome DevTools Protocol:
  - 320, 390, 768, 1024, 1280 and 1440 px: no horizontal overflow; About exists at every width; four roadmap cards remain and every nav target exists.
  - Clicking the header's About link landed the section 96 px below the viewport top with `#about` in the URL.
  - Reveal check: the About headline and dossier reached full opacity after scrolling into view.
  - Approach strip: the English and French headings, all three cards and the 01/02/03 indices were visible.
  - French pass: headline, strengths, values and approach steps all render in French; no stale Phase 2A placeholder copy remains.
  - Reduced motion: headline opacity 1, no transform and no inline opacity-0 elements.
  - Console: no runtime errors or failed requests.
  - Screenshots reviewed at 320, 390, 768, 1024 and 1440 px in English, plus French desktop, reduced-motion desktop and the full About section on desktop and mobile.
- A stale Vite module cache initially served the pre-About page; the dev server was restarted and the verification repeated against the current module graph.

### Known issues / limitations

- The profile dossier uses a monogram because the headshot is not approved for use.
- French copy still needs the owner's review.
- SIREN and Marchica dates are omitted until the exact months are confirmed.
- About mentions SIREN and the internship only in summary form; full case studies arrive in Phases 5A and 6.
- The roadmap section is still scaffolding; its four remaining cards will be replaced one phase at a time.
- The owner's README is still title-only; the detailed README remains in Git history.
- Phase 3 is committed and pushed; Phase 4 remains blocked until explicit approval.

---

## Placeholders and missing information

1. **ArtCraft screenshot** — not found. Please provide the file path or upload it.
2. **CV email spelling** — the PDF CV says `ahmed.oukchine1@gmail.com`; the banner uses `ahmed.oukhchine1@gmail.com`. Confirm which one is correct.
3. **Phone number** — kept off the site. Add it to `src/data/contact.js` only if you decide to publish it.
4. **LinkedIn URL** — not provided.
5. **GitHub project URLs** — only the profile URL is in the CV. Need verified URLs for SIREN, Digital Banking, Odoo module, HR system and academic projects.
6. **Project screenshots / demos** — none supplied. Placeholders will be used in Phases 5A–5B unless provided.
7. **Exact dates** — SIREN is listed as “2 months”; Marchica internship as “1 month”. Need month(s) and year(s).
8. **SIREN context** — the PPTX says “2-month capstone / Province of Nador”. Confirm whether the Province was the client, host organization or simply the location.
9. **Additional academic projects** — names and short descriptions are needed for Phase 5B.
10. **Profile photo** — a headshot exists at `Completed files of 2025 2026/Professionnel/imagge.png`. The About section currently uses an AO monogram because use of the photo is not approved. Confirm whether to use it and, if so, crop/quality preferences.
11. **PPTX content** — confirm whether the 4-slide portfolio deck should be treated as an approved content source.
12. **Formspree endpoint** — required in Phase 7.
13. **French copy review** — all French strings in `src/i18n/locales/fr.json` were written by me and need your review.
14. **CV objective** — confirm whether to keep the TED Concept-specific objective or generalize it for the portfolio.

---

## French copy awaiting review

All French strings in `src/i18n/locales/fr.json` are my own translation and are marked **needs my review**. This includes:

- `meta.title`, `meta.description`
- `common.*` — brand name and role, language labels, menu labels, navigation label, skip link and phase label
- `nav.*` — Home, About, Arsenal, Projects, Experience, Contact and the header CTA
- `hero.*` — eyebrow, headline, subtitle, CTAs, location/education/languages details, visual metadata and node labels
- `about.*` — eyebrow, headline, narrative, strengths, dossier labels and values, approach steps and CTA
- `futureSections.*` — updated roadmap eyebrow and description, plus the remaining placeholder titles and descriptions

The hero headline is currently **“Je lis le réseau. Je construis la défense.”** and the subtitle is **“Étudiant en ingénierie logicielle spécialisé en cybersécurité et supervision réseau…”**. The About headline is **“Je travaille là où les réseaux, la sécurité et le logiciel se rencontrent.”** Please correct anything that does not match your preferred French.

---

## Approval requested

Phase 3 is implemented, verified and published at **https://github.com/ahmed-oukhchine/portfolio** for review. The development server is running at **http://127.0.0.1:5173** (French: **http://127.0.0.1:5173/?lng=fr**).

Please review:

1. The About section at `#about`: headline, narrative, strengths and the profile dossier.
2. The “Observe. Test. Build.” approach cards below the main grid.
3. Phone and tablet layouts, especially the narrative → dossier → approach order.
4. The French version; all new strings need your review.
5. The updated roadmap section — About has been removed and four placeholders remain.

Reply with **“Approved”** (or “Looks good” / “Continue”) to begin **Phase 4 — Technical Arsenal**. If anything should change, tell me and I will address it in a follow-up commit while staying in Phase 3.
