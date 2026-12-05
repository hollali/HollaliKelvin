import Hero from './components/Hero'
import Projects from './components/Projects'
import SelectedWork from './selected-work/page'
import Blogs from './components/Blogs'
import Newsletter from './components/Newsletter'
import ProjectScreenShowcase from './components/three/ProjectScreenShowcase'
import type { Project, Blog } from '@/types'

interface HomeClientProps {
  projects: Project[]
  blogs: Blog[]
}

export default function HomeClient({ projects, blogs }: HomeClientProps) {
  return (
    <main>
      <Hero />
      <Projects initial={projects} />
      <SelectedWork initial={projects} />
      <ProjectScreenShowcase projects={projects} />
      <Blogs initial={blogs} />
      <Newsletter />
    </main>
  )
}