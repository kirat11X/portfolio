import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useReducedMotion } from '@/lib/motion';

function orbGradient(pathname: string): string {
  // Smooth multi-stop falloff bakes the softness directly into the gradient,
  // avoiding an expensive CSS blur(40px) GPU pass on the moving orb every frame.
  if (pathname.startsWith('/engineering')) {
    return 'radial-gradient(circle, rgb(var(--eng-rgb) / 0.21) 0%, rgb(var(--eng-rgb) / 0.13) 26%, rgb(var(--eng-rgb) / 0.06) 46%, rgb(var(--cre-rgb) / 0.025) 62%, transparent 74%)';
  }
  if (pathname.startsWith('/creative') || pathname.startsWith('/featured')) {
    return 'radial-gradient(circle, rgb(var(--cre-rgb) / 0.22) 0%, rgb(var(--cre-rgb) / 0.13) 26%, rgb(var(--cre-rgb) / 0.06) 46%, rgb(var(--eng-rgb) / 0.03) 62%, transparent 74%)';
  }
  return 'radial-gradient(circle, rgb(var(--eng-rgb) / 0.19) 0%, rgb(var(--eng-rgb) / 0.11) 24%, rgb(var(--cre-rgb) / 0.08) 44%, rgb(var(--cre-rgb) / 0.02) 62%, transparent 74%)';
}

/**
 * Ambient light-gradient circle rendered behind all non-3D routes in both light
 * and dark themes. Drifts slowly on an organic curve and bounces softly off the
 * viewport bounds via GPU transforms.
 */
export function AmbientBackground() {
  const { pathname } = useLocation();
  const reducedMotion = useReducedMotion();
  const orbRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = orbRef.current;
    if (!el) return;

    const place = (x: number, y: number) => {
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    };

    const readMetrics = () => {
      const w = window.innerWidth || 1280;
      const h = window.innerHeight || 800;
      const size = el.offsetWidth || 520;
      const pad = size * 0.28;
      return {
        minX: -pad,
        maxX: w - size + pad,
        minY: -pad,
        maxY: h - size + pad,
        w,
        h,
        size,
      };
    };

    let m = readMetrics();
    let x = Math.min(m.maxX, Math.max(m.minX, m.w * 0.62 - m.size * 0.25 + (Math.random() - 0.5) * 140));
    let y = Math.min(m.maxY, Math.max(m.minY, m.h * 0.12 - m.size * 0.25 + (Math.random() - 0.5) * 90));
    place(x, y);

    if (reducedMotion) return;

    const speed = 42;
    let angle = Math.random() * Math.PI * 2;
    let vx = Math.cos(angle) * speed;
    let vy = Math.sin(angle) * speed;
    let prev = performance.now();
    let raf = 0;

    const onResize = () => {
      m = readMetrics();
      x = Math.min(m.maxX, Math.max(m.minX, x));
      y = Math.min(m.maxY, Math.max(m.minY, y));
    };
    window.addEventListener('resize', onResize, { passive: true });

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
      prev = now;

      // Gentle random steer keeps trajectories curved rather than linear.
      const wander = (Math.sin(now * 0.00053) * 0.6 + Math.cos(now * 0.00031) * 0.4) * 0.35 * dt;
      angle = Math.atan2(vy, vx) + wander;
      const mag = Math.hypot(vx, vy) || speed;
      vx = Math.cos(angle) * mag;
      vy = Math.sin(angle) * mag;

      x += vx * dt;
      y += vy * dt;

      if (x <= m.minX) {
        x = m.minX;
        vx = Math.abs(vx);
      } else if (x >= m.maxX) {
        x = m.maxX;
        vx = -Math.abs(vx);
      }

      if (y <= m.minY) {
        y = m.minY;
        vy = Math.abs(vy);
      } else if (y >= m.maxY) {
        y = m.maxY;
        vy = -Math.abs(vy);
      }

      place(x, y);
      raf = window.requestAnimationFrame(tick);
    };

    raf = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, [reducedMotion]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden print:hidden"
    >
      <div
        ref={orbRef}
        className="absolute left-0 top-0 h-[clamp(24rem,46vw,42rem)] w-[clamp(24rem,46vw,42rem)] rounded-full transition-colors duration-700 will-change-transform"
        style={{ background: orbGradient(pathname) }}
      />
    </div>
  );
}
