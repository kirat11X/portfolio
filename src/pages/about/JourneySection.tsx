import { useState, type CSSProperties } from 'react';
import { ArrowUpRight, Minus, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { profileData } from '@/data/profile';
import { cn } from '@/lib/cn';
import { KineticScrambleHeading } from '@/pages/resume/KineticScrambleHeading';

const LEADERSHIP_ROUTES: Record<string, { to: string; label: string }> = {
  WOPI: { to: '/creative/wopi-2025-brochure', label: 'WOPI brochure' },
  'Punjab Engineering College (PEC)': {
    to: '/creative/kritansh-orientation-2026-accs-id-card',
    label: 'ACCS visual badge',
  },
  PECFEST: { to: '/creative/pecfest-2025-aftermovie', label: 'PECFEST aftermovie' },
};

export function JourneySection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const { experience, leadership } = profileData;

  if (experience.length === 0 && (!leadership || leadership.length === 0)) return null;

  return (
    <section
      id="sec-about-journey"
      aria-labelledby="about-journey-heading"
      data-about-enter=""
      style={{ '--enter-i': 0 } as CSSProperties}
      className="scroll-mt-24 pt-16 sm:pt-20"
    >
      <div className="border-t border-[var(--ab-hair)] pt-12">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-eng">03 / The journey</p>
        <KineticScrambleHeading
          id="about-journey-heading"
          as="h2"
          variant="heading"
          side="left"
          text="Experience & campus leadership."
          className="mt-2 font-display text-display-md font-semibold text-fg"
        />

        <div className="mt-10 grid gap-10 lg:grid-cols-[1.45fr_1fr] lg:gap-12">
          {/* Left — Interactive Experience Accordion */}
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-fg-subtle">
              Engineering &amp; Research
            </p>
            <ol className="mt-4 divide-y divide-[var(--ab-hair)] border-y border-[var(--ab-hair)]">
              {experience.map((item, idx) => {
                const isOpen = openIndex === idx;
                const buttonId = `about-exp-btn-${idx}`;
                const panelId = `about-exp-panel-${idx}`;
                const meta = [item.period, item.location].filter(Boolean).join(' · ');

                return (
                  <li
                    key={`${item.organisation}:${item.role}:${item.period}`}
                    data-open={isOpen ? 'true' : 'false'}
                    className="about-accordion-row"
                  >
                    <h3 className="m-0">
                      <button
                        id={buttonId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => setOpenIndex(isOpen ? null : idx)}
                        className="group flex min-h-[76px] w-full items-center justify-between gap-4 py-4 text-left transition-colors"
                      >
                        <div className="min-w-0">
                          {meta && (
                            <p
                              className={cn(
                                'font-mono text-[11px] tabular-nums transition-colors',
                                isOpen ? 'text-eng' : 'text-fg-subtle',
                              )}
                            >
                              {meta}
                            </p>
                          )}
                          <p className="mt-1 font-display text-base font-semibold tracking-tight text-fg sm:text-lg">
                            {item.role}{' '}
                            <span className="font-sans font-normal text-fg-muted">· {item.organisation}</span>
                          </p>
                        </div>

                        <span
                          aria-hidden="true"
                          className={cn(
                            'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors',
                            isOpen
                              ? 'border-eng/45 bg-eng/12 text-eng'
                              : 'border-[var(--ab-hair-strong)] bg-[var(--ab-surface-sunk)] text-fg-muted group-hover:border-eng/40 group-hover:text-fg',
                          )}
                        >
                          {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                        </span>
                      </button>
                    </h3>

                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      aria-hidden={!isOpen}
                      className="about-accordion-body"
                    >
                      <div className="about-accordion-inner pb-6 pt-1">
                        {item.description && (
                          <p className="text-[15px] leading-relaxed text-fg-muted">{item.description}</p>
                        )}
                        {item.highlights.length > 0 && (
                          <ul className="mt-4 space-y-2">
                            {item.highlights.map((highlight) => (
                              <li
                                key={highlight}
                                className="flex items-start gap-2.5 text-[14px] leading-relaxed text-fg-muted"
                              >
                                <span
                                  className="mt-[0.65em] h-1.5 w-1.5 shrink-0 rounded-full bg-eng"
                                  aria-hidden="true"
                                />
                                <span>{highlight}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                        {item.technologies.length > 0 && (
                          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies used">
                            {item.technologies.map((tech) => (
                              <li
                                key={tech}
                                className="rounded-full border border-[var(--ab-hair)] bg-[var(--ab-surface-sunk)] px-2.5 py-0.5 font-mono text-[11px] text-fg-muted"
                              >
                                {tech}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Right — Campus Leadership & Creative Direction Rows */}
          {leadership && leadership.length > 0 && (
            <div className="border-t border-[var(--ab-hair)] pt-8 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-cre">
                Campus Leadership
              </p>
              <p className="mt-2 text-sm leading-relaxed text-fg-muted">
                Visual direction, festival logistics, and student-body cultural initiatives across PEC Chandigarh.
              </p>

              <ol className="mt-5 border-t border-[var(--ab-hair)]">
                {leadership.map((item, idx) => {
                  const link = LEADERSHIP_ROUTES[item.organisation];
                  const num = String(idx + 1).padStart(2, '0');
                  const rowContent = (
                    <div className="flex items-start justify-between gap-4 py-4">
                      <div className="flex min-w-0 items-start gap-3.5">
                        <span className="pt-0.5 font-mono text-xs tabular-nums text-cre">{num}</span>
                        <div className="min-w-0">
                          <h3 className="font-display text-sm font-semibold text-fg">
                            {item.role}{' '}
                            <span className="font-sans font-normal text-fg-muted">· {item.organisation}</span>
                          </h3>
                          {item.description && (
                            <p className="mt-1.5 text-[13.5px] leading-relaxed text-fg-muted">
                              {item.description}
                            </p>
                          )}
                          {link && (
                            <span className="mt-2 inline-block font-mono text-[11px] text-cre">
                              View {link.label}
                            </span>
                          )}
                        </div>
                      </div>
                      {link && (
                        <ArrowUpRight
                          aria-hidden="true"
                          className="mt-1 h-4 w-4 shrink-0 text-fg-subtle transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cre"
                        />
                      )}
                    </div>
                  );

                  return (
                    <li
                      key={`${item.organisation}:${item.role}`}
                      className="about-dest-row"
                      style={{ '--row-accent': 'var(--color-cre)' } as CSSProperties}
                    >
                      {link ? (
                        <Link to={link.to} className="group block min-h-11 rounded-lg px-1 focus-visible:outline-none">
                          {rowContent}
                        </Link>
                      ) : (
                        <div className="px-1">{rowContent}</div>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
