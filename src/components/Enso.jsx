import { useRef } from 'react'
import Brush from './Brush'
import { circle } from '../lib/strokes'

/** Link, or submit button without an href, inside a hand-painted circle. It is repainted on hover. */
export default function Enso({ href, children, className = '', delay = 0 }) {
  const brush = useRef(null)
  const Tag = href ? 'a' : 'button'
  return (
    <Tag className={`enso ${className}`} {...(href ? { href } : { type: 'submit' })}
      onPointerEnter={e => e.pointerType === 'mouse' && brush.current.paint({ delay: 0, duration: 0.8 })}>
      <Brush ref={brush} make={circle} duration={1.1} delay={delay} />
      <span>{children}</span>
    </Tag>
  )
}
