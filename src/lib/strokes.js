// Brush strokes used on more than one page.
export const pole = (w, h) => ({
  size: h * 0.62,
  dry: 0.3,
  seed: 17,
  rag: 0.008,
  path: t => [w * (0.004 + 0.992 * t), h * (0.5 + 0.04 * Math.sin(t * 9))]
})

export const circle = (w, h) => {
  const r = Math.min(w, h) * 0.41
  return {
    size: r * 0.24,
    dry: 0.72,
    seed: 23,
    rag: 0.05,
    path: t => {
      const a = Math.PI * (0.62 + 1.93 * t)
      const k = r * (1 - 0.05 * t)
      return [w / 2 + Math.cos(a) * k, h / 2 + Math.sin(a) * k * 0.97]
    },
    width: t => 1.05 - 0.55 * t
  }
}
