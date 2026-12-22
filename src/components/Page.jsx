import { useEffect } from 'react'
import gsap from 'gsap'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { reducedMotion } from '../lib/util'
import SplashCursor from './reactbits/SplashCursor'

const INK = ['#0c0c0e']
const inkCursor = matchMedia('(hover: hover) and (pointer: fine)').matches && !reducedMotion()

/** What every page shares: smooth scrolling and ink that follows the cursor. */
export default function Page({ children }) {
  useEffect(() => {
    // sections are rendered by React, so a #link from another page is followed here
    if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView()
    if (reducedMotion()) return
    const lenis = new Lenis({ anchors: true })
    const tick = t => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
    }
  }, [])

  return (
    <>
      {inkCursor && (
        <SplashCursor theme="light" rainbow={false} colors={INK} intensity={0.55} size={0.7}
          force={0.7} swirl={5} trail={0.8} shading={0} quality="medium" intro={false} zIndex={-1} />
      )}
      {children}
    </>
  )
}
