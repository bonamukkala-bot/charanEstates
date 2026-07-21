import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

interface PreloaderProps {
  progress: number;   // 0–100
  isLoaded: boolean;  // true once all frames loaded
}

export const Preloader: React.FC<PreloaderProps> = ({ progress, isLoaded }) => {
  const overlayRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const barFillRef = useRef<HTMLDivElement>(null);
  const percentRef = useRef<HTMLSpanElement>(null);
  const hasAnimatedIn = useRef(false);
  const hasAnimatedOut = useRef(false);

  // Lock scroll while preloader is visible
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  // Entrance animation — logo fades/scales in on mount
  useEffect(() => {
    if (!logoRef.current || hasAnimatedIn.current) return;
    hasAnimatedIn.current = true;

    gsap.fromTo(
      logoRef.current,
      { opacity: 0, scale: 0.92, y: 16 },
      { opacity: 1, scale: 1, y: 0, duration: 1.1, ease: 'power3.out', delay: 0.15 }
    );
  }, []);

  // Animate progress bar width smoothly
  useEffect(() => {
    if (barFillRef.current) {
      gsap.to(barFillRef.current, {
        width: `${progress}%`,
        duration: 0.4,
        ease: 'power1.out',
      });
    }
    if (percentRef.current) {
      percentRef.current.textContent = `${progress}%`;
    }
  }, [progress]);

  // Fade-out once fully loaded
  useEffect(() => {
    if (!isLoaded || hasAnimatedOut.current || !overlayRef.current) return;
    hasAnimatedOut.current = true;

    // Re-enable scroll before fade completes so the hero is ready
    document.body.style.overflow = '';

    gsap.to(overlayRef.current, {
      opacity: 0,
      duration: 0.6,
      ease: 'power2.inOut',
      onComplete: () => {
        if (overlayRef.current) {
          overlayRef.current.style.display = 'none';
        }
      },
    });
  }, [isLoaded]);

  return (
    <div
      ref={overlayRef}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        backgroundColor: '#17130F',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '2rem',
        pointerEvents: 'all',
      }}
    >
      {/* Logo / Brand */}
      <div
        ref={logoRef}
        style={{ opacity: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}
      >
        {/* Gold rule above */}
        <div style={{ width: '1.5rem', height: '1px', backgroundColor: '#C8A96A', marginBottom: '0.75rem' }} />

        <span
          style={{
            fontFamily: '"Inter", sans-serif',
            fontSize: 'clamp(1.1rem, 3vw, 1.5rem)',
            fontWeight: 300,
            letterSpacing: '0.55em',
            textTransform: 'uppercase',
            color: '#F5EFE4',
          }}
        >
          Charan
        </span>
        <span
          style={{
            fontFamily: '"Cormorant Garamond", serif',
            fontSize: 'clamp(2rem, 6vw, 3.5rem)',
            fontWeight: 300,
            fontStyle: 'italic',
            letterSpacing: '0.12em',
            color: '#C8A96A',
            lineHeight: 1,
          }}
        >
          Estates
        </span>

        {/* Gold rule below */}
        <div style={{ width: '1.5rem', height: '1px', backgroundColor: '#C8A96A', marginTop: '0.75rem' }} />
      </div>

      {/* Progress bar + percentage */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
        {/* Track */}
        <div
          style={{
            width: '160px',
            height: '1px',
            backgroundColor: 'rgba(216, 195, 165, 0.15)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Fill */}
          <div
            ref={barFillRef}
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              height: '100%',
              width: '0%',
              backgroundColor: '#C8A96A',
              transformOrigin: 'left center',
            }}
          />
        </div>

        <span
          ref={percentRef}
          style={{
            fontFamily: '"Inter", sans-serif',
            fontSize: '0.65rem',
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
            color: 'rgba(216, 195, 165, 0.45)',
          }}
        >
          0%
        </span>
      </div>
    </div>
  );
};
