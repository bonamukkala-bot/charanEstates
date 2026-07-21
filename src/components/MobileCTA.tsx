/**
 * MobileCTA
 * ─────────
 * Slim fixed bottom bar, visible only on mobile (md:hidden).
 * Single "Enquire Now" button that smooth-scrolls to #contact.
 * Includes env(safe-area-inset-bottom) padding for iOS home indicator.
 * pointer-events: all (it's a real interactive element, not an overlay).
 * z-index: 9000 — above content, below film-grain (9998) and cursor (99999).
 */
import React, { useEffect, useState } from 'react';

export const MobileCTA: React.FC = () => {
  // Hide the bar when user has already scrolled to the Contact section
  // so it doesn't obscure the form itself
  const [isContactVisible, setIsContactVisible] = useState(false);

  useEffect(() => {
    const contactSection = document.getElementById('contact');
    if (!contactSection) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsContactVisible(entry.isIntersecting),
      { threshold: 0.1 }
    );
    observer.observe(contactSection);
    return () => observer.disconnect();
  }, []);

  const handleClick = () => {
    const contact = document.getElementById('contact');
    if (!contact) return;
    // Native smooth scroll — Lenis only runs on desktop, so this is fine for mobile
    contact.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (isContactVisible) return null;

  return (
    <div
      className="md:hidden fixed left-0 right-0 bottom-0 z-[9000]"
      style={{
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        background: 'rgba(245, 239, 228, 0.95)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderTop: '1px solid rgba(200, 169, 106, 0.25)',
      }}
    >
      <div className="px-6 py-3">
        <button
          onClick={handleClick}
          className="w-full bg-ink text-cream py-3.5 px-6 uppercase tracking-[0.2em] text-sm font-medium rounded-sm transition-all duration-300 hover:bg-gold hover:text-ink"
        >
          Enquire Now
        </button>
      </div>
    </div>
  );
};

export default MobileCTA;
