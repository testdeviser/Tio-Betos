# Tio Beto's — Squarespace build guide

Everything below the 3D hero is built with **native Squarespace sections and blocks**,
so the client can edit text, prices, hours and photos later.

Site goal: **informational + online ordering via DoorDash**. Every page pushes **ORDER NOW**.

> **DoorDash link:** not available yet. Until the client sends it, point every
> "Order Now" button to `tel:+15022072838` (Call to order). Then swap in the DoorDash
> link everywhere (header button, order band, menu page, visit section).

Legend: 🧱 = what to add in Squarespace · ✍️ = copy to paste · 🎨 = section look

---

## 0. One-time setup (≈15 min)

### 0.1 Custom CSS
Website → Pages → **Custom Code → Custom CSS** → paste all of `squarespace/custom.css` → Save.

### 0.2 Site Styles → Colors (5-color palette)
| Slot | Color | Hex |
|---|---|---|
| Lightest | Cream | `#FBF5EA` |
| Light | Ice blue | `#CFF1FF` |
| Accent | Sunshine | `#FFC72C` |
| Dark | Pink pop | `#FF3E8A` |
| Darkest | Grape | `#2B1747` |

Section themes used below: **Lightest 1** (cream), **Light 1** (ice blue), **Accent** (yellow), **Darkest 1** (grape).
In each theme, set headings + text to **Darkest (grape)** — except Darkest 1, where text = Lightest and headings = Accent.

### 0.3 Site Styles → Fonts
Pick anything close (e.g. *Nunito* for paragraphs); the Custom CSS overrides headings to **Bowlby One** and paragraphs to **Nunito**.

### 0.4 Header
- Logo: upload the round Tio Beto's badge (`public/brand/logo-badge.png`).
- Nav links: **Menu · Catering · About · Visit**
- **Header button: ON** → text `ORDER NOW` → link: DoorDash (for now `tel:+15022072838`). Open in new tab.
- Header background: Lightest (cream). Fixed header: on (the 3D block pins below it automatically).

### 0.5 Pages to create
| Page | URL slug | In nav |
|---|---|---|
| Home | `/` | — |
| Menu | `/menu` | ✔ |
| Catering | `/catering` | ✔ |
| About | `/about` | ✔ |
| Visit | `/visit` | ✔ |
| files (hidden, holds the tio.js upload) | `/files` | Not Linked |

The 3D hero's "See the menu" / "Find us" already link to `/menu` and `/visit`.

---

## 1. HOME page

### 1.1 3D hero (done)
🧱 Code Block, full width:
```html
<div id="tio-root"></div>
<script src="/s/tio.js"></script>
```
Section padding: none / smallest. It ends with the yellow ticker strip.

### 1.2 Order band
🎨 Theme **Accent** (yellow) · small padding · Divider (Section → Design → Divider): *Wave*
🧱 Text block (center) + 2 Buttons side by side
✍️
- H2: `THIRSTY? WE GOT YOU.`
- Paragraph: `Order ahead and skip the line — pickup or delivery.`
- Button (Primary): `ORDER NOW` → DoorDash
- Button (Secondary): `CALL (502) 207-2838` → `tel:+15022072838`

### 1.3 Fan favorites
🎨 Theme **Lightest 1** (cream)
🧱 Add Section → **Lists → Cards** (3 or 4 columns). Each card: photo, title, description, button.
✍️ Heading: `FAN FAVORITES` · H4 above it: `MADE FRESH, JUST FOR YOU`

| Card title | Description | Button |
|---|---|---|
| RUSSA · $13 | Fresh orange, grapefruit & lime juice, agave and grapefruit soda. 32oz. | Order → DoorDash |
| DUVALIN FREEZE · $10 | Strawberry & mango, coconut cream and Sprite, topped with fresh fruit. 20oz. | Order |
| TROPICAL LEMONADE · $10 | Mango, pineapple & coconut cream. 32oz signature lemonade. | Order |
| DIRTY SODA · $8 | Any canned soda + two flavors, with creamy add-ons. 20oz. | Order |

Below the list 🧱 Button (Tertiary, centered): `SEE THE FULL MENU` → `/menu`
Photos: client's drink photos (need hi-res — placeholder from Facebook for now).

### 1.4 How we make it
🎨 Theme **Light 1** (ice blue)
🧱 Two columns: Image (left) · Text (right)
✍️
- H4: `WHAT GOES IN EVERY CUP`
- H2: `REAL FRUIT. REAL ICE. REAL GOOD.`
- Bullets:
  - Fresh-squeezed lemon juice
  - Sweetened with agave
  - 16 flavors — mix any 1 or 2
  - Packed with ice, always
- Monospace line (becomes pink handwriting): `always, amigo!`

### 1.5 Lunch combo
🎨 Theme **Darkest 1** (grape) · Divider: *Scalloped*
🧱 Text (left) + Image (right) + Button
✍️
- H4: `LUNCH TIME`
- H2: `LUNCH COMBO · $16`
- Paragraph: `BBQ sandwich + chips + a 16oz drink of your choice.`
- Button (Primary): `ORDER LUNCH` → DoorDash

### 1.6 Parties & gallons
🎨 Theme **Lightest 1**
🧱 Text + Button (centered) — optional photo of gallon jugs
✍️
- H2: `HAVING A PARTY?`
- Paragraph: `Pre-order your favorite lemonades and aguas frescas by the gallon — birthdays, showers, office lunches, game days.`
- Button (Secondary): `ASK ABOUT CATERING` → `/catering`

### 1.7 Love from the 502 (reviews)
🎨 Theme **Accent** (yellow)
🧱 3 × Quote blocks (or Lists → Cards with no images) + small text "Health inspection grade A"
✍️ **Use real reviews only** (Google / Facebook) — ask the client which to feature. Placeholder layout:
- `"BEST LEMONADE IN CRESTWOOD!"` — Name, Google
- …

### 1.8 Follow along
🎨 Theme **Lightest 1**
🧱 **Instagram block** (connect @tiobetos502 under Settings → Connected accounts) or Social Links block
✍️ H2: `FOLLOW THE FUN` · paragraph: `@tiobetos502 — new flavors, specials and good vibes.`

### 1.9 Visit us
🎨 Theme **Light 1**
🧱 Two columns: **Map block** (left, address below) · Text + Buttons (right)
✍️
- H2: `COME SAY HI!`
- `6326 W Highway 146, Crestwood, KY`
- `(502) 207-2838`
- Hours: **TBD — waiting on client**
- Buttons: `ORDER NOW` (Primary) · `GET DIRECTIONS` (Tertiary) → `https://maps.google.com/?q=6326+W+Highway+146+Crestwood+KY`

### 1.10 Footer
🎨 Theme **Darkest 1**
✍️ Logo · `Tio Beto's 502 — Fresh Drinks` · address · phone · hours · Facebook / Instagram icons · `ORDER NOW` button · `© 2026 Tio Beto's 502`

---

## 2. MENU page (`/menu`)

### 2.1 Page header
🎨 Theme **Accent** · small
✍️ H1: `THE MENU` · paragraph: `Made fresh, just for you.` · Button (Secondary): `ORDER NOW` → DoorDash

### 2.2 Menu block
🎨 Theme **Lightest 1**
🧱 **Menu block** (Add Block → Menu). Squarespace menu syntax — paste as-is:

```
Lemonades
=========
Fresh-squeezed lemon juice, sweetened with agave. Pick 1 or 2 flavors.

Regular Lemonade
20oz $6 · 32oz $8
Classic, or add any 1–2 of our 16 flavors.

Tropical
$10
Mango, pineapple, coconut cream. 32oz.

Cardinal
$10
Strawberry, blackberry, orange. 32oz.

Ocean
$10
Coconut, blue raspberry, sparkling. 32oz.

Dragon
$10
Dragon fruit & fresh mango. 32oz.

Refrescantes
============

Russa
$13
Fresh orange, grapefruit & lime juice, agave and grapefruit soda. 32oz.

Freezes
=======

Duvalin
$10
Strawberry & mango, coconut cream and Sprite, topped with fresh fruit. 20oz.

Aguas Frescas
=============
32oz.

Sandía
$8
Fresh watermelon.

Piña
$8
Fresh pineapple.

Pepino & Lime
$8
Cucumber & lime.

Dirty Sodas
===========
Any canned soda + two flavors, with creamy add-ons. 20oz.

Coconut Rush
$8

Dirty Dew
$8

Cocoloco
$8

Tropicola
$8

Cherrybomb
$8

Barbie
$8

Lunch
=====

Lunch Combo
$16
BBQ sandwich + chips + 16oz drink.
```

> If the Menu block shows a price inside the description (or vice-versa), check its format help (the ? in the block editor) — Squarespace treats a line starting with `$` as the price.
> Prices from the in-store menu board. **Dirty soda: board says $8, a graphic says $7 — confirm with the client.**
> Agua fresca flavors rotate — confirm the current list. Dirty soda descriptions: ask the client what's in each.

### 2.3 The 16 flavors
🎨 Theme **Light 1**
🧱 Text block, centered
✍️ H2: `16 FLAVORS TO MIX & MATCH` · paragraph (one line, separated by ✦):
`Strawberry ✦ Raspberry ✦ Blackberry ✦ Huckleberry ✦ Peach ✦ Mango ✦ Passion Fruit ✦ Pineapple ✦ Blood Orange ✦ Prickly Pear ✦ Dragon Fruit ✦ Piña Colada ✦ Blue Raspberry ✦ Vanilla ✦ Coconut ✦ Cherry`
Monospace line: `mix any 1 or 2 — your combo, your way!`

### 2.4 Order band
Duplicate **Home 1.2** (Section ⋯ → Duplicate is per page; otherwise rebuild — it's 1 text + 2 buttons).

---

## 3. CATERING page (`/catering`)

### 3.1 Header
🎨 Theme **Darkest 1**
✍️ H1: `PARTIES & GALLONS` · paragraph: `Lemonade by the gallon for birthdays, showers, office lunches and game days. Tell us what you need and we'll get back to you.`

### 3.2 How it works
🎨 Theme **Lightest 1**
🧱 Lists → Cards, 3 columns, no images (or simple icons)
| Title | Description |
|---|---|
| 1. PICK YOUR FLAVORS | Any lemonade, agua fresca or signature drink. |
| 2. CHOOSE GALLONS | Tell us how many guests — we'll help you size it. |
| 3. PICK UP & PARTY | Grab it fresh on your date. Cups & ice on request. |

> Gallon prices / minimum notice: **ask the client.**

### 3.3 Request form
🎨 Theme **Light 1**
🧱 **Form block**. Fields:
- Name (required) · Email (required) · Phone (required)
- Event date (Date, required)
- Number of guests (Number)
- Gallons needed (Number)
- Flavors you'd like (Text area)
- Pickup or delivery? (Radio: Pickup / Delivery / Not sure)
- Anything else? (Text area)
Submit button: `SEND REQUEST` · Post-submit message: `Gracias! We'll reach out within 1 business day.`
Storage: email to the client's address (ask which one).

---

## 4. ABOUT page (`/about`)

🎨 Hero: Theme **Accent**, image + text
✍️ H1: `HOLA! WE'RE TIO BETO'S.`
✍️ Story (draft — **client to confirm/edit**):
`Tio Beto's 502 is a little drink shop in Crestwood, Kentucky with a big love for fresh fruit. Every lemonade is squeezed to order, every agua fresca is made fresh, and every cup is packed with ice — because that's how Tio Beto always made it. Come for the drinks, stay for the good vibes.`
🧱 Gallery section (Grid) — shop, team, drinks (client photos)
🧱 Order band (1.2)

---

## 5. VISIT page (`/visit`)

🎨 Theme **Light 1**
🧱 Map block (full width) · then 3 columns:
- **Address** — 6326 W Highway 146, Crestwood, KY · `GET DIRECTIONS`
- **Hours** — TBD (client)
- **Contact** — (502) 207-2838 · Facebook · Instagram

🧱 FAQ (Accordion block) — answers to confirm with the client:
- Do you have parking?
- What payment do you accept?
- Can I order ahead? → *Yes — use Order Now (DoorDash) or call us.*
- Do you have dairy-free options? (coconut cream etc.)

🧱 Order band (1.2)

---

## 6. Waiting on the client

- [ ] DoorDash store link (swap into every ORDER NOW)
- [ ] Opening hours
- [ ] Dirty soda price ($8 vs $7) + what's in each dirty soda
- [ ] Current aguas frescas flavors
- [ ] Gallon / catering prices and notice time; form email address
- [ ] Real reviews to feature
- [ ] About story + hi-res photos (drinks, shop, team)
- [ ] Instagram URL confirmation (@tiobetos502)
- [ ] Squarespace plan (Business/Core+ needed for the 3D block script)
