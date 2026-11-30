# Squarespace embed

The 3D hero + scroll story runs inside a Squarespace page as plain JS/CSS.
React/Three/GSAP are bundled into the files — Squarespace never sees them.

## Build

```bash
npm run build:embed      # → dist-embed/
npm run test:embed       # build + open a Squarespace-like mock at http://127.0.0.1:5182/test.html
```

`dist-embed/` contains `tio.js`, `tio-*.js` chunks, `tio.css`, `models/`, `brand/`.
Upload the **whole folder** to a static host (Netlify, etc.). Keep the files together:
`tio.js` finds the CSS, chunks and models relative to its own URL.

## Paste into a Squarespace Code Block

```html
<div id="tio-root"></div>
<script type="module" src="https://YOUR-HOST/tio.js"></script>
```

Needs a Squarespace plan that runs custom JS in Code Blocks (Business / Core or higher).
Scripts don't run inside the editor; check on the preview/live page.

## Options (data-* on `#tio-root`)

| attribute | default (embed) | meaning |
|---|---|---|
| `data-offset` | `auto` | pin below a fixed header; `auto` detects Squarespace's `#header`, or give px, or `0` |
| `data-menu-link` | `/menu` | where "See the menu" / the spinning badge go |
| `data-visit-link` | `/visit` | where "Find us" goes |
| `data-nav` | `off` | `on` shows our Order-ticket menu + mini logo |
| `data-smooth` | `off` | `on` enables Lenis smooth scroll (may fight Squarespace) |
| `data-next` | `off` | `on` shows the "THE MENU" placeholder after the ticker |

Set `window.TIO_BASE = 'https://…/'` before the script to load assets from somewhere else.

## Behaviour

- Under 1024px wide a light static poster is shown instead; three.js and models are not downloaded.
- All styles are scoped to `#tio-root` (no global Tailwind reset), so Squarespace styles are untouched.
- The block breaks out of the content column to full window width.
