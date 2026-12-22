import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import Brush from './Brush'
import InkText from './InkText'
import InkScene from './InkScene'
import Enso from './Enso'
import Nav from './Nav'
import { t } from '../lib/lang'
import { splatter } from '../lib/brush'
import { reducedMotion } from '../lib/util'

gsap.registerPlugin(useGSAP)

// The character 一, "one", doubles as the dark water under the boat. Its height and
// thickness must match --water and --thick in styles.css.
const waterY = (w, h) => h * (w <= 760 ? 0.75 : 0.78)
const water = (w, h) => ({
  size: Math.min(h * 0.11, w * 0.18),
  dry: 0.5,
  seed: 11,
  rag: 0.035,
  path: t => [w * (0.03 + 1.02 * t), waterY(w, h) + h * 0.004 * Math.sin(t * 7)],
  width: t => 0.8 + 0.2 * Math.exp(-Math.pow((t - 0.03) / 0.06, 2))
})
const spray = (ctx, w, h) => {
  splatter(ctx, { x: w * 0.05, y: waterY(w, h), reach: 130, count: 14, seed: 5 })
  splatter(ctx, { x: w * 0.5, y: waterY(w, h) + h * 0.1, reach: w * 0.2, count: 16, seed: 8 })
}

export default function Hero() {
  const root = useRef(null)
  const brush = useRef(null)
  const scene = useRef(null)

  useGSAP(() => {
    if (reducedMotion()) {
      gsap.set('.drop', { display: 'none' })
      brush.current.paint()
      return
    }
    const { clientWidth: w, clientHeight: h } = root.current
    gsap.timeline()
      // a drop of ink falls and lands
      .fromTo('.drop', { y: -60, scaleY: 1.9, scaleX: 0.8 }, { y: waterY(w, h), duration: 0.6, ease: 'power2.in' }, 0.15)
      .to('.drop', { scaleX: 5, scaleY: 0.4, opacity: 0, duration: 0.25, ease: 'power2.out' })
      // it is dragged into a line of dark water
      .add(() => brush.current.paint({ duration: 1.35, delay: 0 }), 0.72)
      // and the bay rises out of the wet ink
      .add(() => scene.current.reveal(), 1.3)
      .add(() => brush.current.redraw(), 2.1)
      .from('.hero-ui', { opacity: 0, filter: 'blur(10px)', y: 14, duration: 0.9, stagger: 0.12, ease: 'power2.out', clearProps: 'filter,transform' }, 2.0)
  }, { scope: root })

  return (
    <header className="hero" ref={root} id="top">
      <InkScene ref={scene} alt={t('Edo-period woodblock print of fishing boats off Tsukuda island: a fisherman scoops the catch beside a great square net while smoke curls from the brazier at the bow', '佃島沖の漁船を描いた江戸時代の版画。大きな四つ手網のそばで漁師が魚をすくい、舳先の篝火から煙がのぼる')} />
      <Brush ref={brush} make={water} play="manual" after={spray} className="hero-stroke" />
      <span className="drop" aria-hidden="true" />

      <Nav className="hero-ui" />

      <InkText as="h1" play="now" delay={1.1} className="hero-title tate" lines={['一筆、', '一貫。']}
        label={t('Hitofude. One stroke, one piece.', '一筆、一貫。')} />

      <p className="hero-line hero-ui">{t(<>One stroke, <br />one piece.</>, <>ひと筆ごとに、<br />ひと握り。</>)}</p>
      <Enso className="hero-enso hero-ui" href="reserve.html" delay={2.4}>{t(<>Reserve <br />a seat</>, 'ご予約')}</Enso>
    </header>
  )
}
