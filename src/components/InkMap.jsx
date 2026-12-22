import Brush from './Brush'
import { t } from '../lib/lang'
import { circle } from '../lib/strokes'

// Everything is placed in percent of the map, north up. The walk is one stroke
// from the station, along the main street, then up beside the river.
const STATION = [84, 73], CORNER = [43, 76], COUNTER = [40, 33]

const line = (from, to, options) => (w, h) => ({
  size: Math.max(5, w * 0.011),
  dry: 0.55,
  rag: 0.02,
  path: t => [
    (w * (from[0] + (to[0] - from[0]) * t)) / 100,
    (h * (from[1] + (to[1] - from[1]) * t + 0.8 * Math.sin(t * 6))) / 100
  ],
  ...options
})

const river = (w, h) => ({
  size: w * 0.17,
  dry: 0.5,
  seed: 11,
  rag: 0.04,
  path: t => [w * (0.13 + 0.05 * t + 0.025 * Math.sin(t * 5)), h * (0.02 + 0.96 * t)]
})

const walk = (w, h) => {
  const along = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k)
  const before = along(CORNER, STATION, 0.12), after = along(CORNER, COUNTER, 0.12)
  const stop = along(COUNTER, CORNER, 0.24)
  return {
    size: Math.max(10, w * 0.021),
    dry: 0.38,
    seed: 29,
    rag: 0.012,
    path: t => {
      let p
      if (t < 0.52) p = along(STATION, before, t / 0.52)
      else if (t < 0.62) {
        const k = (t - 0.52) / 0.1
        p = along(along(before, CORNER, k), along(CORNER, after, k), k)
      } else p = along(after, stop, (t - 0.62) / 0.38)
      return [(p[0] * w) / 100, (p[1] * h) / 100]
    }
  }
}

const STREETS = [
  line([30, 77], [99, 72], { seed: 5 }),
  line([39, 6], [44, 97], { seed: 8 }),
  line([70, 10], [72, 96], { seed: 13 }),
  line([31, 34], [97, 30], { seed: 19 })
]

const at = ([left, top]) => ({ left: `${left}%`, top: `${top}%` })

export default function InkMap() {
  return (
    <div className="map" role="img" aria-label={t('Map of the walk: from Tsukishima Station west along the main street, then right beside the Sumida River to the counter.', '道順の地図。月島駅から大通りを西へ進み、隅田川沿いを右に曲がると店に着く。')}>
      <Brush make={river} className="map-river" duration={1.4} />
      {STREETS.map((make, i) => <Brush key={i} make={make} className="map-street" duration={0.8} delay={0.3 + i * 0.12} />)}
      <Brush make={walk} duration={1.6} delay={1} />
      <span className="map-station" style={at(STATION)} />
      <span className="map-counter" style={at(COUNTER)}><Brush make={circle} duration={0.8} delay={2.3} /><b lang="ja">一筆</b></span>
      <span className="map-label" style={at([49, 18])}>{t('Hitofude', '当店')}</span>
      <span className="map-label end" style={{ top: '82%' }}>{t(<>Tsukishima<br />Station</>, '月島駅')}</span>
      <span className="map-label upright" style={at([12, 30])}>{t('Sumida River', '隅田川')}</span>
    </div>
  )
}
