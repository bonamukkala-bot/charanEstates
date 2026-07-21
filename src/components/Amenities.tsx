import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface Amenity {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  image: string;
}

export const Amenities: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const leftColRef = useRef<HTMLDivElement>(null);
  const rightColRef = useRef<HTMLDivElement>(null);

  const amenities: Amenity[] = [
    {
      id: 0,
      title: 'The Horizon',
      subtitle: 'Infinity Edge Pool',
      description: 'A 50-meter heated pool that blends seamlessly into the sky, offering panoramic views of the valley. Constructed with black slate tiles to absorb warmth and mirror the heavens.',
      image: '/images/amenities/pool.webp',
    },
    {
      id: 1,
      title: 'The Gathering',
      subtitle: 'Sunken Firepit Lounge',
      description: 'An open-air amphitheater carved out of natural granite, with a circular bronze gas hearth. Perfect for intimate evenings under the stars, surrounded by whispering pines.',
      image: '/images/amenities/firepit.webp',
    },
    {
      id: 2,
      title: 'The Sanctuary',
      subtitle: 'Private Thermal Spa',
      description: 'A wellness retreat featuring a dry sauna lined with fragrant cedar wood, a cold plunge, and a warm mineral bath. Designed with acoustic wooden louvers to ensure absolute silence.',
      image: '/images/amenities/spa.webp',
    },
  ];

  useEffect(() => {
    // Only run the split sticky scroll animations on desktop screens (>= 768px)
    const mm = gsap.matchMedia();

    mm.add('(min-width: 768px)', () => {
      if (!sectionRef.current || !leftColRef.current || !rightColRef.current) return;

      const textPanels = leftColRef.current.querySelectorAll('.amenity-text-panel');
      const images = rightColRef.current.querySelectorAll('.amenity-image-wrapper');

      textPanels.forEach((panel, i) => {
        ScrollTrigger.create({
          trigger: panel,
          start: 'top 50%',
          end: 'bottom 50%',
          onToggle: (self) => {
            if (self.isActive) {
              // Fade in active image, fade out others
              gsap.to(images[i], { opacity: 1, scale: 1, duration: 1.0, ease: 'power2.out' });
              // Animate text highlights
              gsap.to(panel.querySelector('.amenity-accent'), { width: '4rem', duration: 0.8 });
              gsap.to(panel, { opacity: 1, duration: 0.5 });
            } else {
              // Fade out inactive image
              gsap.to(images[i], { opacity: 0, scale: 0.95, duration: 1.0, ease: 'power2.out' });
              gsap.to(panel.querySelector('.amenity-accent'), { width: '1.5rem', duration: 0.8 });
              gsap.to(panel, { opacity: 0.4, duration: 0.5 });
            }
          },
        });
      });
    });

    // Mobile specific animation (just scroll fade-ins for stacked layout)
    mm.add('(max-width: 767px)', () => {
      const cards = sectionRef.current?.querySelectorAll('.amenity-mobile-card');
      if (cards) {
        cards.forEach((card) => {
          gsap.fromTo(
            card,
            { opacity: 0, y: 50 },
            {
              opacity: 1,
              y: 0,
              duration: 1.2,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: card,
                start: 'top 85%',
              },
            }
          );
        });
      }
    });

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="amenities"
      className="bg-cream text-ink border-t border-stone/10"
    >
      {/* Desktop split layout */}
      <div className="hidden md:flex flex-row relative max-w-[1400px] mx-auto">
        {/* Left Column: Scrolling Texts */}
        <div ref={leftColRef} className="w-1/2 flex flex-col pr-12 pb-[10vh]">
          {amenities.map((amenity, index) => (
            <div
              key={amenity.id}
              className={`amenity-text-panel h-screen flex flex-col justify-center px-16 md:px-24 transition-opacity duration-500 ${
                index === 0 ? 'opacity-100' : 'opacity-40'
              }`}
            >
              <span className="text-xs uppercase tracking-[0.3em] text-bronze font-medium block mb-3">
                {amenity.subtitle}
              </span>
              <h3 className="text-4xl md:text-5xl font-light uppercase tracking-widest font-sans mb-6">
                {amenity.title}
              </h3>
              {/* Animated underline */}
              <div
                className="amenity-accent h-[1px] bg-gold mb-8 transition-all duration-700"
                style={{ width: index === 0 ? '4rem' : '1.5rem' }}
              />
              <p className="text-muted-brown text-base md:text-lg font-light leading-relaxed max-w-md">
                {amenity.description}
              </p>
            </div>
          ))}
        </div>

        {/* Right Column: Sticky Images */}
        <div
          ref={rightColRef}
          className="w-1/2 h-screen sticky top-0 flex items-center justify-center p-12 overflow-hidden"
        >
          <div className="relative w-full h-[75%] rounded-sm shadow-xl overflow-hidden bg-stone/20 aspect-[4/3]">
            {amenities.map((amenity, index) => (
              <div
                key={amenity.id}
                className="amenity-image-wrapper absolute inset-0 w-full h-full transition-opacity duration-1000 pointer-events-none"
                style={{
                  opacity: index === 0 ? 1 : 0,
                  transform: index === 0 ? 'scale(1)' : 'scale(0.95)',
                }}
              >
                <img
                  src={amenity.image}
                  alt={amenity.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/10" />
                <div className="absolute inset-0 border border-stone/20 pointer-events-none" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile Stacked Layout */}
      <div className="md:hidden py-20 px-6 max-w-md mx-auto flex flex-col space-y-16">
        <div className="text-center mb-4">
          <span className="text-xs uppercase tracking-[0.3em] text-bronze font-medium block mb-2">Experiences</span>
          <h2 className="text-3xl font-light tracking-[0.15em] uppercase font-sans">Amenities</h2>
          <div className="w-12 h-[1px] bg-gold mx-auto mt-4" />
        </div>

        {amenities.map((amenity) => (
          <div key={amenity.id} className="amenity-mobile-card flex flex-col">
            <div className="w-full aspect-[4/3] rounded-sm shadow-md overflow-hidden bg-stone/20 mb-6">
              <img
                src={amenity.image}
                alt={amenity.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <span className="text-xs uppercase tracking-[0.2em] text-gold font-medium block mb-1">
                {amenity.subtitle}
              </span>
              <h3 className="text-2xl font-light uppercase tracking-widest font-sans mb-3">
                {amenity.title}
              </h3>
              <p className="text-muted-brown text-sm font-light leading-relaxed">
                {amenity.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
