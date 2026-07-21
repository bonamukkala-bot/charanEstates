import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface MaterialItem {
  title: string;
  subtitle: string;
  description: string;
  image: string;
}

export const Materials: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const materials: MaterialItem[] = [
    {
      title: 'Travertine Stone',
      subtitle: 'Tuscan Quarries',
      description: 'Honest, textured stone surfaces that reflect sunlight with a warm, natural radiance.',
      image: '/images/materials/travertine.webp',
    },
    {
      title: 'Brushed Bronze',
      subtitle: 'Artisanal Foundry',
      description: 'Hand-finished, rich metallic accents that age gracefully, gathering character over time.',
      image: '/images/materials/bronze.webp',
    },
    {
      title: 'Smoked Oak',
      subtitle: 'Black Forest Timber',
      description: 'Deep-grained, wire-brushed wood panels that anchor spaces with stability and quiet strength.',
      image: '/images/materials/oak.webp',
    },
  ];

  useEffect(() => {
    if (!sectionRef.current || !gridRef.current) return;

    // Header reveal
    gsap.fromTo(
      sectionRef.current.querySelector('.materials-header'),
      { opacity: 0, y: 50 },
      {
        opacity: 1,
        y: 0,
        duration: 1.2,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
        },
      }
    );

    // Cards reveal
    const cards = gridRef.current.querySelectorAll('.material-card');
    cards.forEach((card, index) => {
      const img = card.querySelector('.material-img-container');

      // Card container fades up
      gsap.fromTo(
        card,
        { opacity: 0, y: 60 },
        {
          opacity: 1,
          y: 0,
          duration: 1.5,
          delay: index * 0.15,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: card,
            start: 'top 85%',
          },
        }
      );

      // Image parallax inside card container
      if (img) {
        gsap.fromTo(
          img.querySelector('img'),
          { yPercent: -10 },
          {
            yPercent: 10,
            ease: 'none',
            scrollTrigger: {
              trigger: img,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }
    });
  }, []);

  return (
    <section
      ref={sectionRef}
      className="py-24 md:py-36 px-6 md:px-12 bg-warm-surface text-ink"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="materials-header text-center mb-16 md:mb-24">
          <span className="text-xs uppercase tracking-[0.3em] text-bronze font-medium block mb-3">Honest Craft</span>
          <h2 className="text-4xl md:text-5xl font-light tracking-[0.15em] uppercase font-sans">
            Noble Materials
          </h2>
          <p className="text-muted-brown text-sm md:text-base font-light tracking-widest mt-4 uppercase max-w-xl mx-auto">
            The foundation of our architectural philosophy: timeless materials built to endure.
          </p>
          <div className="w-12 h-[1px] bg-gold mx-auto mt-6" />
        </div>

        {/* Materials Grid */}
        <div
          ref={gridRef}
          className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12"
        >
          {materials.map((mat, index) => (
            <div
              key={index}
              className="material-card flex flex-col items-center text-center group"
            >
              {/* Image Container with Overflow Hidden for Parallax */}
              <div className="material-img-container relative w-full aspect-[4/5] overflow-hidden rounded-sm bg-stone/20 shadow-md mb-6">
                <img
                  src={mat.image}
                  alt={mat.title}
                  className="absolute inset-0 w-full h-[120%] object-cover object-center transition-transform duration-700 ease-out"
                />
                {/* Subtle border overlay */}
                <div className="absolute inset-0 border border-stone/10 pointer-events-none" />
              </div>

              {/* Text / Captions */}
              <div className="material-text-container">
                <span className="text-[11px] uppercase tracking-[0.2em] text-gold font-medium block mb-1">
                  {mat.subtitle}
                </span>
                <h3 className="font-serif italic text-2xl md:text-3xl text-ink font-light group-hover:text-gold transition-colors duration-300 mb-3">
                  {mat.title}
                </h3>
                <p className="text-muted-brown text-sm md:text-base font-light leading-relaxed max-w-xs mx-auto">
                  {mat.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
