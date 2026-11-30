import { useCallback, useEffect, useState } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Story from './components/Story'
import { Loader, Ticker, NextUp, Ticket, MenuOverlay, MiniLogo } from './components/Chrome'
import { story } from './store'

gsap.registerPlugin(ScrollTrigger)

export default function App() {
  const [ready, setReady] = useState(false)
  const onDone = useCallback(() => setReady(true), [])
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = useCallback(() => setMenuOpen(false), [])
  useEffect(() => { window.__menuOpen = menuOpen }, [menuOpen])

  // smooth scrolling, kept in sync with ScrollTrigger
  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.09 })
    lenis.on('scroll', ScrollTrigger.update)
    const raf = (t) => lenis.raf(t * 1000)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)
    window.__lenis = lenis
    return () => { gsap.ticker.remove(raf); lenis.destroy() }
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
    <>
      <Loader onDone={onDone} />
      <MiniLogo />
      <Ticket onOpen={() => setMenuOpen(true)} />
      <MenuOverlay open={menuOpen} onClose={closeMenu} />
      <main>
        <Story ready={ready} />
        <Ticker />
        <NextUp />
      </main>
      <div className="paper" />
      <div className="grain" />
    </>
  )
}
