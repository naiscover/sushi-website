// A dry-brush stroke made of individual bristles. Each bristle follows the path
// and lifts off the paper wherever its own noise falls below the brush's dryness,
// which grows as the ink runs out.
import { INK } from './util'

const hash = (x, y, s) => {
  const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453
  return n - Math.floor(n)
}
const noise = (x, y, s) => {
  const xi = Math.floor(x), yi = Math.floor(y)
  let u = x - xi, v = y - yi
  u = u * u * (3 - 2 * u)
  v = v * v * (3 - 2 * v)
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s)
  const c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}

/**
 * path(t)  -> [x, y] in CSS px
 * width(t) -> brush width multiplier, times `size`
 */
export function createStroke(ctx, { path, width = () => 1, size, dry = 0.5, seed = 1, rag = 0.05 }) {
  let length = 0
  let prev = path(0)
  for (let i = 1; i <= 60; i++) {
    const p = path(i / 60)
    length += Math.hypot(p[0] - prev[0], p[1] - prev[1])
    prev = p
  }
  const steps = Math.max(40, Math.ceil(length / 3))
  const pts = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const [x, y] = path(t)
    const a = path(Math.max(0, t - 0.004)), b = path(Math.min(1, t + 0.004))
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    pts.push({ x, y, nx: -(b[1] - a[1]) / l, ny: (b[0] - a[0]) / l, w: (width(t) * size) / 2 })
  }
  const count = Math.max(10, Math.ceil(size / 1.35))
  const bristles = Array.from({ length: count }, (_, j) => {
    const v = (j / (count - 1)) * 2 - 1
    return {
      v: v + (hash(j, 1, seed) - 0.5) * (2.4 / count),
      // the brush lands round, so the outer hairs touch down a little later
      from: rag * (0.55 * v * v * v * v + 0.4 * noise(j * 0.11, 3, seed) + 0.12 * hash(j, 6, seed)),
      wobble: hash(j, 8, seed) * 60,
      to: 1 - rag * 2.6 * noise(j * 0.21, 9, seed) - rag * 0.6 * hash(j, 5, seed),
      edge: Math.pow(Math.abs(v), 7) * 0.3
    }
  })

  let done = 0
  const drawTo = p => {
    const end = Math.round(Math.min(1, Math.max(0, p)) * steps)
    if (end <= done) return
    ctx.strokeStyle = INK
    ctx.lineCap = 'round'
    bristles.forEach((b, j) => {
      let open = false
      let level = -1
      for (let i = done; i <= end; i++) {
        const t = i / steps
        const q = pts[i]
        const along = (t * length) / Math.max(90, size)
        const n =
          0.62 * noise(j * 0.17, along * 1.1, seed) +
          0.38 * noise(j * 0.71, along * 2.6, seed + 4)
        const d = dry * (0.12 + 0.75 * Math.pow(t, 1.4)) + b.edge
        const a = t < b.from || t > b.to ? 0 : Math.min(1, Math.max(0, (n - d) * 7 + 0.15))
        const next = Math.ceil(a * 4)
        const v = b.v * q.w + (noise(along * 1.6, b.wobble, seed) - 0.5) * 3.2
        const x = q.x + q.nx * v
        const y = q.y + q.ny * v
        if (open) ctx.lineTo(x, y)
        if (next !== level) {
          if (open) ctx.stroke()
          open = next > 0
          level = next
          if (open) {
            ctx.globalAlpha = 0.25 + next * 0.1875
            ctx.lineWidth = Math.max(0.5, ((q.w * 2) / count) * 2.3)
            ctx.beginPath()
            ctx.moveTo(x, y)
          }
        }
      }
      if (open) ctx.stroke()
    })
    ctx.globalAlpha = 1
    done = end
  }
  return { drawTo }
}

/** Droplets thrown out from a point, flattened like spray on a table. */
export function splatter(ctx, { x, y, reach, count = 26, seed = 3 }) {
  ctx.fillStyle = INK
  for (let i = 0; i < count; i++) {
    const angle = hash(i, 1, seed) * Math.PI * 2
    const far = 0.35 + 0.65 * hash(i, 2, seed)
    const r = (1 + 6 * Math.pow(hash(i, 3, seed), 4)) * (1.25 - far * 0.6)
    ctx.beginPath()
    ctx.ellipse(
      x + Math.cos(angle) * reach * far,
      y + Math.sin(angle) * reach * far * 0.42,
      r * (1 + far * 0.5), r, angle, 0, Math.PI * 2
    )
    ctx.fill()
  }
}
