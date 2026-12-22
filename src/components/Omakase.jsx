import InkImage from './InkImage'
import InkText from './InkText'
import { t } from '../lib/lang'
import { img } from '../lib/util'

export default function Omakase() {
  return (
    <section className="omakase" id="omakase">
      <div className="omakase-photos">
        <InkImage className="hands" src={img('hands')} alt={t('A chef pressing a sushi roll closed by hand', '手で巻き寿司を締める職人')} origin={[0.75, 0.3]} />
        <InkImage className="tray" src={img('tray')} alt={t('Rolls and nigiri on a black tray with chopsticks, seen from above', '黒い盆に並んだ巻き寿司と握り、箸を上から見たところ')} origin={[0.3, 0.8]} />
      </div>
      <InkText className="section-title" lines={[t('Leave it to us', 'おまかせ')]} lang={t('en', 'ja')} />
      <p>{t('Omakase means the order is ours to choose. Tell us what you can’t eat and we’ll write the evening around it.', '何をどの順でお出しするかは、私たちにお任せください。召し上がれないものを伺い、その日の流れを組み立てます。')}</p>
    </section>
  )
}
