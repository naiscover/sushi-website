import Brush from './Brush'
import Enso from './Enso'
import InkText from './InkText'
import { img } from '../lib/util'

const line = (w, h) => ({
  size: h * 0.55,
  dry: 0.95,
  seed: 47,
  rag: 0.08,
  path: t => [w * (0.02 + 0.96 * t), h * (0.5 + 0.08 * Math.sin(t * 4))],
  width: t => 1 - 0.55 * t
})

export default function Visit() {
  return (
    <section className="visit" id="visit">
      <img className="visit-ink" src={img('ink-a')} alt="" loading="lazy" />
      <InkText className="visit-title tate" lines={['お待ちして', 'おります。']} label="We look forward to seeing you." />
      <div className="visit-info">
        <dl>
          <div><dt>Lunch</dt><dd>Ten pieces, ¥8,800<br />12:00 to 14:00</dd></div>
          <div><dt>Dinner</dt><dd>Sixteen pieces, ¥18,000<br />Seatings at 17:30 and 20:00</dd></div>
          <div><dt>Closed</dt><dd>Sundays and Mondays</dd></div>
          <div><dt>Find us</dt><dd>1-2-3 Example, Chuo-ku<br />Tokyo</dd></div>
        </dl>
        <div className="visit-reserve">
          <Enso href="reserve.html">Reserve <br />a seat</Enso>
          <a className="call" href="tel:+81300000000">
            <span>Or call us</span>
            <strong>03-0000-0000</strong>
          </a>
        </div>
      </div>
      <footer>
        <Brush make={line} className="foot-stroke" duration={1.6} />
        <p>一筆 Hitofude</p>
        <a href="#top">Back to top</a>
      </footer>
    </section>
  )
}
