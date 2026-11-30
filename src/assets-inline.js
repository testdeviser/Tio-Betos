// Single-file build only (npm run build:single): every model + image is baked
// into tio.js as a data: URL, so the whole experience is ONE uploadable file.
import strawberry from '../public/models/strawberry.glb?url'
import lemon from '../public/models/lemon-slice.glb?url'
import dragon from '../public/models/dragonfruit-cube.glb?url'
import logo from '../public/brand/logo-badge.png?url'

export default {
  '/models/strawberry.glb': strawberry,
  '/models/lemon-slice.glb': lemon,
  '/models/dragonfruit-cube.glb': dragon,
  '/brand/logo-badge.png': logo,
}
