import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowRight, Box, Shuffle, Sparkles, TriangleAlert, X } from 'lucide-react';
import { ProjectCard } from '@/components/gallery/ProjectCard';
import { Button } from '@/components/ui/Button';
import { SocialIcon } from '@/components/ui/Icons';
import { MagneticWrap } from '@/components/ui/MagneticWrap';
import { Tag } from '@/components/ui/Tag';
import { creativeCategories } from '@/data/categories';
import { profileData } from '@/data/profile';
import { cn } from '@/lib/cn';
import { useReducedMotion } from '@/lib/motion';
import { countByCategory, getFeatured, getProjects, sampleFeaturedCreative } from '@/lib/projects';
import { paths } from '@/lib/routes';
import { useViewStore } from '@/lib/viewMode';
import { useFoldChoreography } from '@/components/effects/useFoldChoreography';
import { AboutSectionNav } from '@/pages/about/AboutSectionNav';
import { AssemblyReplay } from '@/pages/about/AssemblyReplay';
import {
  useAboutScrollChoreography,
  useAboutScrollVar,
  useActiveAboutSection,
  useHeroParallax,
  useSlidingIndicator,
  type AboutNavSection,
} from '@/pages/about/useAboutChoreography';
import '@/pages/about/aboutMotion.css';
import { KineticScrambleHeading } from '@/pages/resume/KineticScrambleHeading';
import { DistrictMap } from './DistrictMap';

gsap.registerPlugin(ScrollTrigger);

// The 2D overview of the portfolio: shown when the visitor picks the classic
// view, and as the fallback when WebGL is unavailable or the world fails.
// Everything here is read from the data files.

const featuredEngineering = getFeatured('engineering', 5);
const initialFeaturedCreative = getFeatured('creative', 4);
const engCount = getProjects('engineering').filter((p) => !p.placeholder).length;
const creCount = getProjects('creative').filter((p) => !p.placeholder).length;

const activeCreativeCategories = (() => {
  const counts = countByCategory('creative');
  const populated = creativeCategories.filter((category) => counts.has(category.id));
  return populated.length ? populated : creativeCategories;
})();

const HOME_NAV_SECTIONS: AboutNavSection[] = [
  { id: 'sec-home-hero', index: '00', label: 'Overview' },
  { id: 'sec-home-engineering', index: '01', label: 'Engineering' },
  { id: 'sec-home-creative', index: '02', label: 'Creative' },
  { id: 'sec-home-skills', index: '03', label: 'Capabilities' },
  { id: 'sec-home-about', index: '04', label: 'About me' },
  { id: 'sec-home-contact', index: '05', label: 'Contact' },
];

type SkillFilter = 'all' | 'eng' | 'cre';

/** Column classes that keep a row of `count` cards free of orphans. */
function gridColumns(count: number): string {
  if (count >= 4) return 'sm:grid-cols-2 xl:grid-cols-4';
  if (count === 3) return 'md:grid-cols-3';
  if (count === 2) return 'sm:grid-cols-2';
  return 'max-w-md';
}

export function ClassicHome() {
  const notice = useViewStore((s) => s.notice);
  const clearNotice = useViewStore((s) => s.clearNotice);
  const reducedMotion = useReducedMotion();

  const pageRef = useRef<HTMLDivElement>(null);
  const [replayActive, setReplayActive] = useState(false);

  const sectionIds = useMemo(() => HOME_NAV_SECTIONS.map((sec) => sec.id), []);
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
    <div ref={pageRef} className="classic-scope relative pb-24 sm:pb-28">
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

      {/* Notice banner when falling back from lost WebGL context */}
      {notice && (
        <div className="relative z-10 mx-auto w-full max-w-[116rem] px-4 pt-6 sm:px-6 lg:px-8 xl:px-12 2xl:px-14">
          <Notice message={notice} onDismiss={clearNotice} />
        </div>
      )}

      {/* 00 — Cinematic Classic Overview Hero */}
      <Hero
        reducedMotion={reducedMotion}
        onJumpToWork={() => jumpToSection('sec-home-engineering')}
        onReplayBuild={startReplay}
      />

      {/* Sticky Section Nav + Chapters 01..05 */}
      <div className="mx-auto w-full max-w-[116rem] px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-14">
        <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8 xl:grid-cols-[16.5rem_minmax(0,1fr)] xl:gap-12 2xl:gap-14">
          <AboutSectionNav
            sections={HOME_NAV_SECTIONS}
            activeId={activeId}
            scrollProgress={progress}
            reducedMotion={reducedMotion}
            asideLabel="Portfolio overview sections"
            secondaryLink={{ to: paths.about, label: 'About me' }}
            mobileActionLink={{ to: paths.about, label: 'About' }}
            onJump={jumpToSection}
            onScrollTop={scrollToTop}
            onReplayBuild={startReplay}
          />

          <div className="min-w-0">
            <FeaturedEngineering />
            <CreativeHighlights />
            <Skills />
            <AboutTeaser />
            <ContactCallout reducedMotion={reducedMotion} />
          </div>
        </div>
      </div>
    </div>
  );
}

function Notice({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  return (
    <div
      role="status"
      className="flex items-center gap-3 rounded-card border border-signal/30 bg-signal/[0.07] py-1.5 pl-4 pr-1.5 text-sm text-signal"
    >
      <TriangleAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
      <p className="flex-1 py-2 leading-snug">{message}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notice"
        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-signal/80 transition-colors duration-200 hover:bg-signal/10 hover:text-signal"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

function Hero({
  reducedMotion,
  onJumpToWork,
  onReplayBuild,
}: {
  reducedMotion: boolean;
  onJumpToWork: () => void;
  onReplayBuild: () => void;
}) {
  const webgl = useViewStore((s) => s.webgl);
  const setMode = useViewStore((s) => s.setMode);
  const { name, title, tagline, status, location } = profileData;

  const heroRef = useRef<HTMLElement>(null);
  const watermarkRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);

  useHeroParallax(heroRef, watermarkRef, cardRef, copyRef, reducedMotion);

  const nameWords = name.trim().split(/\s+/);

  const enterWorld = () => {
    window.scrollTo(0, 0);
    setMode('world');
  };

  return (
    <section
      id="sec-home-hero"
      ref={heroRef}
      aria-labelledby="home-title"
      className="about-hero-stage -mt-(--nav-h) pb-14 pt-[calc(var(--nav-h)+2.25rem)] sm:pb-16 sm:pt-[calc(var(--nav-h)+3.25rem)] lg:pb-20"
    >
      {/* Horizon wash + giant masked parallax watermark */}
      <div aria-hidden="true" className="about-hero-backdrop">
        <div className="about-hero-wash" />
        <div
          ref={watermarkRef}
          className="pointer-events-none flex justify-center pt-[calc(var(--nav-h)+0.5rem)]"
        >
          <span className="about-watermark select-none">KRITANSH</span>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[116rem] px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-14">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-12 xl:gap-16">
          <div ref={copyRef} className="min-w-0 lg:col-span-7">
            <div className="about-rise flex flex-wrap items-center gap-3" style={{ '--d': 0 } as CSSProperties}>
              <span className="inline-flex min-h-9 items-center gap-2 rounded-2xl border border-[var(--ab-hair-strong)] bg-[var(--ab-pill-bg)] px-3.5 py-1.5 font-mono text-[11px] uppercase leading-snug tracking-[0.15em] text-fg-muted backdrop-blur-md sm:rounded-full sm:py-1">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-eng" aria-hidden="true" />
                <span>{status}</span>
              </span>
              {!reducedMotion && (
                <button
                  type="button"
                  onClick={onReplayBuild}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[var(--ab-hair)] bg-[var(--ab-surface)] px-3.5 py-1.5 font-mono text-[11px] text-fg-muted transition-colors hover:border-eng/45 hover:text-eng"
                >
                  <Sparkles className="h-3.5 w-3.5 text-eng" aria-hidden="true" />
                  <span>Replay build</span>
                </button>
              )}
            </div>

            <h1 id="home-title" className="mt-6">
              <span className="block font-display text-display-xl font-semibold text-fg">
                {nameWords.map((word, index) => (
                  <span key={`${word}-${index}`}>
                    {index > 0 && ' '}
                    <span className="about-word-mask">
                      <span style={{ '--w': index } as CSSProperties}>{word}</span>
                    </span>
                  </span>
                ))}
              </span>
              <span className="sr-only"> — </span>
              <span
                style={{ '--d': 1 } as CSSProperties}
                className="about-rise mt-4 block max-w-xl font-display text-display-sm font-medium text-fg-muted"
              >
                {title}
              </span>
            </h1>

            <p
              style={{ '--d': 2 } as CSSProperties}
              className="about-rise mt-5 max-w-2xl text-lg leading-relaxed text-fg sm:text-xl"
            >
              <span className="text-eng font-medium">Systems &amp; Computer Vision</span> meets{' '}
              <span className="text-cre font-medium">Visual Direction &amp; Motion</span> — {tagline.charAt(0).toLowerCase()}
              {tagline.slice(1)}
            </p>

            <div
              style={{ '--d': 3 } as CSSProperties}
              className="about-rise mt-9 flex flex-wrap items-center gap-3"
            >
              <MagneticWrap disabled={reducedMotion}>
                <Button to={paths.engineering} tone="eng" iconRight={<ArrowRight className="h-4 w-4" />}>
                  Engineering work
                </Button>
              </MagneticWrap>
              <MagneticWrap disabled={reducedMotion}>
                <Button
                  to={paths.creative}
                  variant="secondary"
                  tone="cre"
                  iconRight={<ArrowRight className="h-4 w-4" />}
                >
                  Creative studio
                </Button>
              </MagneticWrap>
              <Button to={paths.about} variant="ghost" tone="neutral">
                About
              </Button>
              <Button to={paths.resume} variant="ghost" tone="neutral">
                Resume
              </Button>
              <Button to={paths.contact} variant="ghost" tone="neutral">
                Contact
              </Button>
            </div>
          </div>

          <div ref={cardRef} className="min-w-0 lg:col-span-5">
            <DistrictCard webgl={webgl} onEnter={enterWorld} />
          </div>
        </div>

        {/* Bottom Utility Strip */}
        <div
          style={{ '--d': 4 } as CSSProperties}
          className="about-rise mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--ab-hair)] pt-5 sm:mt-12"
        >
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--ab-hair-strong)] bg-[var(--ab-surface)] font-mono text-sm text-eng"
            >
              ✳
            </span>
            <p className="text-xs leading-snug text-fg-muted sm:text-sm">
              {location ? `${location} · ` : ''}Classic 2D overview
            </p>
          </div>

          <button
            type="button"
            onClick={onJumpToWork}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--ab-hair)] bg-[var(--ab-surface)] px-4 font-mono text-[11px] uppercase tracking-[0.16em] text-fg-muted transition-colors hover:border-eng/45 hover:text-eng"
          >
            <span>Scroll to explore</span>
            <ArrowDown className={cn('h-3.5 w-3.5', !reducedMotion && 'animate-bounce')} aria-hidden="true" />
          </button>

          <p className="hidden font-mono text-[11px] uppercase tracking-[0.16em] text-fg-subtle md:block">
            {engCount} Engineering · {creCount} Creative
          </p>
        </div>
      </div>
    </section>
  );
}

function DistrictCard({ webgl, onEnter }: { webgl: boolean; onEnter: () => void }) {
  return (
    <div className="about-feature-card about-reticle overflow-hidden p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2 px-1">
        <h2 className="eyebrow text-fg-muted">{webgl ? 'Explore in 3D' : 'The 3D district'}</h2>
        <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-fg-subtle">
          <span className="text-eng">West ENG</span> · <span className="text-cre">East CRE</span>
        </span>
      </div>
      <div className="mt-4 rounded-2xl border border-[var(--ab-hair)] bg-[var(--ab-surface-sunk)] p-3">
        <DistrictMap className="mx-auto max-w-sm" />
      </div>
      <p className="mt-5 px-1 text-sm leading-relaxed text-fg-muted">
        {webgl
          ? 'This site is also an interactive 3D district you can drive around: engineering to the west, the creative studio to the east.'
          : 'This site also has an interactive 3D district, but it needs WebGL, which is not available in this browser. Everything it contains is right here.'}
      </p>
      {webgl && (
        <Button onClick={onEnter} iconLeft={<Box className="h-4 w-4" />} className="mt-5 w-full sm:w-auto">
          Enter the 3D world
        </Button>
      )}
    </div>
  );
}

function FeaturedEngineering() {
  const [lead, ...rest] = featuredEngineering;
  if (!lead) return null;

  return (
    <section
      id="sec-home-engineering"
      aria-labelledby="home-engineering"
      data-about-enter=""
      style={{ '--enter-i': 0 } as CSSProperties}
      className="scroll-mt-24 pt-10 sm:pt-14"
    >
      <div className="border-t border-[var(--ab-hair)] pt-12">
        <div className="mb-10 flex flex-col gap-6 sm:mb-12 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-eng">01 / Engineering</p>
            <KineticScrambleHeading
              id="home-engineering"
              as="h2"
              variant="heading"
              side="left"
              text="Selected engineering work."
              className="mt-2 font-display text-display-md font-semibold text-fg"
            />
            <p className="mt-3 text-base leading-relaxed text-fg-muted">
              Software, machine learning, computer vision and research projects, each with a short case study.
            </p>
          </div>
          <div className="shrink-0">
            <Button to={paths.engineering} variant="outline" tone="eng" iconRight={<ArrowRight className="h-4 w-4" />}>
              All engineering
            </Button>
          </div>
        </div>

        <ProjectCard project={lead} variant="feature" headingLevel="h3" />
        {rest.length === 1 && <ProjectCard project={rest[0]} variant="feature" headingLevel="h3" className="mt-6" />}
        {rest.length > 1 && (
          <div className={cn('mt-6 grid gap-6', gridColumns(rest.length))}>
            {rest.map((project) => (
              <ProjectCard key={project.slug} project={project} headingLevel="h3" />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function CreativeHighlights() {
  const [featuredCreative, setFeaturedCreative] = useState(initialFeaturedCreative);
  if (featuredCreative.length === 0) return null;
  const curating = featuredCreative.every((project) => project.placeholder);

  const reshuffle = () => {
    setFeaturedCreative((current) =>
      sampleFeaturedCreative(4, new Set(current.map((project) => project.slug))),
    );
  };

  return (
    <section
      id="sec-home-creative"
      aria-labelledby="home-creative"
      data-about-enter=""
      style={{ '--enter-i': 0 } as CSSProperties}
      className="scroll-mt-24 pt-16 sm:pt-20"
    >
      <div className="border-t border-[var(--ab-hair)] pt-12">
        <div className="mb-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-cre">02 / Creative</p>
            <KineticScrambleHeading
              id="home-creative"
              as="h2"
              variant="heading"
              side="left"
              text="The creative studio."
              className="mt-2 font-display text-display-md font-semibold text-fg"
            />
            <p className="mt-3 text-base leading-relaxed text-fg-muted">
              {curating
                ? 'Aftermovies, reels, UI/UX concepts, graphic posts, printables, brochures and PPTs. The studio is being curated: the entries below are labelled placeholders until the original work is added.'
                : 'Selected samples from a wider creative archive — aftermovies, reels, UI/UX concepts, graphic posts, printables, brochures and PPTs.'}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <Button
              type="button"
              onClick={reshuffle}
              variant="ghost"
              tone="cre"
              iconLeft={<Shuffle className="h-4 w-4" />}
            >
              Shuffle
            </Button>
            <Button to={paths.creative} variant="outline" tone="cre" iconRight={<ArrowRight className="h-4 w-4" />}>
              Visit the studio
            </Button>
          </div>
        </div>

        <ul aria-label="Creative disciplines" className="mb-10 flex flex-wrap gap-2">
          {activeCreativeCategories.map((category) => (
            <li key={category.id}>
              <Tag tone="neutral" casing="plain" size="md">
                {category.label}
              </Tag>
            </li>
          ))}
        </ul>

        {curating ? (
          <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
            {featuredCreative.map((project) => (
              <ProjectCard key={project.slug} project={project} variant="compact" headingLevel="h3" />
            ))}
          </div>
        ) : (
          <div className={cn('grid gap-6', gridColumns(featuredCreative.length))}>
            {featuredCreative.map((project) => (
              <ProjectCard key={project.slug} project={project} headingLevel="h3" />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function Skills() {
  const [filter, setFilter] = useState<SkillFilter>('all');
  const tabsRef = useRef<HTMLDivElement>(null);
  const indicator = useSlidingIndicator(tabsRef, filter);

  if (profileData.skillGroups.length === 0) return null;

  const filtered = profileData.skillGroups.filter((group) => {
    if (filter === 'all') return true;
    if (filter === 'cre') return group.category === 'Visual & design';
    return group.category !== 'Visual & design';
  });

  return (
    <section
      id="sec-home-skills"
      aria-labelledby="home-skills"
      data-about-enter=""
      style={{ '--enter-i': 0 } as CSSProperties}
      className="scroll-mt-24 pt-16 sm:pt-20"
    >
      <div className="border-t border-[var(--ab-hair)] pt-12">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-eng">03 / Capabilities</p>
            <KineticScrambleHeading
              id="home-skills"
              as="h2"
              variant="heading"
              side="left"
              text="What I work on."
              className="mt-2 font-display text-display-md font-semibold text-fg"
            />
          </div>

          <div
            ref={tabsRef}
            role="group"
            aria-label="Filter capabilities by practice"
            className="about-tabs inline-grid grid-cols-3 self-start rounded-xl p-1"
          >
            {indicator.ready && (
              <span
                aria-hidden="true"
                className="about-tab-indicator"
                style={{
                  width: `${indicator.width}px`,
                  height: `${indicator.height}px`,
                  transform: `translate3d(${indicator.x}px, ${indicator.y}px, 0)`,
                }}
              />
            )}
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'eng', label: 'Engineering' },
                { id: 'cre', label: 'Creative' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={filter === tab.id}
                onClick={() => setFilter(tab.id)}
                className="about-tab-btn min-h-11 rounded-lg px-3.5 font-mono text-[11px] font-medium text-fg-muted"
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* 1px Hairline Capability Grid */}
        <div
          className={cn(
            'about-studio-grid mt-8 grid-cols-1 sm:grid-cols-2',
            filtered.length >= 3 && 'lg:grid-cols-3',
          )}
        >
          {filtered.map((group) => {
            const isCreativeGroup = group.category === 'Visual & design';
            return (
              <div key={group.category} className="about-studio-col flex flex-col justify-between p-6 sm:p-7">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3
                      className={cn(
                        'font-mono text-[11px] uppercase tracking-[0.16em]',
                        isCreativeGroup ? 'text-cre' : 'text-eng',
                      )}
                    >
                      {group.category}
                    </h3>
                    <span className="font-mono text-[10.5px] tabular-nums text-fg-subtle">
                      {group.items.length}
                    </span>
                  </div>
                  <ul className="mt-4 flex flex-wrap gap-1.5">
                    {group.items.map((item) => (
                      <li
                        key={item}
                        className="rounded-xl border border-[var(--ab-hair)] bg-[var(--ab-surface-sunk)] px-3 py-1 font-mono text-[11.5px] leading-snug text-fg-muted"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function AboutTeaser() {
  const [intro] = profileData.bio;
  const [portraitFailed, setPortraitFailed] = useState(false);
  if (!intro) return null;

  const highlights = [
    'PEC Chandigarh · 8.82 CGPA',
    'TBRL (DRDO) & Zimo One',
    'PECFEST Joint-Head · State Gold Medalist',
  ];

  return (
    <section
      id="sec-home-about"
      aria-labelledby="home-about"
      data-about-enter=""
      style={{ '--enter-i': 0 } as CSSProperties}
      className="scroll-mt-24 pt-16 sm:pt-20"
    >
      <div className="border-t border-[var(--ab-hair)] pt-12">
        <div className="about-feature-card about-reticle overflow-hidden p-6 sm:p-10 lg:p-12">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <div className="flex items-center gap-4">
                <div className="relative h-18 w-18 shrink-0 overflow-hidden rounded-full border border-[var(--ab-hair-strong)] bg-[var(--ab-surface-sunk)]">
                  {!portraitFailed ? (
                    <img
                      src="/about/kritansh-portrait-framed.jpg"
                      alt="Portrait of Kritansh Uppal"
                      width={492}
                      height={665}
                      onError={() => setPortraitFailed(true)}
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center font-display text-lg font-bold text-eng">
                      KU
                    </span>
                  )}
                </div>
                <div>
                  <p className="eyebrow flex items-center gap-2 text-eng">
                    <span className="h-1.5 w-1.5 rounded-full bg-eng" aria-hidden="true" />
                    <span>04 / Behind the screen</span>
                  </p>
                  <h2 id="home-about" className="mt-1.5 font-display text-display-sm font-semibold text-fg">
                    {profileData.name}
                  </h2>
                  <p className="mt-0.5 font-mono text-xs text-fg-subtle">
                    Precision in systems. Intent in every frame.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <p className="text-xl font-normal leading-relaxed text-fg sm:text-2xl sm:leading-snug">
                I build <span className="font-medium text-eng">real-time computer vision &amp; ML systems</span> — and
                direct <span className="font-medium text-cre">films, interfaces &amp; visual identities</span>.
              </p>
              <p className="mt-4 text-base leading-relaxed text-fg-muted">{intro}</p>

              <ul aria-label="Profile highlights" className="mt-5 flex flex-wrap gap-2">
                {highlights.map((item) => (
                  <li
                    key={item}
                    className="rounded-full border border-[var(--ab-hair)] bg-[var(--ab-surface-sunk)] px-3 py-1 font-mono text-[11.5px] text-fg-muted"
                  >
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Button
                  to={paths.about}
                  variant="outline"
                  tone="eng"
                  iconRight={<ArrowRight className="h-4 w-4" />}
                >
                  Behind the scenes — full story
                </Button>
                <Button to={paths.resume} variant="ghost" tone="neutral">
                  Resume
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ContactCallout({ reducedMotion }: { reducedMotion: boolean }) {
  const [primarySocial] = profileData.socials;
  const lightFloodRef = useRef<HTMLElement>(null);

  useAboutScrollVar(lightFloodRef, '--p', reducedMotion);

  return (
    <section
      id="sec-home-contact"
      ref={lightFloodRef}
      aria-labelledby="home-contact"
      className="about-light-flood mt-14 px-6 py-12 text-center sm:mt-16 sm:px-10 sm:py-16"
    >
      <div aria-hidden="true" className="about-lf-sun" />
      <div className="about-lf-copy relative z-1 mx-auto max-w-2xl">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-eng">05 / Contact</p>
        <KineticScrambleHeading
          id="home-contact"
          as="h2"
          variant="heading"
          text="Let’s work on something together."
          className="mt-3 font-display text-[clamp(1.6rem,3.2vw,2.35rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-fg"
        />
        <p className="mx-auto mt-4 max-w-[58ch] text-base leading-relaxed text-fg-muted sm:text-[17px]">
          I’m open to collaborating on software, machine learning and computer vision projects, and on video
          editing, UI/UX and print/graphic design work.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <MagneticWrap disabled={reducedMotion}>
            <Button to={paths.contact} iconRight={<ArrowRight className="h-4 w-4" />}>
              Get in touch
            </Button>
          </MagneticWrap>
          {primarySocial && (
            <Button
              href={primarySocial.href}
              variant="secondary"
              tone="neutral"
              iconLeft={<SocialIcon kind={primarySocial.kind} className="h-4 w-4" />}
            >
              {primarySocial.label}
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
