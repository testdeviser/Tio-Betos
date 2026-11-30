import { useMemo, useRef } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import { RoundedBox, Outlines, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import gsap from 'gsap'
import { story } from '../store'
import { asset } from '../config'
import Sunglasses from './Sunglasses'
import {
  CUP_H, HALF, R_BOTTOM, R_TOP, FLOOR, FILL_MAX,
  innerR, surfaceY, makeCupGeometry, makeStrawTexture, makeShadowTexture,
} from './cupShape'

const bounce = gsap.parseEase('bounce.out')
const backOut = gsap.parseEase('back.out(1.6)')
const lerp = THREE.MathUtils.lerp
const clamp01 = (v) => Math.min(1, Math.max(0, v))
// liquid level = on-load half fill + whatever the scroll adds; stream = on-load pour + scroll pour
const fillT = () => Math.min(1, story.baseFill + story.fill)
const pourT = () => Math.min(1, story.introPour + story.pour)

// where each ice cube comes to rest (local coords) + where it starts above the screen
// depth = how far below the drink's surface the cube's centre settles (always fully submerged).
// x/z keep the cubes clear of the round logo on the front: two at the sides, three toward the back.
const ICE = [
  { depth: 0.5, rest: [-0.44, 0, 0.04], from: [-0.9, 7.0, 0.3], rot: [0.3, 0.5, 0.1], spin: [4, 3, 2] },
  { depth: 0.42, rest: [0.44, 0, -0.04], from: [0.8, 7.4, -0.2], rot: [0.1, -0.4, 0.2], spin: [-3, 4, 1] },
  { depth: 0.26, rest: [0.0, 0, -0.32], from: [0.2, 7.8, 0.4], rot: [-0.2, 0.9, 0.0], spin: [2, -3, 4] },
  { depth: 0.24, rest: [-0.26, 0, -0.2], from: [-0.5, 8.2, -0.1], rot: [0.5, 0.2, 0.4], spin: [-4, 2, -3] },
  { depth: 0.3, rest: [0.27, 0, -0.24], from: [0.6, 8.6, 0.2], rot: [0.2, -0.7, -0.3], spin: [3, -2, 3] },
]

const ICE_COLOR = new THREE.Color('#D2F1FF')
const ICE_GLOW = new THREE.Color('#7FD3FF')
const smooth = THREE.MathUtils.smoothstep
const ICE_FLOOR = -HALF + FLOOR + 0.2 // lowest a cube's centre can go (half a cube above the floor)
const fallIn = gsap.parseEase('power2.in')
const glideOut = gsap.parseEase('power2.out')
const bobUp = gsap.parseEase('sine.out')

function Ice({ i }) {
  const ref = useRef()
  const mat = useRef()
  const ripples = useRef()
  const cfg = ICE[i]
  const drink = useMemo(() => new THREE.Color(), [])
  useFrame((state) => {
    const p = clamp01(story['ice' + i])
    const melt = clamp01(story['melt' + i])
    const m = ref.current
    m.visible = p > 0.001 && melt < 0.995
    // cube settles fully inside the drink, a set depth under the surface (rises with the level)
    const surf = surfaceY(fillT())
    const restY = Math.max(ICE_FLOOR, surf - cfg.depth)
    // fall in → plunge a little deeper → bob back up to its spot
    const plunge = Math.min(0.22, restY - ICE_FLOOR)
    let y
    if (p < 0.7) y = lerp(cfg.from[1], restY - plunge, fallIn(p / 0.7))
    else y = restY - plunge * (1 - bobUp((p - 0.7) / 0.3))
    // melting: the cube sinks a little further as it dissolves
    y = Math.max(ICE_FLOOR - 0.1, y - melt * 0.12)
    const e = glideOut(p)
    m.position.set(lerp(cfg.from[0], cfg.rest[0], e), y, lerp(cfg.from[2], cfg.rest[2], e))
    const t = state.clock.elapsedTime
    const drift = melt * 0.25 * Math.sin(t * 0.8 + i) // softened cube slowly turns in the drink
    m.rotation.set(
      cfg.rot[0] + (1 - e) * cfg.spin[0],
      cfg.rot[1] + (1 - e) * cfg.spin[1] + drift,
      cfg.rot[2] + (1 - e) * cfg.spin[2],
    )
    // shrink, slumping a little more in height than width (water runs off the top)
    const k = smooth(melt, 0, 1)
    const s = 1 - 0.82 * k
    m.scale.set(s * (1 + 0.06 * k), s * (1 - 0.22 * k), s * (1 + 0.06 * k))
    // the cube goes glassy and takes on the drink's colour before it disappears
    drink.setRGB(story.r, story.g, story.b, THREE.SRGBColorSpace)
    const under = smooth(surf - y, -0.1, 0.15) // 0 above the drink → 1 once submerged
    mat.current.color.copy(ICE_COLOR).lerp(drink, 0.12 * under + 0.4 * k)
    mat.current.emissive.copy(ICE_GLOW).lerp(drink, 0.15 * under + 0.45 * k)
    mat.current.emissiveIntensity = 0.18 + 0.32 * under * (1 - k) // glows a little so it reads through the drink
    mat.current.opacity = (0.82 + 0.1 * under) * (1 - smooth(melt, 0.45, 1))
    mat.current.roughness = 0.08 + 0.12 * k

    // soft ripples on the surface above the cube while it dissolves
    const g = ripples.current
    const entry = p > 0.45 && p < 1 ? Math.sin(Math.PI * (p - 0.45) / 0.55) : 0
    const active = (entry > 0.01 || (p > 0.98 && melt > 0.01 && melt < 0.99)) && fillT() > 0.05
    g.visible = active
    if (active) {
      g.position.set(m.position.x, surf + 0.004, m.position.z)
      const strength = Math.max(entry * 0.8, Math.sin(Math.PI * melt) * 0.55)
      g.children.forEach((ring, r) => {
        const ph = (t * 0.7 + r / g.children.length + i * 0.13) % 1
        ring.scale.setScalar(0.08 + ph * 0.34)
        ring.material.opacity = strength * (1 - ph)
      })
    }
  })
  return (
    <>
      <RoundedBox ref={ref} args={[0.4, 0.4, 0.4]} radius={0.09} smoothness={4} renderOrder={1.5}>
        <meshPhysicalMaterial
          ref={mat}
          color="#D2F1FF" emissive="#7FD3FF" emissiveIntensity={0.18} transparent opacity={0.82} roughness={0.08} metalness={0}
          clearcoat={1} clearcoatRoughness={0.05} ior={1.31} envMapIntensity={1.6}
        />
      </RoundedBox>
      <group ref={ripples} visible={false}>
        {[0, 1].map((r) => (
          <mesh key={r} rotation-x={-Math.PI / 2} renderOrder={4}>
            <ringGeometry args={[0.82, 1, 40]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0} depthWrite={false} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </>
  )
}

function Liquid() {
  const body = useRef()
  const top = useRef()
  const mat = useRef()
  const topMat = useRef()
  const last = useRef(-1)
  const col = useMemo(() => new THREE.Color(), [])
  const wobble = useRef(0)

  useFrame((state, dt) => {
    const f = fillT()
    const visible = f > 0.004
    body.current.visible = top.current.visible = visible
    col.setRGB(story.r, story.g, story.b, THREE.SRGBColorSpace)
    mat.current.color.copy(col)
    mat.current.emissive.copy(col).multiplyScalar(0.32)
    topMat.current.color.copy(col).offsetHSL(0, -0.05, 0.08)
    if (!visible) return

    // rebuild the frustum only when the level actually changes
    if (Math.abs(f - last.current) > 0.0015) {
      last.current = f
      const h = f * FILL_MAX
      const rb = innerR(FLOOR) - 0.012
      const rt = innerR(FLOOR + h) - 0.012
      body.current.geometry.dispose()
      body.current.geometry = new THREE.CylinderGeometry(rt, rb, h, 64, 1, true)
      body.current.position.y = -HALF + FLOOR + h / 2
      top.current.scale.setScalar(rt)
    }
    top.current.position.y = surfaceY(f)
    // surface sloshes while pouring / wiggling
    wobble.current = lerp(wobble.current, pourT() * 0.07 + (story.wiggle + story.pop) * 0.12, 0.08)
    const t = state.clock.elapsedTime
    top.current.rotation.x = -Math.PI / 2 + Math.sin(t * 7) * wobble.current
    top.current.rotation.y = Math.cos(t * 5.3) * wobble.current
  })

  return (
    <group>
      <mesh ref={body} renderOrder={1}>
        <cylinderGeometry args={[0.6, 0.6, 0.01, 8, 1, true]} />
        {/* depthWrite off so ice/fruit inside the drink stay visible through it */}
        <meshPhysicalMaterial ref={mat} toneMapped={false} transparent opacity={0.9} depthWrite={false} roughness={0.15} clearcoat={0.6} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={top} rotation-x={-Math.PI / 2} renderOrder={2}>
        <circleGeometry args={[1, 64]} />
        <meshPhysicalMaterial ref={topMat} toneMapped={false} transparent opacity={0.95} roughness={0.1} clearcoat={1} />
      </mesh>
      <Bubbles />
    </group>
  )
}

function Bubbles() {
  const group = useRef()
  const seeds = useMemo(() => Array.from({ length: 14 }, () => ({
    a: Math.random() * Math.PI * 2, r: Math.random() * 0.45, s: 0.25 + Math.random() * 0.5,
    o: Math.random(), size: 0.018 + Math.random() * 0.03,
  })), [])
  useFrame((state) => {
    const t = state.clock.elapsedTime
    const h = fillT() * FILL_MAX
    group.current.visible = fillT() > 0.12
    group.current.children.forEach((m, i) => {
      const s = seeds[i]
      const k = (s.o + t * s.s * 0.35) % 1
      m.position.set(Math.cos(s.a) * s.r, -HALF + FLOOR + k * h, Math.sin(s.a) * s.r)
    })
  })
  return (
    <group ref={group}>
      {seeds.map((s, i) => (
        <mesh key={i} scale={s.size} renderOrder={2}>
          <sphereGeometry args={[1, 10, 10]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.55} />
        </mesh>
      ))}
    </group>
  )
}

function Stream() {
  const ref = useRef()
  const drops = useRef()
  const seeds = useMemo(() => Array.from({ length: 10 }, (_, i) => ({ a: (i / 10) * Math.PI * 2, s: 0.8 + Math.random() * 0.8 })), [])
  const col = useMemo(() => new THREE.Color(), [])
  useFrame((state) => {
    const p = pourT()
    const m = ref.current
    m.visible = p > 0.01
    drops.current.visible = p > 0.3
    col.setRGB(story.r, story.g, story.b, THREE.SRGBColorSpace)
    m.material.color.copy(col)
    if (!m.visible) return
    const yTop = 7
    const yBot = surfaceY(fillT())
    const t = state.clock.elapsedTime
    m.scale.set(p, yTop - yBot, p)
    m.position.set(0.05 + Math.sin(t * 9) * 0.01, (yTop + yBot) / 2, 0.05)
    drops.current.position.y = yBot
    drops.current.children.forEach((d, i) => {
      const s = seeds[i]
      const k = (t * s.s + i * 0.17) % 1
      d.position.set(Math.cos(s.a) * k * 0.35, Math.sin(k * Math.PI) * 0.25, Math.sin(s.a) * k * 0.35)
      d.material.color.copy(col)
      d.scale.setScalar(0.035 * (1 - k) * p)
    })
  })
  return (
    <group>
      <mesh ref={ref} renderOrder={2}>
        <cylinderGeometry args={[0.07, 0.085, 1, 24, 1, true]} />
        <meshPhysicalMaterial toneMapped={false} transparent opacity={0.92} roughness={0.1} clearcoat={1} />
      </mesh>
      <group ref={drops}>
        {seeds.map((_, i) => (
          <mesh key={i}><sphereGeometry args={[1, 10, 10]} /><meshStandardMaterial /></mesh>
        ))}
      </group>
    </group>
  )
}

function Splash() {
  const group = useRef()
  const seeds = useMemo(() => Array.from({ length: 14 }, (_, i) => ({ a: (i / 14) * Math.PI * 2 + Math.random() * 0.3, v: 0.5 + Math.random() * 0.5 })), [])
  const col = useMemo(() => new THREE.Color(), [])
  useFrame(() => {
    const s = story.splash
    group.current.visible = s > 0.01
    if (!group.current.visible) return
    const k = 1 - s
    col.setRGB(story.r, story.g, story.b, THREE.SRGBColorSpace)
    group.current.position.y = surfaceY(fillT())
    group.current.children.forEach((d, i) => {
      const sd = seeds[i]
      d.position.set(Math.cos(sd.a) * k * 0.7 * sd.v, Math.sin(k * Math.PI) * 0.7 * sd.v, Math.sin(sd.a) * k * 0.7 * sd.v)
      d.scale.setScalar(0.05 * s + 0.01)
      d.material.color.copy(col)
    })
  })
  return (
    <group ref={group}>
      {seeds.map((_, i) => (
        <mesh key={i}><sphereGeometry args={[1, 10, 10]} /><meshBasicMaterial toneMapped={false} /></mesh>
      ))}
    </group>
  )
}

function Fruit({ url, scale, rest, from, index }) {
  const { scene } = useGLTF(url)
  const obj = useMemo(() => scene.clone(true), [scene])
  const ref = useRef()
  useFrame((state) => {
    const p = clamp01(story['fruit' + index])
    const m = ref.current
    m.visible = p > 0.001
    const e = bounce(p)
    const t = state.clock.elapsedTime
    const floatY = surfaceY(fillT()) - 0.05 + Math.sin(t * 2 + index) * 0.02
    m.position.set(lerp(from[0], rest[0], e), lerp(from[1], floatY, e), lerp(from[2], rest[2], e))
    m.rotation.set(rest[3] + (1 - e) * 5, rest[4] + (1 - e) * 4 + t * 0.15 * p, rest[5])
  })
  return <primitive ref={ref} object={obj} scale={scale} />
}

function Lemon() {
  const { scene } = useGLTF(asset('/models/lemon-slice.glb'))
  const obj = useMemo(() => scene.clone(true), [scene])
  const ref = useRef()
  useFrame(() => {
    const p = clamp01(story.lemon)
    const e = backOut(p)
    ref.current.visible = p > 0.001
    // slots onto the rim on the right-hand side
    ref.current.position.set(R_TOP - 0.02, lerp(5, HALF + 0.02, e), 0.12)
    ref.current.rotation.set(0, -0.35, lerp(-3, 0.15, e))
  })
  return <primitive ref={ref} object={obj} scale={0.38} />
}

function Straw() {
  const tex = useMemo(makeStrawTexture, [])
  const geo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.12, -HALF + 0.12, 0.05),
      new THREE.Vector3(-0.22, HALF + 0.2, 0.05),
      new THREE.Vector3(-0.3, HALF + 0.85, 0.05),
      new THREE.Vector3(-0.55, HALF + 1.2, 0.05),
      new THREE.Vector3(-0.85, HALF + 1.3, 0.05),
    ])
    return new THREE.TubeGeometry(curve, 80, 0.065, 20, false)
  }, [])
  const ref = useRef()
  useFrame(() => {
    const p = clamp01(story.straw)
    ref.current.visible = p > 0.001
    ref.current.position.y = lerp(6, 0, backOut(p))
  })
  return (
    <mesh ref={ref} geometry={geo} renderOrder={4}>
      <meshStandardMaterial map={tex} roughness={0.35} />
      <Outlines thickness={0.012} color="#2B1747" />
    </mesh>
  )
}

function Label() {
  const tex = useLoader(THREE.TextureLoader, asset('/brand/logo-badge.png'))
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  // a curved patch hugging the outer wall, facing the camera
  const H = 0.92
  const yMid = -0.28
  const rAt = (y) => R_BOTTOM + ((R_TOP - R_BOTTOM) * (y + HALF)) / CUP_H + 0.006
  const rMid = rAt(yMid)
  const theta = H / rMid
  return (
    <mesh position-y={yMid} renderOrder={5}>
      <cylinderGeometry args={[rAt(yMid + H / 2), rAt(yMid - H / 2), H, 48, 1, true, -theta / 2, theta]} />
      <meshStandardMaterial map={tex} transparent alphaTest={0.4} roughness={0.4} side={THREE.FrontSide} />
    </mesh>
  )
}

export default function Cup() {
  const group = useRef()
  const shadow = useRef()
  const cupGeo = useMemo(makeCupGeometry, [])
  const shadowTex = useMemo(makeShadowTexture, [])

  useFrame((state, dt) => {
    const g = group.current
    const t = state.clock.elapsedTime
    g.position.x = lerp(g.position.x, story.cupX, 0.12)
    g.position.y = lerp(g.position.y, story.cupY + story.introY, 0.12)
    g.scale.setScalar(story.cupScale)
    // gentle idle sway + follow the mouse + happy wiggle in scene 4
    // the cup turns to "look" at the cursor — strongest in the hero (look = 1)
    const look = 0.35 + story.look * 0.4
    const targetRY = story.mx * look + Math.sin(t * 0.6) * 0.06
    g.rotation.y = lerp(g.rotation.y, targetRY, 0.07)
    g.rotation.x = lerp(g.rotation.x, -story.my * 0.1 * (0.6 + story.look), 0.07)
    g.rotation.z = Math.sin(t * 18) * (story.wiggle + story.pop) * 0.12 + Math.sin(t * 0.9) * 0.02

    shadow.current.position.set(g.position.x, g.position.y - HALF * story.cupScale - 0.02, 0)
    shadow.current.scale.setScalar(story.cupScale * 1.9)
  })

  return (
    <>
      <mesh ref={shadow} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[1, 0.45]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
      </mesh>

      <group
        ref={group}
        onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; gsap.to(story, { peek: 1, duration: 0.35, ease: 'back.out(2)' }) }}
        onPointerOut={() => { document.body.style.cursor = ''; gsap.to(story, { peek: 0, duration: 0.4, ease: 'power2.out' }) }}
        onClick={(e) => { e.stopPropagation(); gsap.fromTo(story, { pop: 1 }, { pop: 0, duration: 0.8, ease: 'power2.out' }); gsap.fromTo(story, { splash: 1 }, { splash: 0, duration: 0.7, ease: 'power1.out' }) }}
      >
        <Liquid />
        <Splash />
        <Sunglasses />
        {ICE.map((_, i) => <Ice key={i} i={i} />)}
        <Fruit url={asset('/models/strawberry.glb')} index={0} scale={0.3} from={[-0.6, 7, 0.2]} rest={[-0.28, 0, 0.18, 0.2, 0.4, 0.25]} />
        <Fruit url={asset('/models/dragonfruit-cube.glb')} index={1} scale={0.19} from={[0.7, 7.5, -0.1]} rest={[0.24, 0, -0.05, 0.3, 0.7, 0.1]} />
        <Stream />
        <Straw />
        <Lemon />

        {/* clear plastic cup */}
        <mesh geometry={cupGeo} renderOrder={10}>
          <meshPhysicalMaterial
            color="#ffffff" transparent opacity={0.14} roughness={0.04} metalness={0}
            clearcoat={1} clearcoatRoughness={0.03} envMapIntensity={2.2}
            depthWrite={false} side={THREE.DoubleSide}
          />
        </mesh>
        {/* cartoon rim + base lines instead of a full outline (keeps the cup see-through) */}
        <mesh position-y={HALF + 0.02} rotation-x={Math.PI / 2}>
          <torusGeometry args={[R_TOP + 0.015, 0.028, 12, 96]} />
          <meshStandardMaterial color="#2B1747" roughness={0.4} />
        </mesh>
        <mesh position-y={-HALF + 0.02} rotation-x={Math.PI / 2}>
          <torusGeometry args={[R_BOTTOM - 0.01, 0.02, 10, 96]} />
          <meshStandardMaterial color="#2B1747" roughness={0.4} transparent opacity={0.55} />
        </mesh>
        <Label />
      </group>
    </>
  )
}

useGLTF.preload(asset('/models/strawberry.glb'))
useGLTF.preload(asset('/models/dragonfruit-cube.glb'))
useGLTF.preload(asset('/models/lemon-slice.glb'))
