import React, { Suspense, lazy, useEffect, useState } from 'react'
import ReactDOM from 'react-dom/client'
import Fallback from './components/Fallback.jsx'
import { EMBED, SINGLE, asset, readOptions } from './config'
import './index.css'
import cssText from 'tio-css' // aliased in vite.config.js: inlined CSS (single build) or ''

// The 3D experience is its own chunk, so phones/tablets never download three.js.
// If this chunk is gone (an old cached page after a new deploy), reload once with a fresh URL.
function freshReload(err) {
  const KEY = 'tio-fresh-reload'
  if (EMBED || sessionStorage.getItem(KEY)) throw err
  sessionStorage.setItem(KEY, '1')
  window.location.replace(window.location.pathname + '?v=' + Date.now() + window.location.hash)
  return new Promise(() => {}) // keep showing the loader while the page reloads
}
const App = lazy(() => import('./App.jsx').catch(freshReload))

const DESKTOP = '(min-width: 1024px)'
const FONTS = 'https://fonts.googleapis.com/css2?family=Bowlby+One&family=Caveat:wght@600;700&family=Nunito:wght@500;700;800;900&display=swap'

function addHead() {
  const has = (sel) => document.head.querySelector(sel)
  if (!has('link[href*="Bowlby+One"]')) {
    const l = document.createElement('link')
    l.rel = 'stylesheet'; l.href = FONTS
    document.head.appendChild(l)
  }
  // single-file build: styles travel inside tio.js
  if (SINGLE && !has('style[data-tio-css]')) {
    const st = document.createElement('style')
    st.dataset.tioCss = ''; st.textContent = cssText
    document.head.appendChild(st)
  }
  // multi-file embed build: our stylesheet sits next to tio.js
  else if (EMBED && !SINGLE && !has('link[data-tio-css]')) {
    const l = document.createElement('link')
    l.rel = 'stylesheet'; l.href = asset('tio.css'); l.dataset.tioCss = ''
    document.head.appendChild(l)
  }
}

function Root() {
  const [desktop, setDesktop] = useState(() => window.matchMedia(DESKTOP).matches)
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP)
    const on = () => setDesktop(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  if (!desktop) return <Fallback />
  return (
    <Suspense fallback={<div className="h-screen bg-cream" />}>
      <App />
    </Suspense>
  )
}

function mount() {
  const el = document.getElementById('tio-root')
  if (!el || el.dataset.tioMounted) return
  el.dataset.tioMounted = '1'
  readOptions(el)
  addHead()
  ReactDOM.createRoot(el).render(<Root />)
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount)
else mount()
