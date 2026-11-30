import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Experience from '../three/Experience'
import { story, FLAVORS } from '../store'
import { asset, config, goTo, headerOffset } from '../config'

gsap.registerPlugin(ScrollTrigger)

// soft background shift per step: hero, ice, pour, sip
const BG = ['#FBF5EA', '#CFF1FF', '#FFD3E6', '#D4F5C4']
// sunburst ray colour per step, tuned to each background
const RAYS = ['rgba(255,199,44,0.38)', 'rgba(255,255,255,0.75)', 'rgba(255,62,138,0.22)', 'rgba(255,255,255,0.7)'] // last one: white rays on fresh mint

// big headline for each moment (the hero has its own above)
const STAGES = [
  null,
  { lines: ['ICE, ICE,', 'BABY.'], colors: ['text-grape', 'text-ocean [-webkit-text-stroke:0.22vw_#2B1747]'] },
  { lines: ['POUR', 'THE JOY.'], colors: ['text-grape', 'text-[#FF3E8A] [-webkit-text-stroke:0.22vw_#2B1747]'] },
  { lines: ['SIP. SMILE.', 'REPEAT.'], colors: ['text-grape', 'text-sun [-webkit-text-stroke:0.22vw_#2B1747]'] },
]

// mini stickers that call out the action on the cup: icon + bold line + handwritten line + marching arrow
const STICKERS = [
  null,
  { icon: 'ice', title: 'EXTRA ICE?', hand: 'always, amigo!', tint: '#BDEBFF', pos: { left: 'calc(50% + 10vw)', top: '52%' }, rot: 4, arrow: 'left' },
  { icon: 'berry', title: 'REAL FRUIT', hand: 'fresh in every pour ♥', tint: '#FFD0E2', pos: { right: 'calc(50% + 10vw)', top: '50%' }, rot: -4, arrow: 'right' },
  { icon: 'straw', title: 'SLURP!', hand: 'best sip of your day', tint: '#FFC72C', pos: { right: 'calc(50% + 10vw)', top: '49%' }, rot: -5, arrow: 'right' },
]

function NoteIcon({ type }) {
  if (type === 'ice') return (
    <svg viewBox="0 0 40 40" className="h-full w-full">
      <rect x="7" y="7" width="26" height="26" rx="7" fill="#E9F9FF" stroke="#2B1747" strokeWidth="2.5" transform="rotate(-10 20 20)" />
      <path d="M13 15 q3 -4 8 -3" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" transform="rotate(-10 20 20)" />
      <circle cx="26" cy="26" r="2" fill="#7FD3FF" />
    </svg>
  )
  if (type === 'berry') return (
    <svg viewBox="0 0 40 40" className="h-full w-full">
      <path d="M20 36 C 8 28, 6 18, 11 13 C 15 10, 18 12, 20 13 C 22 12, 25 10, 29 13 C 34 18, 32 28, 20 36 Z" fill="#FF4D5E" stroke="#2B1747" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M13 11 L20 15 L27 11 L23 9 L20 5 L17 9 Z" fill="#3FA34D" stroke="#2B1747" strokeWidth="2" strokeLinejoin="round" />
      {[[15, 20], [24, 19], [19, 25], [14, 27], [25, 26], [20, 31]].map(([x, y]) => <ellipse key={x + '' + y} cx={x} cy={y} rx="1.1" ry="1.6" fill="#FFE27A" />)}
    </svg>
  )
  return (
    <svg viewBox="0 0 40 40" className="h-full w-full">
      <path d="M24 3 L22 16" stroke="#7B3FC4" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M10 14 H30 L27 36 H13 Z" fill="#FFE27A" stroke="#2B1747" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M11 20 H29" stroke="#2B1747" strokeWidth="2" />
      <circle cx="17" cy="27" r="1.6" fill="#2B1747" /><circle cx="23" cy="27" r="1.6" fill="#2B1747" />
      <path d="M17 31 q3 2.5 6 0" stroke="#2B1747" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </svg>
  )
}

function Arrow({ dir, light, className = 'h-[3.2vw] w-[6.4vw]' }) {
  const t = { right: 'rotate(-20deg)', 'down-left': 'scaleX(-1) rotate(35deg)', 'up-left': 'scaleX(-1) rotate(-30deg)' }[dir]
  return (
    <svg viewBox="0 0 120 60" className={`${className} ${light ? 'text-sun' : 'text-grape'}`} style={{ transform: t }} fill="none">
      <path d="M6 40 C 30 8, 70 6, 104 28" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      <path d="M86 14 L106 30 L84 40" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Sticker({ i, icon, title, hand, tint, pos, rot, arrow, light }) {
  const pointLeft = arrow === 'left'
  const wiggle = (e) => gsap.fromTo(e.currentTarget, { rotate: 0 }, { rotate: 6, duration: 0.12, yoyo: true, repeat: 3, ease: 'sine.inOut' })
  return (
    <div className="absolute z-30" style={pos}>
      <div className={`sticker sticker-${i} relative`}>
        <div className="note-float" style={{ rotate: `${rot}deg` }}>
          <div
            onMouseEnter={wiggle}
            className="flex cursor-default items-center gap-[0.6vw] rounded-[1vw] border-[0.18vw] border-grape bg-white py-[0.5vw] pl-[0.5vw] pr-[1vw] shadow-[0.28vw_0.28vw_0_#2B1747]"
          >
            <span className="grid h-[2.8vw] w-[2.8vw] shrink-0 place-items-center rounded-full border-[0.16vw] border-grape p-[0.35vw]" style={{ background: tint }}>
              <NoteIcon type={icon} />
            </span>
            <span className="leading-none text-grape">
              <span className="block font-display text-[1.1vw]">{title}</span>
              <span className="mt-[0.15vw] block whitespace-nowrap font-hand text-[1.25vw] text-[#FF3E8A]">{hand}</span>
            </span>
          </div>
        </div>
        {/* marching arrow sits just outside the sticker, pointing at the cup */}
        <svg viewBox="0 0 90 40" className={`absolute top-1/2 h-[2.2vw] w-[4.6vw] -translate-y-1/2 ${light ? 'text-sun' : 'text-grape'} ${pointLeft ? 'right-full mr-[0.3vw]' : 'left-full ml-[0.3vw]'}`} style={{ transform: `translateY(-50%) ${pointLeft ? 'scaleX(-1)' : ''}` }} fill="none">
          <path className="march" d="M4 30 C 28 4, 58 4, 80 22" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M68 12 L82 24 L66 28" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  )
}

const SIGNATURES = [
  { name: 'Tropical', desc: 'mango, pineapple, coconut cream, agave', hex: '#FF9F1C' },
  { name: 'Cardinal', desc: 'strawberry, blackberry, orange, agave', hex: '#E8343A' },
  { name: 'Ocean', desc: 'coconut, blue raspberry, sparkling, Powerade', hex: '#2EC4F1' },
  { name: 'Dragon', desc: 'dragon fruit & fresh mango juice', hex: '#FF2E9A' },
]

const ALL_FLAVORS = [
  ['Strawberry', '#FF4D5E'], ['Raspberry', '#E0245E'], ['Blackberry', '#4B2A5C'], ['Huckleberry', '#6A4C93'],
  ['Peach', '#FFB07C'], ['Mango', '#FF9F1C'], ['Passion Fruit', '#F6C445'], ['Pineapple', '#FFD23F'],
  ['Blood Orange', '#E4572E'], ['Prickly Pear', '#D7266E'], ['Dragon Fruit', '#FF2E9A'], ['Piña Colada', '#F3E9C6'],
  ['Blue Raspberry', '#2EC4F1'], ['Vanilla', '#F5E6C8'], ['Coconut', '#FFFFFF'], ['Cherry', '#C1121F'],
]

function Checks({ items }) {
  return (
    <ul className="space-y-[0.4vw]">
      {items.map((t) => (
        <li key={t} className="flex items-center gap-[0.6vw] text-[1vw] font-extrabold">
          <span className="grid h-[1.4vw] w-[1.4vw] shrink-0 place-items-center rounded-full bg-leaf text-[0.8vw] text-white">✓</span>
          {t}
        </li>
      ))}
    </ul>
  )
}

function Card({ children, className = '' }) {
  return (
    <div className={`rounded-[1.2vw] border-[0.2vw] border-grape bg-cream p-[1.6vw] text-grape shadow-[0.4vw_0.4vw_0_#2B1747] ${className}`}>
      {children}
    </div>
  )
}

const Kicker = ({ children }) => (
  <p className="mb-[0.6vw] text-[0.8vw] font-black uppercase tracking-[0.22em] text-leaf">{children}</p>
)
const Btn = ({ href, children, alt }) => (
  <a href={href} onClick={(e) => { if (href.startsWith('#')) { e.preventDefault(); goTo(href) } }} className={`mt-[1vw] inline-block rounded-full px-[1.3vw] py-[0.65vw] text-[0.85vw] font-black uppercase tracking-wider ring-2 ring-grape transition hover:-translate-y-0.5 ${alt ? 'bg-cream text-grape' : 'bg-grape text-sun'}`}>
    {children}
  </a>
)

// ── hero pieces ────────────────────────────────────────────────────────────

const jiggle = (e) => {
  gsap.fromTo(e.currentTarget, { y: 0, rotate: 0 }, {
    y: -0.18 * window.innerWidth * 0.11, rotate: gsap.utils.random(-12, 12),
    duration: 0.16, yoyo: true, repeat: 1, ease: 'power2.out',
  })
}

// tiny fixed tilts so the type looks hand-placed, like a poster
const TILTS = [-3, 2, -1.5, 3, -2.5, 1.5, -3.5, 2.5, -1, 3]

function HeroLine({ text, className, arch = 0.9, letterClass = 'ch' }) {
  const n = text.length - 1
  return (
    <span className={`block whitespace-nowrap ${className}`}>
      {text.split('').map((c, i) => (
        <span key={i} className={`${letterClass} inline-block`} onMouseEnter={c === ' ' || letterClass !== 'ch' ? undefined : jiggle}
          style={{ '--lift': `${-(1 - ((i - n / 2) / (n / 2)) ** 2) * arch}vw`, '--tilt': `${TILTS[i % TILTS.length] + ((i - n / 2) / (n / 2)) * 4}deg` }}>
          <span className="placed inline-block">{c === ' ' ? ' ' : c}</span>
        </span>
      ))}
    </span>
  )
}



function SpinBadge() {
  const go = () => goTo(config.menuHref, 1.6)
  return (
    <button onClick={go} className="group relative block h-[9.5vw] w-[9.5vw]" aria-label="Made fresh, just for you — see the menu">
      <svg viewBox="0 0 200 200" className="spin-badge absolute inset-0 h-full w-full">
        <defs><path id="ring" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" /></defs>
        <circle cx="100" cy="100" r="98" fill="#FFC72C" stroke="#2B1747" strokeWidth="4" />
        <text fontFamily="Bowlby One" fontSize="19" letterSpacing="3" fill="#2B1747">
          <textPath href="#ring">MADE FRESH ✦ JUST FOR YOU ✦ MADE FRESH ✦ JUST FOR YOU ✦</textPath>
        </text>
      </svg>
      <img src={asset('/brand/logo-badge.png')} alt="" className="absolute left-1/2 top-1/2 h-[4.6vw] w-[4.6vw] -translate-x-1/2 -translate-y-1/2 transition group-hover:scale-110 group-hover:rotate-12" />
    </button>
  )
}

function GradeSticker() {
  return (
    <div className="flex w-max -rotate-6 items-center gap-[0.6vw] rounded-full border-[0.18vw] border-grape bg-white py-[0.35vw] pl-[0.35vw] pr-[1vw] shadow-[0.25vw_0.25vw_0_#2B1747]">
      <span className="grid h-[2.2vw] w-[2.2vw] place-items-center rounded-full bg-leaf font-display text-[1.3vw] text-white">A</span>
      <span className="text-[0.75vw] font-black uppercase leading-tight tracking-wider">Health inspection<br />grade A</span>
    </div>
  )
}

function CatchCounter() {
  const [n, setN] = useState(0)
  const ref = useRef()
  useEffect(() => {
    const on = () => setN((v) => v + 1)
    window.addEventListener('fruit-caught', on)
    return () => window.removeEventListener('fruit-caught', on)
  }, [])
  useEffect(() => {
    if (n > 0) gsap.fromTo(ref.current, { scale: 0.4, rotate: -20 }, { scale: 1, rotate: 6, duration: 0.5, ease: 'back.out(2.5)' })
  }, [n])
  return (
    <div ref={ref} className={`w-max rounded-[0.8vw] border-[0.18vw] border-grape bg-[#FF3E8A] px-[1vw] py-[0.5vw] font-display text-[1.1vw] text-cream shadow-[0.25vw_0.25vw_0_#2B1747] ${n ? '' : 'invisible'}`}>
      {n >= 6 ? 'FRUIT CHAMPION!' : 'NICE CATCH!'} ×{n}
    </div>
  )
}

const hexToRgb = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 }
}

export default function Story({ ready }) {
  const root = useRef()
  const bg = useRef()
  const [flavor, setFlavor] = useState('lemonade')
  const [offset] = useState(headerOffset)

  // ── scroll timeline: plain GSAP scrub, two scroll moments.
  //   s0 hero → s1 (ice + pour, full drink) → s2 (straw, lemon, finished cup)
  // Ownership rule: the scroll timeline only animates elements/values the intro never touches.
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set('.sticker-1, .sticker-2, .sticker-3', { autoAlpha: 0, scale: 0.4, rotate: 18 })
      gsap.set('.info-1, .info-2, .info-3', { autoAlpha: 0, y: 24 })
      gsap.set('.sch-1, .sch-2, .sch-3', { yPercent: 120, autoAlpha: 0, rotate: () => gsap.utils.random(-25, 25) })
      const miniLogo = root.current.closest('#tio-root')?.querySelector('.mini-logo') || { autoAlpha: 0, scale: 0, rotate: 0 } // dummy target when nav is off
      if (miniLogo.nodeType) gsap.set(miniLogo, { autoAlpha: 0, scale: 0.4, rotate: -30 })

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root.current,
          start: () => `top top+=${headerOffset()}`, // pin under the host's fixed header
          end: '+=200%',
          pin: true,
          scrub: 1, // no snap: the page only moves when the visitor scrolls
        },
      })

      const stickerOut = (i, at) => tl.to(`.sticker-${i}`, { autoAlpha: 0, scale: 0.5, rotate: -16, duration: 0.15, ease: 'power2.in' }, at)
      const stickerIn = (i, at) => tl.to(`.sticker-${i}`, { autoAlpha: 1, scale: 1, rotate: 0, duration: 0.25, ease: 'back.out(2.2)' }, at)
      const infoOut = (i, at) => tl.to(`.info-${i}`, { autoAlpha: 0, y: -24, duration: 0.15 }, at)
      const infoIn = (i, at) => tl.to(`.info-${i}`, { autoAlpha: 1, y: 0, duration: 0.2 }, at)

      const titleIn = (k, at) => tl.to(`.sch-${k}`, { yPercent: 0, autoAlpha: 1, rotate: 0, stagger: 0.012, duration: 0.22, ease: 'back.out(2)' }, at)
      const titleOut = (k, at) => tl.to(`.sch-${k}`, { yPercent: -120, autoAlpha: 0, stagger: 0.008, duration: 0.14, ease: 'power2.in' }, at)

      tl.addLabel('s0', 0)

      // ── scroll 1: hero clears, cup rises to centre, shades flip up, ice drops, then the pour
      tl.to('.hero-title', { yPercent: -35, autoAlpha: 0, scale: 0.92, duration: 0.35, ease: 'power2.in' }, 0)
        .to('.hero-ui', { autoAlpha: 0, y: 30, duration: 0.25 }, 0)
        .to('.sun-move', { y: () => -0.3 * window.innerHeight, duration: 0.5, ease: 'power2.inOut' }, 0)
        .to('.sunburst', { '--ray': RAYS[1], duration: 0.4 }, 0.1)
        .to('.hero-top', { autoAlpha: 0, y: -40, duration: 0.3, ease: 'power2.in' }, 0)
        .to('.counter-arc', { yPercent: 105, duration: 0.4, ease: 'power2.in' }, 0)
        .to(miniLogo, { autoAlpha: 1, scale: 1, rotate: 0, duration: 0.3, ease: 'back.out(2)' }, 0.25)
        .to(story, { floaters: 0, look: 0, duration: 0.45, ease: 'power2.in' }, 0)
        .to(story, { cupY: -0.95, cupScale: 1.3, duration: 0.5, ease: 'power2.inOut' }, 0)
        .to(story, { glassesUp: 1, duration: 0.3, ease: 'back.out(1.8)' }, 0.3)
        .to(bg.current, { backgroundColor: BG[1], duration: 0.4 }, 0.1)
      titleIn(1, 0.32); stickerIn(1, 0.45); infoIn(1, 0.42)
      ;[0, 1, 2, 3, 4].forEach((i) => tl.to(story, { ['ice' + i]: 1, duration: 0.34 }, 0.45 + i * 0.07))
      // each cube slowly melts into the drink once it has landed (done before scroll 2)
      ;[0, 1, 2, 3, 4].forEach((i) => tl.to(story, { ['melt' + i]: 1, duration: 0.65, ease: 'sine.inOut' }, 0.84 + i * 0.07))
      tl.to(story, { fill: 0.06, duration: 0.25, ease: 'power1.out' }, 0.65)

      // …straight into the pour
      titleOut(1, 0.9); stickerOut(1, 0.95); infoOut(1, 0.95)
      tl.to(bg.current, { backgroundColor: BG[2], duration: 0.4 }, 0.95)
      tl.to('.sunburst', { '--ray': RAYS[2], duration: 0.4 }, 0.95)
      titleIn(2, 1.02); stickerIn(2, 1.3); infoIn(2, 1.12)
      tl.to(story, { pour: 1, duration: 0.08 }, 1.0)
        .to(story, { fill: 0.37, duration: 0.6, ease: 'power1.inOut' }, 1.05)
        .to(story, { fruit0: 1, duration: 0.35 }, 1.22)
        .to(story, { fruit1: 1, duration: 0.35 }, 1.34)
        .to(story, { pour: 0, duration: 0.08 }, 1.65)
      tl.addLabel('s1', 1.8)

      // ── scroll 2: SIP. SMILE. REPEAT. — straw, lemon wheel, happy wiggle
      titleOut(2, 1.76); stickerOut(2, 1.8); infoOut(2, 1.8)
      tl.to(bg.current, { backgroundColor: BG[3], duration: 0.4 }, 1.8)
      tl.to('.sunburst', { '--ray': RAYS[3], duration: 0.4 }, 1.8)
      titleIn(3, 1.9); stickerIn(3, 2.2); infoIn(3, 2.05)
      tl.to(story, { straw: 1, duration: 0.35 }, 1.9)
        .to(story, { lemon: 1, duration: 0.35 }, 2.12)
        .to(story, { wiggle: 1, duration: 0.08 }, 2.5)
        .to(story, { wiggle: 0, duration: 0.14 }, 2.58)
      tl.addLabel('s2', 2.75)
      tl.to({}, { duration: 0.25 }) // brief hold before the section un-pins
    }, root)
    return () => ctx.revert()
  }, [])

  // ── on-load intro: owns only the letters, intro wrappers and intro-* store values
  useLayoutEffect(() => {
    if (!ready) return
    const q = gsap.utils.selector(root)
    const tl = gsap.timeline()
    tl.from(q('.logo-intro'), { scale: 0, rotate: -40, duration: 0.8, ease: 'back.out(2.2)' }, 0)
      .from(q('.lead-intro'), { autoAlpha: 0, x: (i) => (i ? 40 : -40), duration: 0.5, ease: 'power2.out' }, 0.25)
      .from(q('.sun-wrap'), { autoAlpha: 0, scale: 0.5, duration: 1.2, ease: 'power2.out' }, 0.2)
      .from(q('.arc-intro'), { yPercent: 100, duration: 0.8, ease: 'power3.out' }, 0.3)
      .from(q('.ch'), { yPercent: 120, autoAlpha: 0, rotate: () => gsap.utils.random(-30, 30), stagger: 0.035, duration: 0.6, ease: 'back.out(2.2)' }, 0.25)
      .fromTo(story, { introY: -3.4 }, { introY: 0, duration: 1.3, ease: 'elastic.out(1, 0.6)' }, 0.5)
      .from(q('.intro-fade'), { autoAlpha: 0, y: 24, stagger: 0.12, duration: 0.6 }, 1.1)
    return () => tl.progress(1).kill()
  }, [ready])

  const pick = (f) => {
    setFlavor(f.id)
    gsap.to(story, { ...hexToRgb(f.hex), duration: 0.7, ease: 'power2.out' })
    gsap.fromTo(story, { pop: 1 }, { pop: 0, duration: 0.9, ease: 'power2.out' })
  }

  return (
    <section ref={root} id="story" className="relative w-full overflow-hidden" style={{ height: `calc(100vh - ${offset}px)` }}>
      <div ref={bg} className="absolute inset-0" style={{ backgroundColor: BG[0] }} />

      {/* sunburst behind the cup (hero only) */}
      <div className="sun-wrap pointer-events-none absolute left-1/2 top-[92%] z-[1] h-[150vw] w-[150vw] -translate-x-1/2 -translate-y-1/2">
        <div className="sun-move h-full w-full">
          <div className="sunburst h-full w-full" />
        </div>
      </div>

      {/* purple counter the cup stands on */}
      <div className="arc-intro pointer-events-none absolute bottom-0 left-1/2 z-[5] h-[18vh] w-[90vw] -translate-x-1/2">
        <div className="counter-arc h-full w-full bg-grape" />
      </div>

      {/* big headline for each moment — sits behind the cup (z-10) so the cup overlaps the type */}
      {STAGES.map((st, k) => st && (
        <h2 key={k} className="headline pointer-events-none absolute inset-x-0 top-[13vh] z-10 text-center text-[10.2vw]">
          <HeroLine text={st.lines[0]} letterClass={`sch-${k}`} className={st.colors[0]} />
          <HeroLine text={st.lines[1]} letterClass={`sch-${k}`} arch={0.6} className={`-mt-[0.6vw] ${st.colors[1]}`} />
        </h2>
      ))}

      {/* top-left tagline */}
      <div className="intro-fade absolute left-[2.4vw] top-[3vh] z-30">
        <div className="hero-top border-l-[0.2vw] border-dotted border-grape pl-[0.8vw] font-display text-[1.05vw] leading-[1.15] text-grape">
          MADE FRESH, JUST FOR YOU<br />CRESTWOOD, KY · 502
        </div>
      </div>

      {/* THE [logo] WAY TO */}
      <div className="hero-top absolute inset-x-0 top-[2.5vh] z-30 flex items-center justify-center gap-[2.2vw]">
        <span className="lead-intro font-display text-[2.6vw] text-grape">THE</span>
        <span className="logo-intro block">
          <img src={asset('/brand/logo-badge.png')} alt="Tio Beto's — Fresh Drinks" className="logo-bob h-[9.5vw] w-[9.5vw] -rotate-6 drop-shadow-[0.3vw_0.4vw_0_rgba(43,23,71,.35)] transition hover:rotate-6 hover:scale-105" />
        </span>
        <span className="lead-intro font-display text-[2.6vw] text-grape">WAY TO</span>
      </div>

      {/* hero headline */}
      <h1 className="hero-title headline absolute inset-x-0 top-[19vh] z-30 text-center text-[10.6vw]">
        <span className="sr-only">The Tio Beto's way to stay cool and sip fresh</span>
        <span aria-hidden="true">
          <HeroLine text="STAY COOL." className="text-grape" />
          <HeroLine text="SIP FRESH." arch={0.6} className="-mt-[0.6vw] text-[#FF3E8A] [-webkit-text-stroke:0.22vw_#2B1747]" />
        </span>
      </h1>

      {/* 3D cup + fruit. Pointer events on so you can hover the cup & catch fruit. */}
      <div className="absolute inset-0 z-20">
        <Experience />
      </div>

      {/* hero side UI */}
      <div className="intro-fade absolute bottom-[16vh] left-[4vw] z-30 w-[24vw]">
        <div className="hero-ui">
          <GradeSticker />
          <p className="mt-[1.4vw] text-[1.3vw] font-extrabold leading-snug text-grape">
            Lemonades, dirty sodas, aguas frescas &amp; snacks — made fresh, just for you in Crestwood, KY.
          </p>
          {/* hidden for now — buttons + scroll cue
          <div className="flex gap-[0.6vw]">
            <Btn href={config.menuHref}>See the menu</Btn>
            <Btn href={config.visitHref} alt>Find us</Btn>
          </div>
          <p className="mt-[1.6vw] flex items-center gap-2 text-[0.8vw] font-extrabold uppercase tracking-[0.2em] text-grape">
            Scroll to pour <span className="bob inline-block">↓</span>
          </p>
          */}
        </div>
      </div>
      <div className="intro-fade absolute bottom-[14vh] right-[4vw] z-30">
        <div className="hero-ui flex flex-col items-end gap-[1vw]">
          <CatchCounter />
          <div className="flex items-end gap-[0.4vw]">
            <div className="mb-[5vw] text-right font-hand text-[1.7vw] leading-none text-grape">
              <span className="block -rotate-6">psst… click the<br />fruit to catch it!</span>
              <Arrow dir="up-left" className="ml-auto h-[2.6vw] w-[5vw]" />
            </div>
            <SpinBadge />
          </div>
        </div>
      </div>

      {/* step stickers */}
      {STICKERS.map((s, i) => (s ? <Sticker key={i} i={i} {...s} /> : null))}

      {/* ── step info: per stage, some info sits outside on the page, some in a boxed card ── */}
      <div className="absolute bottom-[7vh] left-[4vw] z-30 w-[22vw]">
        <div className="relative">
          {/* ice */}
          <div className="info-1 absolute inset-x-0 bottom-0 flex flex-col gap-[1.2vw]">
            <div className="text-grape">
              <Kicker>What goes in every cup</Kicker>
              <Checks items={['Fresh-squeezed lemon juice', 'Sweetened with agave', 'Packed with ice, always']} />
            </div>
            <Card>
              <Kicker>Regular lemonade</Kicker>
              <p className="font-display text-[1.7vw] leading-none">20oz $6 · 32oz $8</p>
              <p className="mt-[0.4vw] text-[0.9vw] font-bold">Pick 1 or 2 flavors, made fresh to order.</p>
            </Card>
          </div>
          {/* pour */}
          <div className="info-2 absolute inset-x-0 bottom-0 flex flex-col gap-[1.2vw]">
            <div className="text-grape">
              <Kicker>Signature lemonades · 32oz $10</Kicker>
              <ul className="space-y-[0.35vw] text-[0.88vw] font-bold leading-snug">
                {SIGNATURES.map((d) => (
                  <li key={d.name} className="flex items-start gap-[0.5vw]">
                    <span className="mt-[0.2vw] h-[0.8vw] w-[0.8vw] shrink-0 rounded-full ring-2 ring-grape/30" style={{ background: d.hex }} />
                    <span><b className="font-black">{d.name}</b> — {d.desc}</span>
                  </li>
                ))}
              </ul>
            </div>
            <Card>
              <Kicker>Fan favorite refrescante</Kicker>
              <p className="font-display text-[1.7vw] leading-none">RUSSA · $13</p>
              <p className="mt-[0.4vw] text-[0.9vw] font-bold">Fresh orange, grapefruit &amp; lime juice, agave and grapefruit soda. 32oz.</p>
            </Card>
          </div>
          {/* sip */}
          <div className="info-3 absolute inset-x-0 bottom-0 flex flex-col gap-[1.2vw]">
            <div className="text-grape">
              <p className="mb-[0.6vw] text-[0.8vw] font-black uppercase tracking-[0.22em] text-leaf">Dirty sodas · 20oz $8</p>
              <p className="text-[0.95vw] font-bold leading-snug">Any canned soda + two flavors, with creamy add-ons.</p>
              <div className="mt-[0.6vw] flex flex-wrap gap-[0.4vw]">
                {['Coconut Rush', 'Dirty Dew', 'Cocoloco', 'Tropicola', 'Cherrybomb', 'Barbie'].map((n) => (
                  <span key={n} className="rounded-full border-[0.12vw] border-grape bg-white px-[0.6vw] py-[0.2vw] text-[0.72vw] font-extrabold text-grape">{n}</span>
                ))}
              </div>
            </div>
            <Card>
              <Kicker>Make it yours</Kicker>
              <div className="flex flex-wrap gap-[0.45vw]">
                {FLAVORS.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => pick(f)}
                    className={`flex items-center gap-[0.4vw] rounded-full border-[0.15vw] border-grape px-[0.7vw] py-[0.35vw] text-[0.78vw] font-extrabold transition
                      ${flavor === f.id ? 'bg-grape text-sun' : 'bg-white hover:-translate-y-0.5'}`}
                  >
                    <span className="h-[0.75vw] w-[0.75vw] rounded-full ring-1 ring-grape/40" style={{ background: f.hex }} />
                    {f.label}
                  </button>
                ))}
              </div>
              <p className="mt-[0.6vw] font-hand text-[1.2vw] leading-none text-[#FF3E8A]">tap a flavor — watch the cup change!</p>
            </Card>
          </div>
        </div>
      </div>

      <div className="absolute bottom-[7vh] right-[4vw] z-30 w-[22vw]">
        <div className="relative">
          {/* ice */}
          <div className="info-1 absolute inset-x-0 bottom-0 flex flex-col gap-[1.2vw]">
            <div className="text-right text-grape">
              <Kicker>Aguas frescas · 32oz $8</Kicker>
              <div className="flex flex-wrap justify-end gap-[0.4vw]">
                {[['Sandía', '#FF4D5E'], ['Piña', '#FFC72C'], ['Pepino & lime', '#9BE15D']].map(([n, c]) => (
                  <span key={n} className="flex items-center gap-[0.35vw] rounded-full border-[0.15vw] border-grape bg-white px-[0.7vw] py-[0.25vw] text-[0.8vw] font-extrabold">
                    <span className="h-[0.7vw] w-[0.7vw] rounded-full" style={{ background: c }} />{n}
                  </span>
                ))}
              </div>
            </div>
            <Card>
              <Kicker>Signature freeze · 20oz</Kicker>
              <p className="font-display text-[1.7vw] leading-none">DUVALIN · $10</p>
              <p className="mt-[0.4vw] text-[0.9vw] font-bold">Strawberry &amp; mango, coconut cream and Sprite, topped with fresh fruit.</p>
            </Card>
          </div>
          {/* pour */}
          <div className="info-2 absolute inset-x-0 bottom-0 flex flex-col gap-[1.2vw]">
            <p className="text-right font-hand text-[1.6vw] leading-none text-grape">mix any 1 or 2 —<br />your combo, your way!</p>
            <Card>
              <Kicker>16 flavors to mix &amp; match</Kicker>
              <div className="flex flex-wrap gap-[0.3vw]">
                {ALL_FLAVORS.map(([n, c]) => (
                  <span key={n} className="flex items-center gap-[0.3vw] rounded-full bg-white px-[0.55vw] py-[0.18vw] text-[0.7vw] font-extrabold ring-1 ring-grape/25">
                    <span className="h-[0.55vw] w-[0.55vw] rounded-full" style={{ background: c }} />{n}
                  </span>
                ))}
              </div>
            </Card>
          </div>
          {/* sip */}
          <div className="info-3 absolute inset-x-0 bottom-0 flex flex-col gap-[1.2vw]">
            <div className="ticket-paper rotate-2 self-end border-x-[0.18vw] border-grape bg-sun px-[1.2vw] pb-[1.3vw] pt-[0.8vw] text-grape">
              <p className="text-[0.7vw] font-black uppercase tracking-[0.22em]">Lunch combo</p>
              <p className="font-display text-[1.6vw] leading-none">$16</p>
              <p className="text-[0.8vw] font-bold">BBQ sandwich + chips + 16oz drink</p>
            </div>
            <Card>
              <Kicker>Come say hi</Kicker>
              <p className="text-[1vw] font-extrabold leading-snug">6326 W Highway 146, Crestwood, KY · (502) 207-2838</p>
              <p className="mt-[0.4vw] text-[0.85vw] font-bold">Hosting a party? Pre-order your favorite drinks by the gallon.</p>
              <Btn href={config.visitHref}>Find us</Btn>
            </Card>
          </div>
        </div>
      </div>
    </section>
  )
}
