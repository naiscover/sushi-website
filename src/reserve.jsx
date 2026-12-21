import { createRoot } from 'react-dom/client'
import '@fontsource/yuji-boku'
import '@fontsource/yuji-syuku'
import './styles.css'
import './reserve.css'
import Page from './components/Page'
import Reserve from './components/Reserve'

createRoot(document.getElementById('root')).render(<Page><Reserve /></Page>)
