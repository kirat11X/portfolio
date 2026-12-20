import { useEffect, type RefObject } from 'react';
import './foldEffect.css';

interface UseFoldOptions {
  /** Extra selector to discover sheets beyond standard `<section>` elements. */
  selector?: string;
  /** Re-scan DOM sheets when this key changes (e.g. active resume track). */
  rebindKey?: string;
  /** Max inward fold angle (degrees) when a section enters from below. */
  enterAngle?: number;
  /** Max outward fold angle (degrees) when a section exits above. */
  exitAngle?: number;
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Adds a scroll-linked broadsheet paper-folding effect ("The Fold" inspired)
 * on top of existing page animations without touching GSAP ScrollTriggers or
 * removing any existing effects.
 *
 * - Index 0 (hero) receives a subtle one-time press-unfold entrance.
 * - Subsequent sections unfold along their top horizontal crease as they enter
 *   the viewport, with dynamic crease shadow, specular sheen, and hinge hairline.
 * - As a section scrolls past the top edge, it gently folds back slightly.
 * - Automatically disabled for `prefers-reduced-motion` and `@media print`.
 */
export function useFoldChoreography(
  rootRef: RefObject<HTMLElement | null>,
  reducedMotion: boolean,
  options: UseFoldOptions = {},
): void {
  const {
    selector = 'section, [data-fold-sheet]',
    rebindKey = '',
    enterAngle = -20,
    exitAngle = 9,
  } = options;

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reducedMotion) return;

    root.classList.add('fold-scope');

    // Collect top-level candidate sheets (skip nested <section>s inside another sheet
    // so transforms don't double-stack inside nested resume blocks).
    const all = Array.from(root.querySelectorAll<HTMLElement>(selector));
    const sheets = all.filter((el) => {
      let parent = el.parentElement;
      while (parent && parent !== root) {
        if (all.includes(parent)) return false;
        parent = parent.parentElement;
      }
      return true;
    });

    if (sheets.length === 0) {
      return () => {
        root.classList.remove('fold-scope');
      };
    }

    // Mark sheets and give the first sheet (hero) the press-unfold entrance.
    sheets.forEach((sheet, idx) => {
      sheet.classList.add('fold-sheet');
      if (idx === 0) {
        sheet.classList.add('fold-sheet--hero');
      }
    });

    let rafId: number | null = null;

    const update = () => {
      rafId = null;
      const vh = window.innerHeight || 1;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const scrollProgress = clamp01(window.scrollY / maxScroll);
      document.documentElement.style.setProperty('--fold-scroll-progress', scrollProgress.toFixed(4));

      for (let i = 0; i < sheets.length; i++) {
        const el = sheets[i];
        const rect = el.getBoundingClientRect();

        // Keep the hero flat after its entrance animation unless scrolling away.
        if (i === 0) {
          el.classList.remove('fold-sheet--active');
          el.style.setProperty('--fold-deg', '0deg');
          el.style.setProperty('--fold-y', '0px');
          el.style.setProperty('--fold-scale', '1');
          el.style.setProperty('--fold-shadow', '0');
          el.style.setProperty('--fold-sheen', '0');
          el.style.setProperty('--fold-crease', '0');
          continue;
        }

        // Entering from below: top moves from 102% of viewport to 30% of viewport.
        const enterStart = vh * 1.02;
        const enterEnd = vh * 0.28;
        const enterRaw = clamp01((enterStart - rect.top) / Math.max(1, enterStart - enterEnd));
        const enterP = easeOutCubic(enterRaw);

        // Exiting above: bottom moves from 30% of viewport down to -12%.
        const exitStart = vh * 0.3;
        const exitEnd = -vh * 0.12;
        const exitRaw =
          rect.bottom < exitStart
            ? clamp01((exitStart - rect.bottom) / Math.max(1, exitStart - exitEnd))
            : 0;
        const exitP = easeOutCubic(exitRaw);

        let deg = 0;
        let y = 0;
        let scale = 1;
        let shadow = 0;
        let sheen = 0;
        let crease = 0;

        if (enterP < 1) {
          const inv = 1 - enterP;
          deg = inv * enterAngle;
          y = inv * 28;
          scale = 0.968 + enterP * 0.032;
          shadow = inv * 0.72;
          sheen = Math.sin(enterP * Math.PI) * 0.15;
          crease = Math.min(1, inv * 1.45);
        } else if (exitP > 0) {
          deg = exitP * exitAngle;
          y = -exitP * 10;
          scale = 1 - exitP * 0.022;
          shadow = exitP * 0.28;
          sheen = 0;
          crease = exitP * 0.35;
        }

        const isActive = Math.abs(deg) > 0.05 || Math.abs(y) > 0.1 || shadow > 0.005 || crease > 0.005;
        el.classList.toggle('fold-sheet--active', isActive);
        if (isActive) {
          el.style.setProperty('--fold-deg', `${deg.toFixed(2)}deg`);
          el.style.setProperty('--fold-y', `${y.toFixed(1)}px`);
          el.style.setProperty('--fold-scale', scale.toFixed(4));
          el.style.setProperty('--fold-shadow', shadow.toFixed(3));
          el.style.setProperty('--fold-sheen', sheen.toFixed(3));
          el.style.setProperty('--fold-crease', crease.toFixed(3));
        } else {
          el.style.setProperty('--fold-shadow', '0');
          el.style.setProperty('--fold-sheen', '0');
          el.style.setProperty('--fold-crease', '0');
        }
      }
    };

    const schedule = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      root.classList.remove('fold-scope');
      document.documentElement.style.removeProperty('--fold-scroll-progress');
      sheets.forEach((sheet) => {
        sheet.classList.remove('fold-sheet', 'fold-sheet--hero', 'fold-sheet--active');
        sheet.style.removeProperty('--fold-deg');
        sheet.style.removeProperty('--fold-y');
        sheet.style.removeProperty('--fold-scale');
        sheet.style.removeProperty('--fold-shadow');
        sheet.style.removeProperty('--fold-sheen');
        sheet.style.removeProperty('--fold-crease');
      });
    };
  }, [rootRef, reducedMotion, selector, rebindKey, enterAngle, exitAngle]);
}
