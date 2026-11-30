# Tio Beto's 502 — Project Memory

Hand-off notes so another Claude (or developer) can pick up the work.
Last updated: 2026-11-30.

---

## 1. The client & brief

- **Business:** Tio Beto's 502 — fresh drinks shop.
- **Address:** 6326 W Highway 146, Crestwood, KY · **Phone:** (502) 207-2838
- **Social:** @tiobetos502 — Facebook: https://www.facebook.com/people/Tio-Betos-502/61593039532756/ · Instagram URL `https://www.instagram.com/tiobetos502` is **assumed** (not confirmed).
- **Sells:** lemonades, dirty sodas, aguas frescas ("Frescas"), freezes, small lunch snacks.
- **Brief:** playful, colorful, **desktop-only** website with a scroll-driven 3D storytelling hero (React + Three.js + GSAP), inspired by sweet-tape.com but with Tio Beto's own branding.
- **Hosting reality:** the client has **only Squarespace** — no other host. The 3D experience is shipped *into* Squarespace as a single uploaded JS file (see §6).

- **Site goal (client answer, 2026-11-30):** **informational + online ordering** ("like DoorDash" for their customers). No table booking. "Order" is the primary call to action; use a real ordering provider (link/embed), don't build a custom cart.

### Open questions for the client
- Which POS / ordering provider do they use (Square, Toast, Clover, DoorDash/Uber Eats)? Pickup, delivery, or both?
- Dirty soda price: menu board says **$8**, a graphic says **$7** → site uses **$8**.
- Opening hours unknown (not shown anywhere yet).
- Instagram URL assumed.
- Higher-resolution photos needed.
- Which Squarespace plan they're on (custom JS in Code Blocks needs Business/Core or higher).

---

## 2. User preferences (how to work with this user)

- **"Thoughts?" first.** The user often asks for suggestions/opinions before building. When a message ends with "Thoughts?" / "suggestions please first", answer with a recommendation and **wait for approval** — don't build yet.
- **Don't remove things without explicit approval.** Once, elements were removed to "clean up" the hero and the user asked for a **revert**. Propose removals; only do them when asked.
- **Desktop only** for the 3D experience (a simple static fallback exists for <1024px because Squarespace serves phones too).
- **Commit/push only when asked.** Work on branch **`sahil`**; `main` holds the original standalone version.
- Likes clear, short explanations with a recommendation, then a yes/no to proceed.
- Uses their own Chrome (Claude in Chrome) for logged-in sites (Meshy, Squarespace); the built-in browser pane is used for local previews.

---

## 3. Repo, branches, folders

- **Repo:** https://github.com/testdeviser/Tio-Betos.git
- **Local:** `/Users/td-mac2/Documents/Sahil-Files/TioBeto's/main-project` (git repo root)
- **Branches:**
  - `main` @ `0571ffc` — original standalone site.
  - `sahil` (current, tracks `origin/sahil`):
    - `e210566` Squarespace embed build for the 3D scroll story
    - `8aa44bc` Single-file Squarespace build (tio.js uploaded as a Squarespace file)
- **Commit trailer used:** `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`
- **Git-ignored:** `node_modules`, `dist`, `dist-embed`, `dist-single`, `.DS_Store`, `assets/3d/source/` (99 MB Meshy originals).
- Session root (parent folder) holds `.claude/launch.json` and the client's reference images.

---

## 4. Tech stack (pinned)

- Vite 5.4.10 · React 18.3.1
- three 0.169.0 · @react-three/fiber 8.17.10 · @react-three/drei 9.114.0
- gsap 3.13.0 (+ ScrollTrigger) · lenis 1.1.13
- Tailwind 3.4.14 (postcss + autoprefixer)
- Fonts (Google): **Bowlby One** (display), **Nunito** (body), **Caveat** (hand-lettered)

### Brand colors
grape `#2B1747` · sun `#FFC72C` · leaf `#2F5D1E` · cream `#FBF5EA` · pink `#FF3E8A` · ocean `#2EC4F1` · ice `#BDEBFF` · berry `#FF4D6D` · dragon `#FF2E9A`

---

## 5. Architecture & key files (`main-project/`)

### Core ideas
- **Shared mutable store** (`src/store.js` → `story` object): GSAP tweens write numbers, R3F `useFrame` reads them every frame.
- **Ownership rule (important):** the on-load intro and the scroll timeline **never animate the same element/property**. Intro owns `introY`, `baseFill`, `introPour` and the intro wrapper elements (`.logo-intro`, `.lead-intro`, `.sun-wrap`, `.arc-intro`, `.ch`, `.intro-fade`); scroll owns everything else. This fixed the "title disappears after scrolling back to top" bug.
- **Scroll:** one pinned ScrollTrigger timeline, `end: '+=200%'`, `scrub: 1`, **no snap, no wheel hijack** (snap caused auto-advance after the user stopped scrolling — user asked to remove it). Labels: `s0`=0, `s1`=1.8, `s2`=2.75.
  - Scroll 1: hero clears, cup rises to centre, sunglasses flip up, ice drops (0.45+i·0.07), then pour (1.0–1.65), fill to 0.37, fruits drop (1.22, 1.34).
  - Scroll 2: straw (1.9), lemon wheel (2.12), wiggle (2.5), short hold.
- **On load:** cup rises already half full (`baseFill 0.5`), **no pour on load**.

### Files
- `src/main.jsx` — mounts into `#tio-root`; reads data-* options; injects Google Fonts + CSS (`<style>` in single build, `<link tio.css>` in multi-file embed); <1024px renders `Fallback`, otherwise lazy-loads `App`.
- `src/config.js` — `EMBED` / `SINGLE` flags (from Vite `define`), `config` (nav, smooth, next, menuHref, visitHref, offsetSetting), `asset(path)` (inlined data URL in single build, else base URL + path), `readOptions(el)`, `goTo(href)` (Lenis or native smooth scroll or page navigation), `headerOffset()` (detects a fixed/sticky Squarespace header).
- `src/assets-inline.js` / `src/assets-none.js` — aliased as `tio-assets` in vite.config; inline map of models + logo for the single build, `null` otherwise. **New runtime assets must be added to `assets-inline.js`.**
- `src/App.jsx` — optional Lenis (`config.smooth`), ResizeObserver → `ScrollTrigger.refresh()`, pointer → `story.mx/my`; renders Loader, (nav: MiniLogo, Ticket, MenuOverlay), Story, Ticker, (next: NextUp), `.paper`, `.grain`.
- `src/components/Story.jsx` — main scene: hero, stage headlines (ICE, ICE, BABY. / POUR THE JOY. / SIP. SMILE. REPEAT.), mini stickers, info columns/cards with menu data, scroll timeline, intro timeline (selectors scoped via `gsap.utils.selector(root)`), section height `calc(100vh - headerOffset)`, pin start `top top+=headerOffset`.
  - Constants: `BG = ['#FBF5EA','#CFF1FF','#FFD3E6','#D4F5C4']`, `RAYS` per stage (last stage = mint bg + white rays, after user disliked purple/yellow).
  - Hero buttons + "Scroll to pour" cue are **hidden in a JSX comment** (user asked to hide them "for now").
- `src/components/Chrome.jsx` — MiniLogo, Ticket ("Order #502 / PULL ME" drag/click opens menu), MenuOverlay (yellow drop-down, Esc closes), Loader (absolute, top h-screen), Ticker, NextUp ("THE MENU" placeholder).
- `src/components/Fallback.jsx` — static mobile/tablet poster (logo, STAY COOL. SIP FRESH., drink chips, address card, See the menu / Call us).
- `src/three/Experience.jsx` — Canvas, Lightformer environment, camera Rig; 4 clickable floating fruits (2 strawberries, 2 lemons; dragon-fruit floaters removed at user request) that fly into the cup and dispatch `fruit-caught`.
- `src/three/Cup.jsx` — procedural cup (LatheGeometry), liquid, ice, bubbles, splash, stream, fruit, lemon, striped straw, logo label, hover peek / click splash.
- `src/three/Sunglasses.jsx` — pink extruded wayfarers with purple outline; flip up onto rim via `glassesUp`; arms hidden when flipped.
- `src/three/cupShape.js` — cup dimensions + geometry/texture helpers.
- `src/index.css` — **scoped reset** under `#tio-root` (Tailwind preflight disabled), all custom classes prefixed `#tio-root`, keyframes prefixed `tio-`; grain/paper overlays are `absolute` (not fixed). Lenis rules stay global.
- `tailwind.config.js` — `important: '#tio-root'`, `corePlugins.preflight: false`, brand colors/fonts.
- `index.html` — standalone page, `<div id="tio-root">`.
- `public/models/*.glb` — optimized strawberry, lemon-slice, dragonfruit-cube. `public/brand/logo-badge.png` — 512px logo (full-size original: `assets/brand/logo-badge-full.png`).
- `embed-test/index.html` (module, multi-file) and `embed-test/single.html` (classic script) — Squarespace-like mock pages (fixed header, content column, pushy host styles).
- `EMBED.md` — embed usage/options (covers the multi-file embed; single-file steps are in §6 below).

### Embed options (data-* on `#tio-root`)
| attribute | embed default | meaning |
|---|---|---|
| `data-offset` | `auto` | pin under fixed host header; `auto`, px number, or `0` |
| `data-menu-link` | `/menu` | target for "See the menu" + spinning badge |
| `data-visit-link` | `/visit` | target for "Find us" |
| `data-nav` | off | our ticket menu + mini logo |
| `data-smooth` | off | Lenis smooth scroll |
| `data-next` | off | "THE MENU" placeholder |

Standalone (`npm run dev`) has nav/smooth/next **on** and `#menu`/`#visit` anchors.

---

## 6. Build & deploy

```bash
npm run dev            # standalone dev site, http://127.0.0.1:5180
npm run build          # standalone → dist/
npm run build:embed    # multi-file embed → dist-embed/ (needs a static host; not used now)
npm run test:embed     # build + mock page on :5182 (/test.html)
npm run build:single   # ONE file → dist-single/tio.js (~2.66 MB; CSS, models, logo inlined; IIFE)
npm run test:single    # build + mock page on :5184 (/test.html)
```

### Current deploy route (verified working by the user on Squarespace)
1. `npm run build:single`
2. In Squarespace: a hidden ("Not Linked") page → Text block → select text → Link → **File** → upload `dist-single/tio.js` → save. Keep that link so the file isn't cleaned up.
3. File is served at `/s/tio.js`.
4. On the target page, a **Code Block**:
   ```html
   <div id="tio-root"></div>
   <script src="/s/tio.js"></script>
   ```
5. Scripts don't run in the editor — check preview/live. After every change: rebuild + re-upload (if Squarespace renames it, e.g. `tio-1.js`, update the Code Block).

Trade-off: phones also download the 2.66 MB file even though they only show the fallback.
Fallback plan if ever needed: multi-file embed on jsDelivr (public repo) or Netlify/Vercel/Cloudflare Pages on the agency's free account.

---

## 7. Local preview / workflows

- `.claude/launch.json` (in the parent session folder):
  - `tio-betos-dev` → `npm --prefix main-project run dev`, port 5180.
  - `tio-embed-test` → `npm --prefix main-project run test:embed`, port 5182 (the app had a stale reservation on 5181/5182; running `npx vite preview --mode embed --port 5183` in the background worked).
- **Python `http.server` fails** in this folder (macOS privacy: `getcwd` "Operation not permitted" in Documents). Use `vite preview` instead.
- Verify in the built-in browser pane at **1440×810**, scroll through all stages and back to top, check console. Reset viewport afterwards.
- **3D model workflow:** models generated in **Meshy** (user's paid account, via user's Chrome; turn on Texture + Low-Poly), then optimized with **gltf-transform CLI** (weld, simplify, center, resize textures to 1024, webp, prune, meshopt). Dragon fruit simplify ratio 0.06 (0.0135 caused artifacts). `useGLTF` decodes meshopt automatically.
- No custom Claude skills/plugins are used for this project.

---

## 8. Claude memory notes (from `~/.claude/projects/.../memory/`)

- **squarespace-single-file-deploy:** Client has only Squarespace. Ship the 3D story as one `tio.js` (`npm run build:single`), uploaded via Link → File, served at `/s/tio.js`, loaded from a Code Block. Confirmed working 2026-11-30. Keep changes single-file-compatible (inline new assets in `src/assets-inline.js`, scope styles to `#tio-root`), remind the user to re-upload after changes. Native sections (menu, catering, etc.) are planned in Squarespace itself.

---

## 9. Decisions log (highlights)

- Scroll story reduced from 4 steps to **2 scroll moments**; cup stays centred; first load shows cup half full with no pour.
- Hero: "THE [logo] WAY TO / STAY COOL. SIP FRESH.", cup with pink sunglasses peeking from a purple counter arc, spinning sunburst, Sweet-Tape-style header (tagline left, logo centre, order ticket right).
- Each stage: big headline behind the cup, mini stickers with marching arrows (not overlapping titles), info columns (some in cards, some outside), per-stage background + ray color.
- Progress dots removed; snap removed.
- Dragon-fruit floaters removed; hero buttons + scroll cue hidden.
- Squarespace: Option B chosen (embed the custom story; build the rest natively in Squarespace). Then single-file upload chosen because the client has no host.
- In Squarespace, our ticket menu/mini logo/Lenis/"THE MENU" placeholder are **off** (Squarespace header & native scroll used).

---

## 10. Current status

- Branch `sahil` @ `8aa44bc`, pushed, clean working tree (plus this file).
- Single-file build tested on the mock page and **confirmed working on Squarespace by the user**.
- User said they will share **new changes** next — wait for them.

## 10b. Squarespace native sections (in progress)

- **Decision:** "Order Now" = a plain link to the client's **DoorDash** store (client not on DoorDash yet; link to come). Until then, Order buttons use `tel:+15022072838`.
- `squarespace/custom.css` — paste into Squarespace Custom CSS; brand look for native blocks (Bowlby One headings, grape outlines, sticker shadows, yellow Primary = ORDER button, menu block, forms, list cards, map). Not yet verified on a real template.
- `squarespace/BUILD_GUIDE.md` — palette + fonts + header setup, page list (Home, Menu, Catering, About, Visit, hidden files), every section with block types, theme and copy, full Menu-block text, catering form fields, and a "waiting on client" checklist.
- The hidden hero buttons in the 3D block were **not** re-enabled (user had asked to hide them); proposing them as "Order Now" is pending approval.

- **Paused (2026-11-30):** Squarespace trial/free plan doesn't run Code Block JS, so the 3D hero can't run there. Squarespace building waits for a paid plan; development continues in the React project.

## 10c. Home sections in React (2026-11-30, uncommitted)

- `src/components/Sections.jsx` + `src/content.js`: 10 desktop sections after the story/"THE MENU" splash, standalone only (`config.sections`, off in embed; `data-sections` overrides). Order: Favorites (#favorites) → Full menu + 16 flavors (#menu) → Order band (wave) → How we make it (#fresh) → Lunch (#lunch, scallop) → Parties & gallons (#catering) → About + Grade A (#about) → Follow the fun → Visit + map (#visit) → Footer.
- Built for 1:1 Squarespace conversion: each `<Section theme>` = one Squarespace section (lightest/light/accent/darkest), only native block types, all copy in `content.js` matching BUILD_GUIDE numbering. `ORDER_HREF` = tel until DoorDash link arrives.
- Client photos copied to `public/photos/` (640px Facebook images; hi-res still needed). Reviews section intentionally skipped (no real reviews yet) — Grade A photo used instead.
- "next up… THE MENU" placeholder (NextUp, `data-next`) removed at user request; nav/hero "menu" links now target the real menu section `#menu`.
- Ice melt: `story.melt0–4` (scroll-owned) tweened 0.84+i·0.07, 0.65 long; cubes shrink/slump, sink, tint to drink colour, fade, with surface ripples (Cup.jsx `Ice`).
- Menu copy re-checked against the client's menu board, dirty-soda and flavors graphics (Freezes category, full descriptions, dirty-soda descriptions). TODOs in content.js: Flavor Freeze price, Dragon/Freezes text cut off in photo, dirty soda $8 vs $7, food items without prices. BUILD_GUIDE update deferred until Squarespace build.
- Fixed dev HMR infinite loop: `index.css?inline` now only imported in the single build via alias `tio-css` (`src/css-inline.js` / `src/css-none.js`).

## 11. Next steps / ideas (not yet requested unless noted)

1. Apply the user's upcoming changes (keep single-file compatible; rebuild + re-upload).
2. Build native Squarespace sections (Menu, Lunch, Catering, About, Visit) — possibly via Claude in Chrome driving the Squarespace editor, plus a site-wide Custom CSS for the Tio Beto's look. Suggested to start on a Squarespace trial site.
3. Tune on the real template: header offset detection, spacing, z-index.
4. Previously offered, not requested: fix SpinBadge text overlap ("MADMADE"), tuck flipped-up sunglasses lower on the rim.
5. Possibly add single-file instructions to `EMBED.md`.
6. Resolve client open questions (§1).
