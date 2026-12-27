import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function useSmoothScroll({ disabled = false, paused = false }) {
  const lenisRef = useRef(null);

  useEffect(() => {
    if (disabled) {
      ScrollTrigger.refresh();
      return;
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      ScrollTrigger.refresh();
      return;
    }

    const lenis = new Lenis({
      duration: 1.12,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4,
    });

    lenisRef.current = lenis;
    window.__shLenis = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Smoothly handle in-page hash anchor navigation via Lenis
    const onAnchorClick = (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute('href');
      if (!hash || hash === '#') return;
      const targetEl = document.querySelector(hash);
      if (!targetEl) return;
      e.preventDefault();
      const offset = hash === '#hero' ? 0 : -56;
      lenis.scrollTo(targetEl, { offset, duration: 1.15 });
    };
    document.addEventListener('click', onAnchorClick);

    const refreshTriggers = () => ScrollTrigger.refresh();
    const refreshId = setTimeout(refreshTriggers, 180);
    window.addEventListener('load', refreshTriggers);
    document.fonts?.ready?.then(refreshTriggers);

    return () => {
      clearTimeout(refreshId);
      window.removeEventListener('load', refreshTriggers);
      document.removeEventListener('click', onAnchorClick);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
      if (window.__shLenis === lenis) {
        delete window.__shLenis;
      }
    };
  }, [disabled]);

  // Pause Lenis scrolling cleanly whenever a modal drawer or mobile menu is open
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (paused) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [paused]);

  return lenisRef;
}

export function smoothScrollToY(y) {
  if (typeof window === 'undefined') return;
  if (window.__shLenis) {
    window.__shLenis.scrollTo(y, { duration: 1.15 });
  } else {
    window.scrollTo({ top: y, behavior: 'smooth' });
  }
}
