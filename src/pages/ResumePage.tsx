import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { ArrowRight, ArrowUp, Download, FileText, Printer } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import type { EngineeringProject, ResumeTrack } from '@/types';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { profileData } from '@/data/profile';
import { cn } from '@/lib/cn';
import { useReducedMotion } from '@/lib/motion';
import { getEngineeringProject, getFeatured } from '@/lib/projects';
import { paths } from '@/lib/routes';
import { usePageTitle } from '@/lib/usePageTitle';
import { ResumeSheet, type ResumeSheetData } from './resume/ResumeSheet';
import { TrackSwitcher } from './resume/TrackSwitcher';
import {
  useResumeScrollChoreography,
  useScrollDockState,
  useScrollProgressVar,
} from './resume/useResumeChoreography';
import './resume/resumeMotion.css';

// Role-specific résumés. Each track (profile.resumes) picks its skill groups
// and selected projects and has its own PDF. The selected track lives in
// ?track= so a link can point straight at, say, the ML / CV résumé. The page
// prints cleanly: white paper, black text, no site chrome.

// Stand-in entries never appear on a resume; cap random featured creative items at four.
const selectedCreative = getFeatured('creative', 4).filter((project) => !project.placeholder);

/** Page-level print rules that utilities cannot express: paper margins and a white page. */
// The skip link is fixed-position, so it would otherwise repeat on every printed page.
const PRINT_CSS =
  '@media print { @page { margin: 14mm 15mm; } html, body { background: #fff !important; } a[href="#main"] { display: none !important; } }';

const WIPE_DURATION_MS = 680;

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
  const wipeTimerRef = useRef<number | null>(null);
  const stageRef = useRef<HTMLElement>(null);
  const lightFloodRef = useRef<HTMLElement>(null);

  const activeData = useMemo(() => buildSheetData(track), [track]);
  const nameWords = useMemo(() => name.trim().split(/\s+/), [name]);

  useResumeScrollChoreography(stageRef, track.id, reducedMotion);
  useScrollProgressVar(lightFloodRef, reducedMotion);
  const dockState = useScrollDockState(420);

  useEffect(() => {
    return () => {
      if (wipeTimerRef.current !== null) window.clearTimeout(wipeTimerRef.current);
    };
  }, []);

  const selectTrack = useCallback(
    (id: ResumeTrack['id']) => {
      if (id === track.id) return;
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
        }, WIPE_DURATION_MS);
      } else {
        setTransition(null);
      }

      setSearchParams(id === resumes[0].id ? {} : { track: id }, { replace: true, preventScrollReset: true });
    },
    [reducedMotion, resumes, setSearchParams, track],
  );

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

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
      <style>{PRINT_CSS}</style>

      {/* ── Atmospheric sunrise hero + masked kinetic title ────────────────── */}
      <header className="resume-hero-stage -mt-(--nav-h) pb-10 pt-[calc(var(--nav-h)+2.75rem)] sm:pb-14 sm:pt-[calc(var(--nav-h)+4rem)] print:mt-0 print:pb-4 print:pt-0">
        <div aria-hidden="true" className="resume-hero-backdrop print:hidden">
          <div className="resume-hero-wash" />
          <div className="resume-sun" />
          <div className="resume-grain" />
        </div>

        <Container size="lg" className="max-w-[68rem] print:max-w-none print:px-0">
          <div className="flex flex-col items-center text-center print:block print:text-left">
            <p className="resume-rise-pill inline-flex items-center gap-2 rounded-full border border-[var(--rs-hair-strong)] bg-[var(--rs-pill-bg)] px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-fg-muted backdrop-blur-md print:hidden">
              <FileText className="h-3.5 w-3.5 text-[var(--rs-ember-label)]" aria-hidden="true" />
              <span>Resume · {resumes.length} tailored versions</span>
            </p>

            <h1
              id="resume-name"
              className="mt-6 font-display text-[clamp(2.45rem,6.4vw,4.9rem)] font-semibold leading-[1.03] tracking-[-0.038em] text-fg print:mt-0 print:text-3xl print:tracking-tight print:text-black"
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
              className="resume-rise mt-5 max-w-[36rem] text-[15.5px] leading-[1.6] tracking-[-0.01em] text-fg-muted sm:text-[17px] print:hidden"
            >
              Four versions, each tuned to a kind of role. Pick one to read it here or download the PDF.
            </p>

            <div
              style={{ '--d': 2 } as CSSProperties}
              className="resume-rise mt-7 flex flex-wrap items-center justify-center gap-3 print:hidden"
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
            </div>

            <div
              style={{ '--d': 3 } as CSSProperties}
              className="resume-rise mt-10 w-full print:hidden"
            >
              <TrackSwitcher tracks={resumes} activeTrack={track} onSelect={selectTrack} />
            </div>
          </div>
        </Container>
      </header>

      {/* ── Main resume stage with directional clip-path wipe ──────────────── */}
      <Container size="lg" className="max-w-[68rem] print:max-w-none print:px-0">
        <article
          ref={stageRef}
          aria-labelledby="resume-name"
          className="resume-stage resume-sheet-arrive"
        >
          {transition && (
            <div aria-hidden="true" inert className={cn(wipeOutClass, 'print:hidden')}>
              <ResumeSheet data={buildSheetData(transition.ghost)} isGhost />
            </div>
          )}
          <div key={track.id} className={cn('relative z-1', wipeInClass)}>
            <ResumeSheet data={activeData} />
          </div>
        </article>

        {/* ── Scroll-scrubbed light-flood closing stage ──────────────────────── */}
        <section
          ref={lightFloodRef}
          aria-labelledby="resume-next-heading"
          className="resume-light-flood mt-14 px-6 py-14 text-center sm:mt-20 sm:px-12 sm:py-20 print:hidden"
        >
          <div aria-hidden="true" className="resume-lf-sun" />
          <div className="resume-lf-copy relative z-1 mx-auto max-w-xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--rs-ember-label)]">
              Next step
            </p>
            <h2
              id="resume-next-heading"
              className="mt-3 font-display text-[clamp(1.65rem,3.4vw,2.45rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-fg"
            >
              See the work behind the bullets.
            </h2>
            <p className="mt-4 text-[15.5px] leading-relaxed text-fg-muted sm:text-[16.5px]">
              Browse full engineering case studies with architecture notes, or reach out directly to talk about roles and collaborations.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button to={paths.engineering} iconRight={<ArrowRight className="h-4 w-4" />}>
                Explore engineering
              </Button>
              <Button to={paths.contact} variant="secondary" tone="neutral">
                Get in touch
              </Button>
            </div>
          </div>
        </section>
      </Container>

      {/* ── Tucking quick-action dock (appears on scroll up, tucks on down) ── */}
      <div
        data-dock={dockState}
        aria-hidden={dockState !== 'visible'}
        inert={dockState !== 'visible'}
        className="resume-quick-dock fixed bottom-5 left-1/2 z-40 flex items-center gap-1.5 rounded-full border border-[var(--rs-hair-strong)] bg-[var(--glass-strong-bg)] p-1.5 shadow-panel backdrop-blur-xl print:hidden"
      >
        <span className="px-3 font-mono text-[11px] uppercase tracking-[0.14em] text-fg-muted">
          {track.shortLabel}
        </span>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3.5 text-xs font-medium text-fg-muted transition-colors hover:bg-[var(--rs-surface-sunk)] hover:text-fg"
        >
          <Printer className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Print</span>
        </button>
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Scroll to top of resume"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[var(--rs-pill-active-bg)] px-3.5 text-xs font-semibold text-[#140a05] shadow-sm transition-transform hover:-translate-y-0.5"
        >
          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Top</span>
        </button>
      </div>
    </div>
  );
}
