import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useProgress } from '@react-three/drei'

const LINKS = [
  { label: 'Menu', href: '#menu', tint: '#FF3E8A' },
  { label: 'Lunch', href: '#lunch', tint: '#FF9F1C' },
  { label: 'Catering', href: '#catering', tint: '#2EC4F1' },
  { label: 'About', href: '#about', tint: '#7B3FC4' },
  { label: 'Visit', href: '#visit', tint: '#2F5D1E' },
]

const go = (href) => {
  const el = document.querySelector(href)
  if (el) window.__lenis?.scrollTo(el, { duration: 1.4 })
}

// Small badge that appears top-left once the hero logo has scrolled away
export function MiniLogo() {
  return (
    <button
      onClick={() => window.__lenis?.scrollTo(0, { duration: 1.4 })}
      className="mini-logo fixed left-[2vw] top-[2.2vh] z-50 invisible opacity-0"
      aria-label="Back to top"
    >
      <img src="/brand/logo-badge.png" alt="Tio Beto's" className="h-[4.6vw] w-[4.6vw] drop-shadow-md transition hover:rotate-12 hover:scale-105" />
    </button>
  )
}

// Order-ticket tab hanging from the top-right. Pull it down (or click) to open the menu.
export function Ticket({ onOpen }) {
  const ref = useRef()
  const drag = useRef(null)

  useEffect(() => {
    // idle sway from the top edge
    const tw = gsap.to(ref.current, { rotate: 2.5, duration: 1.6, yoyo: true, repeat: -1, ease: 'sine.inOut', transformOrigin: '50% 0%' })
    return () => tw.kill()
  }, [])

  const down = (e) => {
    drag.current = { y0: e.clientY, dy: 0 }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e) => {
    if (!drag.current) return
    const dy = Math.max(0, e.clientY - drag.current.y0)
    drag.current.dy = dy
    gsap.set(ref.current, { y: Math.min(dy, 140) * 0.8 })
  }
  const up = () => {
    const d = drag.current
    drag.current = null
    if (!d) return
    gsap.to(ref.current, { y: 0, duration: 0.7, ease: 'elastic.out(1, 0.4)' })
    if (d.dy > 50 || d.dy < 6) onOpen() // a real pull, or a plain click
  }

  return (
    <div
      ref={ref}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      role="button"
      aria-label="Open menu"
      tabIndex={0}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onOpen()}
      className="ticket fixed right-[2.4vw] top-0 z-50 w-[11vw] cursor-grab touch-none select-none active:cursor-grabbing"
    >
      <div className="ticket-paper border-x-[0.18vw] border-grape bg-cream px-[1vw] pb-[1.8vw] pt-[1.1vw] text-center text-grape shadow-[0.3vw_0.3vw_0_rgba(43,23,71,.25)]">
        <p className="text-[0.62vw] font-black uppercase tracking-[0.25em] text-grape/60">Order #502</p>
        <div className="my-[0.6vw] border-t-[0.18vw] border-dotted border-grape" />
        <p className="font-display text-[1.6vw] leading-none">PULL ME</p>
        <p className="mt-[0.3vw] font-hand text-[1.1vw] leading-none text-[#FF3E8A]">for the menu ↓</p>
      </div>
    </div>
  )
}

// Full-screen menu that drops down like a shade
export function MenuOverlay({ open, onClose }) {
  const ref = useRef()
  const first = useRef(true)

  useEffect(() => {
    const el = ref.current
    if (first.current) { gsap.set(el, { yPercent: -110 }); first.current = false; return }
    if (open) {
      window.__lenis?.stop()
      gsap.to(el, { yPercent: 0, duration: 0.8, ease: 'power3.out' })
      gsap.fromTo(el.querySelectorAll('.ov-link'), { yPercent: 120, rotate: 6 }, { yPercent: 0, rotate: 0, stagger: 0.06, duration: 0.6, ease: 'back.out(1.7)', delay: 0.25 })
    } else {
      window.__lenis?.start()
      gsap.to(el, { yPercent: -110, duration: 0.6, ease: 'power3.in' })
    }
  }, [open])

  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [onClose])

  return (
    <div ref={ref} className="fixed inset-x-0 top-0 z-[65] h-screen" aria-hidden={!open}>
      <div className="relative flex h-[calc(100%-4vw)] bg-sun px-[6vw] pb-[4vw] pt-[9vh] text-grape">
        <nav className="flex flex-1 flex-col justify-center">
          {LINKS.map((l) => (
            <span key={l.label} className="block overflow-hidden">
              <a
                href={l.href}
                onClick={(e) => { e.preventDefault(); onClose(); setTimeout(() => go(l.href), 650) }}
                className="ov-link group inline-flex items-baseline gap-[1.2vw] font-display text-[7vw] leading-[0.95] transition-colors"
                onMouseEnter={(e) => (e.currentTarget.style.color = l.tint)}
                onMouseLeave={(e) => (e.currentTarget.style.color = '')}
              >
                {l.label.toUpperCase()}
                <span className="font-hand text-[2vw] opacity-0 transition group-hover:opacity-100">let&apos;s go →</span>
              </a>
            </span>
          ))}
        </nav>
        <aside className="flex w-[26vw] flex-col justify-center gap-[2vw]">
          <img src="/brand/logo-badge.png" alt="Tio Beto's — Fresh Drinks" className="w-[12vw] -rotate-6" />
          <div>
            <p className="text-[0.8vw] font-black uppercase tracking-[0.22em] text-leaf">Visit</p>
            <p className="text-[1.4vw] font-extrabold leading-snug">6326 W Highway 146<br />Crestwood, KY</p>
            <a href="tel:+15022072838" className="mt-[0.4vw] block text-[1.2vw] font-bold hover:underline">(502) 207-2838</a>
          </div>
          <div className="flex gap-[0.8vw]">
            <a href="https://www.facebook.com/people/Tio-Betos-502/61593039532756/" target="_blank" rel="noreferrer" className="rounded-full bg-grape px-[1.3vw] py-[0.65vw] text-[0.85vw] font-black uppercase tracking-wider text-sun hover:-translate-y-0.5">Facebook</a>
            <a href="https://www.instagram.com/tiobetos502" target="_blank" rel="noreferrer" className="rounded-full bg-grape px-[1.3vw] py-[0.65vw] text-[0.85vw] font-black uppercase tracking-wider text-sun hover:-translate-y-0.5">Instagram</a>
          </div>
        </aside>
        <button onClick={onClose} className="absolute right-[2.4vw] top-[2.4vh] grid h-[3.6vw] w-[3.6vw] place-items-center rounded-full bg-grape font-display text-[1.6vw] text-sun transition hover:rotate-90" aria-label="Close menu">✕</button>
      </div>
      {/* wavy bottom edge */}
      <svg viewBox="0 0 1440 60" preserveAspectRatio="none" className="block h-[4vw] w-full fill-sun">
        <path d="M0,0 H1440 V20 C1320,60 1200,60 1080,20 C960,-20 840,-20 720,20 C600,60 480,60 360,20 C240,-20 120,-20 0,20 Z" />
      </svg>
    </div>
  )
}

export function Loader({ onDone }) {
  const { progress, active } = useProgress()
  const [gone, setGone] = useState(false)
  useEffect(() => {
    if (progress >= 100 && !active) {
      const t = setTimeout(() => { setGone(true); onDone() }, 450)
      return () => clearTimeout(t)
    }
  }, [progress, active, onDone])
  return (
    <div className={`fixed inset-0 z-[70] flex flex-col items-center justify-center gap-6 bg-grape transition-[clip-path] duration-[900ms] ease-[cubic-bezier(.7,0,.2,1)] ${gone ? '[clip-path:circle(0%_at_50%_50%)]' : '[clip-path:circle(150%_at_50%_50%)]'}`}>
      <img src="/brand/logo-badge.png" alt="" className="spin-slow h-40 w-40" />
      <div className="font-display text-xl tracking-wider text-sun">squeezing lemons… {Math.round(progress)}%</div>
    </div>
  )
}

export function Ticker() {
  const words = ['FRESHLY MADE', 'SERVED WITH LOVE', 'LEMONADES', 'DIRTY SODAS', 'AGUAS FRESCAS', 'FREEZES', 'CRESTWOOD 502']
  const row = [...words, ...words]
  return (
    <div className="relative z-10 -my-[3vw] -rotate-2 overflow-hidden border-y-[0.3vw] border-grape bg-sun py-[1.2vw]">
      <div className="ticker-track flex w-max">
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0">
            {row.map((w, i) => (
              <span key={i} className="flex items-center whitespace-nowrap font-display text-[2.6vw] text-grape">
                <span className="px-[1.6vw]">{w}</span>
                <span className="text-dragon">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

export function NextUp() {
  // placeholder for the Menu section we'll build next
  const arcs = ['#FF5C9E', '#FF9F1C', '#FFC72C', '#9BE15D', '#2EC4F1', '#7B3FC4']
  return (
    <section id="menu" className="relative flex h-screen items-end justify-center overflow-hidden bg-cream">
      <div className="absolute bottom-[-60vw] left-1/2 -translate-x-1/2">
        {arcs.map((c, i) => (
          <div key={c} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ background: c, width: `${150 - i * 18}vw`, height: `${150 - i * 18}vw` }} />
        ))}
      </div>
      <div className="relative z-10 mb-[18vh] text-center">
        <p className="font-hand text-[2.4vw] text-grape">next up…</p>
        <h2 className="headline text-[8vw] text-cream [-webkit-text-stroke:0.3vw_#2B1747]">THE MENU</h2>
      </div>
    </section>
  )
}
