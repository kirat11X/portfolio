import { useCallback, useEffect, useLayoutEffect, useState, type RefObject } from 'react';

export interface AboutNavSection {
  id: string;
  index: string;
  label: string;
}

export const ABOUT_NAV_SECTIONS: AboutNavSection[] = [
  { id: 'sec-about-hero', index: '00', label: 'Identity' },
  { id: 'sec-about-studio', index: '01', label: 'Behind the frames' },
  { id: 'sec-about-ecosystem', index: '02', label: 'Ecosystem' },
  { id: 'sec-about-journey', index: '03', label: 'The journey' },
  { id: 'sec-about-recognition', index: '04', label: 'Recognition' },
  { id: 'sec-about-beyond', index: '05', label: 'Beyond' },
];

/**
 * Bidirectional scroll reveal observer (`below` | `in` | `above`) for
 * `[data-about-enter]` elements inside `containerRef`.
 */
export function useAboutScrollChoreography(
  containerRef: RefObject<HTMLElement | null>,
  reducedMotion: boolean,
) {
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const nodes = Array.from(root.querySelectorAll<HTMLElement>('[data-about-enter]'));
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
      { threshold: [0, 0.06], rootMargin: '-2% 0px -4% 0px' },
    );

    for (const node of nodes) observer.observe(node);
    return () => observer.disconnect();
  }, [containerRef, reducedMotion]);
}

/**
 * Tracks active section id and overall reading progress (0..1) across `/about`.
 */
export function useActiveAboutSection(
  containerRef: RefObject<HTMLElement | null>,
  sectionIds: string[],
): { activeId: string; progress: number } {
  const [state, setState] = useState<{ activeId: string; progress: number }>({
    activeId: sectionIds[0] ?? 'sec-about-hero',
    progress: 0,
  });

  const idsKey = sectionIds.join(',');

  useEffect(() => {
    const root = containerRef.current;
    if (!root || sectionIds.length === 0) return;

    let raf = 0;

    const compute = () => {
      raf = 0;
      const vh = window.innerHeight || 800;
      const anchor = vh * 0.34;
      let currentId = sectionIds[0];

      for (const id of sectionIds) {
        const node = document.getElementById(id);
        if (!node) continue;
        if (node.getBoundingClientRect().top <= anchor) {
          currentId = id;
        }
      }

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));

      setState((prev) =>
        prev.activeId === currentId && Math.abs(prev.progress - progress) < 0.008
          ? prev
          : { activeId: currentId, progress },
      );
    };

    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(compute);
    };

    compute();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [containerRef, idsKey, sectionIds]);

  return state;
}

/**
 * Scrubs a CSS custom property (`--p` or `--spine-p`) from 0..1 based on
 * viewport scroll traversal of `ref`.
 */
export function useAboutScrollVar(
  ref: RefObject<HTMLElement | null>,
  varName: string,
  reducedMotion: boolean,
  onProgress?: (p: number) => void,
) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (reducedMotion) {
      el.style.setProperty(varName, '0.92');
      onProgress?.(1);
      return;
    }

    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const raw = (vh * 0.82 - rect.top) / Math.max(1, rect.height + vh * 0.16);
      const progress = Math.min(1, Math.max(0, raw));
      el.style.setProperty(varName, progress.toFixed(4));
      onProgress?.(progress);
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
  }, [onProgress, reducedMotion, ref, varName]);
}

/**
 * 3-layer scroll-linked hero parallax (backdrop word, portrait, foreground copy).
 */
export function useHeroParallax(
  heroRef: RefObject<HTMLElement | null>,
  watermarkRef: RefObject<HTMLElement | null>,
  portraitRef: RefObject<HTMLElement | null>,
  copyRef: RefObject<HTMLElement | null>,
  reducedMotion: boolean,
) {
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const reset = () => {
      if (watermarkRef.current) watermarkRef.current.style.transform = '';
      if (portraitRef.current) portraitRef.current.style.transform = '';
      if (copyRef.current) copyRef.current.style.transform = '';
    };

    if (reducedMotion) {
      reset();
      return;
    }

    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = hero.getBoundingClientRect();
      const span = Math.max(1, rect.height);
      const t = Math.min(1, Math.max(0, -rect.top / span));

      if (watermarkRef.current) {
        watermarkRef.current.style.transform = `translate3d(0, ${(t * 110).toFixed(1)}px, 0)`;
      }
      if (portraitRef.current) {
        portraitRef.current.style.transform = `translate3d(0, ${(t * 42).toFixed(1)}px, 0) scale(${(1 + t * 0.045).toFixed(4)})`;
      }
      if (copyRef.current) {
        copyRef.current.style.transform = `translate3d(0, ${(t * -28).toFixed(1)}px, 0)`;
      }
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
      reset();
    };
  }, [copyRef, heroRef, portraitRef, reducedMotion, watermarkRef]);
}

export interface IndicatorRect {
  x: number;
  y: number;
  width: number;
  height: number;
  ready: boolean;
}

/**
 * Measures the active `[aria-pressed="true"]` button inside a segmented tab bar
 * for smooth sliding indicator glides.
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
