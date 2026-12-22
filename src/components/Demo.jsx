import { t } from '../lib/lang'

export default function Demo() {
  return (
    <p className="demo-line">
      {t('This is a demo site. The restaurant, the prices and the chef are made up. Built by ', 'これはデモサイトです。店も、値段も、大将も架空のものです。制作：')}
      <a className="text-link" href="https://github.com/naiscover">naiscover</a>{t('.', '')}
    </p>
  )
}
