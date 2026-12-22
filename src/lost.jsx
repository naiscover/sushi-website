import { createRoot } from 'react-dom/client'
import '@fontsource/yuji-boku'
import '@fontsource/yuji-syuku'
import './styles.css'
import Page from './components/Page'
import NotFound from './components/NotFound'
import { useLang } from './lib/lang'

function Root() {
  useLang(['Page not found | 一筆 Hitofude', 'ページが見つかりません | 一筆'])
  return <Page><NotFound /></Page>
}
createRoot(document.getElementById('root')).render(<Root />)
