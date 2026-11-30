// Shared, mutable animation state.
// GSAP writes these numbers; the 3D scene reads them every frame.
//
// IMPORTANT: the on-load intro and the scroll timeline never animate the same
// property. The intro owns introY / baseFill / introPour; the scroll timeline
// owns everything else. That way scrolling back to the top can never undo the intro.
export const story = {
  // cup transform (world units). Starts peeking up from the bottom of the hero;
  // the scroll timeline lifts it to the centre (-0.45, scale 1.3).
  cupX: 0,
  cupY: -2.3,
  cupScale: 1.45,
  look: 1, // how strongly the cup turns to follow the cursor (1 in hero, less later)

  // sunglasses: 0 = on the cup's "face", 1 = flipped up onto the rim
  glassesUp: 0,
  peek: 0,   // hover: glasses slide down the nose
  splash: 0, // burst of droplets when a caught fruit lands

  // ── owned by the on-load intro
  introY: -3.4,  // cup rises into place
  baseFill: 0.5, // cup is already half full when it rises in (no pour on load)
  introPour: 0,  // quick pour while it fills on load

  // ── owned by the scroll timeline
  floaters: 1,                         // fruit drifting around the cup on first screen
  ice0: 0, ice1: 0, ice2: 0, ice3: 0, ice4: 0,
  melt0: 0, melt1: 0, melt2: 0, melt3: 0, melt4: 0, // 1 = cube fully dissolved into the drink
  pour: 0,
  fill: 0,                             // added on top of baseFill
  fruit0: 0, fruit1: 0,
  straw: 0,
  lemon: 0,
  wiggle: 0,

  // flavour chips
  pop: 0,
  r: 1, g: 0.82, b: 0.25,

  // pointer, -1..1
  mx: 0, my: 0,
}

export const FLAVORS = [
  { id: 'lemonade', label: 'Classic Lemonade', hex: '#FFD23F' },
  { id: 'strawberry', label: 'Strawberry', hex: '#FF4D5E' },
  { id: 'dragon', label: 'Dragon Fruit', hex: '#FF2E9A' },
  { id: 'ocean', label: 'Ocean', hex: '#2EC4F1' },
  { id: 'mango', label: 'Mango', hex: '#FF9F1C' },
]
