import { useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { ThemeProvider } from './context/ThemeContext';
import { PullCordSwitch } from './components/PullCordSwitch';
import { ClayRobotCompanion } from './components/ClayRobot';
import { Preloader } from './components/Preloader';
import { GardenScrollSidebar } from './components/GardenScrollSidebar';
import { ClickEffects } from './components/ClickEffects';
import { ButtonRipple } from './components/ButtonRipple';
import { SmoothScroll } from './components/SmoothScroll';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ProjectsSection } from './components/ProjectsSection';
import { AboutSection } from './components/AboutSection';
import { SkillsSection } from './components/SkillsSection';
import { CertificatesSection } from './components/CertificatesSection';
import { ResumeSection } from './components/ResumeSection';
import { ContactFooter } from './components/ContactFooter';

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}>
      <ThemeProvider>
        <div className="min-h-screen overflow-x-clip bg-[var(--bg)] text-[var(--ink)]">
          <a
            href="#work"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[110] focus:rounded-full focus:bg-[var(--accent-btn-bg)] focus:px-4 focus:py-2 focus:text-sm focus:text-[var(--accent-btn-fg)]"
          >
            Skip to projects
          </a>
          <Preloader />
          <SmoothScroll />
          <ClickEffects />
          <ButtonRipple />
          <PullCordSwitch />
          <ClayRobotCompanion />
          <GardenScrollSidebar hidden={menuOpen} />
          <Navbar open={menuOpen} onOpenChange={setMenuOpen} />
          {/* Smoothly shifts page left in lockstep with the right-hand split drawer on md+ */}
          <div
            className={`transition-transform duration-[680ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
              menuOpen ? 'md:-translate-x-[25vw]' : 'translate-x-0'
            }`}
          >
            <main>
              <Hero />
              <ProjectsSection />
              <AboutSection />
              <SkillsSection />
              <CertificatesSection />
              <ResumeSection />
            </main>
            <ContactFooter />
          </div>
        </div>
      </ThemeProvider>
    </MotionConfig>
  );
}
