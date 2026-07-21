/**
 * MagneticButton
 * ──────────────
 * A transparent wrapper that gives any button/CTA a magnetic attraction effect:
 *   - Within MAGNETIC_RADIUS px of the element's edges, the button drifts toward
 *     the cursor with rAF-based lerp (smooth, never snappy).
 *   - On mouse leave, it springs back with a subtle overshoot using a spring easing.
 *   - Inner content moves at 60% of the outer container displacement for depth.
 *   - Completely disabled on touch devices (hover:none media query).
 *   - Uses CSS `transform` only — hit area stays perfectly aligned with visual.
 */

import React, { useRef, useEffect, useCallback, ReactNode } from 'react';

// ─── Constants ────────────────────────────────────────────────────────────────
const MAGNETIC_RADIUS = 80;    // px zone around element edges that triggers pull
const MAX_DISPLACEMENT = 13;   // px — max shift in any direction
const LERP_FACTOR = 0.18;      // per-frame lerp toward target (rAF loop)
const INNER_RATIO = 0.60;      // inner content moves at 60% of outer displacement

// Spring-back parameters — applied as a CSS transition when cursor leaves
const SPRING_DURATION = '0.7s';
const SPRING_EASING = 'cubic-bezier(0.34, 1.56, 0.64, 1)'; // overshoots slightly

// ─── Types ────────────────────────────────────────────────────────────────────
interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  /** Wrapping element tag — default 'div'. Use 'span' for inline contexts. */
  as?: 'div' | 'span';
}

// ─── Simple spring tick counter to detect "at rest" ──────────────────────────
// We keep a small motion tracker so the rAF loop can stop when displacement < 0.1px
function isNearZero(x: number, y: number) {
  return Math.abs(x) < 0.08 && Math.abs(y) < 0.08;
}

// ─── Component ───────────────────────────────────────────────────────────────
export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  className = '',
  as: Tag = 'div',
}) => {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);

  // Current animated position (lerped each frame)
  const currentX = useRef(0);
  const currentY = useRef(0);

  // Target position (set from mousemove)
  const targetX = useRef(0);
  const targetY = useRef(0);

  // RAF handle
  const rafId = useRef<number | null>(null);

  // Whether we're in magnetic mode (cursor within radius)
  const isActive = useRef(false);

  // Spring-back in progress
  const isReturning = useRef(false);

  // Touch device flag — evaluated once on mount
  const isTouch = useRef(false);

  // ── Helpers ─────────────────────────────────────────────────────────────────
  /** Remove CSS transitions so rAF lerp is smooth (not fighting with CSS) */
  const disableTransition = useCallback(() => {
    if (!wrapRef.current || !innerRef.current) return;
    wrapRef.current.style.transition = 'none';
    innerRef.current.style.transition = 'none';
  }, []);

  /** Enable spring CSS transition for return-to-zero */
  const enableSpringTransition = useCallback(() => {
    if (!wrapRef.current || !innerRef.current) return;
    const t = `transform ${SPRING_DURATION} ${SPRING_EASING}`;
    wrapRef.current.style.transition = t;
    innerRef.current.style.transition = t;
  }, []);

  /** Apply transform to outer container and inner content */
  const applyTransform = useCallback((x: number, y: number) => {
    if (!wrapRef.current || !innerRef.current) return;
    wrapRef.current.style.transform = `translate(${x}px, ${y}px)`;
    innerRef.current.style.transform = `translate(${x * INNER_RATIO}px, ${y * INNER_RATIO}px)`;
  }, []);

  // ── RAF loop ─────────────────────────────────────────────────────────────────
  const tick = useCallback(() => {
    currentX.current += (targetX.current - currentX.current) * LERP_FACTOR;
    currentY.current += (targetY.current - currentY.current) * LERP_FACTOR;

    applyTransform(currentX.current, currentY.current);

    // If returning and we're close to zero, snap and stop loop
    if (isReturning.current && isNearZero(currentX.current, currentY.current)) {
      currentX.current = 0;
      currentY.current = 0;
      // Let CSS spring finish the snap
      return; // Don't re-schedule
    }

    rafId.current = requestAnimationFrame(tick);
  }, [applyTransform]);

  /** Start the rAF loop if not already running */
  const startLoop = useCallback(() => {
    if (rafId.current !== null) return;
    rafId.current = requestAnimationFrame(tick);
  }, [tick]);

  /** Stop the rAF loop */
  const stopLoop = useCallback(() => {
    if (rafId.current !== null) {
      cancelAnimationFrame(rafId.current);
      rafId.current = null;
    }
  }, []);

  // ── Event handlers ───────────────────────────────────────────────────────────
  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!wrapRef.current) return;

    const rect = wrapRef.current.getBoundingClientRect();

    // Center of the element
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    // Distance from cursor to element center
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;

    // Distance from cursor to nearest edge
    const edgeDistX = Math.max(0, Math.abs(dx) - rect.width / 2);
    const edgeDistY = Math.max(0, Math.abs(dy) - rect.height / 2);
    const edgeDist = Math.sqrt(edgeDistX ** 2 + edgeDistY ** 2);

    if (edgeDist > MAGNETIC_RADIUS) {
      // Cursor is outside the magnetic zone
      if (isActive.current) {
        // Just left zone — start spring return
        isActive.current = false;
        isReturning.current = true;
        targetX.current = 0;
        targetY.current = 0;
        stopLoop();
        enableSpringTransition();
        applyTransform(0, 0);
      }
      return;
    }

    // Cursor is within the magnetic zone
    if (!isActive.current) {
      isActive.current = true;
      isReturning.current = false;
      disableTransition();
      startLoop();
    }

    // Strength: 1 when cursor is at center, 0 at edge of magnetic zone
    // We want more pull near center — use a smooth fall-off
    const strength = Math.pow(1 - edgeDist / MAGNETIC_RADIUS, 1.4);

    // Direction: from element center toward cursor, scaled by MAX_DISPLACEMENT
    const maxDist = Math.sqrt((rect.width / 2 + MAGNETIC_RADIUS) ** 2 + (rect.height / 2 + MAGNETIC_RADIUS) ** 2);
    const rawX = (dx / maxDist) * MAX_DISPLACEMENT * strength;
    const rawY = (dy / maxDist) * MAX_DISPLACEMENT * strength;

    // Clamp to MAX_DISPLACEMENT
    const len = Math.sqrt(rawX ** 2 + rawY ** 2);
    if (len > MAX_DISPLACEMENT) {
      targetX.current = (rawX / len) * MAX_DISPLACEMENT;
      targetY.current = (rawY / len) * MAX_DISPLACEMENT;
    } else {
      targetX.current = rawX;
      targetY.current = rawY;
    }
  }, [disableTransition, enableSpringTransition, startLoop, stopLoop, applyTransform]);

  const handleMouseLeave = useCallback(() => {
    if (!isActive.current && !isReturning.current) return;
    isActive.current = false;
    isReturning.current = true;
    targetX.current = 0;
    targetY.current = 0;
    stopLoop();
    enableSpringTransition();
    applyTransform(0, 0);
    // Reset flags after spring animation completes
    setTimeout(() => {
      isReturning.current = false;
    }, parseFloat(SPRING_DURATION) * 1000 + 50);
  }, [enableSpringTransition, stopLoop, applyTransform]);

  // ── Effect: attach listeners ──────────────────────────────────────────────
  useEffect(() => {
    // Detect touch/hover:none — disable entirely on those devices
    isTouch.current = window.matchMedia('(hover: none)').matches;
    if (isTouch.current) return;

    const wrap = wrapRef.current;
    if (!wrap) return;

    // Listen on the entire document for mousemove so the effect triggers even
    // when cursor is outside the element but within MAGNETIC_RADIUS of its edges
    document.addEventListener('mousemove', handleMouseMove, { passive: true });
    wrap.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      wrap.removeEventListener('mouseleave', handleMouseLeave);
      stopLoop();
    };
  }, [handleMouseMove, handleMouseLeave, stopLoop]);

  // Touch devices: render without any wrapper overhead
  if (typeof window !== 'undefined' && window.matchMedia('(hover: none)').matches) {
    return <>{children}</>;
  }

  return (
    // @ts-expect-error dynamic tag — safe because Tag is constrained to 'div' | 'span'
    <Tag
      ref={wrapRef}
      className={`magnetic-wrapper inline-block ${className}`}
      style={{ willChange: 'transform' }}
    >
      <div
        ref={innerRef}
        className="magnetic-inner"
        style={{ willChange: 'transform' }}
      >
        {children}
      </div>
    </Tag>
  );
};
