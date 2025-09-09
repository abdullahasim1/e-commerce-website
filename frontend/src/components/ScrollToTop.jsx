import React, { useState, useEffect, useRef } from 'react';
import { ChevronUp } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

const ScrollToTop = () => {
  const [isVisible, setIsVisible] = useState(false);
  const buttonRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY;
      setIsVisible(scrolled > 300);
    };

    window.addEventListener('scroll', handleScroll);
    // Set initial state on mount
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (buttonRef.current) {
      // Animate button appearance
      gsap.fromTo(buttonRef.current, 
        { 
          opacity: 0, 
          scale: 0.5,
          y: 20
        },
        { 
          opacity: isVisible ? 1 : 0,
          scale: isVisible ? 1 : 0.5,
          y: isVisible ? 0 : 20,
          duration: 0.3,
          ease: "back.out(1.7)"
        }
      );
    }
  }, [isVisible]);

  const scrollToTop = () => {
    // Smooth scroll to top with GSAP
    gsap.to(window, {
      duration: 1,
      scrollTo: 0,
      ease: "power2.inOut"
    });

    // Button click animation
    if (buttonRef.current) {
      gsap.to(buttonRef.current, {
        scale: 0.8,
        duration: 0.1,
        ease: "power2.out",
        yoyo: true,
        repeat: 1
      });
    }
  };

  return (
    <>
      <button
        ref={buttonRef}
        onClick={scrollToTop}
        className={`
          fixed bottom-8 right-8 z-50 p-3 bg-blue-600 text-white rounded-full shadow-lg
          hover:bg-blue-700 transition-colors duration-200
          focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
          ${isVisible ? 'pointer-events-auto' : 'pointer-events-none'}
        `}
        style={{ display: isVisible ? 'block' : 'none' }}
        aria-label="Scroll to top"
      >
        <ChevronUp className="h-6 w-6" />
      </button>
    </>
  );
};

export default ScrollToTop;
