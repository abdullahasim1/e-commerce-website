import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TextPlugin } from 'gsap/TextPlugin';

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger, TextPlugin);

// Animation presets
export const animationPresets = {
  fadeIn: {
    opacity: 0,
    y: 30,
    duration: 0.8,
    ease: "power2.out"
  },
  slideInLeft: {
    x: -100,
    opacity: 0,
    duration: 0.8,
    ease: "power2.out"
  },
  slideInRight: {
    x: 100,
    opacity: 0,
    duration: 0.8,
    ease: "power2.out"
  },
  scaleIn: {
    scale: 0.8,
    opacity: 0,
    duration: 0.6,
    ease: "back.out(1.7)"
  },
  bounceIn: {
    scale: 0.3,
    opacity: 0,
    duration: 0.8,
    ease: "back.out(1.7)"
  },
  stagger: {
    stagger: 0.1,
    ease: "power2.out"
  }
};

// Page transition animations
export const pageTransitions = {
  pageEnter: (element) => {
    gsap.fromTo(element, 
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }
    );
  },
  
  pageExit: (element) => {
    gsap.to(element, {
      opacity: 0,
      y: -20,
      duration: 0.4,
      ease: "power2.in"
    });
  }
};

// Hero section animations
export const heroAnimations = {
  animateHero: (heroRef) => {
    const tl = gsap.timeline();
    
    tl.fromTo(heroRef.current.querySelector('.hero-title'), 
      { opacity: 0, y: 50 },
      { opacity: 1, y: 0, duration: 1, ease: "power2.out" }
    )
    .fromTo(heroRef.current.querySelector('.hero-subtitle'), 
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" },
      "-=0.5"
    )
    .fromTo(heroRef.current.querySelector('.hero-cta'), 
      { opacity: 0, scale: 0.8 },
      { opacity: 1, scale: 1, duration: 0.6, ease: "back.out(1.7)" },
      "-=0.3"
    );
  }
};

// Product card animations
export const productAnimations = {
  animateProductCards: (cards) => {
    gsap.fromTo(cards, 
      { opacity: 0, y: 50, scale: 0.9 },
      { 
        opacity: 1, 
        y: 0, 
        scale: 1, 
        duration: 0.8, 
        stagger: 0.1,
        ease: "power2.out",
        scrollTrigger: {
          trigger: cards[0],
          start: "top 80%",
          end: "bottom 20%",
          toggleActions: "play none none reverse"
        }
      }
    );
  },
  
  animateProductHover: (card) => {
    gsap.to(card, {
      y: -10,
      scale: 1.02,
      duration: 0.3,
      ease: "power2.out"
    });
  },
  
  animateProductLeave: (card) => {
    gsap.to(card, {
      y: 0,
      scale: 1,
      duration: 0.3,
      ease: "power2.out"
    });
  }
};

// Cart animations
export const cartAnimations = {
  animateAddToCart: (button) => {
    const tl = gsap.timeline();
    
    tl.to(button, {
      scale: 1.2,
      duration: 0.1,
      ease: "power2.out"
    })
    .to(button, {
      scale: 1,
      duration: 0.1,
      ease: "power2.out"
    });
  },
  
  animateCartIcon: (icon) => {
    gsap.to(icon, {
      rotation: 360,
      scale: 1.3,
      duration: 0.5,
      ease: "back.out(1.7)"
    });
  }
};

// Navigation animations
export const navAnimations = {
  animateNavbar: (navbar) => {
    gsap.fromTo(navbar, 
      { y: -100, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.8, ease: "power2.out" }
    );
  },
  
  animateMobileMenu: (menu, isOpen) => {
    if (isOpen) {
      gsap.to(menu, {
        x: 0,
        duration: 0.4,
        ease: "power2.out"
      });
    } else {
      gsap.to(menu, {
        x: "100%",
        duration: 0.4,
        ease: "power2.in"
      });
    }
  }
};

// Text animations
export const textAnimations = {
  typeWriter: (element, text, speed = 0.05) => {
    gsap.to(element, {
      duration: text.length * speed,
      text: text,
      ease: "none"
    });
  },
  
  animateText: (element) => {
    gsap.fromTo(element, 
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" }
    );
  }
};

// Loading animations
export const loadingAnimations = {
  animateSpinner: (spinner) => {
    gsap.to(spinner, {
      rotation: 360,
      duration: 1,
      repeat: -1,
      ease: "none"
    });
  },
  
  animateSkeleton: (skeleton) => {
    gsap.to(skeleton, {
      opacity: 0.5,
      duration: 1,
      repeat: -1,
      yoyo: true,
      ease: "power2.inOut"
    });
  }
};

// Scroll-triggered animations
export const scrollAnimations = {
  fadeInOnScroll: (elements) => {
    gsap.fromTo(elements, 
      { opacity: 0, y: 50 },
      { 
        opacity: 1, 
        y: 0, 
        duration: 0.8,
        stagger: 0.1,
        ease: "power2.out",
        scrollTrigger: {
          trigger: elements[0],
          start: "top 80%",
          end: "bottom 20%",
          toggleActions: "play none none reverse"
        }
      }
    );
  },
  
  slideInOnScroll: (elements, direction = 'left') => {
    const xValue = direction === 'left' ? -100 : 100;
    
    gsap.fromTo(elements, 
      { opacity: 0, x: xValue },
      { 
        opacity: 1, 
        x: 0, 
        duration: 0.8,
        stagger: 0.1,
        ease: "power2.out",
        scrollTrigger: {
          trigger: elements[0],
          start: "top 80%",
          end: "bottom 20%",
          toggleActions: "play none none reverse"
        }
      }
    );
  }
};

// Parallax effects
export const parallaxEffects = {
  parallaxBackground: (element, speed = 0.5) => {
    gsap.to(element, {
      yPercent: -50 * speed,
      ease: "none",
      scrollTrigger: {
        trigger: element,
        start: "top bottom",
        end: "bottom top",
        scrub: true
      }
    });
  }
};

// Utility functions
export const animationUtils = {
  // Kill all animations on an element
  killAnimations: (element) => {
    gsap.killTweensOf(element);
  },
  
  // Pause all animations
  pauseAnimations: () => {
    gsap.globalTimeline.pause();
  },
  
  // Resume all animations
  resumeAnimations: () => {
    gsap.globalTimeline.resume();
  },
  
  // Create a smooth scroll to element
  smoothScrollTo: (element, offset = 0) => {
    gsap.to(window, {
      duration: 1,
      scrollTo: { y: element, offsetY: offset },
      ease: "power2.inOut"
    });
  }
};

// Initialize animations on page load
export const initializeAnimations = () => {
  // Set default ease
  gsap.defaults({ ease: "power2.out" });
  
  // Refresh ScrollTrigger on route changes
  ScrollTrigger.refresh();
};

export default {
  animationPresets,
  pageTransitions,
  heroAnimations,
  productAnimations,
  cartAnimations,
  navAnimations,
  textAnimations,
  loadingAnimations,
  scrollAnimations,
  parallaxEffects,
  animationUtils,
  initializeAnimations
};
