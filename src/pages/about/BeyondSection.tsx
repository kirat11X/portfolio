import { useRef, type CSSProperties } from 'react';
import { ArrowRight, Box, Compass } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { DistrictMap } from '@/components/home/DistrictMap';
import { Button } from '@/components/ui/Button';
import { profileData } from '@/data/profile';
import { cn } from '@/lib/cn';
import { useReducedMotion } from '@/lib/motion';
import { paths } from '@/lib/routes';
import { useViewStore } from '@/lib/viewMode';
import { KineticScrambleHeading } from '@/pages/resume/KineticScrambleHeading';
import { useAboutScrollVar } from './useAboutChoreography';

interface InterestBucket {
  label: string;
  tone: 'eng' | 'cre' | 'neutral';
  matcher: (item: string) => boolean;
}

const BUCKETS: InterestBucket[] = [
  {
    label: 'AI & Systems',
    tone: 'eng',
    matcher: (item) =>
      /vision|generative|video pipelines|structures|architecture/i.test(item),
  },
  {
    label: 'Visual Craft',
    tone: 'cre',
    matcher: (item) => /editing|cinematography|ui\/ux|graphic|print/i.test(item),
  },
  {
    label: 'Off-Screen & Hardware',
    tone: 'neutral',
    matcher: () => true,
  },
];

function groupInterests(items: string[]) {
  const remaining = [...items];
  return BUCKETS.map((bucket) => {
    const matched: string[] = [];
    for (let i = remaining.length - 1; i >= 0; i -= 1) {
      if (bucket.matcher(remaining[i])) {
        matched.unshift(remaining[i]);
        remaining.splice(i, 1);
      }
    }
    return { label: bucket.label, tone: bucket.tone, items: matched };
  }).filter((group) => group.items.length > 0);
}

export function BeyondSection() {
  const reducedMotion = useReducedMotion();
  const webgl = useViewStore((s) => s.webgl);
  const setMode = useViewStore((s) => s.setMode);
  const navigate = useNavigate();
  const lightFloodRef = useRef<HTMLElement>(null);

  useAboutScrollVar(lightFloodRef, '--p', reducedMotion);

  const grouped = groupInterests(profileData.interests);

  const enter3DWorld = () => {
    window.scrollTo(0, 0);
    setMode('world');
    navigate(paths.home);
  };

  return (
    <section
      id="sec-about-beyond"
      aria-labelledby="about-beyond-heading"
      data-about-enter=""
      style={{ '--enter-i': 0 } as CSSProperties}
      className="scroll-mt-24 pt-16 sm:pt-20"
    >
      <div className="border-t border-[var(--ab-hair)] pt-12">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left — Grouped Curated Interests */}
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-cre">
              05 / Beyond the screen
            </p>
            <KineticScrambleHeading
              id="about-beyond-heading"
              as="h2"
              variant="heading"
              side="left"
              text="Curiosity, craft & court speed."
              className="mt-2 font-display text-display-md font-semibold text-fg"
            />

            <div className="mt-8 space-y-6">
              {grouped.map((group) => (
                <div key={group.label} className="border-t border-[var(--ab-hair)] pt-4">
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={cn(
                        'h-2 w-2 rounded-full',
                        group.tone === 'eng'
                          ? 'bg-eng'
                          : group.tone === 'cre'
                            ? 'bg-cre'
                            : 'bg-fg-subtle',
                      )}
                    />
                    <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-fg-subtle">
                      {group.label}
                    </h3>
                  </div>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {group.items.map((item) => (
                      <li
                        key={item}
                        className="rounded-full border border-[var(--ab-hair)] bg-[var(--ab-surface-sunk)] px-3.5 py-1.5 text-sm text-fg-muted"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Right — 3D-Perspective Tilted Showcase Card */}
          <div className="about-tilted-stage lg:col-span-5">
            <div className="about-panel about-tilted-card about-reticle p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2 pb-3">
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-cre">
                  Make it feel real
                </span>
                <span className="font-mono text-[10.5px] text-fg-subtle">3D District</span>
              </div>

              <div className="rounded-2xl border border-[var(--ab-hair)] bg-[var(--ab-surface-sunk)] p-3">
                <DistrictMap className="mx-auto max-w-[17rem]" />
              </div>

              <p className="mt-4 text-sm leading-relaxed text-fg-muted">
                Every engineering case study and creative piece also lives inside an interactive 3D district — or explore the curated mix right here.
              </p>

              <div className="mt-5 flex flex-wrap gap-2.5">
                {webgl && (
                  <Button onClick={enter3DWorld} tone="eng" iconLeft={<Box className="h-4 w-4" />}>
                    Enter the 3D world
                  </Button>
                )}
                <Button
                  to="/featured"
                  variant="secondary"
                  tone="cre"
                  iconLeft={<Compass className="h-4 w-4" />}
                >
                  Featured mix
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll-Scrubbed Light-Flood Closing Stage */}
        <section
          ref={lightFloodRef}
          aria-labelledby="about-closing-heading"
          className="about-light-flood mt-14 px-6 py-12 text-center sm:mt-16 sm:px-10 sm:py-16"
        >
          <div aria-hidden="true" className="about-lf-sun" />
          <div className="about-lf-copy relative z-1 mx-auto max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-eng">Next chapter</p>
            <KineticScrambleHeading
              id="about-closing-heading"
              as="h2"
              variant="heading"
              text="See the systems and frames in action."
              className="mt-3 font-display text-[clamp(1.6rem,3.2vw,2.35rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-fg"
            />
            <p className="mx-auto mt-3.5 max-w-[58ch] text-[15.5px] leading-relaxed text-fg-muted sm:text-[16px]">
              Switch to the role-specific resume, inspect engineering benchmarks, explore creative side work, or start a conversation.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Button to={paths.resume} iconRight={<ArrowRight className="h-4 w-4" />}>
                Read the resume
              </Button>
              <Button to={paths.engineering} variant="secondary" tone="eng">
                Explore engineering
              </Button>
              <Button to={paths.creative} variant="secondary" tone="cre">
                Visit creative studio
              </Button>
              <Button to={paths.contact} variant="ghost" tone="neutral">
                Get in touch
              </Button>
            </div>
          </div>
        </section>
      </div>
    </section>
  );
}
