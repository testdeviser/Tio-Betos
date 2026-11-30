import { asset, config } from '../config'

// Shown below 1024px wide. The 3D scroll story is desktop-only, so phones and
// tablets get a light, static poster instead (three.js is never downloaded).
const DRINKS = [
  { name: 'Lemonades', tint: '#FFC72C' },
  { name: 'Dirty Sodas', tint: '#FF3E8A' },
  { name: 'Aguas Frescas', tint: '#2EC4F1' },
  { name: 'Freezes', tint: '#BDEBFF' },
  { name: 'Lunch Snacks', tint: '#9BE15D' },
]

export default function Fallback() {
  return (
    <section className="relative overflow-hidden bg-cream px-5 pb-14 pt-10 text-center text-grape">
      <div className="pointer-events-none absolute left-1/2 top-[38%] h-[170vw] w-[170vw] max-h-[1100px] max-w-[1100px] -translate-x-1/2 -translate-y-1/2">
        <div className="sunburst h-full w-full" />
      </div>

      <div className="relative">
        <img src={asset('/brand/logo-badge.png')} alt="Tio Beto's — Fresh Drinks" className="logo-bob mx-auto h-28 w-28 -rotate-6 drop-shadow-[3px_4px_0_rgba(43,23,71,.35)]" />
        <p className="mt-4 text-xs font-black uppercase tracking-[0.22em] text-leaf">Made fresh, just for you · Crestwood, KY</p>
        <h1 className="headline mt-3 text-[13vw] sm:text-[9vw]">
          STAY COOL.<br />
          <span className="text-sun [-webkit-text-stroke:2px_#2B1747]">SIP FRESH.</span>
        </h1>

        <ul className="mx-auto mt-6 flex max-w-md flex-wrap justify-center gap-2">
          {DRINKS.map((d, i) => (
            <li key={d.name} className="rounded-full border-2 border-grape px-4 py-1.5 text-sm font-extrabold shadow-[2px_2px_0_#2B1747]"
              style={{ background: d.tint, transform: `rotate(${i % 2 ? 2 : -2}deg)` }}>
              {d.name}
            </li>
          ))}
        </ul>

        <div className="mx-auto mt-8 max-w-sm rounded-2xl border-[3px] border-grape bg-white p-5 shadow-[4px_4px_0_#2B1747]">
          <p className="font-hand text-2xl leading-none text-[#FF3E8A]">come say hi!</p>
          <p className="mt-2 text-lg font-extrabold leading-snug">6326 W Highway 146<br />Crestwood, KY</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <a href={config.menuHref} className="rounded-full bg-grape px-5 py-2.5 text-sm font-black uppercase tracking-wider text-sun">See the menu</a>
            <a href="tel:+15022072838" className="rounded-full bg-cream px-5 py-2.5 text-sm font-black uppercase tracking-wider text-grape ring-2 ring-grape">Call us</a>
          </div>
        </div>
      </div>
    </section>
  )
}
