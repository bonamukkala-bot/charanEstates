import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const TOTAL_FRAMES = 41;
const FRAME_DIRECTORY = '/hero-sequence/';

const formatFramePath = (index: number) => {
  const padded = String(index).padStart(6, '0');
  return `${FRAME_DIRECTORY}frame_${padded}.jpg`;
};

interface HeroProps {
  onProgress?: (pct: number) => void;
}

export const Hero: React.FC<HeroProps> = ({ onProgress }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const sequenceObjRef = useRef({ frame: 0 });
  const [imagesLoaded, setImagesLoaded] = useState(false);

  // Preload images
  useEffect(() => {
    let loadedCount = 0;
    const tempImages: HTMLImageElement[] = [];

    for (let i = 0; i < TOTAL_FRAMES; i++) {
      const img = new Image();
      img.src = formatFramePath(i);
      img.onload = () => {
        loadedCount++;
        const pct = Math.round((loadedCount / TOTAL_FRAMES) * 100);
        onProgress?.(pct);
        if (loadedCount === TOTAL_FRAMES) {
          imagesRef.current = tempImages;
          setImagesLoaded(true);
        }
      };
      img.onerror = () => {
        // Count errored frames so we don't hang at 99%
        loadedCount++;
        const pct = Math.round((loadedCount / TOTAL_FRAMES) * 100);
        onProgress?.(pct);
        if (loadedCount === TOTAL_FRAMES) {
          imagesRef.current = tempImages;
          setImagesLoaded(true);
        }
      };
      tempImages.push(img);
    }
  }, []);

  // Handle canvas drawing and GSAP scroll sequence
  useEffect(() => {
    if (!imagesLoaded || !canvasRef.current || !containerRef.current) return;

    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    if (!context) return;

    // Set canvas dimensions
    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      renderFrame(sequenceObjRef.current.frame);
    }

    function renderFrame(frameIndex: number) {
      if (!context) return;
      const img = imagesRef.current[Math.floor(frameIndex)];
      if (!img) return;

      context.clearRect(0, 0, canvas.width, canvas.height);

      // Draw image inside canvas keeping aspect ratio (similar to object-fit: cover)
      const imageRatio = img.width / img.height;
      const canvasRatio = canvas.width / canvas.height;

      let drawWidth = canvas.width;
      let drawHeight = canvas.height;
      let drawX = 0;
      let drawY = 0;

      if (canvasRatio > imageRatio) {
        // Canvas is wider than image
        drawHeight = canvas.width / imageRatio;
        drawY = (canvas.height - drawHeight) / 2;
      } else {
        // Canvas is taller than image
        drawWidth = canvas.height * imageRatio;
        drawX = (canvas.width - drawWidth) / 2;
      }

      context.drawImage(img, drawX, drawY, drawWidth, drawHeight);
    }

    // Initial sizing and frame render
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Set initial text state for Title 1 so it is fully visible on load
    gsap.set('.hero-text-1-title', { opacity: 1, y: 0, scale: 1 });

    // GSAP Timeline for hero animations
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: containerRef.current,
        start: 'top top',
        end: '+=2500', // Scroll length
        scrub: 0.5,
        pin: true,
        anticipatePin: 1,
        onUpdate: () => {
          // Force canvas update on scroll
          renderFrame(sequenceObjRef.current.frame);
        },
      },
    });

    // Animate image frames over 100 duration
    tl.to(sequenceObjRef.current, {
      frame: TOTAL_FRAMES - 1,
      ease: 'none',
      duration: 100,
    }, 0);

    // Sequence 1 & 2: Title is visible immediately on load (0%), subtitle fades in slightly later (1% to 4%)
    tl.fromTo(
      '.hero-text-1-sub',
      { opacity: 0, y: 30, scale: 0.95 },
      { opacity: 1, y: 0, scale: 1, duration: 4, ease: 'power2.out' },
      1
    );
    // Both title & subtitle fade out from 10% to 15% scroll
    tl.to(
      '.hero-text-1-title',
      { opacity: 0, y: -40, scale: 0.95, duration: 5, ease: 'power2.in' },
      10
    );
    tl.to(
      '.hero-text-1-sub',
      { opacity: 0, y: -40, scale: 0.95, duration: 5, ease: 'power2.in' },
      10
    );

    // Sequence 3: "Every villa tells its own story." (20% to 40% scroll)
    tl.fromTo(
      '.hero-text-2',
      { opacity: 0, y: 40, scale: 0.9 },
      { opacity: 1, y: 0, scale: 1, duration: 4, ease: 'power2.out' },
      20
    );
    tl.to(
      '.hero-text-2',
      { opacity: 0, y: -40, scale: 0.9, duration: 4, ease: 'power2.in' },
      36
    );

    // Sequence 4: "Crafted for those who notice details." (45% to 65% scroll)
    tl.fromTo(
      '.hero-text-3',
      { opacity: 0, y: 40, scale: 0.9 },
      { opacity: 1, y: 0, scale: 1, duration: 4, ease: 'power2.out' },
      45
    );
    tl.to(
      '.hero-text-3',
      { opacity: 0, y: -40, scale: 0.9, duration: 4, ease: 'power2.in' },
      61
    );

    // Sequence 5: "This is more than a home." (70% to 85% scroll)
    tl.fromTo(
      '.hero-text-4',
      { opacity: 0, y: 40, scale: 0.9 },
      { opacity: 1, y: 0, scale: 1, duration: 3, ease: 'power2.out' },
      70
    );
    tl.to(
      '.hero-text-4',
      { opacity: 0, y: -40, scale: 0.9, duration: 3, ease: 'power2.in' },
      82
    );

    // Sequence 6: "This is where you belong." (85% to 100% scroll) - serif, italic, champagne gold
    tl.fromTo(
      '.hero-text-5',
      { opacity: 0, y: 40, scale: 0.9 },
      { opacity: 1, y: 0, scale: 1, duration: 3, ease: 'power2.out' },
      85
    );
    tl.to(
      '.hero-text-5',
      { opacity: 0, y: -30, scale: 0.9, duration: 3, ease: 'power2.in' },
      97
    );

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      ScrollTrigger.getAll().forEach((trigger) => {
        if (trigger.trigger === containerRef.current) {
          trigger.kill();
        }
      });
    };
  }, [imagesLoaded]);

  return (
    <div
      ref={containerRef}
      id="home"
      className="relative w-full h-screen bg-[#17130F] overflow-hidden"
    >
      {/* Loading handled by top-level <Preloader /> in App.tsx */}

      {/* Canvas for sequence player */}
      <canvas
        ref={canvasRef}
        className="absolute top-0 left-0 w-full h-full object-cover pointer-events-none"
      />

      {/* Cinema Gradient Overlays for readability against bright sequence images */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/20 to-black/50 pointer-events-none" />
      <div className="absolute inset-0 bg-radial-[at_center_center] from-black/35 via-transparent to-transparent pointer-events-none" />

      {/* Centered Scroll-Triggered Text Elements */}
      <div className="absolute inset-0 flex items-center justify-center text-center px-6 pointer-events-none z-20">
        
        {/* Sequence 1 & 2: CHARAN ESTATES & Step into the extraordinary (Starts visible on load) */}
        <div className="absolute flex flex-col items-center">
          <h1 className="hero-text-1-title text-cream text-5xl md:text-8xl font-bold tracking-[0.25em] uppercase mb-4 leading-none font-sans opacity-100">
            Charan Estates
          </h1>
          <p className="hero-text-1-sub text-stone text-lg md:text-2xl font-serif italic tracking-widest opacity-0">
            Step into the extraordinary.
          </p>
        </div>

        {/* Sequence 3: Every villa tells its own story */}
        <h2 className="hero-text-2 absolute text-cream text-3xl md:text-6xl font-light tracking-[0.15em] uppercase font-sans max-w-3xl leading-tight opacity-0">
          Every villa tells <br className="hidden md:inline" /> its own story.
        </h2>

        {/* Sequence 4: Crafted for those who notice details */}
        <h2 className="hero-text-3 absolute text-cream text-3xl md:text-6xl font-light tracking-[0.15em] uppercase font-sans max-w-3xl leading-tight opacity-0">
          Crafted for those <br className="hidden md:inline" /> who notice details.
        </h2>

        {/* Sequence 5: This is more than a home */}
        <h2 className="hero-text-4 absolute text-cream text-3xl md:text-6xl font-light tracking-[0.15em] uppercase font-sans max-w-3xl leading-tight opacity-0">
          This is more <br className="hidden md:inline" /> than a home.
        </h2>

        {/* Sequence 6: This is where you belong */}
        <h2 className="hero-text-5 absolute text-gold text-4xl md:text-7xl font-serif italic font-light tracking-wide max-w-3xl leading-tight opacity-0">
          This is where you belong.
        </h2>

      </div>

      {/* Subtle Scroll Indicator */}
      {imagesLoaded && (
        <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 flex flex-col items-center opacity-70 animate-bounce pointer-events-none">
          <span className="text-[10px] uppercase tracking-[0.3em] text-cream mb-2">Scroll to explore</span>
          <div className="w-[1px] h-8 bg-cream/40" />
        </div>
      )}
    </div>
  );
};
