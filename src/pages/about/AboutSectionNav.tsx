import { ArrowUp, ArrowUpRight, FileText, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { paths } from '@/lib/routes';
import type { AboutNavSection } from './useAboutChoreography';

interface AboutSectionNavProps {
  sections: AboutNavSection[];
  activeId: string;
  scrollProgress: number;
  reducedMotion: boolean;
  asideLabel?: string;
  secondaryLink?: { to: string; label: string };
  mobileActionLink?: { to: string; label: string };
  onJump: (id: string) => void;
  onScrollTop: () => void;
  onReplayBuild: () => void;
}

/**
 * Sticky desktop section rail & live reading progress indicator,
 * paired with a compact mobile sticky strip.
 */
export function AboutSectionNav({
  sections,
  activeId,
  scrollProgress,
  reducedMotion,
  asideLabel = 'Page sections',
  secondaryLink = { to: paths.resume, label: 'Resume' },
  mobileActionLink = { to: paths.resume, label: 'Resume' },
  onJump,
  onScrollTop,
  onReplayBuild,
}: AboutSectionNavProps) {
  const pct = Math.round(Math.min(1, Math.max(0, scrollProgress)) * 100);
  const activeSection = sections.find((sec) => sec.id === activeId) ?? sections[0];

  return (
    <>
      {/* Mobile / tablet compact sticky strip */}
      <div className="sticky top-[calc(var(--nav-h)+0.5rem)] z-30 mb-6 lg:hidden">
        <div className="about-panel flex items-center justify-between gap-3 rounded-2xl px-3.5 py-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="shrink-0 font-mono text-[11px] font-medium tabular-nums text-eng">
              {activeSection?.index ?? '00'}
            </span>
            <span className="truncate text-xs font-medium text-fg">
              {activeSection?.label ?? 'About'}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-2.5">
            <div className="h-1 w-14 overflow-hidden rounded-full bg-[var(--ab-hair-strong)]" aria-hidden="true">
              <div
                className="h-full rounded-full bg-gradient-to-r from-eng to-cre transition-[width] duration-150"
                style={{ width: `${Math.max(8, pct)}%` }}
              />
            </div>
            <Link
              to={mobileActionLink.to}
              className="inline-flex min-h-11 items-center gap-1 rounded-full border border-[var(--ab-hair-strong)] bg-[var(--ab-surface-sunk)] px-3 font-mono text-[11px] font-medium text-eng transition-colors hover:border-eng/50"
            >
              <FileText className="h-3 w-3" aria-hidden="true" />
              <span>{mobileActionLink.label}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Extreme-left sticky desktop section rail */}
      <aside aria-label={asideLabel} className="relative z-20 hidden lg:block">
        <div className="sticky top-[calc(var(--nav-h)+1.25rem)] space-y-4">
          <div className="about-panel p-5">
            <div className="flex items-center justify-between gap-2 pb-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-fg-subtle">Chapters</span>
              <span className="font-mono text-[11.5px] font-medium tabular-nums text-eng">{pct}%</span>
            </div>

            <div className="mb-3.5 h-1 w-full overflow-hidden rounded-full bg-[var(--ab-hair)]" aria-hidden="true">
              <div
                className="h-full rounded-full bg-gradient-to-r from-eng to-cre transition-[width] duration-150"
                style={{ width: `${Math.max(4, pct)}%` }}
              />
            </div>

            <nav aria-label="On this page">
              <ul className="space-y-1">
                {sections.map((section) => {
                  const active = section.id === activeId;
                  return (
                    <li key={section.id}>
                      <button
                        type="button"
                        onClick={() => onJump(section.id)}
                        className={cn(
                          'flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-[13.5px]',
                          'transition-[background-color,color,box-shadow] duration-200 ease-out-expo',
                          active
                            ? 'bg-eng/12 font-medium text-fg ring-1 ring-eng/30'
                            : 'text-fg-muted hover:bg-[var(--ab-surface-sunk)] hover:text-fg',
                        )}
                      >
                        <span
                          className={cn(
                            'font-mono text-[11px] tabular-nums',
                            active ? 'text-eng' : 'text-fg-subtle',
                          )}
                        >
                          {section.index}
                        </span>
                        <span className="truncate">{section.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="mt-5 space-y-2 border-t border-[var(--ab-hair)] pt-4">
              {!reducedMotion && (
                <button
                  type="button"
                  onClick={onReplayBuild}
                  className="flex min-h-11 w-full items-center justify-between rounded-xl border border-eng/35 bg-eng/10 px-3.5 py-2 text-xs font-semibold text-eng transition-colors hover:bg-eng/18"
                >
                  <span>Replay assembly</span>
                  <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </button>
              )}

              <div className="flex items-center gap-2">
                <Link
                  to={secondaryLink.to}
                  className="flex min-h-11 flex-1 items-center justify-between rounded-xl border border-[var(--ab-hair)] bg-[var(--ab-surface-sunk)] px-3.5 py-2 text-xs font-medium text-fg-muted transition-colors hover:border-[var(--ab-hair-strong)] hover:text-fg"
                >
                  <span>{secondaryLink.label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={onScrollTop}
                  aria-label="Scroll to top"
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-[var(--ab-hair)] bg-[var(--ab-surface-sunk)] px-3 py-2 text-xs font-medium text-fg-muted transition-colors hover:border-[var(--ab-hair-strong)] hover:text-fg"
                >
                  <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
