import type { CSSProperties } from 'react';
import { ArrowUpRight, Award, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { KineticScrambleHeading } from '@/pages/resume/KineticScrambleHeading';
import { RECOGNITION_GALLERY } from './aboutMedia';

interface RecognitionRow {
  num: string;
  stamp: string;
  title: string;
  detail: string;
  tone: 'eng' | 'cre' | 'neutral';
  caseStudyTo?: string;
  caseStudyLabel?: string;
  externalHref?: string;
  externalLabel?: string;
  galleryIndex?: number;
}

const ROWS: RecognitionRow[] = [
  {
    num: '01',
    stamp: '2026',
    title: 'Amex Campus Challenge 2026',
    detail: '1st at Punjab Engineering College & 7th overall in Round 1 (93.44% leaderboard score) with ProfitLens.',
    tone: 'eng',
    caseStudyTo: '/engineering/profitlens-amex-challenge',
    caseStudyLabel: 'Case study',
    galleryIndex: 0,
  },
  {
    num: '02',
    stamp: '2025',
    title: 'Winner, PECathon 2025',
    detail: 'Secured 1st place among 50+ teams in the open inter-college hackathon during PECFEST.',
    tone: 'eng',
    caseStudyTo: '/engineering/intelligent-data-extraction-pecathon',
    caseStudyLabel: 'Case study',
    galleryIndex: 2,
  },
  {
    num: '03',
    stamp: 'GOLD',
    title: 'State Gold Medalist & Governor Award',
    detail: 'Table Tennis State Gold Medalist (Chandigarh); awarded by Punjab Governor Sh. Gulab Chand Kataria ji.',
    tone: 'cre',
    caseStudyTo: '/creative/udaan-2025-championship-flex',
    caseStudyLabel: 'Sports work',
    galleryIndex: 3,
  },
  {
    num: '04',
    stamp: '1612',
    title: 'Competitive Programming',
    detail: 'Active across algorithmic contests: LeetCode 1612 · CodeChef 1568 · Codeforces 1329.',
    tone: 'neutral',
    externalHref: 'https://leetcode.com/u/kirat11X',
    externalLabel: 'LeetCode profile',
  },
];

interface RecognitionSectionProps {
  onOpenGallery: (index: number) => void;
}

export function RecognitionSection({ onOpenGallery }: RecognitionSectionProps) {
  return (
    <section
      id="sec-about-recognition"
      aria-labelledby="about-recognition-heading"
      data-about-enter=""
      style={{ '--enter-i': 0 } as CSSProperties}
      className="scroll-mt-24 pt-16 sm:pt-20"
    >
      <div className="border-t border-[var(--ab-hair)] pt-12">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.5fr] lg:gap-12">
          {/* Left — Laurel Highlight Summary */}
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-eng">04 / Recognition</p>
            <KineticScrambleHeading
              id="about-recognition-heading"
              as="h2"
              variant="heading"
              side="left"
              text="Tested in competition."
              className="mt-2 font-display text-display-md font-semibold text-fg"
            />
            <p className="mt-4 text-[15.5px] leading-relaxed text-fg-muted">
              From national data-product leaderboards and 24-hour college hackathons to state table tennis courts —
              every discipline sharpens how I handle pressure and execution.
            </p>

            {/* Laurel-flanked Verified Counter */}
            <div className="about-feature-card about-reticle mt-6 p-5">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-eng/35 bg-eng/10 text-eng">
                    <Award className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-fg-subtle">
                      Code · Product · Athletics
                    </p>
                    <p className="mt-0.5 font-display text-base font-semibold text-fg">
                      4 verified milestones
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenGallery(0)}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[var(--ab-hair-strong)] bg-[var(--ab-surface-sunk)] px-3.5 font-mono text-[11px] text-fg-muted transition-colors hover:border-eng/45 hover:text-eng"
                >
                  <Eye className="h-3.5 w-3.5 text-eng" aria-hidden="true" />
                  <span>Visuals ({RECOGNITION_GALLERY.length})</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right — Numbered Hairline Rows */}
          <ol className="border-t border-[var(--ab-hair)]">
            {ROWS.map((row) => (
              <li
                key={row.num}
                className="about-dest-row py-5"
                style={
                  {
                    '--row-accent': row.tone === 'cre' ? 'var(--color-cre)' : 'var(--color-eng)',
                  } as CSSProperties
                }
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="flex min-w-0 items-start gap-4">
                    <span
                      className={cn(
                        'pt-1 font-mono text-xs tabular-nums',
                        row.tone === 'cre' ? 'text-cre' : 'text-eng',
                      )}
                    >
                      {row.num}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-display text-base font-semibold text-fg sm:text-lg">{row.title}</h3>
                      <p className="mt-1.5 max-w-[58ch] text-[14.5px] leading-relaxed text-fg-muted">
                        {row.detail}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-2.5">
                        {row.caseStudyTo && (
                          <Link
                            to={row.caseStudyTo}
                            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[var(--ab-hair-strong)] bg-[var(--ab-surface-sunk)] px-3.5 font-mono text-[11.5px] text-fg transition-colors hover:border-eng/45 hover:text-eng"
                          >
                            <span>{row.caseStudyLabel ?? 'Case study'}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        )}
                        {row.externalHref && (
                          <a
                            href={row.externalHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[var(--ab-hair-strong)] bg-[var(--ab-surface-sunk)] px-3.5 font-mono text-[11.5px] text-fg transition-colors hover:border-eng/45 hover:text-eng"
                          >
                            <span>{row.externalLabel ?? 'External link'}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            <span className="sr-only"> (opens in a new tab)</span>
                          </a>
                        )}
                        {typeof row.galleryIndex === 'number' && (
                          <button
                            type="button"
                            onClick={() => onOpenGallery(row.galleryIndex!)}
                            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[var(--ab-hair)] px-3.5 font-mono text-[11.5px] text-fg-muted transition-colors hover:border-cre/45 hover:text-cre"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Inspect frame</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <p
                    aria-hidden="true"
                    className={cn(
                      'shrink-0 font-display text-2xl font-bold tracking-tight tabular-nums sm:text-3xl',
                      row.tone === 'cre'
                        ? 'text-cre/75'
                        : row.tone === 'eng'
                          ? 'text-eng/75'
                          : 'text-fg-subtle/75',
                    )}
                  >
                    {row.stamp}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
