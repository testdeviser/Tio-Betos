import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Outlines } from '@react-three/drei'
import * as THREE from 'three'
import { story } from '../store'
import { R_BOTTOM, R_TOP, CUP_H, HALF } from './cupShape'

const lerp = THREE.MathUtils.lerp
const GY = 0.48                               // height of the glasses on the cup (local)
const R = R_BOTTOM + ((R_TOP - R_BOTTOM) * (GY + HALF)) / CUP_H // cup radius there
const LENS_X = 0.3

function roundedRect(w, h, r, topWiden = 0) {
  // slightly wider at the top for a cheeky wayfarer shape
  const s = new THREE.Shape()
  const hb = w / 2, ht = w / 2 + topWiden / 2, hh = h / 2
  s.moveTo(-hb + r, -hh)
  s.lineTo(hb - r, -hh)
  s.quadraticCurveTo(hb, -hh, hb, -hh + r)
  s.lineTo(ht, hh - r)
  s.quadraticCurveTo(ht, hh, ht - r, hh)
  s.lineTo(-ht + r, hh)
  s.quadraticCurveTo(-ht, hh, -ht, hh - r)
  s.lineTo(-hb, -hh + r)
  s.quadraticCurveTo(-hb, -hh, -hb + r, -hh)
  return s
}

function Lens({ side }) {
  const { frameGeo, lensGeo } = useMemo(() => {
    const outer = roundedRect(0.6, 0.46, 0.17, 0.08)
    const inner = roundedRect(0.47, 0.34, 0.12, 0.06)
    outer.holes.push(inner)
    const frameGeo = new THREE.ExtrudeGeometry(outer, { depth: 0.07, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3, curveSegments: 16 })
    frameGeo.translate(0, 0, -0.035)
    const lensGeo = new THREE.ShapeGeometry(roundedRect(0.48, 0.35, 0.12, 0.06), 16)
    return { frameGeo, lensGeo }
  }, [])
  const theta = Math.asin((side * LENS_X) / R)
  return (
    <group position={[side * LENS_X, 0, Math.cos(theta) * R + 0.075]} rotation-y={theta}>
      <mesh geometry={frameGeo}>
        <meshStandardMaterial color="#FF3E8A" roughness={0.25} metalness={0.05} />
        <Outlines thickness={0.012} color="#2B1747" />
      </mesh>
      <mesh geometry={lensGeo} position-z={0.005}>
        <meshPhysicalMaterial color="#1B0F2E" roughness={0.05} clearcoat={1} clearcoatRoughness={0.02} envMapIntensity={2.5} />
      </mesh>
      {/* glint */}
      <mesh position={[-0.08, 0.06, 0.012]} rotation-z={-0.6}>
        <planeGeometry args={[0.05, 0.22]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.75} />
      </mesh>
      <mesh position={[0.02, 0.03, 0.012]} rotation-z={-0.6}>
        <planeGeometry args={[0.02, 0.14]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.5} />
      </mesh>
    </group>
  )
}

export default function Sunglasses() {
  const ref = useRef()
  const arms = useRef()
  const armGeo = useMemo(() => {
    // temples hug the cup wall from the outer edge of each lens round to the back
    const make = (side) => {
      const pts = []
      const a0 = Math.asin((LENS_X + 0.29) / (R + 0.06))
      for (let k = 0; k <= 16; k++) {
        const a = a0 + (k / 16) * (1.75 - a0)
        pts.push(new THREE.Vector3(side * Math.sin(a) * (R + 0.045), 0.12 - k * 0.004, Math.cos(a) * (R + 0.045)))
      }
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, 0.022, 8, false)
    }
    return [make(1), make(-1)]
  }, [])

  useFrame(() => {
    const up = story.glassesUp
    const g = ref.current
    // flipping about the cup's axis swings the lenses up and back onto the rim, like shades on your head
    g.position.y = lerp(GY - story.peek * 0.1, HALF - 0.32, up)
    g.rotation.x = lerp(story.peek * 0.16, -1.2, up)
    // arms would poke up like a handle once flipped onto the rim, so tuck them away
    arms.current.visible = up < 0.35
  })

  return (
    <group ref={ref}>
      <Lens side={-1} />
      <Lens side={1} />
      {/* bridge */}
      <mesh position={[0, 0.07, R + 0.06]} rotation-z={0}>
        <torusGeometry args={[0.065, 0.024, 10, 20, Math.PI]} />
        <meshStandardMaterial color="#FF3E8A" roughness={0.25} />
      </mesh>
      <group ref={arms}>
      {armGeo.map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshStandardMaterial color="#FF3E8A" roughness={0.3} />
        </mesh>
      ))}
      </group>
    </group>
  )
}
