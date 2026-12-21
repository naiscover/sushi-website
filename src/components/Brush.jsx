import { useEffect, useImperativeHandle, useRef } from 'react'
import gsap from 'gsap'
import { createStroke } from '../lib/brush'
import { reducedMotion } from '../lib/util'

/**
 * Canvas that paints one brush stroke.
 * `make(w, h)` returns the stroke options for the current size.
 * play="view" paints when scrolled into view; play="manual" waits for ref.paint().
 */
export default function Brush({ make, play = 'view', duration = 1.2, delay = 0, className = '', ref, after }) {
  const canvasRef = useRef(null)
  const api = useRef({})
  useImperativeHandle(ref, () => ({ paint: (...a) => api.current.paint(...a), redraw: () => api.current.redraw() }), [])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const state = { p: 0 }
    let stroke, tween, w = 0, h = 0

    const setup = () => {
      w = canvas.clientWidth
      h = canvas.clientHeight
      const dpr = Math.min(2, devicePixelRatio || 1)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      stroke = w && h ? createStroke(ctx, make(w, h)) : null
    }
    const draw = () => stroke?.drawTo(state.p)
    const redraw = () => {
      setup()
      draw()
      if (state.p === 1) after?.(ctx, w, h)
    }
    api.current.redraw = redraw
    api.current.paint = (opts = {}) => {
      tween?.kill()
      state.p = 0
      setup()
      if (reducedMotion()) {
        state.p = 1
        redraw()
        return null
      }
      tween = gsap.to(state, { p: 1, duration, delay, ease: 'power2.inOut', onUpdate: draw, ...opts })
      return tween
    }

    setup()
    const ro = new ResizeObserver(() => {
      if (canvas.clientWidth !== w || canvas.clientHeight !== h) redraw()
    })
    ro.observe(canvas)

    let io
    if (play === 'view') {
      io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        api.current.paint()
      }, { threshold: 0.15 })
      io.observe(canvas)
    }
    return () => {
      tween?.kill()
      ro.disconnect()
      io?.disconnect()
    }
  }, [])

  return <canvas ref={canvasRef} className={`brush ${className}`} aria-hidden="true" />
}
