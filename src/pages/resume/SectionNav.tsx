import type { ReactNode } from 'react';
import { ArrowUp, ArrowUpRight, FileDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ResumeTrack } from '@/types';
import { cn } from '@/lib/cn';
import { paths } from '@/lib/routes';

export interface ResumeNavSection {
  id: string;
  index: string;
  label: string;
}

interface SectionNavProps {
  sections: ResumeNavSection[];
  activeId: string;
  scrollProgress: number;
  track?: ResumeTrack;
  ariaLabel?: string;
  navAriaLabel?: string;
  scrollTopAriaLabel?: string;
  secondaryLink?: { to: string; label: string };
  primaryAction?: ReactNode;
  mobileAction?: ReactNode;
  onJump: (id: string) => void;
  onScrollTop: () => void;
}

/**
 * Extreme-left sticky desktop section rail & live reading progress indicator,
 * plus a compact sticky progress bar on mobile/tablet.
 */
export function SectionNav({
  sections,
  activeId,
  scrollProgress,
  track,
  ariaLabel,
  navAriaLabel,
  scrollTopAriaLabel,
  secondaryLink,
  primaryAction,
  mobileAction,
  onJump,
  onScrollTop,
}: SectionNavProps) {
  const pct = Math.round(Math.min(1, Math.max(0, scrollProgress)) * 100);
  const activeSection = sections.find((sec) => sec.id === activeId) ?? sections[0];
  const resolvedAsideLabel = ariaLabel ?? (track ? 'Resume sections' : 'Page sections');
  const resolvedNavLabel = navAriaLabel ?? (track ? 'On this resume' : 'On this page');
  const resolvedTopLabel = scrollTopAriaLabel ?? (track ? 'Scroll to top of resume' : 'Scroll to top');
  const resolvedSecondary = secondaryLink ?? { to: paths.contact, label: 'Contact' };
  const resolvedMobileAction =
    mobileAction ??
    (track?.pdfUrl ? (
      <a
        href={track.pdfUrl}
        download
        aria-label={`Get ${track.shortLabel} PDF`}
        className="resume-pressable inline-flex min-h-8 items-center gap-1 rounded-full border border-[var(--rs-hair-strong)] bg-[var(--rs-surface-sunk)] px-2.5 font-mono text-[11px] font-medium text-eng transition-transform duration-150"
      >
        <FileDown className="h-3 w-3" aria-hidden="true" />
        <span>PDF</span>
      </a>
    ) : null);
  const resolvedPrimaryAction =
    primaryAction ??
    (track?.pdfUrl ? (
      <a
        href={track.pdfUrl}
        download
        aria-label={`Get ${track.shortLabel} PDF file`}
        className="resume-pressable flex min-h-10 w-full items-center justify-between rounded-xl border border-eng/35 bg-eng/10 px-3.5 py-2 text-xs font-semibold text-eng transition-[background-color,transform] duration-200 hover:bg-eng/18"
      >
        <span>{track.shortLabel} PDF</span>
        <FileDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      </a>
    ) : null);

  return (
    <>
      {/* Mobile / tablet compact sticky progress strip */}
      <div className="sticky top-[calc(var(--nav-h)+0.5rem)] z-30 mb-6 lg:hidden print:hidden">
        <div className="resume-glass-bar flex items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="shrink-0 font-mono text-[11px] font-medium tabular-nums text-eng">
              {activeSection?.index ?? '01'}
            </span>
            <span className="truncate text-xs font-medium text-fg">
              {activeSection?.label ?? sections[0]?.label ?? 'Sections'}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-2.5">
            <div className="h-1 w-16 overflow-hidden rounded-full bg-[var(--rs-hair-strong)]" aria-hidden="true">
              <div
                className="h-full rounded-full bg-eng transition-[width] duration-150"
                style={{ width: `${Math.max(8, pct)}%` }}
              />
            </div>
            {resolvedMobileAction}
          </div>
        </div>
      </div>

      {/* Extreme-left sticky desktop section rail */}
      <aside aria-label={resolvedAsideLabel} className="relative z-20 hidden lg:block print:hidden">
        <div className="sticky top-[calc(var(--nav-h)+1.25rem)] space-y-4">
          <div className="resume-block bg-[var(--rs-surface-elevated)]! p-5">
            <div className="flex items-center justify-between gap-2 pb-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-fg-subtle">Sections</span>
              <span className="font-mono text-[11.5px] font-medium tabular-nums text-eng">{pct}%</span>
            </div>

            <div className="mb-3.5 h-1 w-full overflow-hidden rounded-full bg-[var(--rs-hair)]" aria-hidden="true">
              <div
                className="h-full rounded-full bg-eng transition-[width] duration-150"
                style={{ width: `${Math.max(4, pct)}%` }}
              />
            </div>

            <nav aria-label={resolvedNavLabel}>
              <ul className="space-y-1.5">
                {sections.map((section) => {
                  const active = section.id === activeId;
                  return (
                    <li key={section.id}>
                      <button
                        type="button"
                        onClick={() => onJump(section.id)}
                        className={cn(
                          'resume-pressable flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13.5px]',
                          'transition-[background-color,color,transform,box-shadow] duration-200 ease-out-expo',
                          active
                            ? 'bg-eng/12 font-medium text-fg ring-1 ring-eng/30'
                            : 'text-fg-muted hover:bg-[var(--rs-surface-sunk)] hover:text-fg',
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

            <div className="mt-5 space-y-2.5 border-t border-[var(--rs-hair)] pt-4">
              {resolvedPrimaryAction}
              <div className="flex items-center gap-2">
                <Link
                  to={resolvedSecondary.to}
                  className="resume-pressable flex min-h-10 flex-1 items-center justify-between rounded-xl border border-[var(--rs-hair)] bg-[var(--rs-surface-sunk)] px-3.5 py-2 text-xs font-medium text-fg-muted transition-[border-color,color,transform] duration-200 hover:border-[var(--rs-hair-strong)] hover:text-fg"
                >
                  <span>{resolvedSecondary.label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={onScrollTop}
                  aria-label={resolvedTopLabel}
                  className="resume-pressable inline-flex min-h-10 items-center justify-center rounded-xl border border-[var(--rs-hair)] bg-[var(--rs-surface-sunk)] px-3 py-2 text-xs font-medium text-fg-muted transition-[border-color,color,transform] duration-200 hover:border-[var(--rs-hair-strong)] hover:text-fg"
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
