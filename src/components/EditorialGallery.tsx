import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const EditorialGallery: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const leftImgContainerRef = useRef<HTMLDivElement>(null);
  const rightImgContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;

    // Header and description entry
    gsap.fromTo(
      sectionRef.current.querySelectorAll('.editorial-reveal'),
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        duration: 1.2,
        stagger: 0.15,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
        },
      }
    );

    // Left image parallax & slide
    if (leftImgContainerRef.current) {
      gsap.fromTo(
        leftImgContainerRef.current,
        { opacity: 0, y: 100 },
        {
          opacity: 1,
          y: 0,
          duration: 1.6,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: leftImgContainerRef.current,
            start: 'top 85%',
          },
        }
      );

      gsap.fromTo(
        leftImgContainerRef.current.querySelector('img'),
        { yPercent: -8 },
        {
          yPercent: 8,
          ease: 'none',
          scrollTrigger: {
            trigger: leftImgContainerRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    }

    // Right image parallax & slide (with offset starting speed)
    if (rightImgContainerRef.current) {
      gsap.fromTo(
        rightImgContainerRef.current,
        { opacity: 0, y: 150 },
        {
          opacity: 1,
          y: 0,
          duration: 1.8,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: rightImgContainerRef.current,
            start: 'top 85%',
          },
        }
      );

      gsap.fromTo(
        rightImgContainerRef.current.querySelector('img'),
        { yPercent: -12 },
        {
          yPercent: 12,
          ease: 'none',
          scrollTrigger: {
            trigger: rightImgContainerRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    }
  }, []);

  return (
    <section
      ref={sectionRef}
      id="gallery"
      className="py-24 md:py-40 px-6 md:px-12 bg-cream text-ink overflow-hidden border-t border-stone/10"
    >
      <div className="max-w-7xl mx-auto">
        {/* Editorial Heading Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-16 md:mb-28">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <span className="editorial-reveal text-xs uppercase tracking-[0.3em] text-bronze font-medium block mb-3">
              Architectural Vision
            </span>
            <h2 className="editorial-reveal text-4xl md:text-5xl lg:text-6xl font-light tracking-[0.1em] uppercase leading-tight font-sans">
              Crafted for <br />
              <span className="font-serif italic text-gold normal-case">Eternity</span>
            </h2>
          </div>
          <div className="lg:col-span-5 lg:col-start-8 flex flex-col justify-center">
            <p className="editorial-reveal text-muted-brown text-base md:text-lg font-light leading-relaxed mb-6">
              Our estates are designed as monolithic sculpture—structures that celebrate light, raw materials, and the stillness of their surrounding landscape. A quiet dialogue between interior sanctuary and nature.
            </p>
            <div className="editorial-reveal w-16 h-[1px] bg-gold" />
          </div>
        </div>

        {/* Asymmetric Offset Gallery Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-16 items-start">
          {/* Left Column Image (Larger, slightly lower) */}
          <div
            ref={leftImgContainerRef}
            className="col-span-1 md:col-span-7 relative w-full aspect-[4/5] md:aspect-[3/4] overflow-hidden rounded-sm bg-stone/20 shadow-lg md:mt-12"
          >
            <img
              src="/images/editorial/staircase.webp"
              alt="Monolithic marble spiral staircase"
              className="absolute inset-0 w-full h-[116%] object-cover object-center"
            />
            {/* Fine border overlay */}
            <div className="absolute inset-0 border border-stone/10 pointer-events-none" />
            <div className="absolute bottom-4 left-4 text-cream/70 text-[10px] tracking-[0.2em] uppercase font-light">
              01 / The Spiral Ascency
            </div>
          </div>

          {/* Right Column Image (Smaller, offset higher up) */}
          <div
            ref={rightImgContainerRef}
            className="col-span-1 md:col-span-5 relative w-full aspect-[4/5] overflow-hidden rounded-sm bg-stone/20 shadow-lg"
          >
            <img
              src="/images/editorial/living.webp"
              alt="Luxury living pavilion surrounded by nature"
              className="absolute inset-0 w-full h-[124%] object-cover object-center"
            />
            {/* Fine border overlay */}
            <div className="absolute inset-0 border border-stone/10 pointer-events-none" />
            <div className="absolute bottom-4 left-4 text-cream/70 text-[10px] tracking-[0.2em] uppercase font-light">
              02 / The Living Pavilion
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
