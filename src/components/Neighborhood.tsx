/**
 * Neighborhood
 * ────────────
 * Lifestyle context section — frames Gachibowli as a benefit, not just an address.
 * Placed between SocialProof and Contact for narrative flow:
 *   "People love it here" → "Here's why the location is exceptional" → "Enquire"
 *
 * Uses: existing palette only (ink, cream, gold, bronze, stone, muted-brown).
 * GSAP ScrollTrigger: fade + y-lift, matching site-wide entrance pattern.
 * No new fonts, no new colors, no iframe maps.
 */
import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface Callout {
  time: string;
  label: string;
  detail: string;
}

const callouts: Callout[] = [
  {
    time: '8 min',
    label: 'Financial District',
    detail: 'Hyderabad\'s prime corporate corridor — HITEC City, Raheja Mindspace, DLF Cybercity',
  },
  {
    time: '12 min',
    label: 'Gachibowli IT Hub',
    detail: 'Microsoft, Amazon, Google campus — all within a short commute on ORR',
  },
  {
    time: '5 min',
    label: 'Cafés & Restaurants',
    detail: 'Jubilee Hills Road 36, Forum Sujana Mall dining, specialty coffee and cuisine',
  },
  {
    time: 'Walking',
    label: 'Gyms & Wellness',
    detail: 'Cult.fit, VLCC, and neighbourhood jogging tracks within the township perimeter',
  },
];

export const Neighborhood: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const calloutsRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      // Header reveal
      gsap.fromTo(
        section.querySelectorAll('.nb-header-reveal'),
        { opacity: 0, y: 36 },
        {
          opacity: 1,
          y: 0,
          duration: 1.2,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: { trigger: section, start: 'top 78%' },
        }
      );

      // Callout cards staggered
      if (calloutsRef.current) {
        gsap.fromTo(
          calloutsRef.current.querySelectorAll('.nb-callout'),
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 1.1,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: { trigger: calloutsRef.current, start: 'top 82%' },
          }
        );
      }

      // Map image fade + slight scale-up
      if (imageRef.current) {
        gsap.fromTo(
          imageRef.current,
          { opacity: 0, scale: 0.97, y: 30 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 1.4,
            ease: 'power3.out',
            scrollTrigger: { trigger: imageRef.current, start: 'top 84%' },
          }
        );
      }
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="neighborhood"
      className="py-24 md:py-36 px-6 md:px-12 bg-cream text-ink border-t border-stone/10 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto">

        {/* ── Section label + heading ─────────────────────────────────────────── */}
        <div className="text-center mb-16 md:mb-20">
          <span className="nb-header-reveal text-xs uppercase tracking-[0.3em] text-bronze font-medium block mb-3">
            Location & Lifestyle
          </span>
          <h2 className="nb-header-reveal text-4xl md:text-5xl font-light tracking-[0.15em] uppercase font-sans">
            Your Commute, Solved
          </h2>
          <p className="nb-header-reveal text-muted-brown text-sm md:text-base font-light tracking-widest mt-4 uppercase max-w-lg mx-auto">
            Live where you work. Gachibowli places you at the heart of Hyderabad's most connected corridor.
          </p>
          <div className="nb-header-reveal w-12 h-[1px] bg-gold mx-auto mt-6" />
        </div>

        {/* ── Callout grid + Map — responsive two-column on desktop ────────── */}
        <div className="flex flex-col md:flex-row gap-12 md:gap-16 items-start">

          {/* Left: Callout cards */}
          <div
            ref={calloutsRef}
            className="w-full md:w-5/12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 gap-4"
          >
            {callouts.map((c, i) => (
              <div
                key={i}
                className="nb-callout group relative flex items-start gap-5 p-6 border border-stone/20 rounded-sm
                           hover:border-gold/35 hover:bg-stone/5 transition-all duration-500"
              >
                {/* Time badge */}
                <div className="flex-shrink-0 text-center min-w-[3.5rem]">
                  <span className="block font-serif italic text-2xl text-gold leading-none">
                    {c.time}
                  </span>
                  <div className="w-5 h-[1px] bg-gold/40 mx-auto mt-1.5 group-hover:w-8 transition-all duration-500" />
                </div>

                {/* Text */}
                <div>
                  <span className="block text-sm font-medium text-ink tracking-wide mb-1">
                    {c.label}
                  </span>
                  <span className="block text-[12px] font-light text-muted-brown leading-relaxed">
                    {c.detail}
                  </span>
                </div>
              </div>
            ))}

            {/* Narrative footer line */}
            <p className="col-span-full mt-2 text-[11px] uppercase tracking-[0.22em] text-stone/60 font-light">
              Distances are approximate drive times via ORR / Nehru Outer Ring Road.
              Confirm actuals on enquiry.
            </p>
          </div>

          {/* Right: Stylized map illustration */}
          <div
            ref={imageRef}
            className="w-full md:w-7/12"
          >
            <div
              className="relative w-full rounded-sm overflow-hidden shadow-xl border border-stone/15"
              style={{ background: '#17130F' }}
            >
              {/* Corner accent marks — architectural detail */}
              <div className="absolute top-3 left-3 w-4 h-4 border-t border-l border-gold/40 z-10 pointer-events-none" />
              <div className="absolute top-3 right-3 w-4 h-4 border-t border-r border-gold/40 z-10 pointer-events-none" />
              <div className="absolute bottom-3 left-3 w-4 h-4 border-b border-l border-gold/40 z-10 pointer-events-none" />
              <div className="absolute bottom-3 right-3 w-4 h-4 border-b border-r border-gold/40 z-10 pointer-events-none" />

              <img
                src="/images/neighborhood-map.png"
                alt="Stylized location map — Charan Estates, Gachibowli, Hyderabad"
                className="w-full h-auto block"
                style={{ opacity: 0.95 }}
              />

              {/* Overlay label */}
              <div className="absolute bottom-5 left-1/2 -translate-x-1/2 text-center pointer-events-none">
                <span
                  className="block text-[9px] uppercase tracking-[0.3em] font-medium"
                  style={{ color: 'rgba(200,169,106,0.7)' }}
                >
                  Gachibowli · Hyderabad
                </span>
              </div>
            </div>

            {/* Below-map narrative */}
            <div className="mt-8 flex flex-col sm:flex-row gap-6 sm:gap-12">
              <div>
                <span className="block font-serif italic text-3xl text-bronze">ORR</span>
                <span className="block text-[10px] uppercase tracking-[0.2em] text-stone/60 mt-0.5">
                  Outer Ring Road access
                </span>
              </div>
              <div>
                <span className="block font-serif italic text-3xl text-bronze">HITEC</span>
                <span className="block text-[10px] uppercase tracking-[0.2em] text-stone/60 mt-0.5">
                  City corridor, direct
                </span>
              </div>
              <div>
                <span className="block font-serif italic text-3xl text-bronze">ISB</span>
                <span className="block text-[10px] uppercase tracking-[0.2em] text-stone/60 mt-0.5">
                  &amp; University Belt nearby
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Neighborhood;
