import { useCallback, useEffect, useLayoutEffect, useState, type RefObject } from 'react';
import type { ResumeTrack } from '@/types';

export function getResumeNavSections(track: ResumeTrack) {
  return [
    { id: 'sec-intro', index: '01', label: 'Introduction' },
    { id: 'sec-experience', index: '02', label: 'Experience' },
    { id: 'sec-projects', index: '03', label: track.id === 'creative' ? 'Selected work' : 'Engineering work' },
    { id: 'sec-education', index: '04', label: 'Education & wins' },
    { id: 'sec-skills', index: '05', label: 'Capabilities' },
    { id: 'sec-beyond', index: '06', label: 'Hobbies' },
  ];
}

/**
 * Tracks the currently active section id and overall reading progress (0..1)
 * across the independent resume section blocks.
 */
export function useActiveResumeSection(
  containerRef: RefObject<HTMLElement | null>,
  sectionIds: string[],
  trackKey: string,
): { activeId: string; progress: number } {
  const [state, setState] = useState<{ activeId: string; progress: number }>({
    activeId: sectionIds[0] ?? 'sec-intro',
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
        const rect = node.getBoundingClientRect();
        if (rect.top <= anchor) {
          currentId = id;
        }
      }

      const stageRect = root.getBoundingClientRect();
      const totalTravel = Math.max(1, stageRect.height - vh * 0.55);
      const traveled = Math.min(totalTravel, Math.max(0, vh * 0.38 - stageRect.top));
      const progress = Math.min(1, Math.max(0, traveled / totalTravel));

      setState((prev) =>
        prev.activeId === currentId && Math.abs(prev.progress - progress) < 0.01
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
  }, [containerRef, idsKey, sectionIds, trackKey]);

  return state;
}

/**
 * Scrubs `--p` (0..1) on an element based on its scroll progress through the viewport,
 * powering the tasteskill-style rising glow at the bottom of the resume.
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
