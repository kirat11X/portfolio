import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';

/**
 * Drives tasteskill-style bidirectional scroll reveals (`above` | `in` | `below`)
 * on all `[data-resume-enter]` elements inside `containerRef`. Elements below the
 * viewport wait cleanly, enter with staggered ease-out-expo timing when scrolled
 * into view, and subtly recede when scrolled above — reversing smoothly on scroll up.
 */
export function useResumeScrollChoreography(
  containerRef: RefObject<HTMLElement | null>,
  trackKey: string,
  reducedMotion: boolean,
) {
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const nodes = Array.from(root.querySelectorAll<HTMLElement>('[data-resume-enter]'));
    if (nodes.length === 0) return;

    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      for (const node of nodes) node.dataset.enterState = 'in';
      return;
    }

    const syncNode = (node: HTMLElement, isIntersecting: boolean) => {
      if (isIntersecting) {
        node.dataset.enterState = 'in';
        return;
      }
      const rect = node.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      if (rect.top >= vh * 0.96) {
        node.dataset.enterState = 'below';
      } else if (rect.bottom <= -20) {
        node.dataset.enterState = 'above';
      } else {
        node.dataset.enterState = 'in';
      }
    };

    // Immediately settle anything currently visible or above on mount/track switch.
    const vh = window.innerHeight || 800;
    for (const node of nodes) {
      const rect = node.getBoundingClientRect();
      if (rect.top < vh * 0.98 && rect.bottom > 0) {
        node.dataset.enterState = 'in';
      } else if (rect.bottom <= 0) {
        node.dataset.enterState = 'above';
      } else {
        node.dataset.enterState = 'below';
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          syncNode(entry.target as HTMLElement, entry.isIntersecting);
        }
      },
      {
        threshold: [0, 0.06],
        rootMargin: '-2% 0px -4% 0px',
      },
    );

    for (const node of nodes) observer.observe(node);
    return () => observer.disconnect();
  }, [containerRef, trackKey, reducedMotion]);
}

/**
 * Scrubs `--p` (0..1) on an element based on its scroll progress through the viewport,
 * powering the tasteskill-style rising sunrise glow at the bottom of the resume.
 */
export function useScrollProgressVar(ref: RefObject<HTMLElement | null>, reducedMotion: boolean) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (reducedMotion) {
      el.style.setProperty('--p', '0.85');
      return;
    }

    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const raw = (vh - rect.top) / (vh * 0.88 + rect.height * 0.35);
      const progress = Math.min(1, Math.max(0, raw));
      el.style.setProperty('--p', progress.toFixed(4));
    };

    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [ref, reducedMotion]);
}

export type DockState = 'hidden' | 'visible' | 'tucked';

/**
 * Mirrors tasteskill.dev's adaptive nav tuck: hidden near the top hero,
 * visible when scrolling up in the document body, and tucked away when scrolling down.
 */
export function useScrollDockState(triggerY = 380): DockState {
  const [state, setState] = useState<DockState>('hidden');
  const lastY = useRef(0);

  useEffect(() => {
    lastY.current = window.scrollY;
    let raf = 0;

    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const delta = y - lastY.current;
      lastY.current = y;

      if (y < triggerY) {
        setState('hidden');
        return;
      }
      if (delta > 6) {
        setState('tucked');
      } else if (delta < -6) {
        setState('visible');
      }
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, [triggerY]);

  return state;
}

export interface IndicatorRect {
  x: number;
  y: number;
  width: number;
  height: number;
  ready: boolean;
}

/**
 * Measures the active pill button inside a segmented tab bar so the floating
 * indicator glides smoothly even across responsive multi-row layouts.
 */
export function useSlidingIndicator(
  groupRef: RefObject<HTMLElement | null>,
  activeKey: string,
): IndicatorRect {
  const [rect, setRect] = useState<IndicatorRect>({ x: 0, y: 0, width: 0, height: 0, ready: false });

  const measure = useCallback(() => {
    const group = groupRef.current;
    if (!group) return;
    const active = group.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!active) return;
    setRect({
      x: active.offsetLeft,
      y: active.offsetTop,
      width: active.offsetWidth,
      height: active.offsetHeight,
      ready: true,
    });
  }, [groupRef]);

  useLayoutEffect(() => {
    measure();
  }, [measure, activeKey]);

  useEffect(() => {
    const group = groupRef.current;
    if (!group || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(group);
    return () => ro.disconnect();
  }, [groupRef, measure]);

  return rect;
}
