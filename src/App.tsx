import { useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { Preloader } from './components/Preloader';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ProjectsSection } from './components/ProjectsSection';
import { AboutSection } from './components/AboutSection';
import { SkillsSection } from './components/SkillsSection';
import { CertificatesSection } from './components/CertificatesSection';
import { ResumeSection } from './components/ResumeSection';
import { ContactFooter } from './components/ContactFooter';

export default function App() {
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash || hash === '#top') return;
    const id = hash.slice(1);
    const el = document.getElementById(id);
    if (el) {
      // Jump straight to deep-linked section once React mounts
      el.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white text-[#1d1d1f]">
        <a
          href="#work"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[110] focus:rounded-full focus:bg-[#1d1d1f] focus:px-4 focus:py-2 focus:text-sm focus:text-white"
        >
          Skip to projects
        </a>
        <Preloader />
        <Navbar />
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
    </MotionConfig>
  );
}
