import Page from './components/Page'
import Hero from './components/Hero'
import Menu from './components/Menu'
import Omakase from './components/Omakase'
import Visit from './components/Visit'

export default function App() {
  return (
    <Page>
      <Hero />
      <main>
        <Menu />
        <Omakase />
        <Visit />
      </main>
    </Page>
  )
}
