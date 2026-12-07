// Home-page sections below the 3D story (standalone site only).
//
// Built to move into Squarespace 1:1 later:
//   • every <Section theme=…> = one Squarespace section with that color theme
//     (lightest = cream, light = ice blue, accent = yellow, darkest = grape)
//   • `divider` = Section → Design → Divider (wave / scalloped)
//   • inside: only things Squarespace has as native blocks — Text (h2/h4/p),
//     Button (primary / secondary / tertiary), Image, Lists → Cards, Menu, Map
//   • the sticker look (outline + hard shadow + tilt) is what squarespace/custom.css
//     gives those native blocks; the fade-up is Site Styles → Animations
//   • all copy lives in src/content.js, matching BUILD_GUIDE.md
import { useEffect, useRef } from 'react'
import { asset } from '../config'
import {
  ABOUT, ADDRESS, CATERING, DIRECTIONS, FACEBOOK, FAVORITES, FOLLOW, HOURS, HOW, INSTAGRAM,
  LUNCH, MAP_EMBED, MENU, ORDER_BAND, ORDER_HREF, PHONE, TEL, VISIT,
} from '../content'

const THEMES = {
  lightest: { bg: '#FBF5EA', text: 'text-grape' },
  light: { bg: '#CFF1FF', text: 'text-grape' },
  accent: { bg: '#FFC72C', text: 'text-grape' },
  darkest: { bg: '#2B1747', text: 'text-cream' },
}

// ── building blocks (one per Squarespace block type) ────────────────────

function Section({ id, theme = 'lightest', divider, className = '', children }) {
  const t = THEMES[theme]
  return (
    <section id={id} data-theme={theme} className={`relative ${t.text} ${className}`} style={{ background: t.bg }}>
      <div className="relative mx-auto w-full max-w-[1240px] px-[48px]">{children}</div>
      {divider && <Divider kind={divider} color={t.bg} />}
    </section>
  )
}

// bottom edge shape that hangs over the next section
function Divider({ kind, color }) {
  if (kind === 'scallop') {
    return (
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-full z-10 h-[26px]"
        style={{ background: `radial-gradient(circle at 50% 0, ${color} 25px, transparent 26px) 0 0 / 52px 26px repeat-x` }} />
    )
  }
  return (
    <svg aria-hidden viewBox="0 0 1440 60" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 top-[calc(100%-1px)] z-10 block h-[48px] w-full" style={{ fill: color }}>
      <path d="M0,0 H1440 V30 C1320,62 1200,62 1080,30 C960,-2 840,-2 720,30 C600,62 480,62 360,30 C240,-2 120,-2 0,30 Z" />
    </svg>
  )
}

// h4 — small green label above headings
const Label = ({ children, light, className = '' }) => (
  <p className={`text-[13px] font-black uppercase tracking-[0.22em] ${light ? 'text-sun' : 'text-leaf'} ${className}`}>{children}</p>
)

// h2 — Bowlby One
const H2 = ({ children, className = '' }) => (
  <h2 className={`headline uppercase ${className}`}>{children}</h2>
)

// "Monospace" paragraph in Squarespace → pink Caveat note via custom.css
const Hand = ({ children, className = '' }) => (
  <p className={`font-hand text-[30px] font-bold leading-none text-[#FF3E8A] ${className}`}>{children}</p>
)

const BTN = {
  primary: 'bg-sun text-grape',
  secondary: 'bg-grape text-sun',
  tertiary: 'bg-white text-grape',
}
function Btn({ href, kind = 'primary', small, children }) {
  const ext = href.startsWith('http')
  return (
    <a href={href} {...(ext && { target: '_blank', rel: 'noreferrer' })}
      className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full border-[3px] border-grape font-black uppercase tracking-[0.08em] shadow-[4px_4px_0_#2B1747] transition-[transform,box-shadow] duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#2B1747] ${small ? 'px-5 py-2 text-[13px]' : 'px-7 py-3.5 text-[15px]'} ${BTN[kind]}`}>
      {children}
    </a>
  )
}

// Image block with the sticker frame
// the frame takes the photo's own shape, so the photo is never cropped
function Photo({ src, alt, className = '', imgClass = '' }) {
  return (
    <div className={`overflow-hidden rounded-[22px] border-[3px] border-grape bg-white shadow-[6px_6px_0_#2B1747] ${className}`}>
      <img src={asset(src)} alt={alt} loading="lazy" className={`block h-auto w-full ${imgClass}`} />
    </div>
  )
}

const Price = ({ children, className = '' }) => (
  <span className={`inline-block whitespace-nowrap rounded-full border-2 border-grape bg-sun px-3 py-0.5 font-display text-[15px] leading-tight text-grape ${className}`}>{children}</span>
)

// fade-up on enter (Squarespace: Site Styles → Animations → Fade/Slide)
function useReveal(ref) {
  useEffect(() => {
    const els = ref.current.querySelectorAll('.reveal')
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target) } })
    }, { rootMargin: '0px 0px -8% 0px' })
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [ref])
}

// ── sections ────────────────────────────────────────────────────────────

// 1.3 Fan favorites — Lists → Cards (4 columns)
function Favorites() {
  return (
    <Section id="favorites" theme="lightest" className="pb-[110px] pt-[160px]">
      <div className="reveal mb-[56px] flex items-end justify-between gap-8">
        <div>
          <Label>{FAVORITES.label}</Label>
          <H2 className="mt-3 text-[92px]">{FAVORITES.title}</H2>
        </div>
        <Hand className="mb-3 -rotate-3">{FAVORITES.note}</Hand>
      </div>
      <div className="grid grid-cols-4 gap-[28px]">
        {FAVORITES.cards.map((c, i) => (
          <article key={c.title} className="reveal" style={{ transitionDelay: `${i * 90}ms` }}>
            <div className={`flex h-full flex-col rounded-[22px] border-[3px] border-grape bg-white p-[14px] pb-[20px] shadow-[6px_6px_0_#2B1747] transition-transform duration-200 hover:!rotate-0 hover:-translate-y-1 ${i % 2 ? 'rotate-[1.2deg]' : '-rotate-[1.2deg]'}`}>
              {/* same 4:5 frame on every card; the whole photo fits inside (never cropped),
                  and a blurred copy of it fills any leftover space */}
              <div className="relative aspect-[4/5] overflow-hidden rounded-[14px] border-[3px] border-grape bg-cream">
                <img src={asset(c.img)} alt="" aria-hidden loading="lazy" className="absolute inset-0 h-full w-full scale-125 object-cover opacity-80 blur-xl" />
                <img src={asset(c.img)} alt={c.title} loading="lazy" className="relative h-full w-full object-contain" />
              </div>
              <div className="mt-4 flex items-start justify-between gap-2 px-1">
                <h3 className="font-display text-[22px] uppercase leading-[0.95]">{c.title}</h3>
                <Price>{c.price}</Price>
              </div>
              <p className="mt-2 flex-1 px-1 text-[15px] font-bold leading-snug text-grape/80">{c.text}</p>
              <div className="mt-4 px-1"><Btn href={ORDER_HREF} small>Order</Btn></div>
            </div>
          </article>
        ))}
      </div>
      <div className="reveal mt-[56px] flex justify-center">
        <Btn href="#menu" kind="tertiary">{FAVORITES.more} →</Btn>
      </div>
    </Section>
  )
}

// Menu page 2.1–2.3 — Text + Menu block + flavors
function FullMenu() {
  return (
    <Section id="menu" theme="light" className="pb-[110px] pt-[100px]">
      <div className="reveal mb-[56px] flex items-end justify-between gap-8">
        <div>
          <H2 className="text-[120px]">{MENU.title}</H2>
          <p className="mt-3 text-[20px] font-extrabold">{MENU.text}</p>
        </div>
        <Btn href={ORDER_HREF} kind="secondary">Order now</Btn>
      </div>

      <div className="grid grid-cols-3 items-start gap-[32px]">
        {MENU.columns.map((col, ci) => (
          <div key={ci} className="flex flex-col gap-[32px]">
            {col.map((cat, k) => (
              <div key={cat.name} className="reveal" style={{ transitionDelay: `${(ci + k) * 80}ms` }}>
                <div className="rounded-[22px] border-[3px] border-grape bg-white p-[24px] shadow-[6px_6px_0_#2B1747]">
                  <h3 className="border-b-[3px] border-dashed border-grape pb-3 font-display text-[30px] uppercase leading-none">{cat.name}</h3>
                  {cat.note && <p className="mt-3 text-[14px] font-bold leading-snug text-grape/75">{cat.note}</p>}
                  <ul className="mt-4 flex flex-col gap-[14px]">
                    {cat.items.map((it) => (
                      <li key={it.name}>
                        <div className="flex items-baseline gap-2">
                          <span className="font-display text-[18px] uppercase leading-tight">{it.name}</span>
                          {it.price && <span className="mb-[5px] flex-1 border-b-[2px] border-dotted border-grape/40" />}
                          {it.price && <span className="whitespace-nowrap font-display text-[16px]">{it.price}</span>}
                        </div>
                        {it.text && <p className="mt-0.5 text-[14px] font-bold leading-snug text-grape/70">{it.text}</p>}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* 2.3 the 16 flavors */}
      <div className="reveal mt-[80px] text-center">
        <H2 className="text-[52px]">{MENU.flavorsTitle}</H2>
        <ul className="mx-auto mt-7 flex max-w-[1000px] flex-wrap justify-center gap-[10px]">
          {MENU.flavors.map((f, i) => (
            <li key={f} className="rounded-full border-[2.5px] border-grape px-4 py-1.5 text-[15px] font-black uppercase tracking-wide"
              style={{ background: ['#FFFFFF', '#FFD3E6', '#FFE9A8', '#D4F5C4'][i % 4], rotate: `${[-2, 1.5, -1, 2][i % 4]}deg` }}>
              {f}
            </li>
          ))}
        </ul>
        <Hand className="mt-7">{MENU.flavorsNote}</Hand>
      </div>
    </Section>
  )
}

// 1.2 Order band — yellow, wave divider
function OrderBand() {
  return (
    <Section id="order" theme="accent" divider="wave" className="py-[84px]">
      <div className="reveal flex flex-col items-center text-center">
        <H2 className="text-[84px]">{ORDER_BAND.title}</H2>
        <p className="mt-4 text-[22px] font-extrabold">{ORDER_BAND.text}</p>
        <div className="mt-8 flex gap-5">
          <Btn href={ORDER_HREF} kind="tertiary">{ORDER_BAND.primary}</Btn>
          <Btn href={TEL} kind="secondary">{ORDER_BAND.secondary}</Btn>
        </div>
      </div>
    </Section>
  )
}

// 1.4 How we make it — Image (left) + Text (right)
function HowWeMakeIt() {
  return (
    <Section id="fresh" theme="lightest" className="pb-[110px] pt-[140px]">
      <div className="grid grid-cols-2 items-center gap-[80px]">
        <div className="reveal relative">
          <Photo src={HOW.img} alt="Fresh lemonade with a lemon wheel" className="-rotate-2" />
          <Hand className="absolute -bottom-6 -right-6 rotate-[-6deg] rounded-[14px] border-[3px] border-grape bg-white px-4 py-2 shadow-[4px_4px_0_#2B1747]">{HOW.note}</Hand>
        </div>
        <div className="reveal" style={{ transitionDelay: '120ms' }}>
          <Label>{HOW.label}</Label>
          <H2 className="mt-3 text-[78px]">{HOW.title.map((l) => <span key={l} className="block">{l}</span>)}</H2>
          <ul className="mt-8 flex flex-col gap-4">
            {HOW.bullets.map((b) => (
              <li key={b} className="flex items-center gap-4 text-[21px] font-extrabold">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-[3px] border-grape bg-sun font-display text-[16px]">✓</span>
                {b}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  )
}

// 1.5 Lunch combo — grape, scalloped divider
function Lunch() {
  return (
    <Section id="lunch" theme="darkest" divider="scallop" className="py-[110px]">
      <div className="grid grid-cols-[1fr_1.05fr] items-center gap-[80px]">
        <div className="reveal">
          <Label light>{LUNCH.label}</Label>
          <H2 className="mt-3 text-[100px] text-sun">{LUNCH.title}</H2>
          <div className="mt-5 flex items-center gap-5">
            <span className="rotate-[-4deg] rounded-[16px] border-[3px] border-cream bg-[#FF3E8A] px-5 py-2 font-display text-[54px] leading-none text-cream shadow-[5px_5px_0_#FFC72C]">{LUNCH.price}</span>
            <p className="max-w-[340px] text-[21px] font-extrabold leading-snug">{LUNCH.text}</p>
          </div>
          <div className="mt-10"><Btn href={ORDER_HREF}>{LUNCH.button}</Btn></div>
        </div>
        <div className="reveal" style={{ transitionDelay: '120ms' }}>
          <Photo src={LUNCH.img} alt="Lunch combo: BBQ sandwich, chips and a 16oz drink" className="rotate-2 !border-cream !shadow-[8px_8px_0_#FFC72C]" />
        </div>
      </div>
    </Section>
  )
}

// 1.6 Parties & gallons (+ Catering page "how it works" cards)
function Catering() {
  return (
    <Section id="catering" theme="light" className="pb-[110px] pt-[130px]">
      <div className="grid grid-cols-[1.1fr_1fr] items-center gap-[80px]">
        <div className="reveal">
          <Label>{CATERING.label}</Label>
          <H2 className="mt-3 text-[100px]">{CATERING.title}</H2>
          <p className="mt-5 max-w-[520px] text-[21px] font-extrabold leading-snug">{CATERING.text}</p>
          <div className="mt-9"><Btn href={TEL} kind="secondary">{CATERING.button}</Btn></div>
        </div>
        <div className="reveal" style={{ transitionDelay: '120ms' }}>
          <Photo src={CATERING.img} alt="Gallon jugs of lemonade and aguas frescas" className="-rotate-2" />
        </div>
      </div>
      <ol className="mt-[80px] grid grid-cols-3 gap-[28px]">
        {CATERING.steps.map((s, i) => (
          <li key={s.title} className="reveal" style={{ transitionDelay: `${i * 90}ms` }}>
            <div className={`h-full rounded-[22px] border-[3px] border-grape bg-white p-[26px] shadow-[6px_6px_0_#2B1747] ${i % 2 ? 'rotate-[1.2deg]' : '-rotate-[1.2deg]'}`}>
              <span className="grid h-12 w-12 place-items-center rounded-full border-[3px] border-grape font-display text-[22px]" style={{ background: ['#FFC72C', '#FF3E8A', '#2EC4F1'][i] }}>{i + 1}</span>
              <h3 className="mt-4 font-display text-[26px] uppercase leading-none">{s.title}</h3>
              <p className="mt-2 text-[16px] font-bold leading-snug text-grape/75">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  )
}

// About — Image + Text, yellow
function About() {
  return (
    <Section id="about" theme="accent" className="py-[110px]">
      <div className="grid grid-cols-[1fr_1.1fr] items-center gap-[90px]">
        <div className="reveal relative">
          <Photo src={ABOUT.img} alt="The Tio Beto's Fresh Drinks sign outside the shop" className="rotate-[-2deg]" />
          <div className="absolute -bottom-10 -right-10 w-[44%] rotate-[6deg]">
            <Photo src={ABOUT.badge} alt="Team member outside the shop holding four drinks like balloons" className="" />
            <Hand className="mx-auto mt-3 w-max rotate-[-4deg] rounded-[12px] border-[3px] border-grape bg-white px-3 py-1.5 text-[22px] shadow-[4px_4px_0_#2B1747]">{ABOUT.badgeNote}</Hand>
          </div>
        </div>
        <div className="reveal" style={{ transitionDelay: '120ms' }}>
          <Label>{ABOUT.label}</Label>
          <H2 className="mt-3 text-[84px]">{ABOUT.title}</H2>
          <p className="mt-6 text-[20px] font-bold leading-relaxed">{ABOUT.text}</p>
        </div>
      </div>
    </Section>
  )
}

// 1.8 Follow along — Instagram block / image grid
function Follow() {
  return (
    <Section id="follow" theme="lightest" className="pb-[110px] pt-[130px]">
      <div className="reveal mb-[48px] flex items-end justify-between gap-8">
        <div>
          <H2 className="text-[92px]">{FOLLOW.title}</H2>
          <p className="mt-3 text-[20px] font-extrabold">{FOLLOW.text}</p>
        </div>
        <div className="flex gap-4">
          <Btn href={INSTAGRAM} kind="secondary">Instagram</Btn>
          <Btn href={FACEBOOK} kind="tertiary">Facebook</Btn>
        </div>
      </div>
      <div className="grid grid-cols-6 gap-[18px]">
        {FOLLOW.photos.map((p, i) => (
          <a key={p} href={INSTAGRAM} target="_blank" rel="noreferrer" className="reveal group block" style={{ transitionDelay: `${i * 60}ms` }}>
            <Photo src={p} alt="" className={`transition-transform duration-200 group-hover:-translate-y-1 group-hover:rotate-0 ${i % 2 ? 'rotate-2' : '-rotate-2'}`} />
          </a>
        ))}
      </div>
    </Section>
  )
}

// round sticker icon + label + value (Squarespace: small image or icon block beside a text block)
const ICONS = {
  pin: <><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 1 1 13 0c0 4.8-6.5 11-6.5 11Z" /><circle cx="12" cy="10" r="2.4" /></>,
  phone: <path d="M6.6 3.5h2.6l1.4 4-2 1.4a11 11 0 0 0 5.5 5.5l1.4-2 4 1.4v2.6a2 2 0 0 1-2.2 2A16 16 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2Z" />,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
}
function InfoRow({ icon, tint, label, children }) {
  return (
    <div className="flex items-start gap-4">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border-[3px] border-grape shadow-[3px_3px_0_#2B1747]" style={{ background: tint }}>
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="#2B1747" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">{ICONS[icon]}</svg>
      </span>
      <div>
        <dt><Label>{label}</Label></dt>
        <dd className="m-0 mt-1">{children}</dd>
      </div>
    </div>
  )
}

// 1.9 Visit us — Map (left) + Text & buttons (right)
function Visit() {
  return (
    <Section id="visit" theme="light" className="py-[110px]">
      <div className="grid grid-cols-[1.15fr_1fr] items-stretch gap-[70px]">
        <div className="reveal min-h-[460px] overflow-hidden rounded-[22px] border-[3px] border-grape shadow-[6px_6px_0_#2B1747]">
          <iframe title="Map to Tio Beto's" src={MAP_EMBED} loading="lazy" className="h-full w-full border-0" referrerPolicy="no-referrer-when-downgrade" />
        </div>
        <div className="reveal flex flex-col justify-center" style={{ transitionDelay: '120ms' }}>
          <H2 className="text-[96px]">{VISIT.title}</H2>
          <Hand className="mt-2 -rotate-2">{VISIT.note}</Hand>
          <dl className="mt-8 flex flex-col gap-6 text-[20px] font-extrabold leading-snug">
            <InfoRow icon="pin" tint="#FF3E8A" label="Address">{ADDRESS[0]}<br />{ADDRESS[1]}</InfoRow>
            <InfoRow icon="phone" tint="#FFC72C" label="Phone"><a href={TEL} className="hover:underline">{PHONE}</a></InfoRow>
            <InfoRow icon="clock" tint="#FFFFFF" label="Hours">{HOURS}</InfoRow>
          </dl>
          <div className="mt-9 flex gap-4">
            <Btn href={ORDER_HREF}>Order now</Btn>
            <Btn href={DIRECTIONS} kind="tertiary">Get directions</Btn>
          </div>
        </div>
      </div>
    </Section>
  )
}

// 1.10 Footer — grape
function Footer() {
  return (
    <Section id="footer" theme="darkest" className="pb-[40px] pt-[80px]">
      <div className="grid grid-cols-[auto_1fr_1fr_auto] items-start gap-[60px]">
        <img src={asset('/brand/logo-badge.png')} alt="Tio Beto's — Fresh Drinks" className="h-[130px] w-[130px] -rotate-6" />
        <div>
          <Label light>Tio Beto’s 502</Label>
          <p className="mt-2 font-display text-[30px] uppercase leading-none text-sun">Fresh drinks,<br />made with love.</p>
        </div>
        <div className="text-[17px] font-bold leading-relaxed">
          <p>{ADDRESS[0]}, {ADDRESS[1]}</p>
          <a href={TEL} className="block hover:underline">{PHONE}</a>
          <p className="opacity-75">{HOURS}</p>
          <div className="mt-3 flex gap-5 font-black uppercase tracking-wider text-sun">
            <a href={FACEBOOK} target="_blank" rel="noreferrer" className="hover:underline">Facebook</a>
            <a href={INSTAGRAM} target="_blank" rel="noreferrer" className="hover:underline">Instagram</a>
          </div>
        </div>
        <Btn href={ORDER_HREF}>Order now</Btn>
      </div>
      <p className="mt-[60px] border-t-2 border-cream/20 pt-6 text-[14px] font-bold opacity-60">© {new Date().getFullYear()} Tio Beto’s 502 · Crestwood, KY</p>
    </Section>
  )
}

export default function Sections() {
  const ref = useRef()
  useReveal(ref)
  return (
    <div ref={ref} className="relative">
      <Favorites />
      <FullMenu />
      <OrderBand />
      <HowWeMakeIt />
      <Lunch />
      <Catering />
      <About />
      <Follow />
      <Visit />
      <Footer />
    </div>
  )
}
