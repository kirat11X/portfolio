import { useRef, useState, type CSSProperties } from 'react';
import { ArrowDown, ArrowRight, FileText, MapPin, Sparkles } from 'lucide-react';
import { SocialLinks } from '@/components/home/SocialLinks';
import { Button } from '@/components/ui/Button';
import { MagneticWrap } from '@/components/ui/MagneticWrap';
import { profileData } from '@/data/profile';
import { cn } from '@/lib/cn';
import { useReducedMotion } from '@/lib/motion';
import { getProjects } from '@/lib/projects';
import { paths } from '@/lib/routes';
import { useHeroParallax } from './useAboutChoreography';

interface AboutHeroProps {
  onJumpToStudio: () => void;
  onReplayBuild: () => void;
}

const HERO_ENG_COUNT = getProjects('engineering').filter((p) => !p.placeholder).length;
const HERO_CRE_COUNT = getProjects('creative').filter((p) => !p.placeholder).length;

export function AboutHero({ onJumpToStudio, onReplayBuild }: AboutHeroProps) {
  const reducedMotion = useReducedMotion();
  const [portraitFailed, setPortraitFailed] = useState(false);

  const heroRef = useRef<HTMLElement>(null);
  const watermarkRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);

  useHeroParallax(heroRef, watermarkRef, portraitRef, copyRef, reducedMotion);

  const { name, status, location, bio, socials } = profileData;
  const intro = bio[0] ?? '';
  const headingWords = ['Hey,', 'I’m', ...name.trim().split(/\s+/)];

  const stats = [
    { value: '8.82', label: 'CGPA / 10\nB.Tech CSE · PEC', tone: 'eng' as const },
    {
      value: `${HERO_ENG_COUNT}+${HERO_CRE_COUNT}`,
      label: 'Shipped Systems\n& Creative Works',
      tone: 'cre' as const,
    },
    { value: 'GOLD', label: 'State Table Tennis\nGovernor Awardee', tone: 'neutral' as const },
  ];

  return (
    <header
      id="sec-about-hero"
      ref={heroRef}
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
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12 xl:gap-16">
          {/* Left column — Identity & Manifesto */}
          <div ref={copyRef} className="min-w-0 lg:col-span-7">
            <div className="about-rise flex flex-wrap items-center gap-3" style={{ '--d': 0 } as CSSProperties}>
              <span className="inline-flex min-h-9 items-center gap-2 rounded-full border border-[var(--ab-hair-strong)] bg-[var(--ab-pill-bg)] px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-fg-muted backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-eng" aria-hidden="true" />
                <span>00 / Behind the screen</span>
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

            <p className="about-rise mt-4 font-mono text-xs font-medium tracking-[0.06em] text-cre" style={{ '--d': 0 } as CSSProperties}>
              The person on the other side of the pixels.
            </p>

            <h1 className="mt-3 font-display text-[clamp(2.35rem,5.4vw,4.35rem)] font-semibold leading-[1.03] tracking-[-0.036em] text-fg">
              {headingWords.map((word, index) => (
                <span key={`${word}-${index}`}>
                  {index > 0 && ' '}
                  <span className="about-word-mask">
                    <span style={{ '--w': index } as CSSProperties}>{word}</span>
                  </span>
                </span>
              ))}
            </h1>

            <p
              style={{ '--d': 1 } as CSSProperties}
              className="about-rise mt-6 max-w-2xl text-xl leading-[1.45] tracking-[-0.012em] text-fg sm:text-[1.42rem]"
            >
              I build <span className="font-medium text-eng">real-time computer vision &amp; ML systems</span> — and
              direct <span className="font-medium text-cre">films, interfaces &amp; visual identities</span>.
            </p>

            {intro && (
              <p
                style={{ '--d': 2 } as CSSProperties}
                className="about-rise mt-5 max-w-[62ch] text-[15.5px] leading-[1.7] text-fg-muted sm:text-[16.5px]"
              >
                {intro}
              </p>
            )}

            <div
              style={{ '--d': 3 } as CSSProperties}
              className="about-rise mt-8 flex flex-wrap items-center gap-3"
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
              <Button
                to={paths.resume}
                variant="ghost"
                tone="neutral"
                iconLeft={<FileText className="h-4 w-4" />}
              >
                Resume
              </Button>
              <Button to={paths.contact} variant="ghost" tone="neutral">
                Contact
              </Button>
            </div>
          </div>

          {/* Right column — Creator Monolith Card */}
          <div ref={portraitRef} className="min-w-0 lg:col-span-5">
            <div className="about-feature-card about-reticle overflow-hidden p-5 sm:p-6">
              {/* Top Creator Identity + Portrait Cut-Out */}
              <div className="grid grid-cols-[minmax(0,1fr)_8.75rem] items-end gap-3 border-b border-[var(--ab-hair)] pb-4 sm:grid-cols-[minmax(0,1fr)_10.5rem]">
                <div className="min-w-0 pb-2">
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-eng">
                    The Builder &amp; Storyteller
                  </p>
                  <p className="mt-1.5 font-display text-lg font-semibold tracking-[-0.02em] text-fg sm:text-xl">
                    {name}
                  </p>
                  <p className="mt-1 font-mono text-xs text-fg-subtle">Alias · Kirat</p>
                  <p className="mt-3 text-xs leading-relaxed text-fg-muted">{status}</p>
                </div>

                <div className="about-portrait-wrap relative flex h-44 items-end justify-center rounded-2xl border border-[var(--ab-hair)] bg-[var(--ab-surface-sunk)] sm:h-52">
                  {!portraitFailed ? (
                    <img
                      src="/about/kritansh-portrait.png"
                      alt="Portrait of Kritansh Uppal"
                      width={492}
                      height={665}
                      onError={() => setPortraitFailed(true)}
                      className="about-portrait-img relative z-1 h-full w-auto object-contain object-bottom"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <span className="font-display text-3xl font-bold text-eng">KU</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Vertical Hairline Stat Stack */}
              <dl className="divide-y divide-[var(--ab-hair)]">
                {stats.map((stat) => (
                  <div key={stat.label} className="flex items-center justify-between gap-4 py-3.5">
                    <dt className="whitespace-pre-line font-mono text-[11px] uppercase leading-[1.4] tracking-[0.12em] text-fg-subtle">
                      {stat.label}
                    </dt>
                    <dd
                      className={cn(
                        'font-display text-xl font-semibold tracking-tight tabular-nums sm:text-2xl',
                        stat.tone === 'eng'
                          ? 'text-eng'
                          : stat.tone === 'cre'
                            ? 'text-cre'
                            : 'text-fg',
                      )}
                    >
                      {stat.value}
                    </dd>
                  </div>
                ))}
              </dl>

              {/* Location & Socials Footer */}
              <div className="mt-1 border-t border-[var(--ab-hair)] pt-4">
                {location && (
                  <p className="mb-3 flex items-center gap-1.5 font-mono text-xs text-fg-subtle">
                    <MapPin className="h-3.5 w-3.5 text-eng" aria-hidden="true" />
                    <span>{location}</span>
                  </p>
                )}
                {socials.length > 0 && <SocialLinks variant="pill" />}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Manifesto Bar */}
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
              Precision in systems. Intent in every frame.
            </p>
          </div>

          <button
            type="button"
            onClick={onJumpToStudio}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--ab-hair)] bg-[var(--ab-surface)] px-4 font-mono text-[11px] uppercase tracking-[0.16em] text-fg-muted transition-colors hover:border-eng/45 hover:text-eng"
          >
            <span>Scroll to discover</span>
            <ArrowDown className={cn('h-3.5 w-3.5', !reducedMotion && 'animate-bounce')} aria-hidden="true" />
          </button>

          <p className="hidden font-mono text-[11px] uppercase tracking-[0.16em] text-fg-subtle md:block">
            2024 – 2028 · PEC Chandigarh
          </p>
        </div>
      </div>
    </header>
  );
}
