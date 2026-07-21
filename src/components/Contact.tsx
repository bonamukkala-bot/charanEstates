import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MagneticButton } from './MagneticButton';

gsap.registerPlugin(ScrollTrigger);

export const Contact: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    if (!sectionRef.current) return;

    // Header reveal
    gsap.fromTo(
      sectionRef.current.querySelector('.contact-header'),
      { opacity: 0, y: 40 },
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

    // Form elements staggered reveal
    if (formRef.current) {
      const inputs = formRef.current.querySelectorAll('.form-el');
      gsap.fromTo(
        inputs,
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 1.2,
          stagger: 0.15,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: formRef.current,
            start: 'top 85%',
          },
        }
      );
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate API call
    if (formData.name && formData.email && formData.message) {
      setIsSubmitted(true);
      setFormData({ name: '', email: '', message: '' });
    }
  };

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="py-24 md:py-36 px-6 md:px-12 bg-warm-surface text-ink border-t border-stone/10"
    >
      <div className="max-w-3xl mx-auto">
        {/* Contact Header */}
        <div className="contact-header text-center mb-16">
          <span className="text-xs uppercase tracking-[0.3em] text-bronze font-medium block mb-3">Begin Your Legacy</span>
          <h2 className="text-4xl md:text-5xl font-light tracking-[0.15em] uppercase font-sans">
            Shape Your Estate
          </h2>
          <p className="text-muted-brown text-sm md:text-base font-light tracking-widest mt-4 uppercase max-w-lg mx-auto">
            Schedule a private consultation with our estate coordinators.
          </p>
          <div className="w-12 h-[1px] bg-gold mx-auto mt-6" />
        </div>

        {/* Contact Form */}
        {isSubmitted ? (
          <div className="bg-cream/50 border border-gold/30 rounded-sm p-8 text-center shadow-sm max-w-xl mx-auto">
            <h3 className="font-serif italic text-2xl text-gold mb-4">Thank You</h3>
            <p className="text-muted-brown text-base font-light leading-relaxed">
              Your inquiry has been received. A private client coordinator will contact you within twenty-four hours.
            </p>
            <button
              onClick={() => setIsSubmitted(false)}
              className="mt-6 text-xs text-ink uppercase tracking-widest border-b border-ink/40 pb-0.5 hover:border-gold hover:text-gold transition-colors"
            >
              Send another message
            </button>
          </div>
        ) : (
          <form
            ref={formRef}
            onSubmit={handleSubmit}
            className="flex flex-col space-y-8 max-w-xl mx-auto"
          >
            {/* Name Input */}
            <div className="form-el flex flex-col">
              <label htmlFor="name" className="text-[10px] uppercase tracking-[0.25em] text-bronze mb-1 font-medium">
                Full Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                className="bg-transparent border-b border-stone/50 py-3 text-ink placeholder-stone focus:outline-none focus:border-gold transition-colors duration-300 font-light"
                placeholder="e.g. Alexander Mercer"
              />
            </div>

            {/* Email Input */}
            <div className="form-el flex flex-col">
              <label htmlFor="email" className="text-[10px] uppercase tracking-[0.25em] text-bronze mb-1 font-medium">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="bg-transparent border-b border-stone/50 py-3 text-ink placeholder-stone focus:outline-none focus:border-gold transition-colors duration-300 font-light"
                placeholder="e.g. alexander@mercer.com"
              />
            </div>

            {/* Message Textarea */}
            <div className="form-el flex flex-col">
              <label htmlFor="message" className="text-[10px] uppercase tracking-[0.25em] text-bronze mb-1 font-medium">
                Desired Acquisition Details
              </label>
              <textarea
                id="message"
                name="message"
                required
                rows={4}
                value={formData.message}
                onChange={handleChange}
                className="bg-transparent border-b border-stone/50 py-3 text-ink placeholder-stone focus:outline-none focus:border-gold transition-colors duration-300 font-light resize-none"
                placeholder="e.g. Express interest in The Horizon pool residence details..."
              />
            </div>

            {/* Submit Button */}
            <div className="form-el pt-4 flex justify-center">
              <MagneticButton className="w-full">
                <button
                  type="submit"
                  className="w-full bg-ink text-cream hover:bg-gold hover:text-ink border border-transparent hover:border-gold py-4 px-8 uppercase tracking-[0.2em] font-medium transition-all duration-500 ease-in-out rounded-sm shadow-md"
                >
                  Request a Consultation
                </button>
              </MagneticButton>
            </div>
          </form>
        )}

        {/* Footer info */}
        <div className="text-center mt-20 text-[10px] tracking-[0.3em] uppercase text-stone/60">
          &copy; {new Date().getFullYear()} Charan Estates. All Rights Reserved.
        </div>
      </div>
    </section>
  );
};
