# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A static landing page for the **Mahidol x Harvard Hackathon 2027 — Official Thailand Hub** (Mahidol University hosting Harvard T.H. Chan's Health Systems Innovation Lab hackathon). The copy is in Thai. There's no framework and no runtime dependencies. The only dev dependency is Sass, and the compiled CSS is committed, so the site runs without a build step.

The page was first ported from the Claude Design canvas at https://claude.ai/artifact/BaNRDTtWKQRhPy5mDTynjh (artboard `project/Main.dc.html`). The current design ("ศูนย์ประเทศไทย: the artwork, carried through the page", developed as `v3/` and promoted to the root after the client's review) has moved away from that canvas. The client artwork in `assets/aw/` is now the visual reference.

## Files

- `index.html`: all content and markup. Every section is static HTML, so the page works without JS.
- `scss/`: the stylesheet source. Edit these files, never `css/styles.css`. `npm run build` compiles `scss/main.scss` to `css/styles.css` (and `v2/`, below), and the compiled file is committed so the site still runs without a build step. Always rebuild and commit both together.
  - `abstracts/`: the breakpoint variables and the `tablet-down` / `mobile` mixins. This folder emits no CSS.
  - `base/`: `_tokens.scss` (the `:root` custom properties) and `_base.scss` (reset, body, links, focus, `.sr-only`, `.nowrap`).
  - `layout/`: container, status bar, header and nav, the numbered `.section` frame and `.split` rows, footer, and the sticky mobile bar `.m-bar`.
  - `components/`: reusable pieces (buttons, ruled `.facts` definition lists, `.numbered` lists, photo frames, placeholder/todo/`data-mock`).
  - `sections/`: one partial per page section, in page order (hero, numbers, about, benefits, pathway, archive, partners, faq).
  - `main.scss` sets the cascade order: tokens, then base, layout, components, sections. A new partial goes into the matching folder and gets a `@use` line in `main.scss`.
  - Tokens stay CSS custom properties, not Sass variables, because they change at runtime (`--gutter` on mobile, the `--on-*` set inside dark bands). Primitive scales hold the raw hex values; semantic aliases (`--ink`, `--green`, `--mint`, `--deep`, `--crimson`, …) point at them, and components use those. Put no raw hex outside `base/_tokens.scss`.
  - Components use BEM-style classes written with `&__element` / `&--modifier` nesting. Keep nesting to one or two levels. Put each media query inside the rule it changes (`@include mobile { … }`), not in a separate responsive file.
- Hero: the client artwork `assets/aw/Harvard Hackathon 2027_ComingSoon.jpg` brought to life. The background is `assets/hero-bg.webp`, a 2400px copy of `assets/aw/Harvard Hackathon 2027_BG3.jpg` (the artwork background without its dotted map; regenerate with `ffmpeg -i "assets/aw/Harvard Hackathon 2027_BG3.jpg" -vf scale=2400:-1 -q:v 78 assets/hero-bg.webp`), under a left scrim that keeps the copy readable. Chrome "Harvard HSIL Hackathon", mint "2027" and the mint theme line are Mona Sans, which has the artwork's plain zero and I (Hubot Sans on Google Fonts renders a barred zero and serifed I). The original artwork files in `assets/aw/` are large; don't reference them from the page. The map beside the title is `assets/country-map-960.webp`, made from `assets/country-map.png` with its baked-in city labels erased, cropped to the dots, and the dots' alpha raised 2.2x (they were 12–35% opaque); the labels and the dashed route are HTML/SVG on top (`.hero__pin`, `.hero__trail`), so if the map file changes, refit the route curve and the label positions.
- Palette: taken from the artwork. White and light green-tint grounds, teal→green gradient dark bands (pathway, closing section), mint only on dark grounds (hero year and theme line, buttons on dark). Harvard crimson is the accent, placed as in `v2/`: section index numbers, list numerals, the role separators, FAQ markers, archive rank labels and quote rule, link hovers, focus rings on light grounds, status dots and `data-mock` underlines. On light grounds use `--crimson`; on the dark bands use `--crimson-soft` for text (5.3:1 at the gradient's light end) and `--crimson-rule` for rules, bars and dots (decorative only, it fails text contrast there). The hero keeps the artwork's colours. Large figures and the prize bars stay dark green.
- Header: the Mahidol seal alone leads at every width, then a crimson mono "×", the Harvard Chan | HSIL lockup (`assets/logos/harvard-hsil-720.webp`, a 720px copy of the untouched `harvard-hsil.png`; 46px high, shrinking in width on phones; the same file is the global partner logo in the partners section). The event name is not repeated in the header: the hero carries it ("Harvard HSIL Hackathon 2027" plus the `.hero__by` line "by Mahidol University | Thailand Hub"). The full Thai/English lockup appears only in the partners section. Below 1024px the nav collapses behind a hamburger button (`.nav-toggle`, an inline SVG that turns into a cross; `aria-label="เมนู"` plus `aria-expanded`; Esc closes it).
- `js/main.js`: progressive enhancement only. Its language comes from `<html lang>` (see Content conventions). It swaps the CTA state, runs the hero fact sheet countdown (`[data-countdown]`, as in `v2/`; no seconds ticking under reduced motion), collapses the nav behind `.nav-toggle`, tucks `.m-bar` away while the hero CTA is on screen, marks the current pathway stage (with an sr-only "สถานะ:"), and runs count-ups that keep the real figure for screen readers.

## v2 (alternative design, for comparison)

`v2/` is an earlier alternative design ("Official programme, Bangkok → Boston"): light paper ground, typography-led, crimson accents, monospace labels, a fact-sheet panel with a countdown, and the pathway as a route table. It is served at `/v2/` and kept for comparison only. It has its own `v2/index.html`, `v2/scss/` → `v2/css/styles.css` (`npm run build:v2` / `watch:v2`) and `v2/js/main.js`, and shares `../assets/`. It now shares the root page's formal Thai copy and its "Coming Soon" CTA state (same `REGISTRATION_OPEN` / `APPLY_URL` switch and `.btn:not([href])` rule), so make copy changes in both pages. It is bilingual the same way as the root: `v2/en/index.html` (assets via `../../`) is the English copy, and `v2/js/main.js` takes its runtime strings (CTA, countdown sentence, pathway status, ticker pause button) from `STRINGS` by `<html lang>`. A copy change therefore touches four files: `index.html`, `en/index.html`, `v2/index.html`, `v2/en/index.html`.

`/v3/` used to hold the current design before it moved to the root; `vercel.json` redirects `/v3/…` to `/`.

## Responsive

The page has to work at every width from 360px to 1440px+, not just at the breakpoints.

- There are two breakpoints. `max-width: 1023px` (tablet and below) collapses the nav behind `.nav-toggle`. `max-width: 720px` (mobile) shrinks the gutter to 16px and shows the sticky CTA bar `.m-bar`. Don't add a breakpoint for one component when fluid sizing can do the job.
- Size display text with `clamp(min, vw, max)` so it scales smoothly. A fixed px size that jumps at a breakpoint overflows the widths in between. For example, the hero's "Hackathon" is about 5.5em wide, so it uses `clamp(34px, 10vw, 128px)`.
- Text that never wraps (`white-space: nowrap`, the hero title) must fit the narrowest viewport. `.hero` has `overflow: hidden`, so anything that overflows gets clipped without showing a scrollbar. Checking `scrollWidth` won't catch it.
- Before calling a layout change done, check it at 390, 768, 1024 and 1440. For each width, confirm that no element's bounding box goes past the viewport edge and that the header stays on a single row. Then take a screenshot of the hero and any section you changed.
- Grids should wrap without leaving a lone orphan card on the last row if that can be avoided. Tap targets are at least `var(--tap)` tall.

## Registration CTA switch

The CTA opens at `2026-12-01T00:00:00+07:00`, set in each page's `data-registration-open-at`. On WordPress, the exporter fills `data-registration-server-now` from the server timestamp; static hosting uses the visitor's clock as a fallback.
- **Closed**: every CTA (header, hero, closing section, mobile bar) reads "Coming Soon" and has no `href`, so it is plain text styled as a button (`.btn:not([href])` drops the arrow and the hover). The status texts read "เปิดรับสมัครเร็ว ๆ นี้". There is no separate "Coming Soon" label elsewhere on the page.
- **Open**: JS turns the CTAs into links to `APPLY_URL` with the "สมัครเข้าร่วม" / "สมัคร" labels and sets the status texts to "เปิดรับสมัครแล้ว".

JS rewrites elements with `data-cta="label"` or `data-cta="short"` (href, text, and drops `lang="en"`), and elements with `data-cta-note` or `data-reg-status` (text). The HTML holds the closed state as the no-JS fallback, so in the closed state JS changes nothing. Keep the two in sync when you edit copy.

## Content conventions

- Text in `[square brackets]` is a placeholder awaiting real content: logos, team names, photos, contact details, counts. Unconfirmed or mock facts carry `data-mock`, which renders a dotted underline (and a dashed frame on photos); the footer explains it. `.todo` marks an unconfirmed fact in dark green. Never invent values for them.
- Copy: Thai is the primary voice and is written in the register of an official university announcement: full sentences, ผู้สมัคร/ผู้เข้าแข่งขัน rather than คุณ/เรา, full month names, ปัญญาประดิษฐ์ (AI) on first mention. Labels are Thai; keep English only for programme names (Hackathon, Bootcamp, Demo Day, Thailand Hub, HSIL …). Mahidol is named as the organiser.
- Brand: the Thailand Hub (Mahidol) leads and Harvard HSIL appears as the global partner.
- Thai dates use the Buddhist year alone, e.g. `9–10 เมษายน 2570`, with no Gregorian year in parentheses. English dates use the Gregorian year only.
- Logos in `assets/logos/` are official, unedited files: Mahidol from https://mahidol.ac.th/th/logo-corporate-identity/ and NIA from https://www.nia.or.th/. The page shows `mahidol-th-en-400.png`, a 400px-wide resize of the untouched official `mahidol-th-en.png` (2x the size it is shown at); regenerate it from the original if the logo changes. The header seal (48px, 40px on mobile; 44px/36px in `v2/`) is `mahidol-seal-160.webp`, a 160px WebP of the untouched official `mahidol-seal.png` from https://mahidol.ac.th/documents/CI/update/Mahidol/1.png (regenerate with `ffmpeg -i assets/logos/mahidol-seal.png -vf scale=160:-1:flags=lanczos -c:v libwebp -quality 92 -pix_fmt yuva420p assets/logos/mahidol-seal-160.webp`). The Harvard T.H. Chan logo (header and partners) was taken from the hsph.harvard.edu page header, because official downloads need a HarvardKey. Harvard marks need approval (trademark.harvard.edu), so confirm the Collaborative Hub agreement covers this use and replace the file with one HSIL supplies. The 2569 co-organiser and sponsor logos are kept in `assets/logos/sponsors-2026/` (from the client logo pack, margins trimmed and resized to 160px-high WebP) but are no longer shown; 2027 sponsors are not shown yet.
- The fonts are Kanit for all Thai and body text, Mona Sans for the hero display type, and IBM Plex Mono for digits and dates only (never set Thai in mono), all from Google Fonts. There are no decorative icons; the only icons are the hamburger/close in `.nav-toggle` and the plane flying the hero map route (`.hero__plane`, hidden under reduced motion). Don't use emoji. Chrome's Thai word breaker splits some compounds badly (ปัญญาประดิษฐ์, รายบุคคล …), so those are wrapped in `.nowrap`.
- The site is bilingual. `index.html` is Thai (`<html lang="th">`) and `en/index.html` is English (`<html lang="en">`, assets via `../`). Both are full static pages, so make every copy change in both. The status-bar TH/EN toggle and the footer ไทย/English links point at each other, and both pages declare `hreflang` alternates. `js/main.js` reads `<html lang>` and takes its runtime strings (CTA labels, countdown sentence, pathway status) from `STRINGS`. In English, use Gregorian dates only (`9–10 April 2027`), drop the Thai-only `.nowrap` wrappers, and mark any Thai text `lang="th"`.

## Running

Open `index.html` directly, or serve the folder:

```
python3 -m http.server 8000
```

To edit styles:

```
npm install
npm run watch   # recompiles css/styles.css whenever an scss/ file changes
npm run build   # one-off compile of the root page and v2/ before committing
```

## WordPress export

The INT Mahidol WordPress theme serves this page from `landings/harvard-hsil-hackathon-2027/` ("Standalone Landing" template). `npm run export:wp` (`scripts/export-wp.mjs`) writes that folder to `dist/wordpress/` (git- and Vercel-ignored): `content.php` / `en/content.php` (each page's `<body>`, header comment with the commit SHA, `-dirty` if the tree had uncommitted changes), `meta.php` / `en/meta.php` (`title`, `description`, `fonts`, `preload`, `image` from `<head>`), `css/`, `js/`, the referenced `assets/` and `SOURCE`. To sync, run it and replace the theme folder's contents with `dist/wordpress/` (keep the theme's `README.md`). `npm test` runs the exporter's self-check.

The export does no hand conversion, so both pages must follow these rules (it fails loudly otherwise):
- Asset paths are relative: `assets/…` in `index.html`, `../assets/…` in `en/index.html`. They become `int_landing_asset( 'assets/…' )`, and every referenced file must exist. Stylesheet `url()`s resolve from `css/`. Never reference `assets/aw/`.
- Every TH/EN language link carries `data-lang-link="en"` or `"th"` (keep the relative `href` so the static site works); its `href` becomes `int_landing_lang_url()`. A relative link with `hreflang`, or to `en/` / `../`, without it fails the export.
- No root-relative `src`/`href` (`/…`) in `<body>`, and no inline `<script>` or `<style>` there. Only `src="…"` scripts.
- The theme prints its own `<head>`: only `<title>`, the description, `og:image` and its alt, the JSON-LD block, the Google Fonts stylesheet and `rel="preload"` links carry over.
- Structured data (SEO and AI answers): `npm run build` ends with `build:schema` (`scripts/build-schema.mjs`), which writes one `<script type="application/ld+json">` (Event + FAQPage) into each page's `<head>`, built from the h1, the meta description and the FAQ, with the page URL, Mahidol as organizer (`@id` `https://mahidol.ac.th/#organization`) and a free `Offer` from `APPLY_URL` in `js/main.js` and the page's `data-registration-open-at`. FAQ answers carrying `data-mock` are left out until confirmed. Never edit the block by hand; change the page and rebuild. The export puts it in `meta.php` as `schema`, and the theme (`int_landing_schema()` in `inc/landing-standalone.php`) prints it with the page's absolute URL and share image added to the Event.
- SEO lives here, not in Yoast: the WordPress page title, description and share image come from each page's `<title>`, `<meta name="description">` and `<meta property="og:image">`, so editors don't set them in wp-admin. `og:image` is the share image: a 1200×630 file under `assets/` (`assets/og-image.jpg`, `../assets/…` in EN), shared by both languages because its copy is English. Its source is `scripts/og-image.html` (site fonts, hero background, logos; all content, logos included, inside a 60px top/bottom and 72px side safe area); after a design or copy change re-render it with `google-chrome --headless=new --hide-scrollbars --allow-file-access-from-files --window-size=1200,630 --virtual-time-budget=8000 --screenshot=og.png scripts/og-image.html` and `ffmpeg -i og.png -q:v 3 assets/og-image.jpg`. The share and canonical tags (canonical, hreflang th/en/x-default, `og:*`, `twitter:*`) sit between `<!-- seo -->` and `<!-- /seo -->` and are written by `build:schema` from `<title>` and the description; never edit them by hand. The production URLs live once, in `URLS` in `scripts/build-schema.mjs` (the WordPress pages `int.mahidol.ac.th/events/harvard-hsil-hackathon-2027/` and `/en/events/…`); the Vercel copy canonicalises to them. Only `og:image` and `og:image:alt` of that block reach WordPress (as `image` and `image_alt` in `meta.php`), where the theme and Yoast print the rest; Yoast prints neither `og:image:alt` nor `og:locale:alternate`, so the theme has to print them; og:image stays relative because the export needs an `assets/…` path. The export writes it to `image` as `assets/…` and fails if the file is missing or outside `assets/`; a page without `og:image` gets `'image' => ''`. `hreflang` alternates, `css/styles.css` and `js/main.js` are wired by the theme.
- The footer's cookie-settings link (`<li><a href="#int-cookie-settings" data-int-cc-cookie-settings>…</a></li>`, "ตั้งค่าคุกกี้" / "Cookie settings") opens the int-cookie-consent plugin's dialog. The export wraps that `<li>` in `<?php if ( function_exists( 'int_cc_is_active' ) && int_cc_is_active() ) : ?>`, so WordPress shows it only while the plugin is active; keep the markup exactly that shape or the export fails. On the static copy it is an inert anchor.
- `#anchors`, `mailto:`, `tel:` and absolute URLs pass through unchanged. Don't rely on Vercel-only features (`vercel.json` redirects, rewrites, headers, clean URLs) for anything the page needs; WordPress won't have them.
