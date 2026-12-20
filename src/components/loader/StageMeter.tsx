import { useLayoutEffect, useRef } from 'react';
import { percentOf, type StageView } from './model';

interface StageMeterProps {
  stages: readonly StageView[];
  /** Real 0..1 weighted progress. */
  progress: number;
  label: string;
  reducedMotion: boolean;
  className?: string;
}

/**
 * Stage label, percentage, and 5-segment neon progress bar matching the hero sign.
 * Displayed values only ever catch up with real loading progress.
 */
export function StageMeter({ stages, progress, label, reducedMotion, className = '' }: StageMeterProps) {
  const percent = percentOf(progress);

  return (
    <div className={`ldr-meter ${className}`} data-motion="progress">
      <div className="ldr-meter-row">
        <span className="ldr-meter-label">{label}</span>
        <span className="ldr-meter-value" aria-hidden="true">
          <EasedPercent value={percent} reducedMotion={reducedMotion} />%
        </span>
      </div>
      <div
        className="ldr-bar"
        role="progressbar"
        aria-label="Loading the 3D district"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={`${label}, ${percent}%`}
      >
        {stages.map((stage) => (
          <Segment key={stage.id} stage={stage} />
        ))}
      </div>
    </div>
  );
}

function Segment({ stage }: { stage: StageView }) {
  const fillRef = useRef<HTMLSpanElement>(null);
  const shown = useRef<number | null>(null);

  useLayoutEffect(() => {
    const fill = fillRef.current;
    if (!fill) return;
    const previous = shown.current;
    shown.current = stage.fill;
    fill.style.transform = `scaleX(${stage.fill})`;
    if (previous !== null && stage.fill < previous) {
      // Snap back on reset without gliding backward.
      fill.style.transition = 'none';
      void fill.offsetWidth;
      fill.style.transition = '';
    }
  }, [stage.fill]);

  return (
    <span
      className="ldr-seg"
      style={{ flexGrow: stage.weight }}
      data-status={stage.status}
      data-current={stage.current ? '' : undefined}
    >
      <span ref={fillRef} className="ldr-seg-fill" />
    </span>
  );
}

/** Eases displayed whole percent smoothly toward real progress without overshooting. */
function EasedPercent({ value, reducedMotion }: { value: number; reducedMotion: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(0);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const write = (n: number) => {
      element.textContent = String(n);
    };
    if (reducedMotion || value <= shown.current) {
      shown.current = value;
      write(value);
      return;
    }
    let current = shown.current;
    let last = performance.now();
    let frame = 0;
    write(Math.floor(current));
    const tick = (now: number) => {
      const dt = Math.max(0, Math.min(0.1, (now - last) / 1000));
      last = now;
      current += (value - current) * (1 - Math.exp(-dt * 7));
      if (value - current < 0.4) current = value;
      shown.current = current;
      write(Math.min(value, Math.floor(current)));
      if (current < value) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, reducedMotion]);

  return <span ref={ref} />;
}
