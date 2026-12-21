import InkImage from './InkImage'
import InkText from './InkText'
import { img } from '../lib/util'

export default function Omakase() {
  return (
    <section className="omakase" id="omakase">
      <div className="omakase-photos">
        <InkImage className="hands" src={img('hands')} alt="A chef pressing a sushi roll closed by hand" origin={[0.75, 0.3]} />
        <InkImage className="tray" src={img('tray')} alt="Rolls and nigiri on a black tray with chopsticks, seen from above" origin={[0.3, 0.8]} />
      </div>
      <InkText className="section-title" lines={['Leave it to us']} lang="en" />
      <p>Omakase means the order is ours to choose. Tell us what you can’t eat and we’ll write the evening around it.</p>
    </section>
  )
}
