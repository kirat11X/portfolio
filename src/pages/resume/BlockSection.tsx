import { useId, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { KineticScrambleHeading } from './KineticScrambleHeading';

interface BlockSectionProps {
  sectionId?: string;
  headingId?: string;
  index: string;
  eyebrow: string;
  heading: string;
  subtitle?: string;
  headerExtra?: ReactNode;
  children: ReactNode;
  isGhost?: boolean;
  animateOnMount?: boolean;
}

/**
 * Shared independent section block with numbered monospace eyebrow,
 * split-direction kinetic scramble heading/subtitle, and print fallback.
 */
export function BlockSection({
  sectionId,
  headingId: headingIdOverride,
  index,
  eyebrow,
  heading,
  subtitle,
  headerExtra,
  children,
  isGhost = false,
  animateOnMount = false,
}: BlockSectionProps) {
  const rawId = useId();
  const headingId = isGhost ? undefined : (headingIdOverride ?? rawId);

  return (
    <section
      id={sectionId}
      aria-labelledby={headingId}
      className="resume-block scroll-mt-[calc(var(--nav-h)+1.5rem)] p-6 sm:p-8 lg:p-10 print:break-inside-avoid-page print:border-t print:border-neutral-300 print:pt-5"
    >
      {headerExtra}

      <div className="mb-6 sm:mb-7 print:mb-3">
        <p className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-eng print:text-neutral-600">
          <span className="tabular-nums">{index}</span>
          <span className="h-px w-5 bg-eng/45 print:hidden" aria-hidden="true" />
          <span className="text-fg-subtle print:text-neutral-600">{eyebrow}</span>
        </p>

        <KineticScrambleHeading
          id={headingId}
          as="h2"
          variant="heading"
          text={heading}
          disabled={isGhost}
          animateOnMount={animateOnMount}
          className={cn(
            'mt-2.5 font-display text-[clamp(1.45rem,2.7vw,2.05rem)] font-semibold leading-[1.12] tracking-[-0.025em]',
            'text-fg print:mt-1 print:text-lg print:text-black',
          )}
        />

        {subtitle && (
          <KineticScrambleHeading
            as="p"
            variant="subtitle"
            text={subtitle}
            disabled={isGhost}
            animateOnMount={animateOnMount}
            className="mt-2 max-w-[65ch] text-[14.5px] leading-relaxed text-fg-muted print:hidden"
          />
        )}
      </div>

      {children}
    </section>
  );
}
