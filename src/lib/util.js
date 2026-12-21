export const INK = '#0c0c0e'
export const img = name => `${import.meta.env.BASE_URL}img/${name}.webp`
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches
