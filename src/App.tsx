import { useEffect, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Services } from './components/Services';
import { Materials } from './components/Materials';
import { CraftSection } from './components/CraftSection';
import { Amenities } from './components/Amenities';
import { EditorialGallery } from './components/EditorialGallery';
import { SocialProof } from './components/SocialProof';
import { Neighborhood } from './components/Neighborhood';
import { Contact } from './components/Contact';
import { Preloader } from './components/Preloader';
import { CustomCursor } from './components/CustomCursor';
import { FilmGrain } from './components/FilmGrain';
import { MobileCTA } from './components/MobileCTA';

gsap.registerPlugin(ScrollTrigger);

function App() {
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  // Handle progress updates from Hero
  const handleProgress = (pct: number) => {
    setLoadingProgress(pct);
    if (pct >= 100) {
      setIsLoaded(true);
    }
  };

  // Initialize Lenis smooth scroll — desktop only (skip on touch/mobile)
  useEffect(() => {
    const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;
    if (isTouchDevice) return; // Native scroll on mobile

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 2,
    });

    // Sync Lenis scroll events with GSAP ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update);

    // Hook Lenis RAF into GSAP ticker so both run on the same frame
    const tickerCallback = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.destroy();
      gsap.ticker.remove(tickerCallback);
    };
  }, []);

  return (
    <div className="min-h-screen bg-cream text-ink select-none font-sans">
      {/* Custom dual-ring cursor — desktop only, touch devices fall back to native */}
      <CustomCursor />

      {/* Film-grain texture overlay — fixed, pointer-events:none, z-index 9998 */}
      <FilmGrain />

      {/* Full-screen preloader — sits above everything */}
      <Preloader progress={loadingProgress} isLoaded={isLoaded} />

      {/* Navigation */}
      <Navbar />

      {/* Main Content Sections */}
      <main>
        <Hero onProgress={handleProgress} />
        <Services />
        <Materials />
        <CraftSection />
        <Amenities />
        <EditorialGallery />
        <SocialProof />
        <Neighborhood />
        <Contact />
      </main>

      {/* Persistent mobile enquiry bar — fixed bottom, hidden on desktop */}
      <MobileCTA />
    </div>
  );
}

export default App;
