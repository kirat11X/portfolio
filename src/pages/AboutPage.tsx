import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Lightbox } from '@/components/ui/Lightbox';
import { useReducedMotion } from '@/lib/motion';
import { usePageTitle } from '@/lib/usePageTitle';
import { useFoldChoreography } from '@/components/effects/useFoldChoreography';
import { AboutHero } from './about/AboutHero';
import { AboutSectionNav } from './about/AboutSectionNav';
import { AssemblyReplay } from './about/AssemblyReplay';
import { BeyondSection } from './about/BeyondSection';
import { EcosystemMarquee } from './about/EcosystemMarquee';
import { JourneySection } from './about/JourneySection';
import { RecognitionSection } from './about/RecognitionSection';
import { RECOGNITION_GALLERY } from './about/aboutMedia';
import { StudioGrid } from './about/StudioGrid';
import {
  ABOUT_NAV_SECTIONS,
  useAboutScrollChoreography,
  useActiveAboutSection,
} from './about/useAboutChoreography';
import './about/aboutMotion.css';

gsap.registerPlugin(ScrollTrigger);

export default function AboutPage() {
  usePageTitle('About');
  const reducedMotion = useReducedMotion();
  const pageRef = useRef<HTMLDivElement>(null);

  const [replayActive, setReplayActive] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState<number | null>(null);

  const sectionIds = useMemo(() => ABOUT_NAV_SECTIONS.map((sec) => sec.id), []);
  useAboutScrollChoreography(pageRef, reducedMotion);
  useFoldChoreography(pageRef, reducedMotion);
  const { activeId, progress } = useActiveAboutSection(pageRef, sectionIds);

  useEffect(() => {
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 800);
    return () => window.clearTimeout(id);
  }, []);

  const jumpToSection = useCallback(
    (sectionId: string) => {
      const target = document.getElementById(sectionId);
      if (!target) return;
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    },
    [reducedMotion],
  );

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  }, [reducedMotion]);

  const startReplay = useCallback(() => {
    if (reducedMotion) return;
    window.scrollTo({ top: 0, behavior: 'auto' });
    setReplayActive(true);
  }, [reducedMotion]);

  return (
    <div ref={pageRef} className="about-scope relative pb-24 sm:pb-28">
      <div aria-hidden="true" className="fold-progress-rail">
        <div className="fold-progress-rail__bar" />
      </div>
      {/* Fixed 2px reading-progress bar */}
      <div
        aria-hidden="true"
        className="about-progress-bar"
        style={{ transform: `scaleX(${Math.max(0.02, progress)})` }}
      />

      {/* Full-viewport matte film grain */}
      <div aria-hidden="true" className="about-grain" />

      {/* Optional "Replay build" wireframe/cursor assembly overlay */}
      <AssemblyReplay active={replayActive} onComplete={() => setReplayActive(false)} />

      {/* 00 — Cinematic Identity Hero */}
      <AboutHero
        onJumpToStudio={() => jumpToSection('sec-about-studio')}
        onReplayBuild={startReplay}
      />

      {/* Sticky Section Nav + Chapters 01..05 */}
      <div className="mx-auto w-full max-w-[116rem] px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-14">
        <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8 xl:grid-cols-[16.5rem_minmax(0,1fr)] xl:gap-12 2xl:gap-14">
          <AboutSectionNav
            sections={ABOUT_NAV_SECTIONS}
            activeId={activeId}
            scrollProgress={progress}
            reducedMotion={reducedMotion}
            onJump={jumpToSection}
            onScrollTop={scrollToTop}
            onReplayBuild={startReplay}
          />

          <div className="min-w-0">
            <StudioGrid />
            <EcosystemMarquee />
            <JourneySection />
            <RecognitionSection onOpenGallery={(idx) => setGalleryIndex(idx)} />
            <BeyondSection />
          </div>
        </div>
      </div>

      {/* Recognition visual Lightbox portal */}
      <Lightbox
        items={RECOGNITION_GALLERY}
        index={galleryIndex}
        onClose={() => setGalleryIndex(null)}
        onIndexChange={setGalleryIndex}
        label="Recognition and selected project visuals"
      />
    </div>
  );
}
