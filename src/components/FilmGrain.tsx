/**
 * FilmGrain
 * ─────────
 * A fixed full-viewport overlay that renders a subtle animated film-grain
 * texture using an SVG feTurbulence filter. The turbulence seed is incremented
 * every ~100ms so the pattern shifts slightly frame to frame, giving it a
 * live "film" quality rather than a static texture.
 *
 * Key constraints:
 *   - pointer-events: none — completely transparent to all mouse/touch input
 *   - z-index: 9998 — above all page content, below the custom cursor (99999)
 *   - opacity: 0.04 — barely perceptible; adds texture without graininess
 *   - Only the SVG seed value changes (no DOM reflow, no layout work)
 *   - Destroyed cleanly on unmount via clearInterval
 */
import { useEffect, useRef } from 'react';

const GRAIN_OPACITY = 0.04;
const SEED_TICK_MS = 110; // how often (ms) to shift the noise pattern

export const FilmGrain: React.FC = () => {
  const filterRef = useRef<SVGFETurbulenceElement | null>(null);

  useEffect(() => {
    let seed = Math.floor(Math.random() * 200);

    const interval = setInterval(() => {
      if (filterRef.current) {
        // Shift seed by a small random step so the grain pattern "moves"
        seed = (seed + Math.floor(Math.random() * 5) + 1) % 1000;
        filterRef.current.setAttribute('seed', String(seed));
      }
    }, SEED_TICK_MS);

    return () => clearInterval(interval);
  }, []);

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 9998,
        opacity: GRAIN_OPACITY,
        // Prevent grain div from creating any stacking context issues
        // by isolating it from the paint layer
        isolation: 'isolate',
      }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="100%"
        height="100%"
        style={{ display: 'block' }}
      >
        <defs>
          <filter id="film-grain-filter" x="0%" y="0%" width="100%" height="100%"
            colorInterpolationFilters="sRGB">
            <feTurbulence
              ref={filterRef}
              type="fractalNoise"
              baseFrequency="0.72"
              numOctaves="4"
              seed="42"
              stitchTiles="stitch"
              result="noise"
            />
            {/*
              Map the monochromatic noise to a neutral grey so it blends
              naturally with both light and dark sections of the page.
              A slight warm tint (R/G slightly above B) keeps it harmonious
              with the champagne palette.
            */}
            <feColorMatrix
              type="saturate"
              values="0"
              in="noise"
              result="greyNoise"
            />
          </filter>
        </defs>
        {/* Full-viewport rect with the grain filter applied */}
        <rect
          x="0"
          y="0"
          width="100%"
          height="100%"
          filter="url(#film-grain-filter)"
          fill="rgba(200,180,150,0.6)"
        />
      </svg>
    </div>
  );
};

export default FilmGrain;
