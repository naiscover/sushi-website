import { useRef } from 'react'
import { Hung } from './Board'
import { SEASON } from '../lib/season'
import { todayInTokyo } from '../lib/booking'
import { t } from '../lib/lang'

/** One more board, repainted every month. */
export default function Season() {
  const hung = useRef(null)
  const fish = SEASON[todayInTokyo().split('-')[1] - 1]
  return (
    <div className="season" onPointerEnter={e => e.pointerType === 'mouse' && hung.current.swing(-5)}>
      <Hung ref={hung} drop={70}>
        <div className="ticket season-board"><span lang="ja">{fish.ja}</span></div>
      </Hung>
      <div>
        <p className="what">{t('This month only', '今月だけ')}</p>
        <h3>{fish.name}</h3>
        <p className="what">{t(...fish.what)}</p>
        <p className="note">{t(...fish.note)}</p>
      </div>
    </div>
  )
}
