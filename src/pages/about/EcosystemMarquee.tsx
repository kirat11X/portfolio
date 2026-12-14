import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { ChevronLeft, ChevronRight, Grid3X3, Pause, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { useReducedMotion } from '@/lib/motion';
import { KineticScrambleHeading } from '@/pages/resume/KineticScrambleHeading';

interface EcosystemItem {
  name: string;
  role: string;
  tone: 'eng' | 'cre' | 'neutral';
  to?: string;
}

const ECOSYSTEM_ITEMS: EcosystemItem[] = [
  { name: 'TBRL · DRDO', role: 'Defense Research Intern', tone: 'eng' },
  { name: 'Zimo One', role: 'Software Intern', tone: 'eng' },
  { name: 'PEC Chandigarh', role: 'B.Tech CSE · ACCS', tone: 'neutral', to: '/creative/kritansh-orientation-2026-accs-id-card' },
  { name: 'PECFEST', role: 'Joint-Head · 10K+ Attendees', tone: 'cre', to: '/creative/pecfest-2025-aftermovie' },
  { name: 'WOPI', role: 'Creative Head', tone: 'cre', to: '/creative/wopi-2025-brochure' },
  { name: 'Lumière', role: 'Film & Festival Direction', tone: 'cre', to: '/creative/lumiere-2026-festival-poster' },
  { name: 'TEDxPEC', role: 'Editorial Brochure & Identity', tone: 'cre', to: '/creative/tedxpec-2025-brochure' },
  { name: 'E-Summit PEC', role: 'Flagship Brochure Design', tone: 'cre', to: '/creative/esummit-2025-brochure' },
  { name: 'PDC · PEC', role: 'Projection & Design Club', tone: 'cre', to: '/creative/pdc-club-showcase-deck' },
  { name: 'GTTA', role: 'Table Tennis Identity', tone: 'neutral', to: '/creative/gtta-academy-features-banner' },
];

export function EcosystemMarquee() {
  const reducedMotion = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [viewAll, setViewAll] = useState(false);

  const trackRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);

  const nudgeBy = useCallback((delta: number) => {
    const track = trackRef.current;
    if (!track) return;
    const halfWidth = track.scrollWidth / 2;
    if (halfWidth <= 0) return;
    offsetRef.current = (offsetRef.current + delta + halfWidth) % halfWidth;
    track.style.transform = `translate3d(-${offsetRef.current.toFixed(1)}px, 0, 0)`;
  }, []);

  useEffect(() => {
    if (reducedMotion || paused || hoverPaused || viewAll) return;
    let raf = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const track = trackRef.current;
      if (track) {
        const halfWidth = track.scrollWidth / 2;
        if (halfWidth > 0) {
          offsetRef.current = (offsetRef.current + dt * 42) % halfWidth;
          track.style.transform = `translate3d(-${offsetRef.current.toFixed(1)}px, 0, 0)`;
        }
      }
      raf = window.requestAnimationFrame(step);
    };

    raf = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(raf);
  }, [hoverPaused, paused, reducedMotion, viewAll]);

  const showStaticGrid = reducedMotion || viewAll;

  return (
    <section
      id="sec-about-ecosystem"
      aria-labelledby="about-ecosystem-heading"
      data-about-enter=""
      style={{ '--enter-i': 0 } as CSSProperties}
      className="scroll-mt-24 pt-16 sm:pt-20"
    >
      <div className="border-t border-[var(--ab-hair)] pt-12">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-cre">02 / Ecosystem</p>
            <KineticScrambleHeading
              id="about-ecosystem-heading"
              as="h2"
              variant="heading"
              side="left"
              text="Where I’ve built & directed."
              className="mt-2 font-display text-display-md font-semibold text-fg"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!showStaticGrid && (
              <>
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? 'Play ecosystem strip' : 'Pause ecosystem strip'}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--ab-hair-strong)] bg-[var(--ab-surface)] px-3.5 font-mono text-xs text-fg-muted transition-colors hover:border-eng/45 hover:text-fg"
                >
                  {paused ? <Play className="h-3.5 w-3.5 text-eng" aria-hidden="true" /> : <Pause className="h-3.5 w-3.5 text-eng" aria-hidden="true" />}
                  <span>{paused ? 'Play' : 'Pause'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => nudgeBy(-240)}
                  aria-label="Scroll ecosystem strip left"
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-[var(--ab-hair-strong)] bg-[var(--ab-surface)] text-fg-muted transition-colors hover:border-eng/45 hover:text-fg"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => nudgeBy(240)}
                  aria-label="Scroll ecosystem strip right"
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-[var(--ab-hair-strong)] bg-[var(--ab-surface)] text-fg-muted transition-colors hover:border-eng/45 hover:text-fg"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </>
            )}

            {!reducedMotion && (
              <button
                type="button"
                aria-expanded={viewAll}
                onClick={() => setViewAll((v) => !v)}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--ab-hair-strong)] bg-[var(--ab-surface)] px-4 font-mono text-xs text-fg-muted transition-colors hover:border-cre/45 hover:text-fg"
              >
                <Grid3X3 className="h-3.5 w-3.5 text-cre" aria-hidden="true" />
                <span>{viewAll ? 'Marquee rail' : 'View all'}</span>
              </button>
            )}
          </div>
        </div>

        {showStaticGrid ? (
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {ECOSYSTEM_ITEMS.map((item) => (
              <li key={item.name}>
                <EcosystemCard item={item} />
              </li>
            ))}
          </ul>
        ) : (
          <div
            onMouseEnter={() => setHoverPaused(true)}
            onMouseLeave={() => setHoverPaused(false)}
            onFocusCapture={() => setHoverPaused(true)}
            onBlurCapture={() => setHoverPaused(false)}
            onTouchStart={() => setHoverPaused(true)}
            onTouchEnd={() => setHoverPaused(false)}
            className="relative mt-8 overflow-hidden py-1"
            style={{
              maskImage: 'linear-gradient(to right, transparent, #000 5%, #000 95%, transparent)',
              WebkitMaskImage: 'linear-gradient(to right, transparent, #000 5%, #000 95%, transparent)',
            }}
          >
            <div ref={trackRef} className="flex w-max gap-4 will-change-transform">
              {ECOSYSTEM_ITEMS.map((item) => (
                <div key={item.name} className="w-[15.5rem] shrink-0">
                  <EcosystemCard item={item} />
                </div>
              ))}
              {ECOSYSTEM_ITEMS.map((item) => (
                <div key={`dup-${item.name}`} aria-hidden="true" className="w-[15.5rem] shrink-0">
                  <EcosystemCard item={item} inertCopy />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function EcosystemCard({ item, inertCopy = false }: { item: EcosystemItem; inertCopy?: boolean }) {
  const inner = (
    <div
      className={cn(
        'about-feature-card flex min-h-24 flex-col justify-between p-4',
        item.tone === 'cre' && 'hover:border-cre/35',
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={cn(
            'h-2 w-2 rounded-full',
            item.tone === 'eng' ? 'bg-eng' : item.tone === 'cre' ? 'bg-cre' : 'bg-fg-subtle',
          )}
          aria-hidden="true"
        />
        {item.to && (
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-fg-subtle">Work</span>
        )}
      </div>
      <div className="mt-2">
        <p className="font-display text-sm font-semibold tracking-tight text-fg">{item.name}</p>
        <p className="mt-0.5 font-mono text-[11px] text-fg-subtle">{item.role}</p>
      </div>
    </div>
  );

  if (item.to && !inertCopy) {
    return (
      <Link to={item.to} className="block min-h-11 rounded-2xl focus-visible:outline-none">
        {inner}
      </Link>
    );
  }
  return inner;
}
