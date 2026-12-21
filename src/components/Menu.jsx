import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import Board from './Board'
import Brush from './Brush'
import InkText from './InkText'
import { img, reducedMotion } from '../lib/util'
import { pole } from '../lib/strokes'

const ITEMS = [
  { id: 'akami', ja: '赤身', name: 'Akami', what: 'Lean bluefin tuna', note: 'Deep, clean, a little like iron. Brushed once with soy.', price: '¥600' },
  { id: 'chutoro', ja: '中とろ', name: 'Chutoro', what: 'Medium fatty tuna', note: 'The cut between lean and belly. It softens as you lift it.', price: '¥900' },
  { id: 'otoro', ja: '大とろ', name: 'Otoro', what: 'Fatty tuna belly', note: 'Marbled pink and cut thick. Gone almost before you chew.', price: '¥1,200' },
  { id: 'sake', ja: '鮭', name: 'Sake', what: 'Salmon', note: 'Sweet and full, sliced long so it drapes over the rice.', price: '¥500' },
  { id: 'aji', ja: '鯵', name: 'Aji', what: 'Horse mackerel', note: 'Bright silver skin, grated ginger, spring onion.', price: '¥550' },
  { id: 'ika', ja: '烏賊', name: 'Ika', what: 'Squid', note: 'Glassy and cool, with a gentle bite. Good with a little salt.', price: '¥450' },
  { id: 'tako', ja: '蛸', name: 'Tako', what: 'Octopus', note: 'Simmered slowly until tender, then sliced on the slant.', price: '¥500' },
  { id: 'ebi', ja: '海老', name: 'Ebi', what: 'Sweet prawn', note: 'Two to a piece, served raw with the tails left on.', price: '¥600' },
  { id: 'unagi', ja: '鰻', name: 'Unagi', what: 'Grilled eel', note: 'Charred over coals and glazed with sweet soy.', price: '¥800' },
  { id: 'zuke', ja: '漬け', name: 'Zuke', what: 'Soy-cured tuna', note: 'Rested in soy and mirin, held with a belt of nori.', price: '¥700' },
  { id: 'maki', ja: '海老巻', name: 'Ebi maki', what: 'Prawn and cucumber roll', note: 'Rolled last, so the nori is still crisp in your hand.', price: '¥800' },
  { id: 'tekkadon', ja: '鉄火丼', name: 'Tekkadon', what: 'Tuna over rice', note: 'A whole bowl of lean tuna on warm rice, with shiso.', price: '¥2,400' }
]

const seat = (w, h) => ({
  size: h * 0.6,
  dry: 0.78,
  seed: 31,
  rag: 0.07,
  path: t => [w * (0.03 + 0.94 * t), h * (0.56 - 0.12 * t + 0.05 * Math.sin(t * 5))],
  width: t => 0.8 + 0.25 * Math.exp(-Math.pow((t - 0.08) / 0.12, 2)) - 0.25 * t
})
export default function Menu() {
  const [active, setActive] = useState(0)
  const rail = useRef(null)
  const stage = useRef(null)
  const brush = useRef(null)
  const first = useRef(true)
  const item = ITEMS[active]

  const pick = i => {
    setActive(i)
    // on narrow screens the row scrolls, so bring the chosen board to the middle
    const board = rail.current.querySelectorAll('li')[i]
    rail.current.scrollTo({ left: board.offsetLeft - (rail.current.clientWidth - board.offsetWidth) / 2, behavior: reducedMotion() ? 'auto' : 'smooth' })
  }

  // the boards are hung up as the section arrives, and settle one by one
  useEffect(() => {
    if (reducedMotion()) return
    const boards = rail.current.querySelectorAll('.hung')
    gsap.set(boards, { rotate: i => (i % 2 ? 1 : -1) * (12 + (i % 4) * 4), y: -40, opacity: 0 })
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      gsap.to(boards, { y: 0, opacity: 1, duration: 0.45, stagger: 0.06, ease: 'power2.out' })
      gsap.to(boards, { rotate: 0, duration: 3, stagger: 0.06, ease: 'elastic.out(1.1, 0.2)' })
    }, { threshold: 0.3 })
    io.observe(rail.current)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    brush.current.paint({ duration: 0.75, delay: 0 })
    if (reducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.fromTo('.menu-piece.on', { y: -70, rotate: -5, opacity: 0, filter: 'blur(10px)' },
        { y: 0, rotate: 0, opacity: 1, filter: 'blur(0px)', duration: 0.65, delay: 0.12, ease: 'back.out(1.5)', clearProps: 'all' })
      gsap.fromTo('.menu-detail > *', { opacity: 0, filter: 'blur(8px)' },
        { opacity: 1, filter: 'blur(0px)', duration: 0.5, stagger: 0.06, clearProps: 'all' })
    }, stage)
    return () => ctx.revert()
  }, [active])

  return (
    <section className="menu" id="menu">
      <div className="menu-head">
        <InkText className="section-title" lines={['Menu']} lang="en" />
        <p>Pick a board to see the piece.</p>
      </div>

      <div className="rail" ref={rail}>
        <div className="rail-in">
          <Brush make={pole} className="pole" duration={1} />
          <ul>
            {ITEMS.map((it, i) => (
              <Board key={it.id} ja={it.ja} en={it.name} small={it.price} label={`${it.name}, ${it.what.toLowerCase()}, ${it.price}`}
                index={i} active={i === active} onPick={() => pick(i)} />
            ))}
          </ul>
        </div>
      </div>

      <div className="menu-stage" ref={stage}>
        <div className="menu-plate">
          <Brush ref={brush} make={seat} className="menu-stroke" />
          {ITEMS.map((it, i) => (
            <img key={it.id} src={img(it.id)} alt={i === active ? `${it.name}, ${it.what.toLowerCase()}` : ''}
              className={`menu-piece piece-${it.id} ${i === active ? 'on' : ''}`} />
          ))}
        </div>
        <div className="menu-detail" aria-live="polite">
          <h3>{item.name}</h3>
          <p className="what">{item.what}</p>
          <p className="note">{item.note}</p>
          <p className="price">{item.price}</p>
        </div>
      </div>
    </section>
  )
}
