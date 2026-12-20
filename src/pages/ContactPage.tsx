import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowRight, ArrowUpRight, Check, Copy, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { SocialLink } from '@/types';
import { displayUrl, opensNewTab } from '@/components/home/links';
import { Button } from '@/components/ui/Button';
import { SocialIcon } from '@/components/ui/Icons';
import { profileData } from '@/data/profile';
import { cn } from '@/lib/cn';
import { useReducedMotion } from '@/lib/motion';
import { paths } from '@/lib/routes';
import { usePageTitle } from '@/lib/usePageTitle';
import { useFoldChoreography } from '@/components/effects/useFoldChoreography';
import { BlockSection } from './resume/BlockSection';
import { KineticScrambleHeading, type KineticSide } from './resume/KineticScrambleHeading';
import { SectionNav, type ResumeNavSection } from './resume/SectionNav';
import { useActiveResumeSection, useScrollProgressVar } from './resume/useResumeChoreography';
import './resume/resumeMotion.css';

gsap.registerPlugin(ScrollTrigger);

const KIND_BLURB: Partial<Record<SocialLink['kind'], string>> = {
  email: 'Write to me directly — fastest response for collaborations and roles.',
  github: 'Source repositories, system builds, and commit history.',
  linkedin: 'Professional profile, internships, and direct updates.',
  instagram: 'Reels, posters, print and visual work.',
  behance: 'Design projects.',
  dribbble: 'Design work.',
};

const OTHER_LABEL_BLURB: Record<string, string> = {
  LeetCode: 'Data structures, algorithms, and contest practice.',
  CodeChef: 'Competitive programming rated contests and problem solving.',
  Codeforces: 'Algorithmic problem solving and live round history.',
};

const CONTACT_SECTIONS: ResumeNavSection[] = [
  { id: 'sec-direct', index: '01', label: 'Direct reach' },
  { id: 'sec-channels', index: '02', label: 'Channels' },
  { id: 'sec-topics', index: '03', label: 'Working together' },
  { id: 'sec-context', index: '04', label: 'Portfolio context' },
];

const HERO_DOCK_ITEMS: ReadonlyArray<{ id: string; index: string; label: string; hint: string }> = [
  { id: 'sec-direct', index: '01', label: 'Direct reach', hint: 'Primary inbox & quick copy' },
  { id: 'sec-channels', index: '02', label: 'Active channels', hint: 'Email, GitHub, LinkedIn & CP' },
  { id: 'sec-topics', index: '03', label: 'Working together', hint: 'Systems, ML/CV & project context' },
];

interface TopicItem {
  title: string;
  tag: string;
  detail: string;
  side: KineticSide;
}

const COLLABORATION_TOPICS: TopicItem[] = [
  {
    title: 'Software & Backend Systems',
    tag: 'Engineering',
    detail: 'Share the API architecture, reliability constraints, performance targets, or stack you are shipping.',
    side: 'left',
  },
  {
    title: 'Applied ML & Computer Vision',
    tag: 'Research & AI',
    detail: 'Outline the model task, real-time or edge latency constraints, dataset setup, and evaluation goal.',
    side: 'split',
  },
  {
    title: 'Internships, Competitions & Builds',
    tag: 'Collaborations',
    detail: 'Include timeline expectations, role scope, deliverables, or links to repositories and specs.',
    side: 'right',
  },
];

interface ContextDestination {
  to: string;
  title: string;
  eyebrow: string;
  detail: string;
  accentClass: string;
  side: KineticSide;
}

const CONTEXT_DESTINATIONS: ContextDestination[] = [
  {
    to: paths.resume,
    eyebrow: '01 · Credentials',
    title: 'Resume',
    detail: 'Role-tailored one-page tracks with experience, capabilities, and downloadable PDFs.',
    accentClass: 'hover:border-eng/45',
    side: 'left',
  },
  {
    to: paths.engineering,
    eyebrow: '02 · Case Studies',
    title: 'Engineering',
    detail: 'Deep dives into shipped systems, voice anti-spoofing, biomechanics, and vision pipelines.',
    accentClass: 'hover:border-eng/45',
    side: 'split',
  },
  {
    to: paths.creative,
    eyebrow: '03 · Visual Craft',
    title: 'Creative',
    detail: 'Selected reels, typography, poster work, and motion studies.',
    accentClass: 'hover:border-cre/45',
    side: 'right',
  },
];

const channels = [...profileData.socials].sort(
  (a, b) => Number(b.kind === 'email') - Number(a.kind === 'email'),
);

function resolveChannelBlurb(channel: SocialLink): string {
  return (
    KIND_BLURB[channel.kind] ??
    OTHER_LABEL_BLURB[channel.label] ??
    `Verified ${channel.label} profile.`
  );
}

export default function ContactPage() {
  usePageTitle('Contact');
  const reducedMotion = useReducedMotion();

  const stageRef = useRef<HTMLDivElement>(null);
  const floodRef = useRef<HTMLDivElement>(null);
  useFoldChoreography(stageRef, reducedMotion);
  const copyTimerRef = useRef<number | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const emailChannel = useMemo(
    () => channels.find((item) => item.kind === 'email') ?? null,
    [],
  );
  const emailAddress = useMemo(
    () => (emailChannel ? displayUrl(emailChannel.href) : null),
    [emailChannel],
  );

  const sectionIds = useMemo(() => CONTACT_SECTIONS.map((s) => s.id), []);
  const { activeId, progress } = useActiveResumeSection(stageRef, sectionIds, 'contact');
  useScrollProgressVar(floodRef, reducedMotion);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 900);
    return () => {
      window.clearTimeout(timer);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  };

  const scrollTop = () => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const handleCopyEmail = async () => {
    if (!emailAddress) return;
    try {
      await navigator.clipboard.writeText(emailAddress);
      setCopiedEmail(true);
    } catch {
      const helper = document.createElement('textarea');
      helper.value = emailAddress;
      helper.setAttribute('readonly', '');
      helper.style.position = 'fixed';
      helper.style.opacity = '0';
      document.body.appendChild(helper);
      helper.select();
      try {
        document.execCommand('copy');
        setCopiedEmail(true);
      } finally {
        document.body.removeChild(helper);
      }
    }
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedEmail(false), 2400);
  };

  return (
    <div className="resume-scope pb-24 sm:pb-28 print:pb-0">
      <div aria-hidden="true" className="fold-progress-rail print:hidden">
        <div className="fold-progress-rail__bar" />
      </div>
      {/* ── Hero horizon stage (mirrors /resume atmospheric wash + sun) ───── */}
      <header className="resume-hero-stage -mt-(--nav-h) pb-8 pt-[calc(var(--nav-h)+2rem)] sm:pb-10 sm:pt-[calc(var(--nav-h)+2.75rem)] print:mt-0 print:pb-4 print:pt-0">
        <div aria-hidden="true" className="resume-hero-backdrop print:hidden">
          <div className="resume-hero-wash" />
          <div className="resume-sun" />
          <div className="resume-grain" />
        </div>

        <div className="relative z-1 mx-auto max-w-5xl px-4 text-center sm:px-6">
          <div className="flex flex-col items-center">
            <p className="resume-rise-pill inline-flex items-center gap-2 rounded-full border border-[var(--rs-hair-strong)] bg-[var(--rs-pill-bg)] px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-fg-muted backdrop-blur-md print:hidden">
              <span className="h-1.5 w-1.5 rounded-full bg-eng" aria-hidden="true" />
              <span>Contact · Direct channels</span>
            </p>

            <h1 className="mt-5 font-display text-[clamp(2.35rem,5.2vw,4rem)] font-bold leading-[1.03] tracking-[-0.035em] text-fg">
              <span className="resume-word-mask mr-[0.22em]">
                <span style={{ ['--w-delay' as string]: '40ms' }}>Let’s</span>
              </span>
              <span className="resume-word-mask">
                <span style={{ ['--w-delay' as string]: '130ms' }}>talk.</span>
              </span>
            </h1>

            <KineticScrambleHeading
              as="p"
              variant="subtitle"
              side="split"
              animateOnMount
              text="I’m happy to hear about collaborations: software, machine learning and computer vision projects, or video editing, UI/UX and print/graphic design work."
              className="resume-rise mt-3.5 max-w-[42rem] text-[15.5px] leading-[1.6] tracking-[-0.01em] text-fg-muted sm:text-[17px] print:hidden"
            />

            <div
              className="resume-rise mt-5 flex flex-wrap items-center justify-center gap-3 print:hidden"
              style={{ ['--r-delay' as string]: '220ms' }}
            >
              {emailChannel && (
                <Button
                  href={emailChannel.href}
                  variant="primary"
                  tone="eng"
                  iconLeft={<Mail className="h-4 w-4" aria-hidden="true" />}
                >
                  Write directly
                </Button>
              )}

              <Button
                to={paths.resume}
                variant="secondary"
                tone="neutral"
                iconRight={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
              >
                View resume
              </Button>
            </div>

            {/* Hero quick-jump dock matching the floating glass bar feel */}
            <div
              className="resume-rise mt-7 w-full max-w-[78rem] print:hidden"
              style={{ ['--r-delay' as string]: '290ms' }}
            >
              <div className="resume-glass-bar grid gap-1.5 rounded-[22px] p-2 sm:grid-cols-3 sm:gap-2 sm:p-2.5">
                {HERO_DOCK_ITEMS.map((item) => {
                  const isActive = activeId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => jumpTo(item.id)}
                      className={cn(
                        'resume-pressable flex min-h-14 flex-col justify-center rounded-2xl px-4 py-2.5 text-left transition-[background-color,box-shadow,color] duration-200 ease-out-expo',
                        isActive
                          ? 'bg-[var(--rs-surface-elevated)] text-fg shadow-sm ring-1 ring-[var(--rs-hair-strong)]'
                          : 'text-fg-muted hover:bg-[var(--rs-surface-sunk)] hover:text-fg',
                      )}
                    >
                      <span className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.15em] text-eng">
                        <span>{item.index}</span>
                        <span className="h-px w-3 bg-eng/45" aria-hidden="true" />
                        <span className="text-fg-subtle">{item.label}</span>
                      </span>
                      <span className="mt-0.5 truncate text-[13px] font-medium text-fg">{item.hint}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => jumpTo('sec-direct')}
              className="resume-rise resume-pressable mt-5 inline-flex min-h-11 items-center gap-2 rounded-full px-3 font-mono text-[11px] uppercase tracking-[0.16em] text-fg-subtle transition-colors hover:text-eng print:hidden"
              style={{ ['--r-delay' as string]: '360ms' }}
            >
              <span>Scroll to explore</span>
              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* ── Main extreme-left sticky rail + wide spaced independent blocks ─── */}
      <div className="mx-auto mt-4 max-w-[116rem] px-3 sm:mt-8 sm:px-6 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start lg:gap-8 lg:px-6 xl:grid-cols-[16.5rem_minmax(0,1fr)] xl:gap-12 xl:px-10 2xl:px-14">
        <SectionNav
          sections={CONTACT_SECTIONS}
          activeId={activeId}
          scrollProgress={progress}
          ariaLabel="Contact sections"
          navAriaLabel="On this contact page"
          scrollTopAriaLabel="Scroll to top of contact page"
          secondaryLink={{ to: paths.resume, label: 'Resume' }}
          primaryAction={
            emailChannel ? (
              <a
                href={emailChannel.href}
                className="resume-pressable flex min-h-10 w-full items-center justify-between rounded-xl border border-eng/35 bg-eng/10 px-3.5 py-2 text-xs font-semibold text-eng transition-[background-color,transform] duration-200 hover:bg-eng/18"
              >
                <span>Email directly</span>
                <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
            ) : null
          }
          mobileAction={
            emailChannel ? (
              <a
                href={emailChannel.href}
                aria-label={`Email ${emailAddress ?? 'directly'}`}
                className="resume-pressable inline-flex min-h-8 items-center gap-1 rounded-full border border-[var(--rs-hair-strong)] bg-[var(--rs-surface-sunk)] px-2.5 font-mono text-[11px] font-medium text-eng transition-transform duration-150"
              >
                <Mail className="h-3 w-3" aria-hidden="true" />
                <span>Email</span>
              </a>
            ) : null
          }
          onJump={jumpTo}
          onScrollTop={scrollTop}
        />

        <div className="min-w-0">
          <div ref={stageRef} className="resume-blocks-stage resume-sheet-arrive space-y-7 sm:space-y-9 print:space-y-5">
            {/* ── 01 — Direct reach ───────────────────────────────────────────── */}
            <BlockSection
              sectionId="sec-direct"
              index="01"
              eyebrow="Direct Reach"
              heading="Reach out directly."
              subtitle="Start with email for roles, engineering systems, ML/CV collaborations, or direct introductions."
              animateOnMount
              headerExtra={
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
                  <p className="inline-flex items-center rounded-full border border-[var(--rs-hair-strong)] bg-[var(--rs-surface-sunk)] px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-eng">
                    Open to conversations
                  </p>
                  {profileData.location && (
                    <KineticScrambleHeading
                      as="p"
                      variant="subtitle"
                      side="right"
                      animateOnMount
                      text={profileData.location}
                      className="text-xs font-mono uppercase tracking-[0.12em] text-fg-subtle sm:text-[12.5px]"
                    />
                  )}
                </div>
              }
            >
              <div className="grid gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,0.9fr)] xl:items-stretch">
                {emailChannel && emailAddress && (
                  <div className="resume-feature-card resume-reticle flex min-w-0 flex-col justify-between gap-6 p-5 sm:p-7">
                    <div className="min-w-0">
                      <KineticScrambleHeading
                        as="p"
                        variant="subtitle"
                        side="left"
                        animateOnMount
                        text="PRIMARY INBOX"
                        className="font-mono text-[11px] uppercase tracking-[0.16em] text-eng"
                      />
                      <KineticScrambleHeading
                        as="h3"
                        variant="heading"
                        side="left"
                        animateOnMount
                        text={emailAddress}
                        className="mt-2 font-display text-[clamp(0.88rem,3.4vw,1.6rem)] font-semibold tracking-[-0.02em] text-fg"
                      />
                      <KineticScrambleHeading
                        as="p"
                        variant="detail"
                        side="left"
                        animateOnMount
                        text="Email goes straight to my personal inbox — best for full-time/internship outreach, applied ML & vision research, or sharing technical specs."
                        className="mt-3 max-w-[56ch] text-[14.5px] leading-relaxed text-fg-muted"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-3 border-t border-[var(--rs-hair)] pt-4">
                      <a
                        href={emailChannel.href}
                        className="resume-pressable inline-flex min-h-11 items-center gap-2 rounded-full bg-eng px-5 py-2.5 text-sm font-semibold text-ink-950 transition-opacity hover:opacity-90"
                      >
                        <Mail className="h-4 w-4" aria-hidden="true" />
                        <span>Open mail client</span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </a>

                      <button
                        type="button"
                        onClick={() => void handleCopyEmail()}
                        className="resume-pressable inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--rs-hair-strong)] bg-[var(--rs-surface-sunk)] px-4 py-2.5 font-mono text-xs font-medium text-fg transition-colors hover:border-eng/45 hover:text-eng"
                      >
                        {copiedEmail ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-eng" aria-hidden="true" />
                            <span>Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5 text-fg-subtle" aria-hidden="true" />
                            <span>Copy address</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                <div className="resume-visual-stage resume-reticle flex min-w-0 flex-col justify-between gap-5 p-5 sm:p-7">
                  <div>
                    <KineticScrambleHeading
                      as="p"
                      variant="subtitle"
                      side="right"
                      animateOnMount
                      text="CURRENT CONTEXT"
                      className="font-mono text-[11px] uppercase tracking-[0.16em] text-fg-subtle"
                    />
                    <KineticScrambleHeading
                      as="p"
                      variant="heading"
                      side="right"
                      animateOnMount
                      text={profileData.status ?? profileData.name}
                      className="mt-2 font-display text-lg font-semibold leading-snug tracking-[-0.02em] text-fg sm:text-xl"
                    />
                    <KineticScrambleHeading
                      as="p"
                      variant="detail"
                      side="right"
                      animateOnMount
                      text="Collaborating across low-latency ML systems, computer vision pipelines, full-stack web builds, and select visual craft."
                      className="mt-2.5 text-[14px] leading-relaxed text-fg-muted"
                    />
                  </div>

                  <div className="resume-cells grid grid-cols-2">
                    <div className="resume-cell p-3.5 sm:p-4">
                      <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-fg-subtle">Based in</p>
                      <KineticScrambleHeading
                        as="p"
                        variant="detail"
                        side="right"
                        animateOnMount
                        text={profileData.location ?? 'India'}
                        className="mt-1 text-sm font-medium text-fg"
                      />
                    </div>
                    <div className="resume-cell p-3.5 sm:p-4">
                      <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-fg-subtle">Active links</p>
                      <KineticScrambleHeading
                        as="p"
                        variant="detail"
                        side="right"
                        animateOnMount
                        text={`${channels.length} direct channels`}
                        className="mt-1 text-sm font-medium text-eng"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </BlockSection>

            {/* ── 02 — Channels ───────────────────────────────────────────────── */}
            {channels.length > 0 && (
              <BlockSection
                sectionId="sec-channels"
                headingId="contact-channels"
                index="02"
                eyebrow="Channels"
                heading="Where to reach me."
                subtitle="Verified direct channels — email first, followed by repositories, professional links, and coding profiles."
              >
                <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:gap-6">
                  {channels.map((channel, index) => (
                    <li key={channel.href} className="min-w-0">
                      <ChannelCard channel={channel} side={index % 2 === 0 ? 'left' : 'right'} />
                    </li>
                  ))}
                </ul>
              </BlockSection>
            )}

            {/* ── 03 — Working together ───────────────────────────────────────── */}
            <BlockSection
              sectionId="sec-topics"
              index="03"
              eyebrow="Working Together"
              heading="Helpful context to share."
              subtitle="When writing about an engineering challenge, internship, or collaboration, concise context helps start productively."
            >
              <ul className="resume-cells grid grid-cols-1 md:grid-cols-3">
                {COLLABORATION_TOPICS.map((topic) => (
                  <li key={topic.title} className="resume-cell flex flex-col justify-between gap-4 p-5 sm:p-6">
                    <div>
                      <span className="inline-flex rounded-full border border-[var(--rs-hair-strong)] bg-[var(--rs-surface-sunk)] px-2.5 py-0.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-eng">
                        {topic.tag}
                      </span>
                      <KineticScrambleHeading
                        as="h3"
                        variant="subtitle"
                        side={topic.side}
                        text={topic.title}
                        className="mt-3 font-display text-lg font-semibold leading-snug tracking-[-0.02em] text-fg"
                      />
                    </div>
                    <KineticScrambleHeading
                      as="p"
                      variant="detail"
                      side={topic.side}
                      text={topic.detail}
                      className="text-[14px] leading-relaxed text-fg-muted"
                    />
                  </li>
                ))}
              </ul>

              <div className="mt-5 rounded-2xl border border-[var(--rs-hair)] bg-[var(--rs-surface-sunk)] px-5 py-4">
                <KineticScrambleHeading
                  as="p"
                  variant="detail"
                  side="left"
                  text="No gated contact forms — every channel on this page connects directly without third-party relays."
                  className="text-[13.5px] leading-relaxed text-fg-muted"
                />
              </div>
            </BlockSection>

            {/* ── 04 — Portfolio context ──────────────────────────────────────── */}
            <BlockSection
              sectionId="sec-context"
              index="04"
              eyebrow="Portfolio Context"
              heading="Want some context first?"
              subtitle="The resume is a one-page overview, and each engineering project has a short case study."
            >
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3 xl:gap-5">
                {CONTEXT_DESTINATIONS.map((dest) => (
                  <Link
                    key={dest.to}
                    to={dest.to}
                    className={cn(
                      'resume-feature-card resume-reticle resume-pressable group flex flex-col justify-between gap-4 p-5 sm:p-6 transition-colors',
                      dest.accentClass,
                    )}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10.5px] uppercase tracking-[0.15em] text-fg-subtle">
                          {dest.eyebrow}
                        </span>
                        <ArrowRight
                          className="h-4 w-4 text-fg-subtle transition-[transform,color] duration-200 ease-out-expo group-hover:translate-x-0.5 group-hover:text-eng"
                          aria-hidden="true"
                        />
                      </div>
                      <KineticScrambleHeading
                        as="span"
                        variant="heading"
                        side={dest.side}
                        text={dest.title}
                        className="mt-3 block font-display text-xl font-semibold tracking-[-0.02em] text-fg"
                      />
                    </div>

                    <KineticScrambleHeading
                      as="span"
                      variant="detail"
                      side={dest.side}
                      text={dest.detail}
                      className="block text-[13.5px] leading-relaxed text-fg-muted"
                    />
                  </Link>
                ))}
              </div>
            </BlockSection>
          </div>

          {/* ── Scroll-scrubbed light-flood closing horizon band ────────────── */}
          <div ref={floodRef} className="resume-light-flood mt-10 px-6 py-12 text-center sm:mt-14 sm:px-10 sm:py-16 print:hidden">
            <div aria-hidden="true" className="resume-lf-sun" />
            <div className="resume-lf-copy relative z-1 mx-auto max-w-2xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-eng">Let’s build</p>
              <KineticScrambleHeading
                as="h2"
                variant="heading"
                side="split"
                text="Ready when you are."
                className="mt-3 font-display text-[clamp(1.6rem,3vw,2.3rem)] font-semibold leading-[1.12] tracking-[-0.028em] text-fg"
              />
              <KineticScrambleHeading
                as="p"
                variant="subtitle"
                side="split"
                text="Send a direct email anytime, or browse credentials and shipped builds first."
                className="mt-3 text-[15px] leading-relaxed text-fg-muted"
              />
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                {emailChannel && (
                  <Button
                    href={emailChannel.href}
                    variant="primary"
                    tone="eng"
                    iconLeft={<Mail className="h-4 w-4" aria-hidden="true" />}
                  >
                    Send an email
                  </Button>
                )}
                <Button
                  to={paths.resume}
                  variant="secondary"
                  tone="neutral"
                  iconRight={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
                >
                  Open resume
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ChannelCard({ channel, side }: { channel: SocialLink; side: KineticSide }) {
  const newTab = opensNewTab(channel.href);
  const blurb = resolveChannelBlurb(channel);

  return (
    <a
      href={channel.href}
      className="resume-feature-card resume-reticle resume-pressable group flex h-full items-start gap-4 p-5 sm:gap-5 sm:p-6"
      {...(newTab ? { target: '_blank', rel: 'me noopener noreferrer' } : {})}
    >
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[var(--rs-hair-strong)] bg-[var(--rs-surface-sunk)] text-fg transition-colors duration-200 group-hover:border-eng/45 group-hover:text-eng sm:h-14 sm:w-14">
        <SocialIcon kind={channel.kind} className="h-5 w-5 sm:h-6 sm:w-6" />
      </span>

      <span className="min-w-0 flex-1">
        <KineticScrambleHeading
          as="span"
          variant="heading"
          side={side}
          text={channel.label}
          className="block font-display text-lg font-semibold tracking-[-0.02em] text-fg sm:text-xl"
        />
        <KineticScrambleHeading
          as="span"
          variant="detail"
          side={side}
          text={displayUrl(channel.href)}
          className="mt-1 block font-mono text-[12px] leading-snug text-eng [overflow-wrap:anywhere] sm:text-[12.5px]"
        />
        <KineticScrambleHeading
          as="span"
          variant="detail"
          side={side}
          text={blurb}
          className="mt-2 block text-[13.5px] leading-relaxed text-fg-muted"
        />
      </span>

      <ArrowUpRight
        className="h-5 w-5 shrink-0 text-fg-subtle transition-[color,transform] duration-200 ease-out-expo group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-eng"
        aria-hidden="true"
      />
      {newTab && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
}
