import { switchLang, t } from '../lib/lang'

/** `home` is the path to the front page, empty when already on it. */
export default function Nav({ home = '', here = '', className = '' }) {
  return (
    <nav className={`nav ${className}`} aria-label={t('Main', 'メイン')}>
      <a className="brand" href={home || '#top'} aria-label={t('Hitofude, home', '一筆、トップへ')}>
        <span lang="ja" aria-hidden="true">一筆</span>
        <span>Hitofude</span>
      </a>
      <ul>
        <li><a href={`${home}#menu`}>{t('Menu', 'お品書き')}</a></li>
        <li><a href={`${home}#omakase`}>{t('Omakase', 'おまかせ')}</a></li>
        <li><a href={`${home}#visit`}>{t('Visit', '店舗')}</a></li>
        <li><button type="button" className="nav-lang" lang={t('ja', 'en')} onClick={switchLang} aria-label={t('日本語で表示', 'Show in English')}>{t('日本語', 'EN')}</button></li>
        <li><a className="nav-reserve" href="reserve.html" aria-current={here === 'reserve' ? 'page' : undefined}>{t('Reserve', '予約')}</a></li>
      </ul>
    </nav>
  )
}
