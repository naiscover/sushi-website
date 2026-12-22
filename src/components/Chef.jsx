import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import InkText from './InkText'
import { img, reducedMotion } from '../lib/util'
import { t } from '../lib/lang'

const FACTS = [
  [['Training', '修業'], ['Nine lives, six of them spent on rice.', '九つの命のうち、六つをシャリに捧げました。']],
  [['Signature', '得意'], ['Octopus. The octopus disagrees.', '蛸。蛸のほうは納得していません。']],
  [['Awards', '受賞'], ['One star. We painted it on ourselves.', '一つ星。自分たちで描きました。']],
  [['Suppliers', '仕入れ'], ['Fresh fish every morning. Nobody has seen a receipt.', '毎朝、新鮮な魚が届きます。領収書は誰も見たことがありません。']],
  [['Weakness', '弱点'], ['Pushes the soy sauce off the counter while looking right at you.', '目を合わせたまま、醤油差しを台から落とします。']]
]

export default function Chef() {
  const root = useRef(null)
  const fish = useRef(null)

  // the fish drift past while the chef is on screen
  useEffect(() => {
    if (reducedMotion()) return
    const drift = gsap.fromTo(fish.current, { x: -10, y: 8, rotate: -1.5 }, { x: 12, y: -12, rotate: 1.5, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1, paused: true })
    const io = new IntersectionObserver(([e]) => drift.paused(!e.isIntersecting))
    io.observe(root.current)
    return () => {
      io.disconnect()
      drift.kill()
    }
  }, [])

  return (
    <section className="chef" id="chef" ref={root}>
      <div className="chef-portrait">
        <img src={img('chef')} loading="lazy" width="1100" height="1105"
          alt={t('Chef Nekoyama, a cat in a flowered kimono, holds a ladle in one paw and pins down a furious octopus with the other', '花柄の着物を着た猫の大将、猫山。片手に柄杓を持ち、もう片方の手で怒った蛸を押さえている')} />
        <img ref={fish} className="chef-fish" src={img('chef-fish')} alt="" loading="lazy" />
      </div>
      <div>
        <InkText className="section-title" lines={[t('Meet the chef', '大将のご紹介')]} lang={t('en', 'ja')} />
        <p className="mhm">{t('(real chef mhm)', '（本物の大将です、ええ）')}</p>
        <h3>{t('Chef Nekoyama', '猫山 大将')}</h3>
        <dl className="rules">
          {FACTS.map(([name, text]) => <div key={name[0]}><dt>{t(...name)}</dt><dd>{t(...text)}</dd></div>)}
        </dl>
        <p className="confession">
          {t('Fine. Nekoyama is a cat from an 1840s print by Utagawa Kuniyoshi, and this whole restaurant is a demo.', '白状します。猫山は歌川国芳が1840年代に描いた猫で、この店はまるごとデモです。')}
        </p>
      </div>
    </section>
  )
}
