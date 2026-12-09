<p align="center">
  <img src=".github/readme/hero.svg" width="1200" alt="The Sankhya 2027 wordmark with a gold bali through the S, on sindoor red with twinkling stars. Cultural diversity — LMRF, TISS Mumbai." />
</p>

<h1 align="center">Many roots. One Sankhya.</h1>

<p align="center">The annual cultural fest of the</p>

<p align="center">
  <img src=".github/readme/tagline.svg" width="560" alt="Students of Analytics" />
</p>

<p align="center">
  <a href="https://tiss.ac.in/view/11/projects/all-projects/labour-market-research-facility/">Labour Market Research Facility (LMRF)</a>,<br />
  Tata Institute of Social Sciences, Mumbai.
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> &nbsp; / &nbsp;
  <a href="#the-experience">The experience</a> &nbsp; / &nbsp;
  <a href="#volunteer-registration-supabase">Registration backend</a> &nbsp; / &nbsp;
  <a href="#edit-the-content">Edit content</a> &nbsp; / &nbsp;
  <a href="design-kit/README.md">Design kit</a>
</p>

<p align="center">
  <img src=".github/readme/stack.svg" width="900" alt="Vite 8, vanilla JavaScript, GSAP, Lenis, Supabase and Vercel" />
</p>

A **2027 landing page** themed Cultural diversity, a **volunteer drive** and a
**2026 recap archive**. Indian folk pop-art stickers, mehendi ornaments on
aged paper, a scroll-driven filmstrip, a document library and Sanku, the
floating festival guide, share a small, modular JavaScript application. Volunteer applications are stored in
**Supabase** and confirmed by email; the site itself is static and hosted on
**Vercel**.

Live: **[sankhya.tiss.ac.in](https://sankhya.tiss.ac.in/)** (TISS academic domain) ·
volunteer drive: **[/volunteer.html](https://sankhya.tiss.ac.in/volunteer.html)** ·
recap: **[/recap.html](https://sankhya.tiss.ac.in/recap.html)**<br />
Backup server: **[sankhya-timeline.vercel.app](https://sankhya-timeline.vercel.app)**, the same site, if the TISS domain doesn't load.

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
| `npm run build` | Build all three pages into `dist/` |
| `npm run preview` | Preview the production build locally |

The Register buttons open the volunteer drive (`fest.registerUrl` in
[`src/data.js`](src/data.js)). The form sends applications to the address in
[`.env.production`](.env.production); for local work, copy
[`.env.example`](.env.example) to `.env.local`.

> Keep original photos and reports in `public/`.
> The build protects unrecognised files in `dist/` instead of silently deleting them.

## The experience

| Page | What it contains |
| :--- | :--- |
| [Landing](index.html) | The 2027 cultural invitation, the two-day events list (tentative), and the convenors' contacts |
| [Volunteer](volunteer.html) | The volunteer drive for BSASS and MSc Analytics: a six-step form, eight committee tiles and a live ID card that shows the 1st choice large and the 2nd beneath it |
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

**Navigation and motion.** Paper-sticker navigation pills, quiet text reveals
and two page curtains (a sindoor-red mela panel with folk stickers, and the
recap's oxblood) run on the shared GSAP and Lenis clock. Sanku is a folk-art
sticker that becomes a different animal in each section — owl, naag, peacock,
horse, tiger, parrot and more — with tips that follow you ("Hide tips" stops
them popping up; tapping Sanku always brings them back). Rive loads only on
pages that request it.

**Cultural layer.** The hero wordmark carries a mehendi pattern printed inside
its letters and a twisted-gold bali pierced through the S. Swaying jhumkas,
woven pattern bands and a mandala-stitched convenor card sit on paper-grain
backgrounds; the marquee under the hero reads straight from the tentative
line-up.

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

## Volunteer registration (Supabase)

<p>
  <img src=".github/readme/registration-flow.svg" width="1200" alt="The volunteer page loads from Vercel; the browser posts to a Supabase Edge Function, which saves to Postgres, replies, and emails a confirmation through Gmail. A GitHub Action pings it every three days. Convenors read the table in the Supabase dashboard." />
</p>

There is **no server of our own**. The website is static files on Vercel. The
only backend is one **Supabase Edge Function** and one **Postgres table**.
Both are always on, so an application is saved in about a second.

1. **Load.** Vercel serves `volunteer.html` and its JavaScript.
2. **Send.** The form POSTs the application as JSON to the function
   (`VITE_VOLUNTEER_URL`, baked in at build time from `.env.production`).
3. **Save.** The function checks every rule, then inserts the row with the
   service-role key. That key exists only inside Supabase, never in the browser.
4. **Reply.** It answers `201` at once, and the page shows the stamp. Errors come
   back as a plain sentence: `422` for a rule, `409` for a duplicate.
5. **Email.** After replying, it sends the folk-art confirmation over Gmail SMTP
   and records `email_sent` / `email_error` on the row.
6. **Read.** Convenors open **Table Editor → volunteers** (or the
   `volunteer_counts` view) and use **Export → CSV**.

A [GitHub Action](.github/workflows/keep-supabase-awake.yml) calls
`?ping=1` every three days. The call reads the table and saves nothing; it
stops the free project from pausing after seven quiet days.

<p>
  <img src=".github/readme/three-locks.svg" width="1200" alt="Every rule is enforced three times: in the browser form, in the Edge Function, and by Postgres constraints." />
</p>

### The rules

| Rule | Detail |
| :--- | :--- |
| Who can apply | BS Analytics & Sustainability Studies (BSASS) and MSc Analytics only |
| Email | `@stud.tiss.ac.in` or `@stud.tiss.edu`, picked from a menu |
| Batches | BSASS: 2023-27, 2024-28, 2025-29, 2026-30 · MSc: 2025-27, 2026-28 |
| Committees | Logistics, Fashion, Design, Digital Media, Decor, Stage & Anchoring, PR & Sponsorship, Sustainability |
| Second committee | BSASS 2024-28 may pick one or two (`committee`, `committee_2`); everyone else picks one |
| Duplicates | One application per email and per WhatsApp number |

### Where it lives

| Piece | File | Where it runs |
| :--- | :--- | :--- |
| Form, live card, client checks | [`src/features/volunteer.js`](src/features/volunteer.js) | Browser |
| Courses, batches, committees | [`src/features/volunteer-options.js`](src/features/volunteer-options.js) | Browser |
| Validation, insert, email | [`supabase/functions/volunteer/index.ts`](supabase/functions/volunteer/index.ts) | Supabase Edge Function `quick-function` |
| Table, constraints, view | [`supabase/migrations/`](supabase/migrations/) | Supabase Postgres |
| Email artwork | [`public/email/`](public/email/) | Served by Vercel |
| Keep-alive | [`.github/workflows/keep-supabase-awake.yml`](.github/workflows/keep-supabase-awake.yml) | GitHub Actions |

**Secrets** live only in Supabase (**Edge Functions → Secrets**):
`SMTP_USER`, `SMTP_PASS` (a Gmail app password), and optionally
`ALLOWED_ORIGINS`, `MAIL_REPLY_TO`, `SITE_URL` and `VOLUNTEERS_OPEN`.
Never commit them. The function address in `.env.production` is public by
design.

### Everyday tasks

| Task | How |
| :--- | :--- |
| See applications | Supabase → Table Editor → `volunteers`; counts in `volunteer_counts` |
| Download a list | Table Editor → Export → CSV |
| Mark people | Edit the `status` column: `applied`, `selected`, `waitlisted`, `withdrawn` |
| Close the drive | Add the secret `VOLUNTEERS_OPEN` = `false`; the form shows "closed". Delete it to reopen |
| Change the function | Edit `index.ts`, then paste it into Edge Functions → quick-function → Code → **Deploy updates**. Keep **Verify JWT** off |
| Change the table | Add a new file in `supabase/migrations/` and run it in the SQL Editor |
| Add or rename a committee | Change all three: `volunteer-options.js`, `COMMITTEES` in `index.ts`, and the CHECK lists in SQL. Then add `public/email/c-<id>.png` |

Set-up from scratch is in [`supabase/README.md`](supabase/README.md).

## Architecture

<p>
  <img src=".github/readme/architecture.svg" width="1200" alt="Page shells initialize main.js, which wires shared modules; Vite builds all three pages into dist." />
</p>

```text
index.html / recap.html / volunteer.html   Page shells
src/main.js                Application boot
src/data.js                Editable festival, events, contacts and archive content
src/style.css              Palette, layout, typography and responsive rules
src/core/                  Environment, GSAP, Lenis and section tracking
src/features/              Rendering, navigation, filmstrip and the volunteer form
src/motion/                Scroll choreography and page transitions
src/brand/                 Folk artifact stickers (SVG), ornament glyphs and the hero logo's bali + inlay
src/fx/                    Sticker animations, the pointer-revealed artifact field, off-screen pausing
src/mascot/                Sanku, the sticker guide, and its section tips
supabase/                  Edge Function, SQL migrations and set-up guide
public/email/              Confirmation email artwork (PNG/JPG)
public/ornaments/          Mehendi line ornaments (jhumkas, mandala, bands), used as CSS masks
public/patterns/           Baked paper-grain tiles (paper-dusk, paper-soft)
brand-assets/              Profile picture, committee icons and hero-logo exports (+ their renderers)
brochure/                  The A3 event brochure (HTML source + PDF)
scripts/                   Ornament, paper-texture, logo-inlay and README builders
public/img/recap/events/   Event photographs and responsive copies
public/reports/            Report PDFs and first-page previews
design-kit/                Brand direction and component notes
.github/readme/            Self-contained README SVG artwork
.github/workflows/         Supabase keep-alive ping
```

The three pages share the application bundle. Each feature checks for its
own elements before initializing. This keeps page-specific behaviour in
small modules rather than separate applications.

## Brand and artwork

**Sindoor red. Marigold. Indigo. Aged paper.** One deep red, `#8A1116`, runs
the whole site (no bright poster red). The landing page uses the supplied
graffiti wordmark with its mehendi inlay and bali; the archive sits on dusky
parchment in oxblood and antique gold around the owner's outlined recap
reference, including its larger S and exact letter placement.

**Type.** Yeseva One for headings with Yatra One (Latin drawn with a
Devanagari brush) for their accent words, Rozha One for the poster
shout-outs, Fraunces for long statements, Tiro Devanagari Hindi for every
Hindi word, and Geist for body and UI — all from Google Fonts.

| Brand asset | Where |
| :--- | :--- |
| Profile picture (the S with a pierced jhumka) | [`brand-assets/profile-pic/`](brand-assets/profile-pic/) |
| Committee icons for WhatsApp groups (1:1) | [`brand-assets/committee-icons/`](brand-assets/committee-icons/) |
| Hero logo, transparent and on red (1:1) | [`brand-assets/hero-logo/`](brand-assets/hero-logo/) |
| A3 event brochure | [`brochure/Sankhya-2027-Brochure-A3.pdf`](brochure/Sankhya-2027-Brochure-A3.pdf) |

Each folder has the HTML source and a `render.mjs`
(`npx -y -p playwright node <folder>/render.mjs`; the hero-logo one needs
`npm run dev` running).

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
Only transparent canvas margins are cropped. On the hero and footer,
[`src/brand/logo-jhumka.js`](src/brand/logo-jhumka.js) adds the bali and the
mehendi inlay (`public/logo/sankhya-inlay.webp`, recoloured per pixel in OKLab
from the logo beneath it by `scripts/build-logo-inlay.py`). The artwork file
itself is never changed.

The recap SVG is derived from
`scripts/logo/references/recap-wordmark-reference.png`.
Subpixel vector contours preserve the larger S, outlined angular ANKHYA,
and supplied placement. The source screenshot stays unchanged.
No display font or raster wordmark is requested by the recap page.

```sh
# Optional: rebuild the reference-derived recap SVG.
python3 -m pip install Pillow
python3 scripts/logo/build_recap.py

# Refresh the README artwork after changing the wordmark
# (re-export brand-assets/hero-logo first; needs Pillow).
python3 scripts/build_readme_assets.py
```

Normal Vite builds use the checked-in assets and need no Python tooling.
Retired fonts, their OFL licenses, earlier wordmarks and builders remain
as references. The legacy pop-art vector can still be rebuilt with
`npm run logo` after installing `fonttools`; it uses Georgia Bold from
the macOS system font directory by default.

</details>

## Uptime, error pages and repository bots

**Error pages.** `public/404.html` is served by Vercel for unknown paths.
Part of the TISS DNS (`ns2.tiss.edu`) still points `sankhya.tiss.ac.in` at an
old institute server that answers *Bad Request (400)*, so a visit sometimes
lands there. For anyone who has visited before, `public/sw.js` retries the
request, serves the last good copy of the page, or shows `public/offline.html`,
which reloads itself. Bump `VERSION` in `sw.js` when you change it.

Five GitHub Actions run in `.github/workflows/`, with no AI:

| Bot | Role | When | What it does |
| :--- | :--- | :--- | :--- |
| **ci** | Build check | Every push to `main` and every PR | Builds the site and runs a smoke test: pages load, unknown paths get the 404 page, the service worker ships, and every file the HTML references exists. |
| **spider-noir** | Implementation | New issues; assigning an issue or labelling it `spider-noir`; pushes to `issue-*` branches | Labels issues by area. Creates `issue-<n>-<slug>` from `main` and comments how to check it out. The first push opens a draft PR that closes the issue and carries its checklist, then starts `ci` and gotham-sentinel on it. |
| **gotham-sentinel** | Code review | Every PR and every push to `main` | Blocks co-author lines, env files, key-shaped strings (including Supabase service-role keys), `dist/` files, reference art, volunteer exports and files over 5 MB. Warns about edited migrations, edge-function changes, service-worker changes without a `VERSION` bump, lockfile drift and brochure PDFs without their source. |
| **nights-watch** | Monitoring | Nightly at 02:00 IST, and after every `ci`, ghost-protocol and keep-Supabase-awake run on `main` | Asks every TISS nameserver where `sankhya.tiss.ac.in` points, loads the site, its pages, the 404 page and the vercel.app backup, and pings the volunteer function. Opens one issue per failing check or workflow, labels it `recurring-failure` from the second failure, and closes it on recovery. |
| **ghost-protocol** | Releases | Actions → ghost-protocol → Run workflow on `main` with a version such as `v1.0.0` | Writes release notes from the commits since the last tag, refuses co-author lines, builds and smoke-tests, waits until Vercel serves that exact commit (the `sankhya-build` meta tag), then tags it and publishes the GitHub release. |

Vercel still deploys every push to `main`; ghost-protocol marks a known-good
version rather than deploying. Run any script locally with `DRY_RUN=1`, for
example `DRY_RUN=1 node .github/scripts/site-watch.mjs`.

## Motion and accessibility

- Reduced motion disables scroll choreography and the page curtain.
- The recap wordmark stays still; the filmstrip falls back to native scrolling.
- Mobile navigation supports Escape, focus containment and scroll locking.
- Same-page anchors, external links, downloads and new-tab clicks retain
  native behaviour.
- The mascot starts after the transition clears. A 350ms font-ready fallback
  prevents the loading curtain from waiting indefinitely.
- Large moving background ornaments, blend modes and live SVG noise filters
  are removed; paper grain is a baked image tile. Swaying jhumkas and small
  motif fields pause when settled, hidden or outside the viewport.
- The README's SVG animations (twinkling stars, a turning mandala, the
  travelling rule) honour reduced motion and contain no scripts or external
  fonts; the hero embeds the logo as a WebP.

Check layouts at **320, 375, 768, 1024, 1440 and 1920px**, alongside keyboard
navigation, reduced motion and the no-JavaScript document links.

<p align="center">
  <sub>LMRF · Tata Institute of Social Sciences, Mumbai</sub>
</p>
