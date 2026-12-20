import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowRight, Download, FileText, Printer } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import type { EngineeringProject, ResumeTrack } from '@/types';
import { Button } from '@/components/ui/Button';
import { profileData } from '@/data/profile';
import { cn } from '@/lib/cn';
import { useReducedMotion } from '@/lib/motion';
import { getEngineeringProject, getFeatured } from '@/lib/projects';
import { paths } from '@/lib/routes';
import { usePageTitle } from '@/lib/usePageTitle';
import { useFoldChoreography } from '@/components/effects/useFoldChoreography';
import { KineticScrambleHeading } from './resume/KineticScrambleHeading';
import { ResumeSheet, type ResumeSheetData } from './resume/ResumeSheet';
import { SectionNav } from './resume/SectionNav';
import { TrackSwitcher } from './resume/TrackSwitcher';
import {
  getResumeNavSections,
  useActiveResumeSection,
  useScrollProgressVar,
} from './resume/useResumeChoreography';
import './resume/resumeMotion.css';

gsap.registerPlugin(ScrollTrigger);

// Role-specific résumés. Each track (profile.resumes) picks its skill groups
// and selected projects and has its own PDF. The selected track lives in
// ?track= so a link can point straight at, say, the ML / CV résumé. The page
// prints cleanly: white paper, black text, no site chrome.

// Stand-in entries never appear on a resume; cap featured creative items at four.
const selectedCreative = getFeatured('creative', 4).filter((project) => !project.placeholder);

/** Page-level print rules that utilities cannot express: paper margins and a white page. */
// The skip link is fixed-position, so it would otherwise repeat on every printed page.
const PRINT_CSS =
  '@media print { @page { margin: 14mm 15mm; } html, body { background: #fff !important; } a[href="#main"] { display: none !important; } }';

const WIPE_DURATION_MS = 620;

interface TrackTransition {
  ghost: ResumeTrack;
  direction: 'next' | 'back';
}

function buildSheetData(track: ResumeTrack): ResumeSheetData {
  const { name: _name, title, status, location, bio, socials, skillGroups, experience, education, interests, achievements, leadership } =
    profileData;
  const identity = [status, location].filter(Boolean).join(' · ');
  const trackSkills = track.skillCategories
    .map((category) => skillGroups.find((group) => group.category === category))
    .filter((group) => group !== undefined);
  const trackProjects = track.projectSlugs
    .map((slug) => getEngineeringProject(slug))
    .filter((project): project is EngineeringProject => Boolean(project && !project.placeholder));

  return {
    title,
    identity,
    socials,
    summary: track.summary ?? bio,
    track,
    trackSkills,
    trackProjects,
    selectedCreative,
    experience,
    education,
    achievements,
    leadership,
    interests,
  };
}

export default function ResumePage() {
  usePageTitle('Resume');
  const { name, resumes } = profileData;
  const reducedMotion = useReducedMotion();
  const [searchParams, setSearchParams] = useSearchParams();
  const track = resumes.find((candidate) => candidate.id === searchParams.get('track')) ?? resumes[0];

  const [transition, setTransition] = useState<TrackTransition | null>(null);
  const [hasSwitchedTrack, setHasSwitchedTrack] = useState(false);
  const wipeTimerRef = useRef<number | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const lightFloodRef = useRef<HTMLElement>(null);

  const activeData = useMemo(() => buildSheetData(track), [track]);
  const navSections = useMemo(() => getResumeNavSections(track), [track]);
  const navSectionIds = useMemo(() => navSections.map((sec) => sec.id), [navSections]);
  const nameWords = useMemo(() => name.trim().split(/\s+/), [name]);

  useScrollProgressVar(lightFloodRef, reducedMotion);
  useFoldChoreography(stageRef, reducedMotion, { rebindKey: track.id });
  const { activeId, progress } = useActiveResumeSection(stageRef, navSectionIds, track.id);

  useEffect(() => {
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 900);
    return () => window.clearTimeout(id);
  }, [track.id]);

  useEffect(() => {
    return () => {
      if (wipeTimerRef.current !== null) window.clearTimeout(wipeTimerRef.current);
    };
  }, []);

  const selectTrack = useCallback(
    (id: ResumeTrack['id']) => {
      if (id === track.id) return;
      setHasSwitchedTrack(true);
      const fromIndex = resumes.findIndex((item) => item.id === track.id);
      const toIndex = resumes.findIndex((item) => item.id === id);

      if (!reducedMotion && fromIndex !== -1 && toIndex !== -1) {
        if (wipeTimerRef.current !== null) window.clearTimeout(wipeTimerRef.current);
        setTransition({
          ghost: track,
          direction: toIndex >= fromIndex ? 'next' : 'back',
        });
        wipeTimerRef.current = window.setTimeout(() => {
          setTransition(null);
          wipeTimerRef.current = null;
          ScrollTrigger.refresh();
        }, WIPE_DURATION_MS);
      } else {
        setTransition(null);
      }

      setSearchParams(id === resumes[0].id ? {} : { track: id }, { replace: true, preventScrollReset: true });
    },
    [reducedMotion, resumes, setSearchParams, track],
  );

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

  const wipeInClass =
    transition && !reducedMotion
      ? transition.direction === 'next'
        ? 'resume-wipe-in-next'
        : 'resume-wipe-in-back'
      : '';
  const wipeOutClass =
    transition && !reducedMotion
      ? transition.direction === 'next'
        ? 'resume-wipe-out-next'
        : 'resume-wipe-out-back'
      : '';

  return (
    <div className="resume-scope pb-24 sm:pb-28 print:-mt-(--nav-h) print:pb-0">
      <div aria-hidden="true" className="fold-progress-rail print:hidden">
        <div className="fold-progress-rail__bar" />
      </div>
      <style>{PRINT_CSS}</style>

      {/* ── Atmospheric hero + masked kinetic title ────────────────────────── */}
      <header className="resume-hero-stage -mt-(--nav-h) pb-8 pt-[calc(var(--nav-h)+2rem)] sm:pb-10 sm:pt-[calc(var(--nav-h)+2.75rem)] print:mt-0 print:pb-4 print:pt-0">
        <div aria-hidden="true" className="resume-hero-backdrop print:hidden">
          <div className="resume-hero-wash" />
          <div className="resume-sun" />
          <div className="resume-grain" />
        </div>

        <div className="mx-auto w-full max-w-[116rem] px-3 sm:px-6 lg:px-6 xl:px-10 2xl:px-14 print:max-w-none print:px-0">
          <div className="flex flex-col items-center text-center print:block print:text-left">
            <p className="resume-rise-pill inline-flex items-center gap-2 rounded-full border border-[var(--rs-hair-strong)] bg-[var(--rs-pill-bg)] px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-fg-muted backdrop-blur-md print:hidden">
              <FileText className="h-3.5 w-3.5 text-eng" aria-hidden="true" />
              <span>Resume · {resumes.length} tailored versions</span>
            </p>

            <h1
              id="resume-name"
              className="mt-4 font-display text-[clamp(2.35rem,5.6vw,4.35rem)] font-semibold leading-[1.03] tracking-[-0.038em] text-fg print:mt-0 print:text-3xl print:tracking-tight print:text-black"
            >
              {nameWords.map((word, index) => (
                <span key={`${word}-${index}`}>
                  {index > 0 && ' '}
                  <span className="resume-word-mask">
                    <span style={{ '--w': index } as CSSProperties}>{word}</span>
                  </span>
                </span>
              ))}
            </h1>

            <p
              style={{ '--d': 1 } as CSSProperties}
              className="resume-rise mt-3.5 max-w-[40rem] text-[15.5px] leading-[1.6] tracking-[-0.01em] text-fg-muted sm:text-[17px] print:hidden"
            >
              Computer science &amp; engineering at PEC Chandigarh — applied ML, computer vision, and full-stack
              systems. Pick a role track below or download the PDF.
            </p>

            <div
              style={{ '--d': 2 } as CSSProperties}
              className="resume-rise mt-5 flex flex-wrap items-center justify-center gap-3 print:hidden"
            >
              {track.pdfUrl && (
                <Button href={track.pdfUrl} download iconLeft={<Download className="h-4 w-4" />}>
                  Download {track.shortLabel} PDF
                </Button>
              )}
              <Button
                variant="secondary"
                tone="neutral"
                onClick={() => window.print()}
                iconLeft={<Printer className="h-4 w-4" />}
              >
                Print this page
              </Button>
              <Button to={paths.contact} variant="ghost" tone="neutral" iconRight={<ArrowRight className="h-4 w-4" />}>
                Contact
              </Button>
            </div>

            <div
              style={{ '--d': 3 } as CSSProperties}
              className="resume-rise mt-7 w-full max-w-[78rem] print:hidden"
            >
              <TrackSwitcher tracks={resumes} activeTrack={track} onSelect={selectTrack} />
            </div>

            <button
              type="button"
              onClick={() => jumpToSection('sec-intro')}
              style={{ '--d': 4 } as CSSProperties}
              className="resume-rise resume-pressable mt-5 inline-flex min-h-11 items-center gap-2 rounded-full px-3 font-mono text-[11px] uppercase tracking-[0.16em] text-fg-subtle transition-colors hover:text-eng print:hidden"
            >
              <span>Scroll to explore</span>
              <ArrowDown className="h-3.5 w-3.5 animate-bounce" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* ── Extreme-left sticky section rail + wide spaced resume blocks ────── */}
      <div className="mx-auto w-full max-w-[116rem] px-3 sm:px-6 lg:px-6 xl:px-10 2xl:px-14 print:max-w-none print:px-0">
        <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] xl:grid-cols-[16.5rem_minmax(0,1fr)] lg:gap-8 xl:gap-12 2xl:gap-14 print:block">
          <SectionNav
            sections={navSections}
            activeId={activeId}
            scrollProgress={progress}
            track={track}
            onJump={jumpToSection}
            onScrollTop={scrollToTop}
          />

          <div className="min-w-0">
            <article aria-labelledby="resume-name" className="resume-blocks-stage resume-sheet-arrive print:animate-none">
              {transition && (
                <div aria-hidden="true" inert className={cn(wipeOutClass, 'print:hidden')}>
                  <ResumeSheet data={buildSheetData(transition.ghost)} isGhost />
                </div>
              )}
              <div ref={stageRef} key={track.id} className={cn('relative z-1', wipeInClass)}>
                <ResumeSheet data={activeData} animateIntroOnMount={!hasSwitchedTrack} />
              </div>
            </article>

            {/* ── Scroll-scrubbed light-flood closing stage ──────────────────── */}
            <section
              ref={lightFloodRef}
              aria-labelledby="resume-next-heading"
              className="resume-light-flood mt-10 px-6 py-12 text-center sm:mt-14 sm:px-10 sm:py-16 print:hidden"
            >
              <div aria-hidden="true" className="resume-lf-sun" />
              <div className="resume-lf-copy relative z-1 mx-auto max-w-2xl">
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-eng">Next step</p>
                <KineticScrambleHeading
                  id="resume-next-heading"
                  as="h2"
                  variant="heading"
                  text="See the work behind the bullets."
                  className="mt-3 font-display text-[clamp(1.6rem,3.2vw,2.35rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-fg"
                />
                <KineticScrambleHeading
                  as="p"
                  variant="subtitle"
                  side="split"
                  text="Explore architecture notes and benchmarks in the engineering gallery, or get in touch to talk about roles and collaborations."
                  className="mx-auto mt-3.5 max-w-[60ch] text-[15.5px] leading-relaxed text-fg-muted sm:text-[16px]"
                />
                <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                  <Button to={paths.engineering} iconRight={<ArrowRight className="h-4 w-4" />}>
                    Explore engineering
                  </Button>
                  <Button to={paths.contact} variant="secondary" tone="neutral">
                    Get in touch
                  </Button>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
