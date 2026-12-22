import InkText from './InkText'
import { t } from '../lib/lang'
import { ALLERGY, QUESTIONS, RULES } from '../lib/info'

export function Rules() {
  return (
    <dl className="rules">
      {RULES.map(([name, text]) => <div key={name[0]}><dt>{t(...name)}</dt><dd>{t(...text)}</dd></div>)}
    </dl>
  )
}

export function Allergy() {
  return <div className="allergy">{ALLERGY.map(text => <p key={text[0]}>{t(...text)}</p>)}</div>
}

export default function Know() {
  return (
    <section className="know" id="know">
      <InkText className="section-title" lines={[t('Good to know', 'ご案内')]} lang={t('en', 'ja')} />
      <div className="know-grid">
        <div>
          <h3>{t('Booking', 'ご予約について')}</h3>
          <Rules />
        </div>
        <div id="allergies">
          <h3>{t('Raw fish and allergies', '生ものとアレルギー')}</h3>
          <Allergy />
        </div>
        <div className="questions">
          <h3>{t('Questions', 'よくある質問')}</h3>
          {QUESTIONS.map(([q, a]) => (
            <details key={q[0]}>
              <summary>{t(...q)}</summary>
              <p>{t(...a)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
