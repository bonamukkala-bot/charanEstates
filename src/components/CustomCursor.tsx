import React, { useEffect, useRef } from 'react';

/**
 * CustomCursor — dual-ring magnetic cursor for desktop.
 *
 * Outer ring: ~32px, 1px border, lerp-follows mouse at 0.15 factor per rAF.
 * Inner dot:  ~6px, solid #C8A96A, instant 1:1 tracking.
 *
 * States:
 *   default  — white ring, white dot
 *   hover    — ring scales to 1.5×, border shifts to gold
 *   gallery  — ring scales to 2.2×, "VIEW" label fades in
 *
 * Hidden entirely on touch devices (hover: none).
 * Sets cursor:none on <html> while active.
 */
export const CustomCursor: React.FC = () => {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    // Skip on touch / hover-none devices
    if (window.matchMedia('(hover: none)').matches) return;

    const outer = outerRef.current;
    const inner = innerRef.current;
    const label = labelRef.current;
    if (!outer || !inner || !label) return;

    // Hide native cursor on the whole document
    document.documentElement.style.cursor = 'none';

    // --- State ---
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let outerX = mouseX;
    let outerY = mouseY;
    let rafId = 0;
    const LERP = 0.12; // smoothing factor (lower = more lag)

    // --- rAF loop for lerp ---
    function tick() {
      outerX += (mouseX - outerX) * LERP;
      outerY += (mouseY - outerY) * LERP;

      outer!.style.transform = `translate(${outerX}px, ${outerY}px) translate(-50%, -50%) scale(var(--cursor-scale, 1))`;
      inner!.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;

      rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);

    // --- Mouse move ---
    function onMouseMove(e: MouseEvent) {
      mouseX = e.clientX;
      mouseY = e.clientY;
    }

    // --- Hover detection ---
    const CLICKABLE_SELECTOR = 'a, button, [role="button"], input, select, textarea, label[for], .cursor-hover';
    const GALLERY_SELECTOR   = 'img, .amenity-image-wrapper, [data-cursor="view"]';

    function setHover(state: 'default' | 'hover' | 'gallery') {
      if (!outer || !label) return;
      outer.setAttribute('data-state', state);

      if (state === 'gallery') {
        outer.style.setProperty('--cursor-scale', '2.2');
        outer.style.borderColor = '#C8A96A';
        label.style.opacity = '1';
      } else if (state === 'hover') {
        outer.style.setProperty('--cursor-scale', '1.5');
        outer.style.borderColor = '#C8A96A';
        label.style.opacity = '0';
      } else {
        outer.style.setProperty('--cursor-scale', '1');
        outer.style.borderColor = 'rgba(245, 239, 228, 0.75)';
        label.style.opacity = '0';
      }
    }

    function onMouseOver(e: MouseEvent) {
      const target = e.target as Element;
      if (target.closest(GALLERY_SELECTOR)) {
        setHover('gallery');
      } else if (target.closest(CLICKABLE_SELECTOR)) {
        setHover('hover');
      } else {
        setHover('default');
      }
    }

    function onMouseOut(e: MouseEvent) {
      const related = e.relatedTarget as Element | null;
      if (!related) {
        setHover('default');
        return;
      }
      // Re-check the element we moved into
      if (related.closest?.(GALLERY_SELECTOR)) {
        setHover('gallery');
      } else if (related.closest?.(CLICKABLE_SELECTOR)) {
        setHover('hover');
      } else {
        setHover('default');
      }
    }

    // Hide when mouse leaves the window
    function onMouseLeave() {
      outer!.style.opacity = '0';
      inner!.style.opacity = '0';
    }
    function onMouseEnter() {
      outer!.style.opacity = '1';
      inner!.style.opacity = '1';
    }

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseover', onMouseOver, { passive: true });
    document.addEventListener('mouseout', onMouseOut, { passive: true });
    document.documentElement.addEventListener('mouseleave', onMouseLeave);
    document.documentElement.addEventListener('mouseenter', onMouseEnter);

    return () => {
      cancelAnimationFrame(rafId);
      document.documentElement.style.cursor = '';
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseover', onMouseOver);
      document.removeEventListener('mouseout', onMouseOut);
      document.documentElement.removeEventListener('mouseleave', onMouseLeave);
      document.documentElement.removeEventListener('mouseenter', onMouseEnter);
    };
  }, []);

  return (
    <>
      {/* Outer ring — lerp-follows */}
      <div
        ref={outerRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '32px',
          height: '32px',
          borderRadius: '50%',
          border: '1px solid rgba(245, 239, 228, 0.75)',
          backgroundColor: 'transparent',
          pointerEvents: 'none',
          zIndex: 99998,
          willChange: 'transform',
          transition:
            'border-color 0.3s ease, opacity 0.3s ease, width 0.3s ease, height 0.3s ease',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          /* Scale is applied via --cursor-scale CSS var inside the transform string */
        }}
      >
        {/* "VIEW" label — shown on gallery hover */}
        <span
          ref={labelRef}
          aria-hidden="true"
          style={{
            fontFamily: '"Inter", sans-serif',
            fontSize: '7px',
            fontWeight: 500,
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: '#C8A96A',
            opacity: 0,
            transition: 'opacity 0.25s ease',
            userSelect: 'none',
            pointerEvents: 'none',
            whiteSpace: 'nowrap',
          }}
        >
          VIEW
        </span>
      </div>

      {/* Inner dot — instant 1:1 tracking */}
      <div
        ref={innerRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          backgroundColor: '#C8A96A',
          pointerEvents: 'none',
          zIndex: 99999,
          willChange: 'transform',
          transition: 'opacity 0.3s ease',
        }}
      />
    </>
  );
};

export default CustomCursor;
