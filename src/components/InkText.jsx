import { useEffect, useId, useRef } from 'react'
import gsap from 'gsap'
import { reducedMotion } from '../lib/util'

/** New wording, as when the language changes, is inked afresh. */
export default function InkText(props) {
  return <Ink key={props.lines.join('|')} {...props} />
}

/**
 * Text that soaks into the page: each character starts as a blot of ink and
 * tightens into its strokes. Blur + alpha threshold in one SVG filter.
 */
function Ink({ lines, as: Tag = 'h2', className = '', play = 'view', delay = 0, label, lang = 'ja' }) {
  const root = useRef(null)
  const id = useId().replace(/[^a-z0-9]/gi, '')

  useEffect(() => {
    const el = root.current
    const chars = el.querySelectorAll('.ink-char')
    if (reducedMotion()) {
      gsap.set(chars, { opacity: 1 })
      return
    }
    const blur = el.querySelector('feGaussianBlur')
    const warp = el.querySelector('feDisplacementMap')
    const text = el.querySelector('.ink-lines')
    const s = { blur: 13, warp: 26 }
    const apply = () => {
      blur.setAttribute('stdDeviation', s.blur)
      warp.setAttribute('scale', s.warp)
    }
    apply()
    text.style.filter = `url(#${id})`
    const tl = gsap.timeline({ paused: true, delay, onComplete: () => { text.style.filter = '' } })
      .to(chars, { opacity: 1, duration: 0.7, stagger: 0.09, ease: 'power1.out' }, 0)
      .to(s, { blur: 0, warp: 0, duration: 1.5 + chars.length * 0.05, ease: 'power3.out', onUpdate: apply }, 0.05)
    let io
    if (play === 'view') {
      io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        tl.play()
      }, { threshold: 0.3 })
      io.observe(el)
    } else tl.play()
    return () => {
      io?.disconnect()
      tl.kill()
    }
  }, [])

  return (
    <Tag ref={root} className={`ink-text ${className}`} aria-label={label ?? lines.join('')}>
      <svg width="0" height="0" aria-hidden="true">
        <filter id={id} x="-30%" y="-30%" width="160%" height="160%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G" />
          <feGaussianBlur stdDeviation="0" />
          <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 7 -2" />
        </filter>
      </svg>
      <span className="ink-lines" aria-hidden="true" lang={lang}>
        {lines.map((line, i) => (
          <span className="ink-line" key={i}>
            {[...line].map((c, j) => <span className="ink-char" key={j}>{c}</span>)}
          </span>
        ))}
      </span>
    </Tag>
  )
}
