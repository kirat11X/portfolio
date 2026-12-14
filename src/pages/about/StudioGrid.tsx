import { useRef, useState, type CSSProperties } from 'react';
import { Clapperboard, Cpu, Code2, Layers, Palette, Terminal } from 'lucide-react';
import { profileData } from '@/data/profile';
import { cn } from '@/lib/cn';
import { useReducedMotion } from '@/lib/motion';
import { KineticScrambleHeading } from '@/pages/resume/KineticScrambleHeading';
import { useAboutScrollVar, useSlidingIndicator } from './useAboutChoreography';

type ToolkitFilter = 'all' | 'eng' | 'cre';
type ProcessLens = 'eng' | 'cre';

interface ProcessStep {
  num: string;
  title: string;
  detail: string;
}

const PROCESS_STEPS: Record<ProcessLens, ProcessStep[]> = {
  eng: [
    {
      num: '01',
      title: 'Frame the constraint',
      detail: 'Define latency budgets, offline/air-gapped requirements, and real-world failure modes first.',
    },
    {
      num: '02',
      title: 'Architect the data & model',
      detail: 'Design clear contracts, calibrated CV/ML pipelines, and deterministic preprocessing.',
    },
    {
      num: '03',
      title: 'Build the service & UI',
      detail: 'Implement Go/Python services, WebSockets, and interactive frontends with end-to-end typing.',
    },
    {
      num: '04',
      title: 'Calibrate & benchmark',
      detail: 'Profile edge throughput, calibration curves, regression suites, and failure recovery.',
    },
    {
      num: '05',
      title: 'Ship self-contained builds',
      detail: 'Package with Docker, portable offline bundles, clean CI checks, and thorough case notes.',
    },
  ],
  cre: [
    {
      num: '01',
      title: 'Find the visual thesis',
      detail: 'Establish mood, typography cadence, and emotional arc before opening an editor.',
    },
    {
      num: '02',
      title: 'Structure layout & storyboard',
      detail: 'Map beat-timed cuts, brochure grids, print bleed zones, and responsive viewports.',
    },
    {
      num: '03',
      title: 'Compose frames & interfaces',
      detail: 'Refine vector hierarchy, color grading, motion curves, and multi-page print layouts.',
    },
    {
      num: '04',
      title: 'Pace & contrast audit',
      detail: 'Tighten transitions to music cues, check print legibility, and validate contrast accessibility.',
    },
    {
      num: '05',
      title: 'Master for screen & print',
      detail: 'Deliver festival reels, flagship brochures, orientation maps, and live interactive experiences.',
    },
  ],
};

const CORE_PILLARS = [
  { label: 'PyTorch / CV', icon: Cpu, tone: 'eng' },
  { label: 'Go / FastAPI', icon: Terminal, tone: 'eng' },
  { label: 'React / TS', icon: Code2, tone: 'eng' },
  { label: 'Docker / Linux', icon: Layers, tone: 'eng' },
  { label: 'Aftermovies', icon: Clapperboard, tone: 'cre' },
  { label: 'UI & Print', icon: Palette, tone: 'cre' },
] as const;

export function StudioGrid() {
  const reducedMotion = useReducedMotion();
  const [toolkitFilter, setToolkitFilter] = useState<ToolkitFilter>('all');
  const [processLens, setProcessLens] = useState<ProcessLens>('eng');
  const [spineProgress, setSpineProgress] = useState(reducedMotion ? 1 : 0);

  const tabsRef = useRef<HTMLDivElement>(null);
  const spineRef = useRef<HTMLOListElement>(null);

  const indicator = useSlidingIndicator(tabsRef, toolkitFilter);
  useAboutScrollVar(spineRef, '--spine-p', reducedMotion, setSpineProgress);

  const [, ...story] = profileData.bio;

  const filteredGroups = profileData.skillGroups.filter((group) => {
    if (toolkitFilter === 'all') return true;
    if (toolkitFilter === 'cre') return group.category === 'Visual & design';
    return group.category !== 'Visual & design';
  });

  const activeSteps = PROCESS_STEPS[processLens];

  return (
    <section id="sec-about-studio" aria-labelledby="about-studio-heading" className="scroll-mt-24 pt-10 sm:pt-14">
      {/* Asymmetric Lead Row */}
      <div
        data-about-enter=""
        style={{ '--enter-i': 0 } as CSSProperties}
        className="grid gap-8 border-t border-[var(--ab-hair)] pt-12 lg:grid-cols-12 lg:gap-12"
      >
        <div className="lg:col-span-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-eng">01 / Behind the frames</p>
          <KineticScrambleHeading
            id="about-studio-heading"
            as="h2"
            variant="heading"
            side="left"
            text="Between precision algorithms and cinematic pacing."
            className="mt-3 font-display text-display-md font-semibold text-fg"
          />
        </div>
        <div className="space-y-4 text-[15.5px] leading-[1.7] text-fg-muted lg:col-span-6">
          {story.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </div>

      {/* 3-Column 1px-Hairline Studio Grid */}
      <div
        data-about-enter=""
        style={{ '--enter-i': 1 } as CSSProperties}
        className="about-studio-grid mt-10 grid-cols-1 lg:mt-12 lg:grid-cols-[1.08fr_1.15fr_0.77fr]"
      >
        {/* Col 1 — Education & Interactive Dual Toolkit */}
        <div className="about-studio-col flex flex-col justify-between p-6 sm:p-7">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-fg-subtle">
              Education &amp; Foundation
            </p>
            <div className="mt-4 divide-y divide-[var(--ab-hair)] border-y border-[var(--ab-hair)]">
              {profileData.education.map((edu) => (
                <div key={edu.institution} className="py-3.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-sm font-semibold text-fg">{edu.institution}</h3>
                    {edu.period && (
                      <span className="font-mono text-[11px] tabular-nums text-fg-subtle">{edu.period}</span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-fg-muted">
                    {[edu.degree, edu.field].filter(Boolean).join(', ')}
                  </p>
                  {edu.grade && (
                    <span className="mt-2 inline-block rounded-full border border-eng/30 bg-eng/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-eng">
                      {edu.grade}
                    </span>
                  )}
                  {edu.highlights?.[0] && (
                    <p className="mt-2 text-xs leading-relaxed text-fg-subtle">{edu.highlights[0]}</p>
                  )}
                </div>
              ))}
            </div>

            {/* Toolkit Sliding Filter Tabs */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-fg-subtle">Toolkit</p>
              <div
                ref={tabsRef}
                role="group"
                aria-label="Filter toolkit by discipline"
                className="about-tabs inline-grid grid-cols-3 rounded-xl p-1"
              >
                {indicator.ready && (
                  <span
                    aria-hidden="true"
                    className="about-tab-indicator"
                    style={{
                      width: `${indicator.width}px`,
                      height: `${indicator.height}px`,
                      transform: `translate3d(${indicator.x}px, ${indicator.y}px, 0)`,
                    }}
                  />
                )}
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'eng', label: 'Eng' },
                    { id: 'cre', label: 'Creative' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={toolkitFilter === tab.id}
                    onClick={() => setToolkitFilter(tab.id)}
                    className="about-tab-btn min-h-11 rounded-lg px-3 font-mono text-[11px] font-medium text-fg-muted"
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Skill Groups */}
            <div className="mt-4 space-y-3.5">
              {filteredGroups.map((group) => {
                const isCreativeGroup = group.category === 'Visual & design';
                return (
                  <div key={group.category}>
                    <p
                      className={cn(
                        'font-mono text-[10.5px] uppercase tracking-[0.14em]',
                        isCreativeGroup ? 'text-cre' : 'text-eng',
                      )}
                    >
                      {group.category}
                    </p>
                    <ul className="mt-1.5 flex flex-wrap gap-1.5">
                      {group.items.map((item) => (
                        <li
                          key={item}
                          className="rounded-full border border-[var(--ab-hair)] bg-[var(--ab-surface-sunk)] px-2.5 py-1 font-mono text-[11px] text-fg-muted"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Core Pillars Hover-Lift Strip */}
          <div className="mt-6 border-t border-[var(--ab-hair)] pt-4">
            <p className="mb-2.5 font-mono text-[10.5px] uppercase tracking-[0.16em] text-fg-subtle">
              Core Craft Pillars
            </p>
            <div className="grid grid-cols-3 gap-2">
              {CORE_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.label}
                    className="about-tool-chip flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] text-fg-muted"
                  >
                    <Icon
                      className={cn('h-3.5 w-3.5 shrink-0', pillar.tone === 'eng' ? 'text-eng' : 'text-cre')}
                      aria-hidden="true"
                    />
                    <span className="truncate font-mono">{pillar.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Col 2 — Scroll-Linked Vertical Process Spine */}
        <div className="about-studio-col p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--ab-hair)] pb-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-fg-subtle">
                Workflow Spine
              </p>
              <h3 className="mt-1 font-display text-base font-semibold text-fg">From idea to shipped</h3>
            </div>
            <div className="inline-flex rounded-xl border border-[var(--ab-hair)] bg-[var(--ab-surface-sunk)] p-1">
              <button
                type="button"
                aria-pressed={processLens === 'eng'}
                onClick={() => setProcessLens('eng')}
                className={cn(
                  'min-h-11 rounded-lg px-3 font-mono text-[11px] font-medium transition-colors',
                  processLens === 'eng' ? 'bg-eng/15 text-eng' : 'text-fg-muted hover:text-fg',
                )}
              >
                Systems
              </button>
              <button
                type="button"
                aria-pressed={processLens === 'cre'}
                onClick={() => setProcessLens('cre')}
                className={cn(
                  'min-h-11 rounded-lg px-3 font-mono text-[11px] font-medium transition-colors',
                  processLens === 'cre' ? 'bg-cre/15 text-cre' : 'text-fg-muted hover:text-fg',
                )}
              >
                Visuals
              </button>
            </div>
          </div>

          <ol
            ref={spineRef}
            className="about-process-list mt-6 space-y-5"
            style={
              {
                '--node-color': processLens === 'eng' ? 'var(--color-eng)' : 'var(--color-cre)',
              } as CSSProperties
            }
          >
            <div aria-hidden="true" className="about-process-track">
              <div className="about-process-fill" />
            </div>

            {activeSteps.map((step, index) => {
              const lit = reducedMotion || spineProgress >= index * 0.18 + 0.04;
              return (
                <li
                  key={`${processLens}-${step.num}`}
                  data-lit={lit ? 'true' : 'false'}
                  className="about-process-row relative grid grid-cols-[1.8rem_14px_minmax(0,1fr)] items-start gap-3"
                >
                  <span
                    className={cn(
                      'pt-0.5 font-mono text-xs tabular-nums transition-colors',
                      lit ? (processLens === 'eng' ? 'text-eng' : 'text-cre') : 'text-fg-subtle',
                    )}
                  >
                    {step.num}
                  </span>
                  <span aria-hidden="true" className="about-process-node relative z-1" />
                  <div className="min-w-0">
                    <h4 className="text-sm font-semibold text-fg">{step.title}</h4>
                    <p className="mt-1 text-[13.5px] leading-relaxed text-fg-muted">{step.detail}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Col 3 — Signature Quote Panel (Diagonal Light Beam + Responsive Strip) */}
        <aside
          aria-label="Personal design philosophy"
          className="about-quote-panel flex flex-col justify-between p-6 sm:p-7 lg:flex-col"
        >
          <div className="relative z-1 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between lg:flex-col lg:items-start">
            <span
              aria-hidden="true"
              className="font-display text-5xl font-bold leading-none text-cre/65 sm:text-6xl"
            >
              “
            </span>

            <blockquote className="font-display text-lg font-medium leading-[1.35] tracking-[-0.015em] text-fg sm:text-xl">
              Build systems that hold up under{' '}
              <span className="text-eng">real constraints</span> — and craft visuals that{' '}
              <span className="text-cre">leave a feeling.</span>
            </blockquote>

            <div className="flex shrink-0 items-center justify-between gap-4 border-t border-[var(--ab-hair)] pt-4 sm:border-t-0 sm:pt-0 lg:w-full lg:border-t lg:pt-5">
              <p className="-rotate-3 font-mono text-sm font-medium text-fg-muted">— Kirat</p>
              <span
                aria-hidden="true"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--ab-hair-strong)] bg-[var(--ab-surface)] font-mono text-sm text-cre"
              >
                ✳
              </span>
            </div>
          </div>

          <p className="relative z-1 mt-6 hidden border-t border-[var(--ab-hair)] pt-4 font-mono text-[10.5px] uppercase tracking-[0.16em] text-fg-subtle lg:block">
            Let’s make every frame count
          </p>
        </aside>
      </div>
    </section>
  );
}
