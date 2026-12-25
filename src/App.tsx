import TopNav from './components/TopNav';
import Hero from './sections/Hero';
import Logos from './sections/Logos';
import WorkBand from './sections/WorkBand';
import About from './sections/About';
import Projects from './sections/Projects';
import Footer from './sections/Footer';
import Work from './pages/Work';
import Resume from './pages/Resume';
import StubPage from './pages/StubPage';
import ProjectPage from './pages/ProjectPage';
import Interactions from './pages/Interactions';
import MusicDisk from './components/MusicDisk';
import { projects } from './data/projects';
import { useLenis } from './hooks/useLenis';

export default function App() {
  useLenis();

  return (
    <>
      <Page />
      <MusicDisk />
    </>
  );
}

function Page() {
  // Minimal path-based routing: known pages below, everything else is the home page.
  const path = window.location.pathname.replace(/\/+$/, '');
  if (path === '/work') return <Work />;
  if (path === '/resume') return <Resume />;
  if (path.startsWith('/projects/')) {
    const project = projects.find((item) => item.slug === path.slice('/projects/'.length));
    if (project) return <ProjectPage key={project.slug} project={project} />;
  }
  if (path === '/lab') {
    return (
      <StubPage
        title="Lab"
        description="Experiments, prototypes and half-finished ideas that don't fit a case study."
      />
    );
  }
  if (path === '/interactions') return <Interactions />;

  return (
    <main>
      <TopNav />
      <Hero />
      <WorkBand />
      <Logos />
      <About />
      <Projects />
      <Footer />
    </main>
  );
}
