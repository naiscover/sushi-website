import Demo from './Demo'
import Enso from './Enso'
import InkText from './InkText'
import Nav from './Nav'
import { img } from '../lib/util'
import { t } from '../lib/lang'

export default function NotFound() {
  return (
    <div className="lost">
      <Nav home="./" />
      <img src={img('ink-a')} alt="" />
      <main>
        <InkText as="h1" play="now" delay={0.2} className="section-title" lines={t(['We spilled', 'the ink'], ['墨を', 'こぼしました'])} lang={t('en', 'ja')} label={t('We spilled the ink', '墨をこぼしました')} />
        <p>{t('There was a page here, or maybe there never was. The chef knocked it off the counter.', 'ここにページがあったのか、なかったのか。大将が台から落としてしまいました。')}</p>
        <Enso href="./" delay={0.8}>{t(<>Back to <br />the counter</>, <>カウンター<br />へ戻る</>)}</Enso>
      </main>
      <Demo />
    </div>
  )
}
