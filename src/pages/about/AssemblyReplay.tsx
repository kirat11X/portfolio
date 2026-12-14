import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/cn';

interface AssemblyReplayProps {
  active: boolean;
  onComplete: () => void;
}

interface CursorNode {
  id: number;
  label: string;
  color: string;
  angle: number;
  radius: number;
  speed: number;
}

const AGENT_CURSORS: CursorNode[] = [
  { id: 0, label: 'Hero', color: '#3ee0ff', angle: 0.0, radius: 130, speed: 1.05 },
  { id: 1, label: 'Grid', color: '#b48cff', angle: 1.1, radius: 155, speed: 0.92 },
  { id: 2, label: 'Spine', color: '#34f5a6', angle: 2.2, radius: 140, speed: 1.15 },
  { id: 3, label: 'Quote', color: '#ffb547', angle: 3.3, radius: 165, speed: 0.88 },
  { id: 4, label: 'Journey', color: '#ff4fd8', angle: 4.4, radius: 135, speed: 1.02 },
  { id: 5, label: 'Awards', color: '#5b8cff', angle: 5.5, radius: 150, speed: 0.96 },
];

/**
 * Optional, non-blocking "Replay build" sequence inspired by the Instagram reel:
 * orbiting cursor pointers converge around a central K. monogram, expand into
 * wireframe layout guides across the viewport, and resolve cleanly into the live page.
 */
export function AssemblyReplay({ active, onComplete }: AssemblyReplayProps) {
  const [tick, setTick] = useState(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!active) return;

    timerRef.current = window.setTimeout(() => onComplete(), 4400);

    let raf = 0;
    const start = performance.now();
    const loop = (now: number) => {
      setTick((now - start) / 1000);
      raf = window.requestAnimationFrame(loop);
    };
    raf = window.requestAnimationFrame(loop);

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onComplete();
    };
    window.addEventListener('keydown', onKey);

    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      window.cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey);
    };
  }, [active, onComplete]);

  if (!active) return null;

  const phase: 'vortex' | 'wireframe' | 'halo' =
    tick < 1.2 ? 'vortex' : tick < 2.9 ? 'wireframe' : 'halo';
  const progressPct = phase === 'vortex' ? 28 : phase === 'wireframe' ? 68 : 96;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[75] overflow-hidden bg-ink-950/75 backdrop-blur-[3px] transition-opacity duration-500 print:hidden"
    >
      {/* Blueprint wireframe layout guides */}
      <div
        className={cn(
          'absolute inset-6 rounded-panel border border-eng/35 transition-all duration-700 sm:inset-12',
          phase === 'vortex' ? 'scale-95 opacity-0' : 'scale-100 opacity-100',
        )}
      >
        <div className="grid h-full grid-cols-1 gap-4 p-4 sm:grid-cols-12 sm:p-8">
          <div className="rounded-card border border-dashed border-eng/30 sm:col-span-7" />
          <div className="rounded-card border border-dashed border-cre/30 sm:col-span-5" />
          <div className="hidden rounded-card border border-dashed border-contrast/15 sm:col-span-4 sm:block" />
          <div className="hidden rounded-card border border-dashed border-contrast/15 sm:col-span-4 sm:block" />
          <div className="hidden rounded-card border border-dashed border-contrast/15 sm:col-span-4 sm:block" />
        </div>
      </div>

      {/* Central monogram + orbiting pointer swarm */}
      <div className="absolute inset-0 grid place-items-center">
        <div
          className={cn(
            'relative flex h-24 w-24 items-center justify-center rounded-full border border-eng/45 bg-ink-900/90 shadow-glow-eng transition-all duration-500',
            phase === 'wireframe' && 'scale-75 opacity-35',
            phase === 'halo' && 'scale-110 border-cre/55 opacity-95',
          )}
        >
          <span className="font-display text-3xl font-bold tracking-tight text-fg">
            K<span className="text-eng">.</span>
          </span>
        </div>

        {AGENT_CURSORS.map((node) => {
          const r =
            phase === 'vortex'
              ? node.radius * (0.85 + Math.sin(tick * 3 + node.id) * 0.14)
              : phase === 'wireframe'
                ? node.radius * 2.2
                : 112;
          const a = node.angle + tick * node.speed * (phase === 'halo' ? 2.4 : 1.7);
          const x = Math.cos(a) * r;
          const y = Math.sin(a) * r;

          return (
            <div
              key={node.id}
              className="absolute left-1/2 top-1/2 flex items-center gap-1.5 transition-opacity duration-300"
              style={{
                transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`,
              }}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M2 2L14 6.5L8.2 8.4L6.2 14L2 2Z"
                  fill={node.color}
                  stroke="#04050a"
                  strokeWidth="1.2"
                />
              </svg>
              <span
                className="rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold text-[#07080e] shadow-sm"
                style={{ backgroundColor: node.color }}
              >
                {node.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Bottom status pill */}
      <div className="pointer-events-auto absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-full border border-line-strong bg-ink-900/95 px-4 py-2 shadow-panel backdrop-blur-xl">
        <span className="h-2 w-2 animate-pulse rounded-full bg-eng" />
        <span className="font-mono text-[11px] text-fg">Assembling layout · {progressPct}%</span>
        <button
          type="button"
          onClick={onComplete}
          aria-label="Skip assembly animation"
          className="inline-flex min-h-11 items-center gap-1 rounded-full border border-line px-3 font-mono text-[10.5px] text-fg-muted transition-colors hover:border-eng/50 hover:text-fg"
        >
          <X className="h-3 w-3" aria-hidden="true" />
          <span>Skip</span>
        </button>
      </div>
    </div>
  );
}
