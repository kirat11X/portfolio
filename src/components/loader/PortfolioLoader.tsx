import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { ArrowRight, RotateCcw, TriangleAlert } from 'lucide-react';
import { buttonClasses } from '@/components/ui/buttonStyles';
import { profileData } from '@/data/profile';
import { cn } from '@/lib/cn';
import { holdGrip, LOAD_STAGES, selectCurrentStage, useLoadingStore } from '@/lib/loadingStore';
import { CrosshairFrame, GlobeIcon, MarkRail } from './AtriumMarks';
import { startLoaderTimeline, type LoaderTimelineHandle } from './choreography';
import { DotChamber } from './DotChamber';
import type { VesselState } from './dotChamber';
import { Horizon } from './Horizon';
import { deriveStages, statusMessage, viewFor } from './model';
import { NeonWordmark } from './NeonWordmark';
import { StageMeter } from './StageMeter';
import { useFontReady } from './useFontReady';
import './loader.css';

export interface PortfolioLoaderProps {
  /** 0..1 weighted progress from real loading events (never simulated). */
  progress: number;
  /** Human-readable label of the stage in progress. */
  stageLabel: string;
  status: 'loading' | 'ready' | 'error';
  error: string | null;
  /** Loading has taken unusually long; offer the classic view. */
  slow: boolean;
  /** The intro was already seen this session: be brief and enter automatically when ready. */
  returning: boolean;
  reducedMotion: boolean;
  /** The visitor chose to enter (or auto-enter fired). The world starts its intro now. */
  onEnterStart: () => void;
  /** The exit transition finished; the host unmounts the loader. */
  onExited: () => void;
  onSkipToClassic: () => void;
  onRetry: () => void;
}

const WORDMARK = profileData.name.toUpperCase();
const DISPLAY_FONT = '600 1em "Unbounded"';
const ATRIUM_FONT = '100 1em "PP Supply Sans Ultralight"';
const VERTICAL_DISTRICT_TAG = `${WORDMARK} · 3D DISTRICT`;

const ANNOUNCE_DELAY_MS = 350;
const MIN_FIT_SCALE = 0.55;
const SURGE_MS = 380;
const EXIT_MS = 620;
const EXIT_QUICK_MS = 220;

/** Scales the isometric DotChamber down proportionally on compact viewports so the hero stack stays unclipped. */
function useChamberFit(heroRef: React.RefObject<HTMLDivElement | null>) {
  useLayoutEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const update = () => {
      const vh = window.innerHeight || 800;
      const fit = vh < 680 ? Math.max(MIN_FIT_SCALE, vh / 680) : 1;
      hero.style.setProperty('--ldr-fit', String(fit));
    };

    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [heroRef]);
}

/**
 * Light-transparency frosted landing screen in front of the live orbiting 3D district:
 * combines the neon-ignition hero sign (`Engineering & creative portfolio` + `KRITANSH UPPAL`
 * outline tubes + translucent horizon grid) with the interactive atrium DotChamber +
 * segmented neon meter -> centered "Enter the district" action and "Use the classic view" below it.
 */
export function PortfolioLoader({
  progress,
  stageLabel,
  status,
  error,
  slow,
  returning,
  reducedMotion,
  onEnterStart,
  onExited,
  onSkipToClassic,
  onRetry,
}: PortfolioLoaderProps) {
  const storeStages = useLoadingStore((s) => s.stages);
  const storeSub = useLoadingStore((s) => s.sub);
  const stages = useMemo(
    () => deriveStages(storeStages, storeSub, progress, status),
    [storeStages, storeSub, progress, status],
  );
  const currentIndex = stages.findIndex((stage) => stage.current);
  const currentStage = selectCurrentStage({ stages: storeStages });

  const view = viewFor(status, slow);
  const [compact] = useState(returning);
  const [promptReady, setPromptReady] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [gaugeActive, setGaugeActive] = useState(false);
  const [hovered, setHovered] = useState(false);

  const rootRef = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const vesselRef = useRef<VesselState>({ fill: 0, hover: 0 });
  const timelineRef = useRef<LoaderTimelineHandle | null>(null);
  const gaugeFullRef = useRef(false);
  const displayedRef = useRef(0);
  const realRef = useRef({ progress, status, compact, reducedMotion });
  const committedRef = useRef(false);
  const exitedRef = useRef(false);
  const surgeRafRef = useRef(0);
  const callbacksRef = useRef({ onEnterStart, onExited });

  useLayoutEffect(() => {
    realRef.current = { progress, status, compact, reducedMotion };
    callbacksRef.current = { onEnterStart, onExited };
  });

  const label = status === 'ready' ? stageLabel || 'Ready' : stageLabel || currentStage?.label || 'Loading';
  const interactive = status === 'ready' && !compact && promptReady && !leaving;
  const halted = view === 'error';
  const fontReady = useFontReady(DISPLAY_FONT);

  useChamberFit(heroRef);

  // Preload display face used for the Enter capsule while Unbounded drives the neon sign.
  useEffect(() => {
    document.fonts?.load(ATRIUM_FONT).catch(() => undefined);
  }, []);

  useEffect(() => () => cancelAnimationFrame(surgeRafRef.current), []);

  const commitEnter = useCallback(() => {
    if (committedRef.current) return;
    committedRef.current = true;

    callbacksRef.current.onEnterStart();
    setLeaving(true);

    // Quick cyan surge through the chamber while the frosted blur dissolves into the 3D plaza.
    if (!realRef.current.reducedMotion && !realRef.current.compact) {
      const startTime = performance.now();
      const tickSurge = (now: number) => {
        const t = Math.min(1, (now - startTime) / SURGE_MS);
        vesselRef.current.fill = t;
        holdGrip.value = t;
        if (t < 1) surgeRafRef.current = requestAnimationFrame(tickSurge);
      };
      surgeRafRef.current = requestAnimationFrame(tickSurge);
    }

    const root = rootRef.current;
    const duration = realRef.current.reducedMotion || realRef.current.compact ? EXIT_QUICK_MS : EXIT_MS;
    const finish = () => {
      if (exitedRef.current) return;
      exitedRef.current = true;
      cancelAnimationFrame(surgeRafRef.current);
      holdGrip.value = 0;
      callbacksRef.current.onExited();
    };

    if (!root || typeof root.animate !== 'function') {
      finish();
      return;
    }

    const anim = root.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration,
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
      fill: 'forwards',
    });
    const safety = window.setTimeout(finish, duration + 250);
    anim.finished.then(
      () => {
        window.clearTimeout(safety);
        finish();
      },
      () => undefined,
    );
  }, []);

  // Build intro/outro GSAP timeline before first paint to prevent a 1-frame flash.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    gaugeFullRef.current = false;
    setPromptReady(false);
    setGaugeActive(false);

    const handle = startLoaderTimeline(root, {
      reducedMotion,
      returning: compact,
      shouldHoldOutro: () => !gaugeFullRef.current,
      onGauge: () => setGaugeActive(true),
      onPromptReady: () => setPromptReady(true),
    });
    timelineRef.current = handle;

    return () => {
      timelineRef.current = null;
      handle.cleanup();
    };
  }, [reducedMotion, compact]);

  // Freeze timeline if loading fails.
  useEffect(() => {
    if (status === 'error') timelineRef.current?.haltForError();
  }, [status]);

  // Gate outro until smoothed real progress reaches 100% and loading status is ready.
  useEffect(() => {
    if (!gaugeActive || status === 'error') return;

    let rafId = 0;
    let lastTime = performance.now();
    gaugeFullRef.current = false;

    const tick = (now: number) => {
      const dtMs = Math.min(100, Math.max(0, now - lastTime));
      lastTime = now;
      const { progress: target, status: currentStatus, compact: isCompact, reducedMotion: isReduced } = realRef.current;

      if (currentStatus === 'error') return;

      if ((isCompact || isReduced) && currentStatus === 'ready') {
        displayedRef.current = 1;
        gaugeFullRef.current = true;
        timelineRef.current?.resumeOutro();
        return;
      }

      let next = displayedRef.current;
      if (isReduced || target < next - 0.005) {
        next = target;
      } else {
        const expStep = (target - next) * (1 - Math.exp(-dtMs / 140));
        const capped = Math.min(Math.max(expStep, dtMs / 1800), dtMs / 800);
        next = Math.min(target, next + capped);
      }

      displayedRef.current = next;

      if (next >= 1 && currentStatus === 'ready') {
        gaugeFullRef.current = true;
        timelineRef.current?.resumeOutro();
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [gaugeActive, status]);

  // Returning visitors auto-enter cleanly as soon as ready.
  useEffect(() => {
    if (compact && promptReady && status === 'ready' && !leaving) {
      commitEnter();
    }
  }, [compact, promptReady, status, leaving, commitEnter]);

  // Enter / Space enters once ready when focus is not inside another control.
  useEffect(() => {
    if (!interactive) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.key !== 'Enter' && e.key !== ' ') || e.repeat || e.defaultPrevented) return;
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (e.target === document.body || e.target === document.documentElement) {
        e.preventDefault();
        commitEnter();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [interactive, commitEnter]);

  const message = statusMessage({
    view,
    returning: compact,
    stageLabel: label,
    stageNumber: (currentIndex >= 0 ? currentIndex : LOAD_STAGES.length - 1) + 1,
    stageCount: LOAD_STAGES.length,
    error,
  });
  const [announced, setAnnounced] = useState('');
  useEffect(() => {
    const timer = window.setTimeout(() => setAnnounced(message), ANNOUNCE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [message]);

  const prominentClassic = view === 'slow' || view === 'error';

  return (
    <section
      ref={rootRef}
      className="ldr-root"
      data-view={view}
      data-compact={compact ? '' : undefined}
      data-leaving={leaving ? '' : undefined}
      data-reduced={reducedMotion ? '' : undefined}
      style={{ '--ldr-count': Math.max(1, Array.from(WORDMARK).length) } as CSSProperties}
      aria-label="Loading screen"
    >
      <div className="ldr-veil" data-motion="veil" aria-hidden="true" />

      {/* Architectural atrium reticle framing the hero sign and controls */}
      <div className="ldr-stage" aria-hidden="true">
        <CrosshairFrame />

        <MarkRail
          side="left"
          motionKey="rail-left"
          className="ldr-rail--fit col-span-1 absolute top-1/2 -translate-y-1/2 opacity-45 max-md:hidden"
        />

        <MarkRail
          side="right"
          motionKey="rail-right"
          className="col-span-1 col-start-12 row-start-1 items-end justify-self-end opacity-60"
        />

        <div
          className="ldr-readout ldr-session col-span-1 col-start-12 row-start-2 flex justify-start justify-self-end opacity-75 max-md:hidden"
          data-motion="session"
        >
          {VERTICAL_DISTRICT_TAG}
        </div>

        <div className="col-span-1 col-start-12 row-start-8 flex items-end justify-end opacity-75">
          <GlobeIcon className="text-[#e8ecef]" />
        </div>
      </div>

      {/* Centered neon-ignition hero sign + translucent horizon + interactive console */}
      <div className="ldr-scroll">
        <div ref={heroRef} className="ldr-hero">
          <div className="ldr-sign">
            <Horizon />
            {!compact && <p className="ldr-eyebrow eyebrow">Engineering &amp; creative portfolio</p>}
            <NeonWordmark
              ref={wordmarkRef}
              word={WORDMARK}
              stages={stages}
              halted={halted}
              fontReady={fontReady}
            />
          </div>

          <div className="ldr-console">
            {view === 'error' ? (
              <div className="ldr-error-panel">
                <p className="ldr-error-title">
                  <TriangleAlert aria-hidden="true" className="size-4 shrink-0 text-signal" />
                  The district couldn’t load
                </p>
                <p className="ldr-error-text">{error ?? 'Something went wrong while starting the 3D world.'}</p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={onRetry}
                    className={buttonClasses({ variant: 'outline', tone: 'eng', size: 'md' })}
                  >
                    <RotateCcw aria-hidden="true" className="-ml-0.5 size-4" />
                    Try again
                  </button>
                  <button
                    type="button"
                    onClick={onSkipToClassic}
                    className={buttonClasses({ variant: 'secondary', tone: 'neutral', size: 'md' })}
                  >
                    Use the classic view
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="ldr-enter-stage" data-hovered={hovered && interactive ? '' : undefined}>
                  <div className="ldr-enter-trigger">
                    <div className="ldr-chamber-wrap" data-motion="chamber">
                      <DotChamber vesselRef={vesselRef} reducedMotion={reducedMotion} halted={halted} />
                    </div>

                    <div className="ldr-action-slot">
                      <StageMeter
                        stages={stages}
                        progress={progress}
                        label={label}
                        reducedMotion={reducedMotion}
                        className="col-start-1 row-start-1"
                      />

                      {!compact && (
                        <div className="relative col-start-1 row-start-1 overflow-hidden">
                          <span className="ldr-enter-pill opacity-0" data-motion="prompt-box">
                            <span data-motion="prompt" data-text="Enter the district">
                              Enter the district
                            </span>
                            <ArrowRight aria-hidden="true" className="ldr-enter-arrow size-3.5 shrink-0" />
                          </span>
                          <span aria-hidden="true" className="ldr-sweep" data-motion="sweep" />
                        </div>
                      )}
                    </div>
                  </div>

                  {interactive && (
                    <button
                      type="button"
                      aria-label="Enter the district"
                      className="ldr-enter-hit"
                      onClick={commitEnter}
                      onPointerEnter={() => {
                        vesselRef.current.hover = 1;
                        setHovered(true);
                      }}
                      onPointerLeave={() => {
                        vesselRef.current.hover = 0;
                        setHovered(false);
                      }}
                      onFocus={() => {
                        vesselRef.current.hover = 1;
                        setHovered(true);
                      }}
                      onBlur={() => {
                        vesselRef.current.hover = 0;
                        setHovered(false);
                      }}
                    />
                  )}
                </div>

                {!leaving && (
                  <div className="ldr-classic-wrap">
                    {view === 'slow' && (
                      <p className="ldr-readout max-w-[34ch] text-[#cfd6e3]">
                        Still loading — taking longer than usual on this device
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={onSkipToClassic}
                      className={cn(
                        'ldr-readout inline-flex min-h-11 cursor-pointer items-center justify-center whitespace-nowrap px-4 transition-colors duration-200',
                        prominentClassic
                          ? 'border border-dashed border-white/50 bg-black/50 text-[#e8ecef] hover:border-white/80'
                          : 'text-[#cfd6e3] hover:text-white',
                      )}
                      style={{ borderRadius: 0 } as CSSProperties}
                    >
                      Use the classic view
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announced}
      </p>
    </section>
  );
}
