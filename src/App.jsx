import { useState, useEffect } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SideNav, NAV_ITEMS } from './components/layout/SideNav';
import { TopHudBar } from './components/layout/TopHudBar';
import { MobileNav } from './components/layout/MobileNav';
import { Footer } from './components/layout/Footer';
import { Hero } from './components/sections/Hero';
import { About } from './components/sections/About';
import { AiLifecycle } from './components/sections/AiLifecycle';
import { Skills } from './components/sections/Skills';
import { Projects } from './components/sections/Projects';
import { Contact } from './components/sections/Contact';
import { ProjectDossierDrawer } from './components/ui/ProjectDossierDrawer';
import { SectionBridge } from './components/ui/SectionBridge';
import { useSmoothScroll } from './lib/useSmoothScroll';

function getInitialTheme() {
  try {
    const saved = localStorage.getItem('sh-portfolio-theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore storage errors
  }
  return 'dark';
}

function getInitialLiteMode() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function App() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [liteMode, setLiteMode] = useState(getInitialLiteMode);
  const [activeSection, setActiveSection] = useState('hero');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [inspectedProject, setInspectedProject] = useState(null);

  // Unified Lenis + GSAP ScrollTrigger engine (auto-pauses when dossier drawer is open)
  useSmoothScroll({
    disabled: liteMode,
    paused: Boolean(inspectedProject),
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('sh-portfolio-theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  // Refresh ScrollTrigger measurements cleanly whenever 3D Lite mode toggles layout heights
  useEffect(() => {
    const id = setTimeout(() => ScrollTrigger.refresh(), 160);
    return () => clearTimeout(id);
  }, [liteMode]);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      setScrollProgress(maxScroll > 0 ? Math.min(window.scrollY / maxScroll, 1) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: 0.01 }
    );

    NAV_ITEMS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [liteMode]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  const toggleLite = () => setLiteMode((prev) => !prev);

  return (
    <div className="min-h-screen bg-(--color-bg) text-(--color-ink)">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:bg-(--color-accent) focus:text-(--color-on-accent) focus:font-mono focus:text-xs"
      >
        Skip to main content
      </a>

      <SideNav
        activeSection={activeSection}
        scrollProgress={scrollProgress}
        theme={theme}
        onToggleTheme={toggleTheme}
        liteMode={liteMode}
        onToggleLite={toggleLite}
      />

      <MobileNav
        activeSection={activeSection}
        theme={theme}
        onToggleTheme={toggleTheme}
        liteMode={liteMode}
        onToggleLite={toggleLite}
      />

      <TopHudBar
        activeSection={activeSection}
        theme={theme}
        onToggleTheme={toggleTheme}
        liteMode={liteMode}
        onToggleLite={toggleLite}
      />

      <main id="main-content" className="pl-0 md:pl-16">
        <Hero theme={theme} liteMode={liteMode} />

        <SectionBridge
          fromCode="SYS-00 // SURVEY"
          toCode="SYS-01 // OPERATOR"
          label="DESCENT COMPLETE"
        />

        <About />

        <SectionBridge
          fromCode="SYS-01 // PROFILE"
          toCode="SYS-02 // AIC FACTORY"
          label="ENTERING AI-SDLC PIPELINE"
          accent="var(--color-data)"
        />

        <AiLifecycle
          theme={theme}
          liteMode={liteMode}
          onInspectProject={setInspectedProject}
        />

        <SectionBridge
          fromCode="SYS-02 // FACTORY"
          toCode="SYS-03 // ORBITAL SYSTEM"
          label="ASCENDING TO SKILL TOPOLOGY"
          accent="var(--color-accent)"
        />

        <Skills theme={theme} liteMode={liteMode} />

        <SectionBridge
          fromCode="SYS-03 // ORBITAL MAP"
          toCode="SYS-04 // ARCHIVES"
          label="DEPLOYED SYSTEMS & RESEARCH"
          accent="var(--color-amber)"
        />

        <Projects onInspectProject={setInspectedProject} />

        <SectionBridge
          fromCode="SYS-04 // ARCHIVES"
          toCode="SYS-05 // COMM RELAY"
          label="ESTABLISHING UPLINK"
          accent="var(--color-ok)"
        />

        <Contact theme={theme} liteMode={liteMode} />
        <Footer />
      </main>

      <ProjectDossierDrawer
        project={inspectedProject}
        onClose={() => setInspectedProject(null)}
      />
    </div>
  );
}

export default App;
