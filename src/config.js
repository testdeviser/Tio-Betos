// Runtime settings for the experience.
//
// The same code runs two ways:
//   • standalone (npm run dev / build) — owns the whole page
//   • embedded (npm run build:embed) — dropped into a Squarespace Code Block:
//       <div id="tio-root"></div>
//       <script type="module" src="https://<host>/tio.js"></script>
//
// Options are read from data-* attributes on #tio-root (see readOptions).

/* global __EMBED__, __SINGLE__, __BUILD_ID__ */
import INLINE from 'tio-assets' // aliased in vite.config.js: inlined data URLs (single build) or null

export const EMBED = typeof __EMBED__ !== 'undefined' && __EMBED__
export const SINGLE = typeof __SINGLE__ !== 'undefined' && __SINGLE__

// Where /models and /brand live. In the embed build that's the folder tio.js
// was loaded from, so the snippet never needs a URL for assets.
// window.TIO_BASE (set before the script) overrides it.
const autoBase = EMBED && !SINGLE ? new URL(/* @vite-ignore */ './', import.meta.url).href : import.meta.env.BASE_URL
const base = (typeof window !== 'undefined' && window.TIO_BASE) || autoBase

export const config = {
  base: base.endsWith('/') ? base : base + '/',
  nav: !EMBED,          // our ticket menu + mini logo (Squarespace has its own header)
  smooth: !EMBED,       // Lenis smooth scroll (off in Squarespace: it fights their scroll)
  sections: !EMBED,     // home sections below the story (built natively in Squarespace instead)
  menuHref: EMBED ? '/menu' : '#menu',
  visitHref: EMBED ? '/visit' : '#visit',
}

// The host sends no cache rules and file names stay the same when a photo is replaced,
// so tag every URL with this build's id: a new deploy always loads the new files.
const BUILD = typeof __BUILD_ID__ !== 'undefined' ? __BUILD_ID__ : ''
export const asset = (p) => (INLINE && INLINE[p]) || config.base + p.replace(/^\//, '') + (BUILD ? `?v=${BUILD}` : '')

const on = (v, fallback) => (v == null ? fallback : v !== 'off' && v !== 'false')

export function readOptions(el) {
  const d = el.dataset
  config.nav = on(d.nav, config.nav)
  config.smooth = on(d.smooth, config.smooth)
  config.sections = on(d.sections, config.sections)
  if (d.menuLink) config.menuHref = d.menuLink
  if (d.visitLink) config.visitHref = d.visitLink
  config.offsetSetting = d.offset || 'auto'
}

// Height of a fixed/sticky host header (Squarespace: header#header) so we pin
// *below* it instead of underneath it. data-offset="auto" (default), "0", or a px number.
export function headerOffset() {
  const s = config.offsetSetting
  if (s && s !== 'auto') return parseFloat(s) || 0
  const h = document.querySelector('#header, header.header, .Header, header[data-tio-header]')
  if (!h) return 0
  const pos = getComputedStyle(h).position
  return pos === 'fixed' || pos === 'sticky' ? Math.round(h.getBoundingClientRect().height) : 0
}

// Scroll to "#anchor" on this page, or follow a normal link to another page.
export function goTo(href, duration = 1.4) {
  if (href === 0 || href === '#top') {
    if (window.__lenis) window.__lenis.scrollTo(0, { duration })
    else window.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }
  if (href.startsWith('#')) {
    const el = document.querySelector(href)
    if (!el) return
    if (window.__lenis) window.__lenis.scrollTo(el, { duration })
    else el.scrollIntoView({ behavior: 'smooth' })
    return
  }
  window.location.href = href
}
