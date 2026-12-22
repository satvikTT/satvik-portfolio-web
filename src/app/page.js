import GlassSidebar from '../components/GlassSidebar'
import Intro from '../components/Intro'
import Work from '../components/Work'
import Skills from '../components/Skills'
import Experience from '../components/Experience'
import Education from '../components/Education'
import Credentials from '../components/Credentials'
import Contact from '../components/Contact'

export default function Home() {
  return (
    <>
      <a className="skip" href="#projects">
        Skip introduction
      </a>
      <GlassSidebar />
      <main>
        <Intro />
        <Work />
        <Skills />
        <Experience />
        <Education />
        <Credentials />
        <Contact />
      </main>
    </>
  )
}
