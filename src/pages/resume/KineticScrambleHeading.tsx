import { Fragment, useLayoutEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cn } from '@/lib/cn';
import { useReducedMotion } from '@/lib/motion';

gsap.registerPlugin(ScrollTrigger);
gsap.config({ force3D: true });
ScrollTrigger.config({ ignoreMobileResize: true });

// Width-bucketed prime-length glyph pools minimize line-wrap reflow while scrambling.
const NARROW_LOWER = 'ijlft1|';
const WIDE_LOWER = 'mwvunqk';
const MED_LOWER = 'acdeghnopqrsubxyz234567';
const UPPER_GLYPHS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23457';
const SYMBOL_GLYPHS = '/#+*=-?';

export type KineticTextVariant = 'heading' | 'subtitle' | 'detail';
export type KineticSide = 'left' | 'right' | 'split';

interface KineticScrambleHeadingProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div';
  variant?: KineticTextVariant;
  /** Spatial origin: left elements enter from left, right from right, full-width splits from center. */
  side?: KineticSide;
  id?: string;
  className?: string;
  /** Disable GSAP ScrollTrigger binding when rendered inside an outgoing ghost wipe. */
  disabled?: boolean;
  /** Plays mount-time kinetic assemble when initially visible above the fold. */
  animateOnMount?: boolean;
  /** Skip ScrollTrigger/IntersectionObserver registration for dynamically cycling or hero headings. */
  skipScrollTrigger?: boolean;
  /** Optional override for the reveal animation duration in seconds. */
  duration?: number;
}

function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

function mixHash(index: number, step: number): number {
  let h = (Math.imul(index + 1, 2654435761) ^ Math.imul(step + 1, 2246822519)) >>> 0;
  h = (h ^ (h >>> 15)) >>> 0;
  h = Math.imul(h, 2246822507) >>> 0;
  h = (h ^ (h >>> 13)) >>> 0;
  return h;
}

function glyphForChar(target: string, index: number, step: number): string {
  if (
    target === ' ' ||
    target === '\n' ||
    target === '\t' ||
    target === '.' ||
    target === ',' ||
    target === ':' ||
    target === ';' ||
    target === '—' ||
    target === '–' ||
    target === '-' ||
    target === '·' ||
    target === '(' ||
    target === ')'
  ) {
    return target;
  }
  const code = target.charCodeAt(0);
  const h = mixHash(index, step);
  if (code >= 65 && code <= 90) return UPPER_GLYPHS[h % UPPER_GLYPHS.length];
  if (code >= 97 && code <= 122) {
    if (NARROW_LOWER.includes(target)) return NARROW_LOWER[h % NARROW_LOWER.length];
    if (WIDE_LOWER.includes(target)) return WIDE_LOWER[h % WIDE_LOWER.length];
    return MED_LOWER[h % MED_LOWER.length];
  }
  return SYMBOL_GLYPHS[h % SYMBOL_GLYPHS.length];
}

// Shared passive IntersectionObserver resets elements only once truly off-screen,
// cutting ScrollTrigger instances in half and avoiding scroll-thread overhead.
const offscreenResetCallbacks = new WeakMap<Element, () => void>();
let sharedOffscreenObserver: IntersectionObserver | null = null;

function getSharedOffscreenObserver(): IntersectionObserver | null {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return null;
  if (!sharedOffscreenObserver) {
    sharedOffscreenObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) {
            offscreenResetCallbacks.get(entry.target)?.();
          }
        }
      },
      { rootMargin: '24px 0px 24px 0px', threshold: 0 },
    );
  }
  return sharedOffscreenObserver;
}

/**
 * Spatial split-direction kinetic scramble reveal driven by GSAP + ScrollTrigger.
 * Optimized for compositor performance:
 * - Caches viewport metrics on ScrollTrigger.refresh() instead of reading layout per frame.
 * - Throttles scramble text updates to discrete steps while running transforms at full frame rate.
 * - Releases `will-change` once settled and preserves font metrics across resolved/scrambling spans.
 */
export function KineticScrambleHeading({
  text,
  as: Tag = 'h2',
  variant = 'heading',
  side = 'split',
  id,
  className,
  disabled = false,
  animateOnMount = false,
  skipScrollTrigger = false,
  duration,
}: KineticScrambleHeadingProps) {
  const reducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLHeadingElement>(null);

  const isDetail = variant === 'detail';

  const wordTokens = useMemo(() => {
    const words = text.trim().split(/\s+/);
    const midpoint = words.length / 2;
    let charCounter = 0;
    return words.map((word, wordIndex) => {
      const chars = Array.from(word).map((char) => {
        const index = charCounter;
        charCounter += 1;
        return { char, index };
      });
      const wordSide: -1 | 1 =
        side === 'left' ? -1 : side === 'right' ? 1 : wordIndex < midpoint ? -1 : 1;
      return { word, wordIndex, wordSide, chars };
    });
  }, [side, text]);

  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const charNodes = isDetail ? [] : Array.from(el.querySelectorAll<HTMLElement>('[data-k-char]'));
    const detailWrap = isDetail ? el.querySelector<HTMLElement>('[data-k-detail]') : null;
    const detailResolved = isDetail ? el.querySelector<HTMLElement>('[data-k-resolved]') : null;
    const detailTail = isDetail ? el.querySelector<HTMLElement>('[data-k-tail]') : null;

    if (!isDetail && charNodes.length === 0) return;
    if (isDetail && (!detailWrap || !detailResolved || !detailTail)) return;

    const computeXReach = () => {
      const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
      const mobile = vw < 640;
      if (variant === 'heading') return mobile ? Math.round(vw * 0.36) : Math.min(440, Math.round(vw * 0.28));
      if (variant === 'subtitle') return mobile ? Math.round(vw * 0.3) : Math.min(360, Math.round(vw * 0.24));
      return mobile ? Math.round(vw * 0.26) : Math.min(320, Math.round(vw * 0.21));
    };

    let cachedXReach = computeXReach();
    let lastScrambleStep = -1;
    let lastResolveCount = -1;
    let settled = false;

    const setWillChange = (active: boolean) => {
      const val = active ? 'transform, opacity' : '';
      if (isDetail && detailWrap) {
        if (detailWrap.style.willChange !== val) detailWrap.style.willChange = val;
        return;
      }
      for (let i = 0; i < charNodes.length; i += 1) {
        if (charNodes[i].style.willChange !== val) charNodes[i].style.willChange = val;
      }
    };

    const applyProgress = (rawP: number, hiddenOffscreen = false) => {
      const p = clamp01(rawP);

      if (isDetail && detailWrap && detailResolved && detailTail) {
        if (hiddenOffscreen) {
          settled = false;
          lastScrambleStep = -1;
          lastResolveCount = -1;
          setWillChange(false);
          detailWrap.style.opacity = '0';
          return;
        }
        if (p >= 0.996) {
          if (!settled) {
            settled = true;
            setWillChange(false);
            detailWrap.style.transform = 'none';
            detailWrap.style.opacity = '1';
            if (detailResolved.textContent !== text) detailResolved.textContent = text;
            if (detailTail.textContent !== '') detailTail.textContent = '';
          }
          return;
        }

        settled = false;
        const moveP = clamp01(p / 0.8);
        const inv = 1 - moveP;
        const dir = side === 'right' ? 1 : -1;
        const dx = dir * cachedXReach * inv;
        const dy = 14 * inv;

        detailWrap.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
        detailWrap.style.opacity = (0.52 + 0.48 * moveP).toFixed(3);

        // Throttle string scramble writes to ~18 steps across the transition for smooth FPS.
        const step = Math.floor(p * 18);
        const chars = Array.from(text);
        const resolveRatio = clamp01((p - 0.14) / 0.84);
        const resolveCount = Math.floor(resolveRatio * chars.length);

        if (step !== lastScrambleStep || resolveCount !== lastResolveCount) {
          lastScrambleStep = step;
          lastResolveCount = resolveCount;

          const resolvedPart = text.slice(0, resolveCount);
          let tailPart = '';
          for (let i = resolveCount; i < chars.length; i += 1) {
            tailPart += glyphForChar(chars[i], i, step);
          }

          if (detailResolved.textContent !== resolvedPart) detailResolved.textContent = resolvedPart;
          if (detailTail.textContent !== tailPart) detailTail.textContent = tailPart;
        }
        return;
      }

      const total = charNodes.length;
      const yReach = variant === 'heading' ? 28 : 18;

      if (hiddenOffscreen) {
        settled = false;
        lastScrambleStep = -1;
        setWillChange(false);
        for (let i = 0; i < total; i += 1) charNodes[i].style.opacity = '0';
        return;
      }

      if (p >= 0.996) {
        if (!settled) {
          settled = true;
          setWillChange(false);
          for (let i = 0; i < total; i += 1) {
            const node = charNodes[i];
            const target = node.dataset.kTarget ?? '';
            if (node.textContent !== target) node.textContent = target;
            node.style.transform = 'none';
            node.style.opacity = '1';
            if (node.style.color) node.style.color = '';
          }
        }
        return;
      }

      settled = false;
      const step = Math.floor(p * 18);
      const shouldUpdateGlyphs = step !== lastScrambleStep;
      lastScrambleStep = step;

      for (let i = 0; i < total; i += 1) {
        const node = charNodes[i];
        const target = node.dataset.kTarget ?? '';
        const dir = Number(node.dataset.kDir ?? '-1');

        const orderRatio = total > 1 ? i / (total - 1) : 0;
        const charFlightStart = orderRatio * 0.16;
        const charP = clamp01((p - charFlightStart) / Math.max(0.01, 0.84 - charFlightStart));
        const inv = 1 - charP;

        const spread = 0.82 + (i % 4) * 0.12;
        const dx = dir * cachedXReach * spread * inv;
        const dySign = i % 2 === 0 ? -1 : 1;
        const dy = dySign * yReach * (0.45 + (i % 3) * 0.22) * inv;

        node.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
        node.style.opacity = (0.55 + 0.45 * charP).toFixed(3);

        if (shouldUpdateGlyphs) {
          const resolveAt = 0.22 + orderRatio * 0.74;
          if (p >= resolveAt) {
            if (node.textContent !== target) node.textContent = target;
            if (node.style.color) node.style.color = '';
          } else {
            const scrambled = glyphForChar(target, i, step);
            if (node.textContent !== scrambled) node.textContent = scrambled;
            if (node.style.color !== 'var(--color-eng)') node.style.color = 'var(--color-eng)';
          }
        }
      }
    };

    if (disabled || reducedMotion) {
      applyProgress(1);
      return;
    }

    const state = { p: 0 };
    let activeTween: gsap.core.Tween | null = null;

    const defaultDuration = duration ?? (variant === 'detail' ? 0.78 : 0.86);
    const playIn = (playDuration = defaultDuration) => {
      activeTween?.kill();
      settled = false;
      lastScrambleStep = -1;
      lastResolveCount = -1;
      state.p = 0;
      setWillChange(true);
      applyProgress(0);
      activeTween = gsap.to(state, {
        p: 1,
        duration: playDuration,
        ease: 'expo.out',
        onUpdate: () => applyProgress(state.p),
        onComplete: () => applyProgress(1),
      });
    };

    if (skipScrollTrigger) {
      if (animateOnMount) {
        playIn(duration ?? 0.72);
      } else {
        state.p = 1;
        applyProgress(1);
      }
      return () => {
        activeTween?.kill();
      };
    }

    const resetOffscreen = () => {
      activeTween?.kill();
      state.p = 0;
      applyProgress(0, true);
    };

    const observer = getSharedOffscreenObserver();
    if (observer) {
      offscreenResetCallbacks.set(el, resetOffscreen);
      observer.observe(el);
    }

    const ctx = gsap.context(() => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const inViewNow = rect.top < vh * 0.88 && rect.bottom > vh * 0.06;

      if (inViewNow) {
        if (animateOnMount) {
          playIn(duration ?? 0.84);
        } else {
          state.p = 1;
          applyProgress(1);
        }
      } else {
        resetOffscreen();
      }

      ScrollTrigger.create({
        trigger: el,
        start: 'top 86%',
        end: 'bottom 16%',
        onRefresh: () => {
          cachedXReach = computeXReach();
        },
        onEnter: () => playIn(),
        onEnterBack: () => playIn(),
      });
    }, el);

    return () => {
      activeTween?.kill();
      observer?.unobserve(el);
      offscreenResetCallbacks.delete(el);
      ctx.revert();
    };
  }, [animateOnMount, disabled, duration, isDetail, reducedMotion, side, skipScrollTrigger, text, variant, wordTokens]);

  return (
    <Tag ref={rootRef as never} id={id} className={cn('relative', className)}>
      <span className="sr-only print:not-sr-only">{text}</span>
      <span aria-hidden="true" className="inline print:hidden">
        {isDetail ? (
          <span data-k-detail="" className="inline-block">
            <span data-k-resolved="">{text}</span>
            <span data-k-tail="" className="text-eng" />
          </span>
        ) : (
          wordTokens.map((token, wi) => (
            <Fragment key={`${token.word}-${wi}`}>
              {wi > 0 && ' '}
              <span className="inline-block whitespace-nowrap">
                {token.chars.map((item) => (
                  <span
                    key={item.index}
                    data-k-char=""
                    data-k-target={item.char}
                    data-k-dir={token.wordSide}
                    className="inline-block"
                  >
                    {item.char}
                  </span>
                ))}
              </span>
            </Fragment>
          ))
        )}
      </span>
    </Tag>
  );
}
