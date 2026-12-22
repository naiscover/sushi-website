import { createRoot } from 'react-dom/client'
import '@fontsource/yuji-boku'
import '@fontsource/yuji-syuku'
import './styles.css'
import './reserve.css'
import Page from './components/Page'
import Reserve from './components/Reserve'
import { useLang } from './lib/lang'

function Root() {
  useLang(['Reserve a seat | 一筆 Hitofude', 'ご予約 | 一筆'])
  return <Page><Reserve /></Page>
}
createRoot(document.getElementById('root')).render(<Root />)
