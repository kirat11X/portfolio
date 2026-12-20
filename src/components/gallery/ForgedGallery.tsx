import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import type { Project } from '@/types';
import { ProjectCover } from '@/components/ui/ProjectCover';
import { getCategory } from '@/data/categories';
import { projectPath } from '@/lib/routes';
import { cn } from '@/lib/cn';

interface ForgedGalleryProps {
  projects: Project[];
  className?: string;
}

function wrapIndex(value: number, count: number): number {
  if (count === 0) return 0;
  return ((value % count) + count) % count;
}

/** Shortest signed distance from `i` to `center` on a circle of length `count`. */
function circularDelta(i: number, center: number, count: number): number {
  let d = i - center;
  const half = count / 2;
  while (d > half) d -= count;
  while (d < -half) d += count;
  return d;
}

/**
 * Drifting stardust particle field rendered on a lightweight 2D canvas.
 * Tinted with the portfolio's cyan (--eng) and violet (--cre) accents.
 */
function StardustCanvas({ speedRef }: { speedRef: React.RefObject<number> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let raf = 0;

    type Particle = {
      x: number;
      y: number;
      z: number;
      vx: number;
      vy: number;
      size: number;
      alpha: number;
      hue: 'eng' | 'cre' | 'white';
      twinkle: number;
    };

    const particles: Particle[] = Array.from({ length: 84 }, (_, idx) => {
      const r = Math.random();
      return {
        x: Math.random(),
        y: Math.random(),
        z: 0.3 + Math.random() * 0.9,
        vx: (Math.random() - 0.5) * 0.00018,
        vy: -0.00012 - Math.random() * 0.00028,
        size: 0.7 + Math.random() * 1.9,
        alpha: 0.16 + Math.random() * 0.52,
        hue: idx % 7 === 0 ? 'eng' : idx % 13 === 0 ? 'cre' : r > 0.78 ? 'eng' : 'white',
        twinkle: Math.random() * Math.PI * 2,
      };
    });

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let last = performance.now();
    const draw = (now: number) => {
      const dt = Math.min(48, now - last);
      last = now;
      const boost = Math.min(6, Math.abs(speedRef.current ?? 0) * 14);
      ctx.clearRect(0, 0, width, height);

      const isLight = document.documentElement.dataset.theme === 'light';

      for (const p of particles) {
        if (!reduced) {
          p.x += p.vx * dt * p.z;
          p.y += p.vy * dt * p.z * (1 + boost);
          p.twinkle += 0.0014 * dt;
          if (p.y < -0.02) {
            p.y = 1.02;
            p.x = Math.random();
          }
          if (p.x < -0.02) p.x = 1.02;
          if (p.x > 1.02) p.x = -0.02;
        }

        const pulse = 0.72 + 0.28 * Math.sin(p.twinkle);
        const alpha = p.alpha * pulse * (isLight ? 0.45 : 1);
        const cx = p.x * width;
        const cy = p.y * height;
        const radius = p.size * (0.7 + p.z * 0.55);

        if (p.hue === 'eng') {
          ctx.fillStyle = isLight ? `rgba(10, 108, 136, ${alpha})` : `rgba(62, 224, 255, ${alpha})`;
        } else if (p.hue === 'cre') {
          ctx.fillStyle = isLight ? `rgba(109, 40, 217, ${alpha})` : `rgba(180, 140, 255, ${alpha})`;
        } else {
          ctx.fillStyle = isLight ? `rgba(18, 20, 26, ${alpha * 0.6})` : `rgba(242, 244, 248, ${alpha})`;
        }

        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reduced) raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [speedRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-85"
    />
  );
}

/**
 * Forged-inspired 3D tilted glass card stack for the Engineering section.
 * Scrolling while on the stack rotates smoothly through all projects with
 * iridescent cyan/violet edge-refraction shading.
 * Clicking "Index" scrolls down to the full archive below.
 */
export function ForgedGallery({ projects, className }: ForgedGalleryProps) {
  const count = projects.length;
  const [active, setActive] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const glareRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const posRef = useRef(0);
  const targetRef = useRef(0);
  const speedRef = useRef(0);
  const hoverRef = useRef(false);
  const dragRef = useRef({ active: false, moved: false, startX: 0, startY: 0, startTarget: 0 });
  const pointerRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const lastActiveRef = useRef(0);
  const wheelSnapTimer = useRef<number | null>(null);

  // Reset active index gracefully if the filtered project list shrinks.
  useEffect(() => {
    if (count === 0) return;
    const clamped = wrapIndex(Math.round(targetRef.current), count);
    posRef.current = clamped;
    targetRef.current = clamped;
    lastActiveRef.current = clamped;
    setActive(clamped);
  }, [count]);

  const stepTo = useCallback(
    (delta: number) => {
      if (count === 0) return;
      targetRef.current = Math.round(targetRef.current) + delta;
    },
    [count],
  );

  const jumpTo = useCallback(
    (index: number) => {
      if (count === 0) return;
      const d = circularDelta(index, wrapIndex(targetRef.current, count), count);
      targetRef.current += d;
    },
    [count],
  );

  const scrollToIndex = useCallback((e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const el = document.getElementById('all-projects-heading');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  // Main 60fps animation loop updating 3D transforms directly on DOM refs.
  useEffect(() => {
    if (count === 0) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(40, now - last);
      last = now;
      const dtFactor = dt / 16.6667;

      // Subtle continuous drift when idle and not hovered/dragged.
      if (!reduced && !hoverRef.current && !dragRef.current.active) {
        targetRef.current += 0.0012 * dtFactor;
      }

      // Smooth spring interpolation toward target.
      const prev = posRef.current;
      const ease = reduced ? 0.35 : dragRef.current.active ? 0.24 : 0.092;
      posRef.current += (targetRef.current - posRef.current) * Math.min(1, ease * dtFactor);
      speedRef.current = posRef.current - prev;

      // Smooth pointer parallax.
      pointerRef.current.x += (pointerRef.current.tx - pointerRef.current.x) * 0.08;
      pointerRef.current.y += (pointerRef.current.ty - pointerRef.current.y) * 0.08;

      const px = pointerRef.current.x;
      const py = pointerRef.current.y;
      const pos = posRef.current;
      const isNarrow = window.innerWidth < 768;

      for (let i = 0; i < count; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const d = circularDelta(i, pos, count);
        const absD = Math.abs(d);
        const visible = absD <= 4.4;

        if (!visible) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          el.style.zIndex = '0';
          continue;
        }

        // Forged-style tilted vertical glass card stack curving through Z-depth.
        const x = d * (isNarrow ? 26 : 58) + Math.sin(d * 0.55) * (isNarrow ? 10 : 28) + px * 16;
        const y = d * (isNarrow ? 118 : 138) + py * 12;
        const z = -absD * (isNarrow ? 110 : 145) + (1 - Math.min(1, absD)) * 90;
        const rotX = -d * 10 - py * 5 + 4;
        const rotY = -16 + d * 11 + px * 10;
        const rotZ = d * -2.8 - 2;
        const scale = Math.max(0.68, 1.02 - absD * 0.085);
        const opacity = Math.max(0, 1 - Math.pow(absD / 4.35, 1.75));
        const blur = absD > 1.35 ? Math.min(3.5, (absD - 1.35) * 1.1) : 0;

        el.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.filter = blur > 0.2 ? `blur(${blur.toFixed(2)}px) saturate(${Math.max(0.65, 1 - absD * 0.1).toFixed(2)})` : 'none';
        el.style.zIndex = String(Math.round(100 - absD * 18));
        el.style.pointerEvents = absD < 2.6 ? 'auto' : 'none';
        el.dataset.active = absD < 0.45 ? 'true' : 'false';

        // Shift iridescent edge refraction sheen according to angle & pointer.
        const glare = glareRefs.current[i];
        if (glare) {
          const shift = ((d * 28 + px * 35 + py * 20) % 360 + 360) % 360;
          glare.style.setProperty('--refract-angle', `${shift.toFixed(1)}deg`);
          glare.style.opacity = String(Math.max(0.18, 0.95 - absD * 0.28));
        }
      }

      const nextActive = wrapIndex(Math.round(pos), count);
      if (nextActive !== lastActiveRef.current) {
        lastActiveRef.current = nextActive;
        setActive(nextActive);
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [count]);

  // Capture vertical & horizontal wheel on the 3D stack so scrolling spins through
  // all projects without scrolling past the stack. Users reach the archive below
  // by clicking "Index" or using PageDown / End.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || count === 0) return;

    const onPointerEnter = () => {
      hoverRef.current = true;
    };
    const onPointerLeave = () => {
      hoverRef.current = false;
      pointerRef.current.tx = 0;
      pointerRef.current.ty = 0;
    };
    const onPointerMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      pointerRef.current.tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerRef.current.ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

      if (!dragRef.current.active) return;
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      if (Math.hypot(dx, dy) > 6) dragRef.current.moved = true;

      const delta = -(dy / 135 + dx / 260);
      targetRef.current = dragRef.current.startTarget + delta;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      if ((e.target as HTMLElement).closest('button, [data-no-drag="true"]')) return;
      dragRef.current = {
        active: true,
        moved: false,
        startX: e.clientX,
        startY: e.clientY,
        startTarget: targetRef.current,
      };
      setIsDragging(true);
    };

    const onPointerUp = () => {
      if (!dragRef.current.active) return;
      dragRef.current.active = false;
      setIsDragging(false);
      targetRef.current = Math.round(targetRef.current);
    };

    const onWheel = (e: WheelEvent) => {
      // Only intercept wheel while the user is viewing the top 3D stack.
      if (window.scrollY > 40) return;
      const primary = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(primary) < 0.5) return;

      e.preventDefault();
      // Normalize wheel delta across mouse notches and trackpad pixels.
      const scale = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerHeight : 1;
      const step = (primary * scale) / 260;
      targetRef.current += Math.max(-1.6, Math.min(1.6, step));

      // Gently snap to the nearest card shortly after scrolling stops.
      if (wheelSnapTimer.current !== null) window.clearTimeout(wheelSnapTimer.current);
      wheelSnapTimer.current = window.setTimeout(() => {
        targetRef.current = Math.round(targetRef.current);
        wheelSnapTimer.current = null;
      }, 160);
    };

    stage.addEventListener('pointerenter', onPointerEnter);
    stage.addEventListener('pointerleave', onPointerLeave);
    stage.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    return () => {
      if (wheelSnapTimer.current !== null) window.clearTimeout(wheelSnapTimer.current);
      stage.removeEventListener('pointerenter', onPointerEnter);
      stage.removeEventListener('pointerleave', onPointerLeave);
      stage.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [count]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      stepTo(1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      stepTo(-1);
    }
  };

  const activeProject = projects[active];
  const activeCategory = useMemo(
    () => (activeProject ? getCategory(activeProject.category) : undefined),
    [activeProject],
  );

  if (count === 0 || !activeProject) return null;

  const statusLabel =
    activeProject.status === 'in-progress'
      ? 'In Progress'
      : activeProject.status === 'shipped'
        ? 'Shipped'
        : activeProject.status === 'archived'
          ? 'Archived'
          : undefined;

  return (
    <section
      id="engineering-stack"
      aria-label="Interactive 3D engineering project stack"
      onKeyDown={onKeyDown}
      tabIndex={0}
      className={cn(
        'relative isolate overflow-hidden border-b border-line bg-void focus:outline-none focus-visible:ring-1 focus-visible:ring-eng/60',
        className,
      )}
    >
      {/* Atmospheric void gradient & cyan/violet depth blooms */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_58%_at_68%_46%,rgb(var(--eng-rgb)/0.16),transparent_68%),radial-gradient(ellipse_48%_52%_at_18%_78%,rgb(var(--cre-rgb)/0.12),transparent_68%),linear-gradient(180deg,rgb(var(--eng-rgb)/0.04)_0%,transparent_28%,var(--color-ink-950)_100%)]"
      />
      {/* Subtle architectural grid on the back wall */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.14] [background-image:linear-gradient(rgb(var(--eng-rgb)/0.28)_1px,transparent_1px),linear-gradient(90deg,rgb(var(--eng-rgb)/0.28)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(ellipse_70%_70%_at_60%_45%,black,transparent_78%)]"
      />
      <StardustCanvas speedRef={speedRef} />

      <div
        ref={stageRef}
        className={cn(
          'relative mx-auto flex min-h-[calc(100svh-var(--nav-h))] max-w-[90rem] flex-col justify-between px-5 pb-8 pt-8 sm:px-8 lg:grid lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:items-center lg:gap-6 lg:px-12 lg:py-10',
          isDragging ? 'cursor-grabbing' : 'cursor-grab',
        )}
      >
        {/* Left editorial column: mono index line + large light grotesk title */}
        <div
          data-no-drag="true"
          className="relative z-20 flex flex-col justify-between lg:min-h-[34rem] lg:py-6"
        >
          {/* Top eyebrow */}
          <div className="inline-flex items-center gap-2.5 font-mono text-[0.68rem] uppercase tracking-[0.26em] text-fg-subtle">
            <span className="h-1.5 w-1.5 rounded-full bg-eng shadow-[0_0_12px_rgb(var(--eng-rgb)/0.95)]" />
            <span>Engineering</span>
            <span className="text-line-strong">/</span>
            <span className="text-eng">3D Glass Stack</span>
          </div>

          {/* Active project readout (updates smoothly as cards rotate) */}
          <div className="mt-8 max-w-md lg:my-auto lg:mt-0">
            <p
              aria-live="polite"
              className="font-mono text-[0.72rem] uppercase tracking-[0.22em] text-fg-subtle"
            >
              <span className="text-eng">{String(active + 1).padStart(2, '0')}</span>
              <span className="mx-1.5 text-fg-subtle/50">/</span>
              <span>{String(count).padStart(2, '0')}</span>
              {activeCategory && (
                <>
                  <span className="mx-2 text-fg-subtle/40">·</span>
                  <span className="text-fg-muted">{activeCategory.shortLabel}</span>
                </>
              )}
              {activeProject.year && (
                <>
                  <span className="mx-2 text-fg-subtle/40">·</span>
                  <span>{activeProject.year}</span>
                </>
              )}
            </p>

            <h1
              key={activeProject.slug}
              className="mt-4 animate-[rise_0.48s_var(--ease-out-expo)_both] font-display text-[clamp(1.7rem,3.1vw,2.65rem)] font-light leading-[1.08] tracking-[-0.03em] text-fg"
            >
              {activeProject.title}
            </h1>

            <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-fg-muted sm:text-[0.95rem]">
              {activeProject.summary}
            </p>

            {activeProject.tags.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-1.5">
                {statusLabel && (
                  <span className="rounded-full border border-eng/40 bg-eng/10 px-2.5 py-0.5 font-mono text-[0.66rem] uppercase tracking-[0.14em] text-eng">
                    {statusLabel}
                  </span>
                )}
                {activeProject.tags.slice(0, 4).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-line-strong bg-ink-900/60 px-2.5 py-0.5 font-mono text-[0.66rem] text-fg-subtle backdrop-blur-sm"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to={projectPath(activeProject)}
                className="group inline-flex h-11 items-center gap-2 rounded-full border border-eng/60 bg-eng/15 px-5 text-sm font-medium text-fg shadow-[0_0_28px_-10px_rgb(var(--eng-rgb)/0.6)] backdrop-blur-md transition-all hover:border-eng hover:bg-eng/25 hover:shadow-[0_0_34px_-8px_rgb(var(--eng-rgb)/0.75)]"
              >
                Open case study
                <ArrowUpRight className="h-4 w-4 text-eng transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>

              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => stepTo(-1)}
                  aria-label="Previous project"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line-strong bg-ink-950/60 text-fg-muted backdrop-blur-md transition-colors hover:border-eng/60 hover:text-eng"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => stepTo(1)}
                  aria-label="Next project"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line-strong bg-ink-950/60 text-fg-muted backdrop-blur-md transition-colors hover:border-eng/60 hover:text-eng"
                >
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Bottom hint & explicit button to jump down to the full archive */}
          <div className="mt-6 flex items-center justify-between gap-4 border-t border-line/70 pt-4 text-xs text-fg-subtle lg:mt-0">
            <span className="font-mono text-[0.65rem] uppercase tracking-[0.2em]">
              Scroll · Drag · Arrow keys
            </span>
            <a
              href="#all-projects-heading"
              onClick={scrollToIndex}
              className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-ink-950/60 px-3 py-1.5 font-mono text-[0.65rem] uppercase tracking-[0.18em] text-fg-muted backdrop-blur-sm transition-colors hover:border-eng/60 hover:text-eng"
            >
              Index ({count})
              <ArrowDown className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Right 3D Glass Card Stage */}
        <div
          className="relative order-first my-2 h-[22rem] w-full select-none sm:h-[29rem] lg:order-none lg:my-0 lg:h-[38rem]"
          style={{
            perspective: '1350px',
            perspectiveOrigin: '48% 46%',
          }}
        >
          {/* Ambient halo behind focal glass card */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-[72%] w-[72%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(var(--eng-rgb)/0.22),rgb(var(--cre-rgb)/0.1)_45%,transparent_72%)] blur-3xl"
          />

          <div
            className="absolute left-1/2 top-1/2 h-0 w-0"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {projects.map((project, i) => (
              <Link
                key={project.slug}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                to={projectPath(project)}
                draggable={false}
                data-active={i === active ? 'true' : 'false'}
                onClick={(e) => {
                  if (dragRef.current.moved) {
                    e.preventDefault();
                    return;
                  }
                  if (i !== active) {
                    e.preventDefault();
                    jumpTo(i);
                  }
                }}
                aria-label={`${String(i + 1).padStart(2, '0')} ${project.title}`}
                className="group absolute block w-[15.5rem] will-change-transform sm:w-[21rem] lg:w-[24rem]"
                style={{
                  transformStyle: 'preserve-3d',
                  transform: 'translate(-50%, -50%)',
                }}
              >
                {/* Glass card frame with iridescent cyan/violet refraction edge */}
                <div className="relative aspect-[16/10] overflow-hidden rounded-[1.15rem] bg-ink-900/75 shadow-[0_32px_70px_-24px_rgba(0,0,0,0.85),0_0_0_1px_rgb(var(--eng-rgb)/0.22)] backdrop-blur-xl transition-shadow duration-300 group-data-[active=true]:shadow-[0_40px_90px_-20px_rgba(0,0,0,0.92),0_0_52px_-12px_rgb(var(--eng-rgb)/0.55),0_0_0_1px_rgb(var(--eng-rgb)/0.52)]">
                  <ProjectCover
                    project={project}
                    fill
                    aspect="landscape"
                    loading={i < 4 ? 'eager' : 'lazy'}
                    imgClassName="pointer-events-none transition-transform duration-700 group-hover:scale-[1.03]"
                  />

                  {/* Subtle glass dark scrim for crisp typography */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/92 via-ink-950/22 to-white/[0.04]"
                  />

                  {/* Iridescent refraction edge sheen (cyan -> white -> violet -> amber whisper) */}
                  <span
                    ref={(el) => {
                      glareRefs.current[i] = el;
                    }}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[1.15rem] p-[1.5px] transition-opacity duration-300"
                    style={{
                      background:
                        'conic-gradient(from var(--refract-angle, 140deg), rgb(62 224 255 / 0.92), rgb(255 255 255 / 0.65) 14%, rgb(180 140 255 / 0.85) 32%, rgb(8 145 178 / 0.25) 52%, rgb(255 181 71 / 0.55) 70%, rgb(62 224 255 / 0.92))',
                      WebkitMask:
                        'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                      WebkitMaskComposite: 'xor',
                      maskComposite: 'exclude',
                    }}
                  />

                  {/* Diagonal glass specular reflection */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[linear-gradient(125deg,rgb(255_255_255/0.16)_0%,transparent_34%,transparent_66%,rgb(62_224_255/0.1)_100%)]"
                  />

                  {/* Card caption */}
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-3.5 sm:p-4">
                    <div className="min-w-0">
                      <p className="font-mono text-[0.62rem] uppercase tracking-[0.22em] text-eng">
                        {String(i + 1).padStart(2, '0')}
                        {project.year ? ` · ${project.year}` : ''}
                      </p>
                      <p className="mt-0.5 truncate text-sm font-medium text-fg sm:text-[0.95rem]">
                        {project.title}
                      </p>
                    </div>
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/20 bg-ink-950/60 text-eng backdrop-blur-md transition-transform duration-300 group-hover:scale-110">
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Right vertical index rail */}
          <div
            data-no-drag="true"
            aria-label="Jump to project"
            className="absolute right-0 top-1/2 z-20 hidden -translate-y-1/2 flex-col items-end gap-1.5 sm:flex"
          >
            {projects.map((project, i) => {
              const isCurrent = i === active;
              return (
                <button
                  key={project.slug}
                  type="button"
                  onClick={() => jumpTo(i)}
                  title={`${String(i + 1).padStart(2, '0')} · ${project.title}`}
                  aria-label={`Focus project ${i + 1}: ${project.title}`}
                  aria-current={isCurrent ? 'true' : undefined}
                  className={cn(
                    'h-[2px] rounded-full transition-all duration-300',
                    isCurrent
                      ? 'w-7 bg-eng shadow-[0_0_10px_rgb(var(--eng-rgb)/0.85)]'
                      : 'w-2.5 bg-fg-subtle/35 hover:w-5 hover:bg-fg-muted',
                  )}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
