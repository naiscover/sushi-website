import { useImperativeHandle, useRef } from 'react'
import gsap from 'gsap'
import { reducedMotion } from '../lib/util'

/** Anything hung from a string. ref.swing(angle) gives it a push. */
export function Hung({ drop = 70, style, children, ref }) {
  const el = useRef(null)
  useImperativeHandle(ref, () => ({
    swing: angle => {
      if (reducedMotion()) return
      gsap.killTweensOf(el.current, 'rotate')
      gsap.timeline()
        .to(el.current, { rotate: angle, duration: 0.18, ease: 'power2.out' })
        .to(el.current, { rotate: 0, duration: 2.4, ease: 'elastic.out(1.1, 0.22)' })
    }
  }), [])
  return (
    <div className="hung" ref={el} style={{ '--drop': `${drop}px`, ...style }}>
      <svg className="string" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M50 0 L27 100 M50 0 L73 100" vectorEffect="non-scaling-stroke" />
      </svg>
      {children}
    </div>
  )
}

/** A wooden board that can be picked. The picked one is dipped in ink. */
export default function Board({ ja, en, small, label, index, active, onPick }) {
  const hung = useRef(null)
  return (
    <li>
      <Hung ref={hung} drop={[58, 82, 66, 92, 60, 78][index % 6]} style={{ '--grain': `${-(index * 173 % 750)}px ${-(index * 91 % 460)}px` }}>
        <button type="button" className="board" aria-pressed={active} aria-label={label}
          onClick={() => { onPick(); hung.current.swing(index % 2 ? 7 : -7) }}
          onPointerEnter={e => e.pointerType === 'mouse' && hung.current.swing(Math.max(-6, Math.min(6, -(e.movementX || 3) * 0.6)))}>
          <span className="ja" lang="ja">{ja}</span>
          <span className="en">{en}</span>
          <span className="yen">{small}</span>
        </button>
      </Hung>
    </li>
  )
}
