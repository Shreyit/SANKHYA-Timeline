<p align="center">
  <img src=".github/readme/hero.svg" width="1200" alt="Sankhya 2027 — Cultural diversity. LMRF, TISS Mumbai." />
</p>

<h1 align="center">Many roots. One Sankhya.</h1>

<p align="center">
  The annual cultural fest of the <a href="https://tiss.ac.in/view/11/projects/all-projects/labour-market-research-facility/">Labour Market Research Facility (LMRF)</a>,<br />
  Tata Institute of Social Sciences, Mumbai.
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> &nbsp; / &nbsp;
  <a href="#the-experience">The experience</a> &nbsp; / &nbsp;
  <a href="#edit-the-content">Edit content</a> &nbsp; / &nbsp;
  <a href="design-kit/README.md">Design kit</a>
</p>

<p align="center">
  <img src=".github/readme/stack.svg" width="900" alt="Vite 8, vanilla JavaScript, GSAP, Lenis and Three.js" />
</p>

A **2027 landing page** themed Cultural diversity, paired with a **2026 recap archive**.
Indian pop-art colours, a scroll-driven filmstrip, a document library and Sanku,
the floating festival guide, share a small, modular JavaScript application.

## Quick start

Use **Node.js 22.12 or newer**. The installed Vite 8 package also supports
Node.js 20.19 and later within the 20.x release line.

```sh
npm ci
npm run dev
```

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start the local Vite development server |
| `npm run build` | Build both pages into `dist/` |
| `npm run preview` | Preview the production build locally |

Registration currently opens a coming-soon message. Enable it in
[`src/data.js`](src/data.js) when the registration destination is ready.

> Keep original photos and reports in `public/`.
> The build protects unrecognised files in `dist/` instead of silently deleting them.

## The experience

| Page | What it contains |
| :--- | :--- |
| [Landing](index.html) | The 2027 cultural invitation, lineup placeholders, registration and committee contacts |
| [Recap](recap.html) | The Circle of Life archive, event filmstrip, festival statistics and sustainability reports |

**Event snippets.** A gently waving, perforated filmstrip advances with desktop
scroll. Phones, short screens and reduced motion use a native horizontal
carousel. Only photographs appear inside the strip; event names, descriptions
and results follow underneath. The scroll distance is bounded, and one
photograph produces one frame.

**Sustainability records.** Three clickable covers open the verification
statement, the GHG inventory report and the full sustainability report on
LinkedIn. The two PDFs also have download links. A slim ISO 14064-3:2019 pill
opens the official standard page.

**Navigation and motion.** Tinted glass navigation pills, quiet text reveals
and a forest-green page curtain use the existing GSAP and Lenis clock.
Sanku's Three.js scene loads when the browser is idle; Rive loads only on pages
that request it.

## Edit the content

Most editable content lives in [`src/data.js`](src/data.js).
Page headings and the report library live in the HTML page shells.

| Update | Where to change it |
| :--- | :--- |
| Open registration | Set `fest.registrationOpen` and `fest.registerUrl` |
| Add an archive photograph | Add responsive files to its event folder, then register `eventId`, URLs, dimensions and alt text in `recap.photos` |
| Add an event result | Set the matching event's `result` text |
| Add team contacts | Fill the `committee` names, emails and phone numbers |
| Update sustainability documents | Update the covers and links in [`recap.html`](recap.html); keep source files in [the reports folder](public/reports/sankhya-2026/README.md) |

All **16 scheduled events** have [their own folders](public/img/recap/events/README.md).
Empty folders remain invisible until real photos are registered. The current
fashion-show original is preserved in `re-vogue/`; the browser loads its
960px or 1600px WebP copy instead of the 11 MB JPEG.

<details>
<summary><strong>Report library and verification scope</strong></summary>

| Document | Destination |
| :--- | :--- |
| GHG verification statement | [4-page PDF](public/reports/sankhya-2026/ghg-verification-report.pdf) |
| TISS X Sankhya GHG inventory | [39-page PDF](public/reports/sankhya-2026/ghg-inventory-report.pdf) |
| Circle of Life sustainability report | [LinkedIn post](https://lnkd.in/p/duPw553P) |

The featured **1.46 tCO2e reported inventory** was independently verified by
Adyra ESG Technologies LLP with limited assurance under ISO 14064-3:2019.
Attendee travel is excluded. The complete verification statement records
the reporting boundary, observations and approval.

The site describes the inventory verification; it does not claim
festival-wide ISO certification. PDF thumbnails are direct first-page
renders, and the red LinkedIn cover is the supplied screenshot.
PDFs are requested only when opened.

</details>

## Architecture

<p>
  <img src=".github/readme/architecture.svg" width="1200" alt="Page shells initialize main.js, which wires shared modules; Vite builds both pages into dist." />
</p>

```text
index.html / recap.html    Page shells
src/main.js                Application boot
src/data.js                Editable festival and archive content
src/style.css              Palette, layout, typography and responsive rules
src/core/                  Environment, GSAP, Lenis and section tracking
src/features/              Rendering, navigation, pointer effects and filmstrip
src/motion/                Scroll choreography and page transitions
src/brand/                 Shared SVG motif paths
src/fx/                    Pointer-revealed motif fields
src/mascot/                Sanku's scene and section-aware tips
public/elements/           Motifs, textures, film assets and source credits
public/img/recap/events/   Event photographs and responsive copies
public/reports/            Report PDFs and first-page previews
design-kit/                Brand direction and component notes
.github/readme/            Self-contained README SVG artwork
```

The two pages share the application bundle. Each feature checks for its
own elements before initializing. This keeps page-specific behaviour in
small modules rather than separate applications.

## Brand and artwork

**Crimson. Marigold. Indigo. Warm paper.** The landing page uses the supplied
graffiti wordmark; the archive uses forest green and the owner's outlined
recap reference, including its larger S and exact letter placement.

| Guide | Purpose |
| :--- | :--- |
| [Brand direction](design-kit/10-THEME-INDIAN-POPART.md) | Palette, type, navigation and motion rules |
| [Cultural diversity research](design-kit/11-CULTURAL-DIVERSITY-RESEARCH.md) | Regional art references, attribution and texture ideas |
| [Asset library](public/elements/README.md) | Shared motifs, future regional artwork, textures and credits |
| [Filmstrip specification](design-kit/12-RECAP-FILMSTRIP.md) | Photo framing, scroll behaviour and accessibility |

Regional motif and texture catalogs are prepared but remain empty until
artwork is selected and credited. Existing generic folk-inspired decorations
do not claim a specific regional provenance.

<details>
<summary><strong>Wordmarks and SVG rebuilds</strong></summary>

The landing hero, navbar and footer use the supplied
`public/logo/SANKHYA Graffiti Comic Logo.png` with its native transparency.
Only transparent canvas margins are cropped.

The recap SVG is derived from
`scripts/logo/references/recap-wordmark-reference.png`.
Subpixel vector contours preserve the larger S, outlined angular ANKHYA,
and supplied placement. The source screenshot stays unchanged.
No display font or raster wordmark is requested by the recap page.

```sh
# Optional: rebuild the reference-derived recap SVG.
python3 -m pip install Pillow
python3 scripts/logo/build_recap.py

# Refresh the README artwork after changing the wordmark.
python3 scripts/build_readme_assets.py
```

Normal Vite builds use the checked-in assets and need no Python tooling.
Retired fonts, their OFL licenses, earlier wordmarks and builders remain
as references. The legacy pop-art vector can still be rebuilt with
`npm run logo` after installing `fonttools`; it uses Georgia Bold from
the macOS system font directory by default.

</details>

## Motion and accessibility

- Reduced motion disables scroll choreography and the page curtain.
- The recap wordmark stays still; the filmstrip falls back to native scrolling.
- Mobile navigation supports Escape, focus containment and scroll locking.
- Same-page anchors, external links, downloads and new-tab clicks retain
  native behaviour.
- The mascot starts after the transition clears. A 350ms font-ready fallback
  prevents the loading curtain from waiting indefinitely.
- Large moving background ornaments and smoke filters are removed.
  Small motif fields pause when settled, hidden or outside the viewport.
- The README's SVG animations honour reduced motion and contain no scripts,
  external fonts or embedded bitmaps.

Check layouts at **320, 375, 768, 1024, 1440 and 1920px**, alongside keyboard
navigation, reduced motion and the no-JavaScript document links.

<p align="center">
  <sub>LMRF · Tata Institute of Social Sciences, Mumbai</sub>
</p>
