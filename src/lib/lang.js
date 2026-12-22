import { useEffect, useSyncExternalStore } from 'react'

const KEY = 'hitofude-lang'
const listeners = new Set()
let lang = 'en'
try {
  if (localStorage.getItem(KEY) === 'ja') lang = 'ja'
} catch { /* storage can be blocked; the page is then in English until switched */ }

/** The wording for the current language. Pairs from the data files are passed as t(...pair). */
export const t = (en, ja) => (lang === 'ja' ? ja : en)
export const locale = () => t('en-GB', 'ja-JP')

export function switchLang() {
  lang = t('ja', 'en')
  try {
    localStorage.setItem(KEY, lang)
  } catch { /* see above */ }
  listeners.forEach(f => f())
}

const subscribe = f => {
  listeners.add(f)
  return () => listeners.delete(f)
}

/** Used once at the root of each page, so a switch re-renders everything under it. */
export function useLang(title) {
  const now = useSyncExternalStore(subscribe, () => lang)
  useEffect(() => {
    document.documentElement.lang = now
    document.title = t(...title)
  }, [now])
}
