import { Suspense, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import gsap from 'gsap'
import Cup from './Cup'
import { story } from '../store'
import { asset } from '../config'

// fruit drifting around the hero — click one and it flies into the cup
const FLOATERS = [
  { url: asset('/models/strawberry.glb'), pos: [-4.7, 0.3, -0.5], s: 0.42, spin: 0.4 },
  { url: asset('/models/lemon-slice.glb'), pos: [4.8, 1.0, -0.5], s: 0.46, spin: -0.3 },
  { url: asset('/models/lemon-slice.glb'), pos: [-2.4, -1.3, 0.5], s: 0.32, spin: 0.6 },
  { url: asset('/models/strawberry.glb'), pos: [2.5, -1.1, 0.5], s: 0.34, spin: -0.5 },
]

const HALF_CUP = 1.15
const v = new THREE.Vector3()

function Floater({ url, pos, s, spin, i }) {
  const { scene } = useGLTF(url)
  const obj = useMemo(() => scene.clone(true), [scene])
  const ref = useRef()
  const fly = useRef({ t: 0, active: false, caught: false, spawn: 1, from: new THREE.Vector3() })

  const catchIt = (e) => {
    e.stopPropagation()
    const f = fly.current
    if (f.active || f.caught || story.floaters < 0.6) return
    f.from.copy(ref.current.position)
    f.active = true
    gsap.to(f, {
      t: 1, duration: 0.75, ease: 'power1.in',
      onComplete: () => {
        f.active = false; f.caught = true; f.t = 0
        gsap.fromTo(story, { splash: 1 }, { splash: 0, duration: 0.7, ease: 'power1.out' })
        gsap.fromTo(story, { pop: 1 }, { pop: 0, duration: 0.8, ease: 'power2.out' })
        window.dispatchEvent(new CustomEvent('fruit-caught'))
        // respawn after a moment so the game can keep going
        gsap.delayedCall(2.6, () => { f.caught = false; gsap.fromTo(f, { spawn: 0 }, { spawn: 1, duration: 0.6, ease: 'back.out(2)' }) })
      },
    })
  }

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const k = story.floaters
    const f = fly.current
    const m = ref.current
    m.visible = k > 0.01 && !f.caught
    if (f.active) {
      // arc from where it was clicked into the top of the cup
      const target = v.set(story.cupX, story.cupY + story.introY + HALF_CUP * story.cupScale + 0.1, 0)
      const a = f.t
      const mid = (f.from.y + target.y) / 2 + 2.2
      m.position.set(
        THREE.MathUtils.lerp(f.from.x, target.x, a),
        (1 - a) * (1 - a) * f.from.y + 2 * (1 - a) * a * mid + a * a * target.y,
        THREE.MathUtils.lerp(f.from.z, 0.2, a),
      )
      m.rotation.x += 0.25; m.rotation.y += 0.2
      m.scale.setScalar(s * (1 - a * 0.45))
      return
    }
    m.position.set(
      pos[0] * (1 + (1 - k) * 0.6) + story.mx * 0.25 * (i % 2 ? 1 : -1),
      pos[1] + Math.sin(t * 0.9 + i) * 0.18 + (1 - k) * 4 * Math.sign(pos[1] || 1),
      pos[2],
    )
    m.rotation.set(t * spin * 0.6 + i, t * spin + i * 2, Math.sin(t * 0.5 + i) * 0.3)
    m.scale.setScalar(s * k * f.spawn)
  })
  return (
    <primitive
      ref={ref}
      object={obj}
      onClick={catchIt}
      onPointerOver={(e) => { e.stopPropagation(); if (story.floaters > 0.6) document.body.style.cursor = 'grab' }}
      onPointerOut={() => { document.body.style.cursor = '' }}
    />
  )
}

function Rig() {
  // a whisper of camera parallax with the mouse
  useFrame((state) => {
    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, story.mx * 0.25, 0.05)
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, 0.4 + story.my * 0.15, 0.05)
    state.camera.lookAt(0, 0, 0)
  })
  return null
}

export default function Experience() {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0.4, 12], fov: 30 }}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 5, 6]} intensity={1.6} />
      <directionalLight position={[-5, 2, -3]} intensity={0.6} color="#FFE2A8" />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={3} position={[0, 4, 4]} scale={[8, 2, 1]} />
        <Lightformer form="rect" intensity={2} position={[-5, 1, 2]} rotation-y={Math.PI / 2} scale={[4, 6, 1]} />
        <Lightformer form="rect" intensity={2} color="#FFD98A" position={[5, 0, 1]} rotation-y={-Math.PI / 2} scale={[4, 6, 1]} />
        <Lightformer form="ring" intensity={2} position={[0, 0, -6]} scale={4} />
      </Environment>
      <Suspense fallback={null}>
        <Cup />
        {FLOATERS.map((f, i) => <Floater key={i} i={i} {...f} />)}
      </Suspense>
      <Rig />
    </Canvas>
  )
}
