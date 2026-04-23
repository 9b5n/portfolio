import { useState, useCallback } from 'react';
import { useLenis } from './hooks/useLenis';
import Preloader from './components/Preloader';
import CustomCursor from './components/CustomCursor';
import ScrollProgress from './components/ScrollProgress';
import Hero from './components/Hero';
import About from './components/About';
import Work from './components/Work';
import Skills from './components/Skills';
import Contact from './components/Contact';

export default function App() {
  const [loaded, setLoaded] = useState(false);
  useLenis();

  const handlePreloaderComplete = useCallback(() => {
    setLoaded(true);
  }, []);

  return (
    <>
      {!loaded && <Preloader onComplete={handlePreloaderComplete} />}
      <CustomCursor />
      <ScrollProgress />
      <main style={{
        opacity: loaded ? 1 : 0,
        transition: 'opacity 0.5s ease',
      }}>
        <Hero />
        <About />
        <Work />
        <Skills />
        <Contact />
        <footer className="footer">
          <p>© 2026 Ahtisham · Crafted with passion</p>
        </footer>
      </main>
    </>
  );
}
