# Ahmed Oukhchine — Portfolio

Personal portfolio of **Ahmed Oukhchine**, a software engineering and cybersecurity student from Nador, Morocco, looking for a first **SOC Analyst N1** role.

The site is designed as an analyst's console. Content comes only from the CV: no invented metrics, dates or skill scores.

![Link preview](public/og-image.png)

## What's on the page

| Section | How it is presented |
| --- | --- |
| **Intro** | "Signal from noise": a WebGL storm of 80,000 particles out of hyperspace. A scan beam isolates the name, which lands exactly on the hero title. Plays on every visit and can be skipped with any key or click. |
| **Hero** | Name, rotating tagline, key facts and a 3D lanyard **analyst badge** (tilt on hover, click to flip). |
| **whoami** | The workflow *Monitor · Analyse · Document · Escalate* in huge type that fills with light on scroll, and an analyst dossier card. |
| **Case files** | A pinned **3D carousel** of the 7 projects, driven by scroll, with a rail to jump between them. Each case opens a full file in a dialog. Phones get a swipeable row instead. |
| **Toolkit** | A service control room: a `systemctl`-style board of the 5 skill groups next to a WebGL **service constellation**. The camera flies to the selected group, whose tools orbit it. |
| **Event log** | Experience and education as a **journey path**: a line of light that draws itself while a comet rides it, lighting each milestone. |
| **Contact** | The escalation desk: a WebGL **globe** with signals arcing in to Nador, direct lines (copy email, local time in Nador) and a message written as an escalation ticket. |

Between sections, **chapter gates** fly the next section's name through a tunnel of hexagons. The 3D background behind the whole page changes shape for every section and goes to warp speed between them.

There is also a terminal: press <kbd>`</kbd> or use the footer button.

**Everything degrades gracefully:**
- *Reduce motion*: no intro, no gates in motion, static layouts.
- *No WebGL or a weak device*: a text start-up instead of the 3D intro, and a 2D network background.
- *Phones*: swipe and stacked layouts.

The page also has light and dark themes and is in English and French.

## Tech stack

- **React 19** and **Vite 8**
- **Tailwind CSS 4** (reset and utilities) plus one hand-written stylesheet, `src/styles/soc.css`, built on theme tokens
- **three.js** in plain modules. Each 3D scene is lazy-loaded and only runs while on screen.
- **i18next**: English and French, kept in sync by a check script
- **react-icons**, Inter and JetBrains Mono (self-hosted via Fontsource)

## Getting started

Requires Node.js 20.19 or newer.

```bash
npm install
npm run dev            # http://localhost:5173
npm run lan            # http://<this-computer's-ip>:5180, for phones and other computers on your network
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run lan` | Same, reachable from other devices on your network (port 5180) |
| `npm run build` | Production build in `dist/` |
| `npm run preview` | Serves the production build locally |
| `npm run lint` | ESLint (React, hooks rules) |
| `npm run check:i18n` | Fails if `en.json` and `fr.json` don't have exactly the same keys |

### Working offline

Once `npm install` has run, the project needs no internet connection:

- Every dependency is in `node_modules/`, including three.js.
- The fonts (Inter and JetBrains Mono) come from `@fontsource` packages and are bundled with the site, so nothing is loaded from Google Fonts or any CDN.
- `npm install --offline` can reinstall from npm's local cache if `node_modules/` is ever deleted.

Without a connection, only the things that point outside the site stay unavailable: the GitHub link, sending the contact form to Formspree (the form falls back to the visitor's email app), and email links.

Useful URLs while developing:
- `?intro&introSpeed=0.3` plays the intro in slow motion.
- `#projects/siren` opens a case file directly.

## Configuration

Copy `.env.example` to `.env`.

| Variable | Purpose |
| --- | --- |
| `VITE_FORMSPREE_ENDPOINT` | Where the contact ticket is posted ([Formspree](https://formspree.io)). If empty, the form opens the visitor's email app with the message ready. |

## Editing the content

All visible text lives in `src/i18n/locales/en.json` and `fr.json`, under `soc.*`. Edit both, then run `npm run check:i18n`.

| To change | Edit |
| --- | --- |
| Projects (case files) | `src/data/cases.js` (type, stack, repo link). Their text goes under `soc.cases.items.<id>`. |
| Skills | `src/data/skills.js` |
| Experience and education | `src/data/experience.js`, with text under `experience.items.<id>` |
| Email, GitHub, phone, LinkedIn | `src/data/contact.js`. Phone and LinkedIn appear automatically once filled in. |
| Section navigation | `src/data/navigation.js` |

## Project structure

```
src/
  main.jsx, App.jsx          entry point, fonts, language sync
  pages/SocPage.jsx          the page: sections in order, gates between them
  components/soc/            every section and effect
    intro/signalScene.js     WebGL intro
    space/spaceScene.js      WebGL page background
    globe/globeScene.js      WebGL contact globe (land mask in landMask.js)
    toolkit/serviceScene.js  WebGL service constellation
  components/terminal/       the terminal
  data/                      content: cases, skills, experience, contact
  hooks/                     scroll effects, theme, motion preferences
  i18n/                      i18next setup and the EN/FR files
  styles/soc.css             the design system and every component's styles
  utils/                     intro state, warp signal
public/                      favicon, link-preview image
scripts/check-i18n.mjs       translation key check
```

## Deploying

`npm run build` produces a static site in `dist/`. Any static host works, such as Netlify, Vercel, GitHub Pages or Cloudflare Pages.

Once the site has its final address:
- make `og:image` in `index.html` an absolute URL, so every platform shows the link preview
- add `<link rel="canonical">`

## Accessibility

- Checked with axe-core in both themes, with no violations.
- Every 3D or animated element is decorative and hidden from screen readers. The real content is plain HTML beside it.
- The skip link, keyboard navigation (including the case reel and the toolkit's tab list), visible focus styles and reduced-motion support all work.

## Credits

The land outline on the contact globe comes from Natural Earth (public domain), via world-atlas.
