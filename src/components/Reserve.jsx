import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import Board, { Hung } from './Board'
import Brush from './Brush'
import Enso from './Enso'
import InkText from './InkText'
import Nav from './Nav'
import { reducedMotion } from '../lib/util'
import { circle, pole } from '../lib/strokes'
import { DEMO, PHONE, SEATINGS, check, isClosed, longDay, monthOf, seats, sendBooking, todayInTokyo, yen } from '../lib/booking'

const KANJI = ['一', '二', '三', '四', '五', '六']
const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const MONTHS = 3
const TEL = 'tel:+81300000000'

const counter = (w, h) => ({
  size: h * 0.72,
  dry: 0.42,
  seed: 11,
  rag: 0.03,
  path: t => [w * (0.01 + 0.98 * t), h * (0.5 + 0.03 * Math.sin(t * 7))]
})

function Problem({ id, text }) {
  return <p className="problem" id={`${id}-problem`} role="alert">{text}</p>
}

/** The counter from above. Taking the third seat inks the first three. */
function Seats({ value, onChange }) {
  const [over, setOver] = useState(0)
  return (
    <fieldset className="step">
      <legend>Guests</legend>
      <Brush make={counter} className="counter" duration={1.2} delay={0.4} />
      <div className="seats" onPointerLeave={() => setOver(0)}>
        {KANJI.map((k, i) => (
          <label key={k} className={`seat ${i < value ? 'taken' : ''} ${i < over ? 'over' : ''}`}
            onPointerEnter={e => e.pointerType === 'mouse' && setOver(i + 1)}>
            <input type="radio" name="guests" value={i + 1} checked={value === i + 1} onChange={() => onChange(i + 1)} aria-label={seats(i + 1)} />
            <Brush make={circle} duration={0.7} delay={0.8 + i * 0.09} />
            <span lang="ja" aria-hidden="true">{k}</span>
          </label>
        ))}
      </div>
      <p className="aside">{seats(value)}. For more than six, call <a href={TEL}>{PHONE}</a>.</p>
    </fieldset>
  )
}

function Calendar({ value, onChange, problem }) {
  const [today] = useState(todayInTokyo)
  const [offset, setOffset] = useState(() => {
    if (!value) return 0
    const [y, m] = today.split('-'), [vy, vm] = value.split('-')
    return (vy - y) * 12 + (vm - m)
  })
  const month = monthOf(today, offset)
  return (
    <fieldset className="step" id="day" tabIndex={-1} aria-describedby="day-problem">
      <legend>Day</legend>
      <div className="month">
        <button type="button" onClick={() => setOffset(offset - 1)} disabled={offset === 0} aria-label="Previous month">←</button>
        <p aria-live="polite">{month.name}</p>
        <button type="button" onClick={() => setOffset(offset + 1)} disabled={offset === MONTHS - 1} aria-label="Next month">→</button>
      </div>
      <div className="days">
        {WEEK.map(d => <span key={d} className="weekday" aria-hidden="true">{d}</span>)}
        {month.days.map((iso, i) => (
          <button type="button" key={iso} className="day" style={i ? undefined : { gridColumnStart: month.blanks + 1 }}
            disabled={iso <= today || isClosed(iso)} aria-pressed={iso === value} aria-label={longDay(iso)} onClick={() => onChange(iso)}>
            {iso === value && <Brush make={circle} duration={0.6} />}
            <span>{i + 1}</span>
          </button>
        ))}
      </div>
      <p className="aside">Closed Sundays and Mondays. For today, call <a href={TEL}>{PHONE}</a>.</p>
      <Problem id="day" text={problem} />
    </fieldset>
  )
}

function Times({ value, onChange, problem }) {
  const chosen = SEATINGS.find(s => s.id === value)
  return (
    <fieldset className="step" id="time" tabIndex={-1} aria-describedby="time-problem">
      <legend>Time</legend>
      <div className="times">
        <Brush make={pole} className="pole" duration={0.9} />
        <ul>
          {SEATINGS.map((s, i) => (
            <Board key={s.id} ja={s.ja} en={s.id} small={s.name} index={i} active={s.id === value} onPick={() => onChange(s.id)}
              label={`${s.name} at ${s.id}, ${s.pieces.toLowerCase()}, ${yen(s.price)} each`} />
          ))}
        </ul>
      </div>
      <p className="aside" aria-live="polite">{chosen ? `${chosen.pieces}, ${yen(chosen.price)} each.` : 'Lunch is ten pieces. Dinner is sixteen.'}</p>
      <Problem id="time" text={problem} />
    </fieldset>
  )
}

function Field({ id, label, problem, as: Tag = 'input', ...rest }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <Tag id={id} name={id} aria-invalid={!!problem} aria-describedby={`${id}-problem`} {...rest} />
      <Problem id={id} text={problem} />
    </div>
  )
}

/** The board that carries your booking. It fills in as you choose. */
function Ticket({ booking, done }) {
  const { guests, day, time } = booking
  const hung = useRef(null)
  const first = useRef(true)
  const seating = SEATINGS.find(s => s.id === time)
  useEffect(() => {
    if (first.current) first.current = false
    else hung.current.swing(guests % 2 ? 4 : -4)
  }, [guests, day, time, done])
  return (
    <div className="ticket-hang">
      <Brush make={pole} className="pole" duration={0.8} />
      <Hung ref={hung} drop={84}>
        <div className={`ticket ${done ? 'inked' : ''}`}>
          <span className="ja" lang="ja" aria-hidden="true">ご予約</span>
          <dl aria-label="Your booking">
            <div><dt>Guests</dt><dd>{guests}</dd></div>
            <div><dt>Day</dt><dd>{day ? longDay(day) : '–'}</dd></div>
            <div><dt>Time</dt><dd>{seating ? `${seating.id}, ${seating.name.toLowerCase()}` : '–'}</dd></div>
            <div><dt>Total</dt><dd>{seating ? yen(seating.price * guests) : '–'}</dd></div>
          </dl>
        </div>
      </Hung>
    </div>
  )
}

function Thanks({ booking, onChange }) {
  const el = useRef(null)
  useEffect(() => {
    el.current.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [])
  return (
    <div className="thanks" ref={el} tabIndex={-1}>
      <InkText as="h1" play="now" className="thanks-title tate" lines={['お待ちして', 'おります。']} label="We look forward to seeing you." />
      <div>
        <p>Thank you, {booking.name.trim()}. We have your request for {longDay(booking.day)} at {booking.time}, and we’ll call you to confirm.</p>
        {DEMO && <p className="demo">This is a demo site, so no booking was made.</p>}
        <button type="button" className="text-link" onClick={onChange}>Change something</button>
      </div>
    </div>
  )
}

export default function Reserve() {
  const [booking, setBooking] = useState({ guests: 2, day: '', time: '', name: '', phone: '', avoid: '', trap: '' })
  const [problems, setProblems] = useState({})
  const [status, setStatus] = useState('open') // open, sending, failed, done
  const root = useRef(null)
  const sent = useRef(false)
  const done = status === 'done'

  const set = (key, value) => {
    setBooking(b => ({ ...b, [key]: value }))
    setProblems(p => ({ ...p, [key]: undefined }))
  }
  const typed = key => ({ value: booking[key], onChange: e => set(key, e.target.value), problem: problems[key] })

  const submit = async e => {
    e.preventDefault()
    if (status === 'sending') return
    const found = check(booking)
    setProblems(found)
    const [firstBad] = Object.keys(found)
    if (firstBad) {
      const el = document.getElementById(firstBad)
      el.focus({ preventScroll: true })
      el.scrollIntoView({ block: 'center', behavior: reducedMotion() ? 'auto' : 'smooth' })
      return
    }
    setStatus('sending')
    try {
      await sendBooking(booking, sent.current)
      sent.current = true
      setStatus('done')
    } catch (err) {
      console.error(err)
      setStatus('failed')
    }
  }

  // the page is set out like the counter: steps surface, boards are hung up
  useEffect(() => {
    if (reducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.from('.nav, .step', { opacity: 0, y: 16, filter: 'blur(8px)', duration: 0.8, stagger: 0.12, delay: 0.25, ease: 'power2.out', clearProps: 'all' })
      gsap.from('.ticket-hang .hung', { y: -60, opacity: 0, duration: 0.5, delay: 0.6, ease: 'power2.out' })
      gsap.from('.ticket-hang .hung', { rotate: 11, duration: 3, delay: 0.6, ease: 'elastic.out(1.1, 0.2)' })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <div className="reserve" ref={root}>
      <header><Nav home="./" /></header>
      <main>
        <form className="reserve-grid" onSubmit={submit} noValidate>
          {done ? <Thanks booking={booking} onChange={() => setStatus('open')} /> : (
            <div className="steps">
              <InkText as="h1" play="now" delay={0.2} className="section-title" lines={['Reserve a seat']} lang="en" />
              <Seats value={booking.guests} onChange={v => set('guests', v)} />
              <Calendar value={booking.day} onChange={v => set('day', v)} problem={problems.day} />
              <Times value={booking.time} onChange={v => set('time', v)} problem={problems.time} />
              <fieldset className="step">
                <legend>About you</legend>
                <div className="fields">
                  <Field id="name" label="Name" autoComplete="name" required {...typed('name')} />
                  <Field id="phone" label="Phone" type="tel" autoComplete="tel" required {...typed('phone')} />
                  <Field id="avoid" label="Anything you can’t eat? (optional)" as="textarea" rows={2} {...typed('avoid')} />
                  <input className="trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={booking.trap} onChange={e => set('trap', e.target.value)} />
                </div>
              </fieldset>
            </div>
          )}
          <aside className="reserve-side">
            <Ticket booking={booking} done={done} />
            {!done && <Enso delay={0.9}>{status === 'sending' ? 'Sending' : 'Reserve'}</Enso>}
            <p className="problem" role="alert">{status === 'failed' && `That didn’t go through. Try again, or call ${PHONE}.`}</p>
          </aside>
        </form>
      </main>
    </div>
  )
}
