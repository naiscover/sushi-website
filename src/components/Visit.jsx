import Brush from './Brush'
import Enso from './Enso'
import Demo from './Demo'
import InkMap from './InkMap'
import InkText from './InkText'
import { t } from '../lib/lang'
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
      <InkText className="visit-title tate" lines={['お待ちして', 'おります。']} label={t('We look forward to seeing you.', 'お待ちしております。')} />
      <div className="visit-info">
        <dl>
          <div><dt>{t('Lunch', '昼')}</dt><dd>{t('Ten pieces, ¥8,800', '十貫 ¥8,800')}<br />{t('12:00 to 14:00', '12:00〜14:00')}</dd></div>
          <div><dt>{t('Dinner', '夜')}</dt><dd>{t('Sixteen pieces, ¥18,000', '十六貫 ¥18,000')}<br />{t('Seatings at 17:30 and 20:00', '17:30と20:00の二部制')}</dd></div>
          <div><dt>{t('Closed', '定休日')}</dt><dd>{t('Sundays and Mondays', '日曜・月曜')}</dd></div>
          <div><dt>{t('Find us', '所在地')}</dt><dd>{t(<>1-2-3 Example, Chuo-ku<br />Tokyo</>, '東京都中央区見本1-2-3')}</dd></div>
        </dl>
        <div className="visit-reserve">
          <Enso href="reserve.html">{t(<>Reserve <br />a seat</>, 'ご予約')}</Enso>
          <a className="call" href="tel:+81300000000">
            <span>{t('Or call us', 'お電話でも承ります')}</span>
            <strong>03-0000-0000</strong>
          </a>
        </div>
      </div>
      <div className="way">
        <InkMap />
        <div>
          <h3>{t('Getting here', '道順')}</h3>
          <p>{t('Five minutes on foot from Tsukishima Station. Take exit 6, follow the main street to the river and turn right. We’re the door with the white curtain.', '月島駅から歩いて五分。6番出口を出て大通りを川まで進み、右へ。白い暖簾が目印です。')}</p>
          {/* the counter’s address is made up, so this leads to the real station */}
          <a className="text-link" href="https://www.google.com/maps/dir/?api=1&destination=Tsukishima+Station+Tokyo" target="_blank" rel="noreferrer">{t('Directions to the station', '駅までの経路')}</a>
        </div>
      </div>
      <footer>
        <Brush make={line} className="foot-stroke" duration={1.6} />
        <p>一筆 Hitofude</p>
        <a className="top-link" href="#top">{t('Back to top', '上へ戻る')}</a>
        <Demo />
      </footer>
    </section>
  )
}
