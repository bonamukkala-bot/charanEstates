/**
 * SocialProof
 * ───────────
 * Stats strip + testimonial cards.
 * Positioned between EditorialGallery and Contact.
 * Uses existing palette only: ink, cream, gold, bronze, muted-brown, stone.
 * GSAP ScrollTrigger for entrance animations (fade + y lift).
 */
import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface Stat {
  value: string;
  label: string;
}

interface Testimonial {
  quote: string;
  name: string;
  descriptor: string;
}

const stats: Stat[] = [
  { value: '50+', label: 'Residents' },
  { value: '4.8★', label: 'Average Rating' },
  { value: '₹0', label: 'Brokerage' },
  { value: '24hr', label: 'Support' },
];

const testimonials: Testimonial[] = [
  {
    quote: "From the moment I stepped in, I knew this was different. The finishes, the silence, the light — it's not a rental, it's a residence.",
    name: 'Arjun Mehta',
    descriptor: 'Senior Engineer, Resident since 2023',
  },
  {
    quote: "I've lived in four cities. Nothing has come close to this level of craft and community. The materials speak for themselves.",
    name: 'Priya Sharma',
    descriptor: 'Product Manager, Resident since 2024',
  },
  {
    quote: 'The team was exceptional from day one. Transparent, attentive, and genuinely invested in the experience they deliver.',
    name: 'Vikram Nair',
    descriptor: 'Finance Consultant, Resident since 2023',
  },
  {
    quote: 'I stopped looking after the first viewing. The spaces are thoughtfully designed — every room has a purpose, every detail has intention.',
    name: 'Aditi Rao',
    descriptor: 'Architect, Resident since 2024',
  },
];

export const SocialProof: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      // Header + label reveal
      gsap.fromTo(
        section.querySelectorAll('.sp-header-reveal'),
        { opacity: 0, y: 36 },
        {
          opacity: 1, y: 0,
          duration: 1.2, stagger: 0.12, ease: 'power3.out',
          scrollTrigger: { trigger: section, start: 'top 78%' },
        }
      );

      // Stats strip — staggered count-up feel via fade-in sequence
      if (statsRef.current) {
        gsap.fromTo(
          statsRef.current.querySelectorAll('.sp-stat'),
          { opacity: 0, y: 24, scale: 0.95 },
          {
            opacity: 1, y: 0, scale: 1,
            duration: 0.9, stagger: 0.1, ease: 'power3.out',
            scrollTrigger: { trigger: statsRef.current, start: 'top 82%' },
          }
        );
      }

      // Testimonial cards — staggered fade+lift
      if (cardsRef.current) {
        gsap.fromTo(
          cardsRef.current.querySelectorAll('.sp-card'),
          { opacity: 0, y: 50 },
          {
            opacity: 1, y: 0,
            duration: 1.2, stagger: 0.15, ease: 'power3.out',
            scrollTrigger: { trigger: cardsRef.current, start: 'top 82%' },
          }
        );
      }
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="social-proof"
      className="py-24 md:py-36 px-6 md:px-12 bg-ink text-cream border-t border-stone/10 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto">

        {/* ── Section label + heading ─────────────────────────────────────── */}
        <div className="text-center mb-16 md:mb-20">
          <span className="sp-header-reveal text-xs uppercase tracking-[0.3em] text-gold font-medium block mb-3">
            Voices from Within
          </span>
          <h2 className="sp-header-reveal text-4xl md:text-5xl font-light tracking-[0.15em] uppercase font-sans text-cream">
            Life at Charan Estates
          </h2>
          <div className="sp-header-reveal w-12 h-[1px] bg-gold mx-auto mt-6" />
        </div>

        {/* ── Stats strip ────────────────────────────────────────────────── */}
        <div
          ref={statsRef}
          className="grid grid-cols-2 md:grid-cols-4 gap-px bg-stone/10 rounded-sm overflow-hidden mb-20 md:mb-24 border border-stone/10"
        >
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="sp-stat flex flex-col items-center justify-center py-8 px-4 bg-ink hover:bg-stone/5 transition-colors duration-500"
            >
              <span className="font-serif italic text-3xl md:text-4xl text-gold font-light mb-1">
                {stat.value}
              </span>
              <span className="text-[10px] uppercase tracking-[0.22em] text-stone/70 font-medium text-center">
                {stat.label}
              </span>
            </div>
          ))}
        </div>

        {/* ── Testimonial cards ─────────────────────────────────────────── */}
        <div
          ref={cardsRef}
          className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8"
        >
          {testimonials.map((t, i) => (
            <div
              key={i}
              className="sp-card group relative flex flex-col p-8 md:p-10 border border-stone/15 rounded-sm hover:border-gold/30 transition-all duration-500"
              style={{ background: 'rgba(255,255,255,0.02)' }}
            >
              {/* Opening quote mark */}
              <div
                className="font-serif text-6xl text-gold/25 leading-none mb-4 select-none"
                aria-hidden="true"
              >
                &#8220;
              </div>

              {/* Quote text */}
              <p className="font-serif italic text-lg md:text-xl font-light leading-relaxed text-cream/85 flex-1 mb-8">
                {t.quote}
              </p>

              {/* Divider */}
              <div className="w-8 h-[1px] bg-gold/40 mb-5 group-hover:w-12 transition-all duration-500" />

              {/* Attribution */}
              <div>
                <span className="block text-sm font-medium text-cream tracking-wide">
                  {t.name}
                </span>
                <span className="block text-[11px] uppercase tracking-[0.18em] text-stone/50 mt-0.5">
                  {t.descriptor}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* ── Bottom CTA nudge ─────────────────────────────────────────────── */}
        <div className="text-center mt-16 md:mt-20">
          <p className="text-stone/50 text-sm font-light tracking-widest uppercase mb-6">
            Ready to join them?
          </p>
          <a
            href="#contact"
            className="inline-block text-xs uppercase tracking-[0.25em] text-gold border-b border-gold/40 pb-0.5 hover:border-gold transition-colors duration-300 font-medium"
          >
            Begin Your Enquiry
          </a>
        </div>

      </div>
    </section>
  );
};

export default SocialProof;
