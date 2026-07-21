import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MagneticButton } from './MagneticButton';

gsap.registerPlugin(ScrollTrigger);

interface ServiceTile {
  title: string;
  description: string;
  image: string;
  link: string;
}

export const Services: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const tilesRef = useRef<HTMLDivElement>(null);

  const services: ServiceTile[] = [
    {
      title: 'Buy',
      description: 'Acquire an enduring estate tailored for generations, crafted with meticulous attention to detail and prime location.',
      image: '/images/services/buy.webp',
      link: '#contact',
    },
    {
      title: 'Rent',
      description: 'Experience unparalleled luxury living with our curated seasonal and long-term rental residences.',
      image: '/images/services/rent.webp',
      link: '#contact',
    },
    {
      title: 'Sell',
      description: 'Entrust your architectural masterpiece to our expert hands for a discreet, high-value transaction.',
      image: '/images/services/sell.webp',
      link: '#contact',
    },
  ];

  useEffect(() => {
    if (!sectionRef.current || !tilesRef.current) return;

    // Header animation
    gsap.fromTo(
      sectionRef.current.querySelector('.services-header'),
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

    // Tiles staggered fade-in
    const tiles = tilesRef.current.children;
    gsap.fromTo(
      tiles,
      { opacity: 0, y: 80 },
      {
        opacity: 1,
        y: 0,
        duration: 1.5,
        stagger: 0.2,
        ease: 'power4.out',
        scrollTrigger: {
          trigger: tilesRef.current,
          start: 'top 75%',
        },
      }
    );
  }, []);

  return (
    <section
      ref={sectionRef}
      id="services"
      className="py-24 md:py-36 px-6 md:px-12 bg-cream text-ink"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="services-header text-center mb-16 md:mb-24">
          <span className="text-xs uppercase tracking-[0.3em] text-bronze font-medium block mb-3">Our Offerings</span>
          <h2 className="text-4xl md:text-5xl font-light tracking-[0.15em] uppercase font-sans">
            Bespoke Services
          </h2>
          <div className="w-12 h-[1px] bg-gold mx-auto mt-6" />
        </div>

        {/* Tiles Grid */}
        <div
          ref={tilesRef}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 h-[150vh] md:h-[70vh] min-h-[500px]"
        >
          {services.map((service, index) => (
            <a
              key={index}
              href={service.link}
              className="group relative block w-full h-full overflow-hidden rounded-sm shadow-md transition-all duration-700 ease-out bg-ink"
            >
              {/* Background Image Container */}
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-[1.5s] ease-out group-hover:scale-110"
                style={{ backgroundImage: `url(${service.image})` }}
              />

              {/* Dark Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/20 group-hover:via-black/50 group-hover:from-black/90 transition-all duration-700" />

              {/* Content Box */}
              <div className="absolute inset-0 p-8 md:p-12 flex flex-col justify-end items-center text-center">
                {/* Title */}
                <h3 className="text-cream text-4xl md:text-5xl font-light tracking-[0.25em] uppercase transition-transform duration-500 ease-out group-hover:-translate-y-4">
                  {service.title}
                </h3>

                {/* Divider */}
                <div className="w-8 h-[1px] bg-gold my-4 transition-transform duration-500 ease-out group-hover:scale-x-150 group-hover:-translate-y-4" />

                {/* Description - Fades in & slides up on hover */}
                <div className="max-h-0 opacity-0 overflow-hidden transition-all duration-700 ease-out group-hover:max-h-32 group-hover:opacity-100 group-hover:-translate-y-2">
                  <p className="text-stone/90 text-sm md:text-base font-light tracking-wide leading-relaxed max-w-xs">
                    {service.description}
                  </p>
                  <MagneticButton as="span">
                    <span className="inline-block mt-4 text-xs text-gold uppercase tracking-[0.2em] font-medium border-b border-gold/40 pb-0.5 hover:border-gold transition-colors">
                      Learn More
                    </span>
                  </MagneticButton>
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};
