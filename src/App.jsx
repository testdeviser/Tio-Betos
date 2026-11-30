import { useCallback, useEffect, useState } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Story from './components/Story'
import Sections from './components/Sections'
import { Loader, Ticker, Ticket, MenuOverlay, MiniLogo } from './components/Chrome'
import { story } from './store'
import { config } from './config'

gsap.registerPlugin(ScrollTrigger)

export default function App() {
  const [ready, setReady] = useState(false)
  const onDone = useCallback(() => setReady(true), [])
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = useCallback(() => setMenuOpen(false), [])
  useEffect(() => { window.__menuOpen = menuOpen }, [menuOpen])

  // smooth scrolling (standalone only — inside Squarespace we keep native scroll)
  useEffect(() => {
    if (!config.smooth) return
    const lenis = new Lenis({ lerp: 0.09 })
    lenis.on('scroll', ScrollTrigger.update)
    const raf = (t) => lenis.raf(t * 1000)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)
    window.__lenis = lenis
    return () => { gsap.ticker.remove(raf); lenis.destroy(); window.__lenis = null }
  }, [])

  // host pages (Squarespace) can change height after we've measured — e.g. an
  // announcement bar or late images above us — so re-measure the pin when they do
  useEffect(() => {
    let t
    const ro = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => ScrollTrigger.refresh(), 200) })
    ro.observe(document.body)
    window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true })
    return () => { clearTimeout(t); ro.disconnect() }
  }, [])

  // pointer → store, used for subtle parallax on the cup & fruit
  useEffect(() => {
    const move = (e) => {
      story.mx = (e.clientX / window.innerWidth) * 2 - 1
      story.my = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [])

  return (
    <div className="tio-app">
      <Loader onDone={onDone} />
      {config.nav && (
        <>
          <MiniLogo />
          <Ticket onOpen={() => setMenuOpen(true)} />
          <MenuOverlay open={menuOpen} onClose={closeMenu} />
        </>
      )}
      <Story ready={ready} />
      <Ticker />
      {config.sections && <Sections />}
      <div className="paper" />
      <div className="grain" />
    </div>
  )
}
