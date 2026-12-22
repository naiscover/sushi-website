import { createRoot } from 'react-dom/client'
import '@fontsource/yuji-boku'
import '@fontsource/yuji-syuku'
import './styles.css'
import App from './App.jsx'
import { useLang } from './lib/lang'

function Root() {
  useLang(['一筆 Hitofude | Sushi counter', '一筆 | 鮨カウンター'])
  return <App />
}
createRoot(document.getElementById('root')).render(<Root />)
