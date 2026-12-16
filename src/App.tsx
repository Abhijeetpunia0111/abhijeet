import TopNav from './components/TopNav';
import Hero from './sections/Hero';
import Logos from './sections/Logos';
import About from './sections/About';
import Projects from './sections/Projects';
import Footer from './sections/Footer';
import Resume from './pages/Resume';
import StubPage from './pages/StubPage';
import { useLenis } from './hooks/useLenis';

export default function App() {
  useLenis();

  // Minimal path-based routing: known pages below, everything else is the home page.
  const path = window.location.pathname.replace(/\/+$/, '');
  if (path === '/resume') return <Resume />;
  if (path === '/lab') {
    return (
      <StubPage
        title="Lab"
        description="Experiments, prototypes and half-finished ideas that don't fit a case study."
      />
    );
  }
  if (path === '/interactions') {
    return (
      <StubPage
        title="Interactions"
        description="Small motion and interaction studies, collected in one place."
      />
    );
  }

  return (
    <main>
      <TopNav />
      <Hero />
      <Logos />
      <About />
      <Projects />
      <Footer />
    </main>
  );
}
