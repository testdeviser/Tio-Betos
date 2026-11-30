import * as THREE from 'three'

// Cup dimensions (local units, before group scale). Origin = cup centre.
export const CUP_H = 2.3
export const R_BOTTOM = 0.62
export const R_TOP = 0.88
export const WALL = 0.03
export const FLOOR = 0.07
export const HALF = CUP_H / 2
export const FILL_MAX = 1.95 // max liquid height above the inner floor

// inner radius at height h measured from the cup bottom
export const innerR = (h) => R_BOTTOM - WALL + ((R_TOP - R_BOTTOM) * h) / CUP_H

// y (centred coords) of the liquid surface for a fill amount 0..1
export const surfaceY = (fill) => -HALF + FLOOR + fill * FILL_MAX

export function makeCupGeometry() {
  const pts = [
    [0, 0], [R_BOTTOM - 0.05, 0], [R_BOTTOM, 0.04],          // base
    [R_TOP, CUP_H], [R_TOP + 0.03, CUP_H + 0.015],            // outer wall + lip
    [R_TOP + 0.01, CUP_H + 0.04], [R_TOP - WALL, CUP_H],      // rolled rim
    [R_BOTTOM - WALL, FLOOR + 0.02], [R_BOTTOM - 0.07, FLOOR], [0, FLOOR], // inner wall + floor
  ].map(([x, y]) => new THREE.Vector2(x, y - HALF))
  const g = new THREE.LatheGeometry(pts, 96)
  g.computeVertexNormals()
  return g
}

// canvas texture helpers ---------------------------------------------------

export function makeStrawTexture() {
  const c = document.createElement('canvas')
  c.width = 256; c.height = 64
  const x = c.getContext('2d')
  x.fillStyle = '#FBF5EA'; x.fillRect(0, 0, 256, 64)
  x.fillStyle = '#7B3FC4'
  for (let i = -64; i < 320; i += 48) {
    x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 22, 0); x.lineTo(i + 22 + 64, 64); x.lineTo(i + 64, 64); x.fill()
  }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(10, 1)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

export function makeShadowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const x = c.getContext('2d')
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, 'rgba(43,23,71,0.45)')
  g.addColorStop(1, 'rgba(43,23,71,0)')
  x.fillStyle = g; x.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(c)
}
