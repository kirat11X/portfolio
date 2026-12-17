import gsap from 'gsap';

const GLYPHS = '▪▫/\\_<>01#';
const FRAME_MS = 1000 / 30;
const SCRAMBLE_FRAMES = 12;

function framesToSec(frames: number): number {
  return (frames * FRAME_MS) / 1000;
}

function pinWidth(el: HTMLElement, durationMs: number): () => void {
  const { width } = el.getBoundingClientRect();
  const prevDisplay = el.style.display;
  const prevMinWidth = el.style.minWidth;
  const prevWS = el.style.whiteSpace;

  el.style.display = 'inline-block';
  el.style.minWidth = `${Math.ceil(width)}px`;
  el.style.whiteSpace = 'nowrap';

  const timer = window.setTimeout(() => {
    el.style.display = prevDisplay;
    el.style.minWidth = prevMinWidth;
    el.style.whiteSpace = prevWS;
  }, durationMs);

  return () => {
    window.clearTimeout(timer);
    el.style.display = prevDisplay;
    el.style.minWidth = prevMinWidth;
    el.style.whiteSpace = prevWS;
  };
}

/**
 * Decodes `el.textContent` from random block/terminal glyphs into `target`
 * over `durationMs`, matching the atrium loader's sweep-reveal text effect.
 */
export function scrambleText(el: HTMLElement, target: string, durationMs = SCRAMBLE_FRAMES * FRAME_MS): () => void {
  if (!target) {
    el.textContent = '';
    return () => undefined;
  }

  const cleanupPin = pinWidth(el, durationMs + 200);
  const startText = el.textContent ?? '';
  const length = Math.max(startText.length, target.length);
  const thresholds = Array.from({ length }, (_, idx) => (idx / Math.max(1, length)) * 0.6 + 0.4 * Math.random());
  const startTime = performance.now();
  let lastTick = -1;
  let rafId = 0;

  el.textContent = '\u00a0';

  const tick = (now: number) => {
    const progress = Math.min(1, (now - startTime) / durationMs);
    const frameIndex = Math.floor((now - startTime) / FRAME_MS);

    if (frameIndex !== lastTick) {
      lastTick = frameIndex;
      el.textContent = thresholds
        .map((threshold, idx) => {
          const goalChar = target[idx] ?? '';
          if (progress >= threshold) return goalChar;
          if (progress < threshold * 0.35) return startText[idx] ?? '';
          if (goalChar === ' ') return ' ';
          return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        })
        .join('');
    }

    if (progress < 1) {
      rafId = requestAnimationFrame(tick);
    } else {
      el.textContent = target;
    }
  };

  rafId = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(rafId);
    cleanupPin();
    el.textContent = target;
  };
}

export interface TimelineHooks {
  reducedMotion: boolean;
  returning: boolean;
  shouldHoldOutro: () => boolean;
  onGauge: () => void;
  onPromptReady: () => void;
}

export interface LoaderTimelineHandle {
  resumeOutro: () => void;
  haltForError: () => void;
  cleanup: () => void;
}

const TIMING = {
  frame: 1.0,
  subject: 1.25,
  chrome: framesToSec(5),
  text: framesToSec(7),
  veil: 1.1,
  open: 1.3,
  handoff: 0.3,
  sweepIn: 0.3,
  sweepOut: 0.4,
} as const;

/**
 * Builds and runs the GSAP intro + outro choreography for the frosted-glass atrium loader.
 * Keeps `.ldr-veil` translucent while the 3D district warms up behind it, then eases the
 * blur down and sweeps in the centered "Enter the district" action when ready.
 */
export function startLoaderTimeline(root: HTMLElement, hooks: TimelineHooks): LoaderTimelineHandle {
  const select = (key: string) => Array.from(root.querySelectorAll<HTMLElement>(`[data-motion="${key}"]`));
  const scrambles: Array<() => void> = [];
  let held = false;
  let timeline: gsap.core.Timeline | undefined;
  gsap.ticker.lagSmoothing(0);

  const ctx = gsap.context(() => {
    const ruleX = select('frame-rule-x');
    const ruleY = select('frame-rule-y');
    const corners = select('frame-corner');
    const chamber = select('chamber');
    const railLeft = select('rail-left');
    const railRight = select('rail-right');
    const session = select('session');
    const globe = select('globe');
    const progress = select('progress');
    const frame = select('frame');
    const sweep = select('sweep');
    const prompts = select('prompt');
    const promptBoxes = select('prompt-box');

    const tl = gsap.timeline();
    timeline = tl;

    const addFromTo = (
      targets: HTMLElement[],
      fromVars: gsap.TweenVars,
      toVars: gsap.TweenVars,
      position: gsap.Position,
    ) => {
      if (targets.length > 0) tl.fromTo(targets, fromVars, toVars, position);
    };
    const addTo = (targets: HTMLElement[], vars: gsap.TweenVars, position: gsap.Position) => {
      if (targets.length > 0) tl.to(targets, vars, position);
    };
    const addSet = (targets: HTMLElement[], vars: gsap.TweenVars, position: gsap.Position) => {
      if (targets.length > 0) tl.set(targets, vars, position);
    };

    // 1. Intro: crosshair rules draw out via CSS var so CSS translate stays intact.
    addFromTo(ruleX, { '--ldr-rule-scale': 0 }, { '--ldr-rule-scale': 1, duration: TIMING.frame, ease: 'power2.out' }, 0);
    addFromTo(ruleY, { '--ldr-rule-scale': 0 }, { '--ldr-rule-scale': 1, duration: TIMING.frame, ease: 'power2.out' }, 0.22);

    tl.addLabel('marks', 0.5);
    addFromTo(
      corners,
      { opacity: 0 },
      { opacity: 1, duration: TIMING.chrome, stagger: framesToSec(2), ease: 'steps(2)' },
      'marks',
    );
    addFromTo(
      chamber,
      { opacity: 0, scale: 0.86 },
      { opacity: 1, scale: 1, duration: TIMING.subject, ease: 'expo.out' },
      'marks',
    );

    tl.addLabel('chrome', 'marks+=0.22');
    addFromTo(
      railLeft,
      { opacity: 0 },
      { opacity: 1, duration: TIMING.chrome, stagger: { each: framesToSec(1), from: 'center' }, ease: 'steps(3)' },
      'chrome',
    );
    addFromTo(
      railRight,
      { opacity: 0 },
      { opacity: 1, duration: TIMING.chrome, stagger: framesToSec(1), ease: 'steps(3)' },
      'chrome',
    );
    addFromTo(session, { opacity: 0 }, { opacity: 1, duration: TIMING.chrome, ease: 'steps(3)' }, 'chrome');
    addFromTo(
      globe,
      { opacity: 0 },
      {
        keyframes: [
          { opacity: 1, duration: 0.05 },
          { opacity: 0.08, duration: 0.07 },
          { opacity: 0.85, duration: 0.06 },
          { opacity: 0.15, duration: 0.05 },
          { opacity: 1, duration: 0.11 },
        ],
      },
      'chrome',
    );

    tl.addLabel('gauge', `chrome+=${framesToSec(8)}`);
    addFromTo(progress, { opacity: 0 }, { opacity: 1, duration: TIMING.text, ease: 'steps(3)' }, 'gauge');

    tl.call(() => hooks.onGauge(), [], `gauge+=${framesToSec(3)}`)
      .addLabel('outro', 'gauge+=0.35')
      .call(
        () => {
          if (hooks.shouldHoldOutro()) {
            held = true;
            tl.pause('outro');
          }
        },
        [],
        'outro',
      );

    if (hooks.returning) {
      tl.call(() => hooks.onPromptReady(), [], 'outro+=0.02');
    } else {
      const promptAt = `outro+=${framesToSec(2) + TIMING.handoff - framesToSec(3)}`;
      const revealAt = `${promptAt}+=${TIMING.sweepIn}`;

      addTo(frame, { '--ldr-frame-h': 100, '--ldr-open': 1, duration: TIMING.open, ease: 'expo.out' }, 'outro');
      // Soften the light-transparency frosted veil slightly so the orbiting 3D district glows vividly through the blur.
      tl.to(
        root,
        { '--ldr-veil-blur': '7px', '--ldr-veil-alpha': 0.11, '--ldr-veil-edge': 0.34, duration: TIMING.veil, ease: 'power3.out' },
        'outro',
      );
      addTo(
        [...railLeft, ...railRight, ...session, ...globe],
        { opacity: 0, duration: TIMING.chrome, stagger: framesToSec(1), ease: 'steps(3)' },
        'outro',
      );
      addTo(progress, { opacity: 0, y: -6, duration: TIMING.handoff, ease: 'power2.in' }, `outro+=${framesToSec(1)}`);
      tl.addLabel('prompt', promptAt);
      addFromTo(
        sweep,
        { scaleX: 0, transformOrigin: '0% 50%' },
        { scaleX: 1, duration: TIMING.sweepIn, ease: 'expo.out' },
        'prompt',
      );
      addSet(sweep, { transformOrigin: '100% 50%' }, revealAt);
      addTo(sweep, { scaleX: 0, duration: TIMING.sweepOut, ease: 'expo.out' }, revealAt);
      addFromTo(promptBoxes, { opacity: 0 }, { opacity: 1, duration: 0.24, ease: 'steps(4)' }, revealAt);
      addFromTo(prompts, { opacity: 0 }, { opacity: 1, duration: 0.24, ease: 'steps(4)' }, revealAt);
      tl.call(
        () => {
          hooks.onPromptReady();
          if (!hooks.reducedMotion) {
            for (const node of prompts) {
              const target = node.dataset.text ?? '';
              if (target) scrambles.push(scrambleText(node, target));
            }
          }
        },
        [],
        revealAt,
      );
    }

    if (hooks.reducedMotion) {
      if (hooks.shouldHoldOutro()) {
        tl.seek('outro', false);
        tl.pause();
        held = true;
      } else {
        tl.progress(1, false);
      }
    } else if (hooks.returning) {
      tl.timeScale(2.5);
    }
  }, root);

  return {
    resumeOutro: () => {
      if (!timeline || !held) return;
      held = false;
      if (hooks.reducedMotion) {
        timeline.progress(1, false);
      } else {
        timeline.play('outro');
      }
    },
    haltForError: () => {
      held = false;
      timeline?.pause();
      for (const stop of scrambles) stop();
      scrambles.length = 0;
      const rx = select('frame-rule-x');
      const ry = select('frame-rule-y');
      const corners = select('frame-corner');
      if (rx.length > 0) gsap.set(rx, { '--ldr-rule-scale': 1 });
      if (ry.length > 0) gsap.set(ry, { '--ldr-rule-scale': 1 });
      if (corners.length > 0) gsap.set(corners, { opacity: 1 });
    },
    cleanup: () => {
      for (const stop of scrambles) stop();
      scrambles.length = 0;
      ctx.revert();
      gsap.ticker.lagSmoothing(500, 33);
    },
  };
}
