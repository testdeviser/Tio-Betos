// All copy for the sections below the 3D story, in one place.
//
// It mirrors squarespace/BUILD_GUIDE.md section by section, so moving to
// Squarespace later is copy-paste: each export = one Squarespace section,
// each field = one block (heading, paragraph, button, list card, menu item).

// ── shared ──────────────────────────────────────────────────────────────
export const PHONE = '(502) 207-2838'
export const TEL = 'tel:+15022072838'
// DoorDash store link isn't live yet → every ORDER button calls the shop for now.
// When the client sends it, change it here (and in Squarespace: header button + every ORDER).
export const ORDER_HREF = TEL
export const ADDRESS = ['6326 W Highway 146', 'Crestwood, KY']
export const DIRECTIONS = 'https://maps.google.com/?q=6326+W+Highway+146+Crestwood+KY'
export const MAP_EMBED = 'https://www.google.com/maps?q=6326+W+Highway+146,+Crestwood,+KY&output=embed'
export const FACEBOOK = 'https://www.facebook.com/people/Tio-Betos-502/61593039532756/'
export const INSTAGRAM = 'https://www.instagram.com/tiobetos502' // assumed — confirm with client
export const HOURS = 'Call or check Facebook for today’s hours' // TODO: real hours from client

// ── 1.3 Fan favorites (Lists → Cards) ───────────────────────────────────
export const FAVORITES = {
  label: 'Made fresh, just for you',
  title: 'Fan favorites',
  note: 'the ones everybody orders ↓',
  cards: [
    { title: 'Russa', price: '$13', img: '/photos/russa.jpg', text: 'Fresh orange, grapefruit & lime juice, agave and grapefruit soda. 32oz.' },
    { title: 'Dragon Lemonade', price: '$10', img: '/photos/dragon-lemonade.jpg', text: 'Dragon fruit & fresh mango juice in our signature lemonade. 32oz.' },
    { title: 'Ocean Lemonade', price: '$10', img: '/photos/ocean-lemonade.jpg', text: 'Coconut, blue raspberry, agave, sparkling water and Powerade. 32oz.' },
    { title: 'Dirty Soda', price: '$8', img: '/photos/dirty-soda.jpg', text: 'Any canned soda + two flavors, with creamy add-ons. 20oz.' },
  ],
  more: 'See the full menu',
}

// ── Menu page 2.1–2.3 (Menu block + flavors) ────────────────────────────
// Squarespace Menu block syntax for this is in BUILD_GUIDE.md §2.2.
export const MENU = {
  title: 'The menu',
  text: 'Made fresh, just for you.',
  // copy as written on the client's menu board + dirty-soda graphic (photos from Facebook)
  columns: [
    [
      {
        name: 'Signature Lemonades', note: '32oz. Fresh lemon juice, sweetened with agave.',
        items: [
          { name: 'Tropical', price: '$10', text: 'Mango, pineapple, coconut cream and agave.' },
          { name: 'Cardinal', price: '$10', text: 'Fresh strawberry, blackberry, orange juice and agave.' },
          { name: 'Ocean', price: '$10', text: 'Coconut, blue raspberry, agave, sparkling water and Powerade.' },
          { name: 'Dragon', price: '$10', text: 'Dragon fruit and fresh mango juice.' }, // rest of the line is cut off in our photo
        ],
      },
      {
        name: 'Regular Lemonade', note: 'Make your own: pick 1 or 2 flavors, fresh lemon juice and agave.',
        items: [
          { name: 'Medium 20oz', price: '$6' },
          { name: 'Large 32oz', price: '$8' },
        ],
      },
      {
        name: 'Refrescantes', note: '32oz.',
        items: [{ name: 'Russa', price: '$13', text: 'Fresh-squeezed orange, grapefruit & lime juice, agave and grapefruit soda.' }],
      },
    ],
    [
      {
        name: 'Aguas Frescas', note: 'Fresh juices. 32oz.',
        items: [
          { name: 'Sandía', price: '$8', text: 'Watermelon.' },
          { name: 'Piña', price: '$8', text: 'Pineapple.' },
          { name: 'Pepino', price: '$8', text: 'Cucumber and lime.' },
        ],
      },
      {
        name: 'Freezes', note: '20oz.',
        items: [
          { name: 'Duvalin', price: '$10', text: 'Signature freeze: fresh strawberry & mango mix, coconut cream and Sprite. Topped with fresh fruit.' },
          // TODO: price + full description cut off in our photo of the menu board — ask client
          { name: 'Flavor Freeze', text: 'Frozen drink made with 1 or a mix of 2 of our flavors.' },
        ],
      },
      {
        name: 'Lunch',
        items: [{ name: 'Lunch Combo', price: '$16', text: 'BBQ sandwich + bag of chips + 16oz drink.' }],
      },
    ],
    [
      {
        // TODO: menu board says $8, dirty-soda graphic says $7 — confirm with client
        name: 'Dirty Sodas', note: '20oz. Any canned soda plus any two flavors, optional add-ons.',
        items: [
          { name: 'Coconut Rush', price: '$8', text: 'Blue raspberry, coconut and Mtn Dew.' },
          { name: 'Dirty Dew', price: '$8', text: 'Blue raspberry, passion fruit and Mtn Dew. Topped with coconut creamer.' },
          { name: 'Cocoloco', price: '$8', text: 'Vanilla, coconut, lime and Dr Pepper. Topped with vanilla creamer.' },
          { name: 'Tropicola', price: '$8', text: 'Pineapple, coconut and Coke.' },
          { name: 'Cherrybomb', price: '$8', text: 'Cherry, lime and Sprite. Topped with vanilla creamer and cherries.' },
          { name: 'Barbie', price: '$8', text: 'Strawberry purée, vanilla syrup and Sprite. Topped with vanilla creamer.' },
        ],
      },
    ],
  ],
  flavorsTitle: '16 flavors to mix & match',
  flavors: ['Strawberry', 'Raspberry', 'Blackberry', 'Huckleberry', 'Peach', 'Mango', 'Passion Fruit', 'Pineapple', 'Blood Orange', 'Prickly Pear', 'Dragon Fruit', 'Piña Colada', 'Blue Raspberry', 'Vanilla', 'Coconut', 'Cherry'],
  flavorsNote: 'mix any 1 or 2 — your combo, your way!',
}

// ── 1.2 Order band ──────────────────────────────────────────────────────
export const ORDER_BAND = {
  title: 'Thirsty? We got you.',
  text: 'Order ahead and skip the line — pickup or delivery.',
  primary: 'Order now',
  secondary: `Call ${PHONE}`,
}

// ── 1.4 How we make it ──────────────────────────────────────────────────
export const HOW = {
  img: '/photos/lemonade.jpg',
  label: 'What goes in every cup',
  title: ['Real fruit.', 'Real ice.', 'Real good.'],
  bullets: ['Fresh-squeezed lemon juice', 'Sweetened with agave', '16 flavors — mix any 1 or 2', 'Packed with ice, always'],
  note: 'always, amigo!',
}

// ── 1.5 Lunch combo ─────────────────────────────────────────────────────
export const LUNCH = {
  img: '/photos/lunch-combo.jpg',
  label: 'Lunch time',
  title: 'Lunch combo',
  price: '$16',
  text: 'BBQ sandwich + chips + a 16oz drink of your choice.',
  button: 'Order lunch',
}

// ── 1.6 / Catering page — parties & gallons ─────────────────────────────
export const CATERING = {
  img: '/photos/gallons.jpg',
  label: 'Parties & gallons',
  title: 'Having a party?',
  text: 'Pre-order your favorite lemonades and aguas frescas by the gallon — birthdays, showers, office lunches, game days.',
  steps: [
    { title: 'Pick your flavors', text: 'Any lemonade, agua fresca or signature drink.' },
    { title: 'Choose gallons', text: 'Tell us how many guests — we’ll help you size it.' },
    { title: 'Pick up & party', text: 'Grab it fresh on your date. Cups & ice on request.' },
  ],
  button: 'Ask about catering', // → /catering page (form) in Squarespace; calls for now
}

// ── About page (short version on home) ──────────────────────────────────
export const ABOUT = {
  img: '/photos/shop-sign.jpg',
  badge: '/photos/drink-balloons.jpg',
  label: 'Our story',
  title: 'Hola! We’re Tio Beto’s.',
  // draft — client to confirm/edit
  text: 'Tio Beto’s 502 is a little drink shop in Crestwood, Kentucky with a big love for fresh fruit. Every lemonade is squeezed to order, every agua fresca is made fresh, and every cup is packed with ice — because that’s how Tio Beto always made it. Come for the drinks, stay for the good vibes.',
  badgeNote: 'drinks so good they float!',
}

// ── 1.8 Follow along (Instagram block / image grid) ─────────────────────
export const FOLLOW = {
  title: 'Follow the fun',
  text: '@tiobetos502 — new flavors, specials and good vibes.',
  photos: ['/photos/strawberry-refresher.jpg', '/photos/freeze-duo.jpg', '/photos/mangonada.jpg', '/photos/esquites.jpg', '/photos/frozen-cup.jpg', '/photos/blue-lemonade.jpg'],
}

// ── 1.9 Visit us ────────────────────────────────────────────────────────
export const VISIT = {
  title: 'Come say hi!',
  note: 'we’ll have your drink ready ♥',
}
