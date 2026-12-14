import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, Trophy } from 'lucide-react';
import type {
  Education,
  EngineeringProject,
  Experience,
  LeadershipExperience,
  Project,
  ProjectStatus,
  ResumeTrack,
  SkillGroup,
  SocialLink,
} from '@/types';
import { displayUrl, opensNewTab } from '@/components/home/links';
import { Github, SocialIcon } from '@/components/ui/Icons';
import { cn } from '@/lib/cn';
import { paths, projectPath } from '@/lib/routes';
import { BlockSection } from './BlockSection';
import { KineticScrambleHeading, type KineticSide } from './KineticScrambleHeading';

const STATUS_LABEL: Record<ProjectStatus, string> = {
  shipped: 'Shipped',
  prototype: 'Prototype',
  'in-progress': 'In progress',
  research: 'Research',
  coursework: 'Coursework',
  competition: 'Competition',
  archived: 'Archived',
};

const ENGINEERING_INTRO = [
  'I build real-time computer vision pipelines, low-latency ML systems, and full-stack software engineered for real constraints.',
  'At TBRL (DRDO), I developed an air-gapped blast-fragment kinematic analysis system; at Zimo One, I hardened Node.js backend services and API validation suites. My independent builds span streaming voice anti-spoofing, sports biomechanics, document intelligence, and Go/React platforms.',
];

const CAPABILITY_GROUPS: SkillGroup[] = [
  {
    category: 'Languages',
    items: ['Python', 'C++', 'Go', 'JavaScript', 'TypeScript', 'SQL'],
  },
  {
    category: 'AI / ML & Computer Vision',
    items: [
      'PyTorch',
      'YOLO',
      'RTMPose',
      'ByteTrack',
      'OpenCV',
      'LangChain',
      'FAISS',
      'RAG',
      'Scikit-learn',
      'SentenceTransformers',
    ],
  },
  {
    category: 'Backend & APIs',
    items: ['FastAPI', 'Gin', 'Node.js', 'REST APIs', 'WebSockets', 'PostgreSQL', 'MongoDB', 'Firebase', 'MySQL'],
  },
  {
    category: 'Frontend',
    items: ['React', 'Vite', 'Tailwind CSS', 'Streamlit', 'Capacitor'],
  },
  {
    category: 'Developer Tools & Infrastructure',
    items: ['Docker', 'Git', 'Linux', 'ONNX Runtime', 'Azure', 'AWS'],
  },
];

interface AchievementCardData {
  title: string;
  detail: string;
  tag: string;
  to?: string;
}

const ACHIEVEMENT_CARDS: AchievementCardData[] = [
  {
    title: 'Amex Campus Challenge 2026',
    detail: '1st at Punjab Engineering College & 7th overall in Round 1 (93.44% leaderboard score) with ProfitLens.',
    tag: 'National Competition',
    to: '/engineering/profitlens-amex-challenge',
  },
  {
    title: 'Winner, PECathon 2025',
    detail: 'Secured 1st place among 50+ teams in the open inter-college hackathon during PECFEST.',
    tag: 'Hackathon',
    to: '/engineering/intelligent-data-extraction-pecathon',
  },
  {
    title: 'Competitive Programming',
    detail: 'Active across algorithmic contests: LeetCode 1612 · CodeChef 1568 · Codeforces 1329.',
    tag: 'Algorithms',
  },
  {
    title: 'State Gold Medalist & Governor Award',
    detail: 'Table Tennis State Gold Medalist (Chandigarh); awarded by Punjab Governor Sh. Gulab Chand Kataria ji.',
    tag: 'Athletics',
  },
];

const HOBBY_ITEMS = [
  'Table Tennis (State Gold Medalist)',
  'Sports Enthusiast',
  'Competitive Programming',
  'Visual Design & Video Editing (Hobby)',
  'Computer Hardware (GPUs & CPUs)',
];

const ink = 'text-fg print:text-black';
const muted = 'text-fg-muted print:text-neutral-800';
const subtle = 'text-fg-subtle print:text-neutral-600';

export interface ResumeSheetData {
  title: string;
  identity: string;
  socials: SocialLink[];
  summary: string[];
  track: ResumeTrack;
  trackSkills: SkillGroup[];
  trackProjects: EngineeringProject[];
  selectedCreative: Project[];
  experience: Experience[];
  education: Education[];
  achievements?: string[];
  leadership?: LeadershipExperience[];
  interests: string[];
}

interface ResumeSheetProps {
  data: ResumeSheetData;
  /** Outgoing ghost snapshot used only during directional clip-path track wipes. */
  isGhost?: boolean;
  /** Plays mount-time kinetic assemble on Block 01 on first visit. */
  animateIntroOnMount?: boolean;
}

export function ResumeSheet({ data, isGhost = false, animateIntroOnMount = false }: ResumeSheetProps) {
  const {
    title,
    identity,
    socials,
    summary,
    track,
    trackSkills,
    trackProjects,
    selectedCreative,
    experience,
    education,
    leadership,
  } = data;

  const isCreativeTrack = track.id === 'creative';
  const introParagraphs = isCreativeTrack ? summary : ENGINEERING_INTRO;
  const curatedProjects = trackProjects.slice(0, 4);
  const capabilityCards = isCreativeTrack ? trackSkills : CAPABILITY_GROUPS;

  return (
    <div className="space-y-7 sm:space-y-9 print:space-y-5">
      {/* ── 01 — Resume introduction ──────────────────────────────────────── */}
      <BlockSection
        sectionId={isGhost ? undefined : 'sec-intro'}
        index="01"
        eyebrow="Resume Introduction"
        heading={isCreativeTrack ? track.headline ?? title : "A little about what I've built."}
        isGhost={isGhost}
        animateOnMount={animateIntroOnMount}
        headerExtra={
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
            <p
              className={cn(
                'inline-flex items-center rounded-full border border-[var(--rs-hair-strong)] bg-[var(--rs-surface-sunk)] px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.14em]',
                'text-eng',
                'print:rounded-none print:border-0 print:bg-transparent print:p-0 print:text-xs print:text-neutral-600',
              )}
            >
              {track.label} resume
            </p>
            {identity && (
              <KineticScrambleHeading
                as="p"
                variant="subtitle"
                side="right"
                text={identity}
                disabled={isGhost}
                className={`text-xs sm:text-sm ${subtle}`}
              />
            )}
          </div>
        }
      >
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,0.9fr)] xl:items-start xl:gap-10 print:block">
          <div className="space-y-3.5 border-l-2 border-eng/45 pl-4 sm:pl-5 print:border-0 print:pl-0">
            {introParagraphs.map((paragraph) => (
              <KineticScrambleHeading
                key={paragraph}
                as="p"
                variant="detail"
                side="left"
                text={paragraph}
                disabled={isGhost}
                animateOnMount={animateIntroOnMount}
                className={`max-w-[65ch] text-[15.5px] leading-[1.68] sm:text-base ${muted}`}
              />
            ))}
          </div>

          {socials.length > 0 && (
            <div className="rounded-2xl border border-[var(--rs-hair)] bg-[var(--rs-surface-sunk)] p-4 sm:p-5 print:mt-4 print:border-0 print:bg-transparent print:p-0">
              <KineticScrambleHeading
                as="p"
                variant="subtitle"
                side="right"
                text="PROFILES & LINKS"
                disabled={isGhost}
                className={`mb-3 font-mono text-[10.5px] uppercase tracking-[0.16em] print:hidden ${subtle}`}
              />
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-1 print:flex print:flex-wrap print:gap-x-5 print:gap-y-1">
                {socials.map((social) => {
                  const newTab = opensNewTab(social.href);
                  return (
                    <li key={social.href} className="min-w-0">
                      <a
                        href={social.href}
                        className={cn(
                          'resume-wall-chip flex min-w-0 items-center justify-between gap-4 rounded-xl px-3.5 py-2 text-xs',
                          'hover:text-fg focus-visible:text-fg',
                          'print:inline-flex print:border-0 print:bg-transparent print:p-0 print:shadow-none',
                          muted,
                        )}
                        {...(newTab ? { target: '_blank', rel: 'me noopener noreferrer' } : {})}
                        tabIndex={isGhost ? -1 : undefined}
                      >
                        <span className="flex shrink-0 items-center gap-2">
                          <SocialIcon kind={social.kind} className={`h-3.5 w-3.5 shrink-0 ${subtle}`} />
                          <span className={subtle}>{social.label}</span>
                        </span>
                        <span className="truncate font-mono text-[11.5px] text-fg print:text-neutral-800">
                          {displayUrl(social.href)}
                        </span>
                        {newTab && <span className="sr-only"> (opens in a new tab)</span>}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      </BlockSection>

      {/* ── 02 — Experience ───────────────────────────────────────────────── */}
      {experience.length > 0 && (
        <BlockSection
          sectionId={isGhost ? undefined : 'sec-experience'}
          index="02"
          eyebrow="Experience"
          heading="Where I've shipped."
          subtitle="Production backend engineering and computer vision research."
          isGhost={isGhost}
        >
          <ul className="space-y-5 print:space-y-4">
            {experience.map((item, i) => (
              <ExperienceEntry
                key={`${item.organisation}:${item.role}:${item.period}`}
                item={item}
                flip={i % 2 === 1}
                isGhost={isGhost}
              />
            ))}
          </ul>
        </BlockSection>
      )}

      {/* ── 03 — Selected engineering work ────────────────────────────────── */}
      {curatedProjects.length > 0 && (
        <BlockSection
          sectionId={isGhost ? undefined : 'sec-projects'}
          index="03"
          eyebrow="Selected Engineering Work"
          heading="Selected engineering work."
          subtitle="Problem, contribution, and technical implementation across flagship builds."
          isGhost={isGhost}
        >
          <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:gap-6 print:grid-cols-1 print:gap-4">
            {curatedProjects.map((project, index) => (
              <EngineeringCard
                key={project.slug}
                project={project}
                side={index % 2 === 0 ? 'left' : 'right'}
                isGhost={isGhost}
              />
            ))}
          </ul>

          {isCreativeTrack && selectedCreative.length > 0 && (
            <div className="mt-6 border-t border-[var(--rs-hair)] pt-6">
              <p className={`mb-4 font-mono text-xs uppercase tracking-[0.14em] ${subtle}`}>Selected creative work</p>
              <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 print:grid-cols-1">
                {selectedCreative.map((project, index) => {
                  const cardSide: KineticSide = index % 2 === 0 ? 'left' : 'right';
                  return (
                    <li key={project.slug} className="resume-feature-card p-5 print:border-0 print:p-0">
                      <h3 className={`font-display text-base font-semibold ${ink}`}>
                        <Link to={projectPath(project)} tabIndex={isGhost ? -1 : undefined} className="hover:text-eng">
                          <KineticScrambleHeading as="span" variant="heading" side={cardSide} text={project.title} disabled={isGhost} />
                        </Link>
                      </h3>
                      <KineticScrambleHeading
                        as="p"
                        variant="detail"
                        side={cardSide}
                        text={project.summary}
                        disabled={isGhost}
                        className={`mt-2 text-sm leading-relaxed ${muted}`}
                      />
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          <p className="mt-5 text-sm print:hidden">
            <Link
              to={paths.engineering}
              tabIndex={isGhost ? -1 : undefined}
              className="group inline-flex min-h-11 items-center gap-2 font-medium text-eng underline-offset-4 hover:underline"
            >
              View all engineering case studies
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </p>
        </BlockSection>
      )}

      {/* ── 04 — Education & achievements ─────────────────────────────────── */}
      <BlockSection
        sectionId={isGhost ? undefined : 'sec-education'}
        index="04"
        eyebrow="Education & Achievements"
        heading="Education & achievements."
        subtitle="Academic foundation alongside national competitions and athletic honours."
        isGhost={isGhost}
      >
        <div className="grid gap-5 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.35fr)] xl:items-start xl:gap-6 print:block">
          {education.length > 0 && (
            <ul className="space-y-4">
              {education.map((item) => (
                <EducationEntry
                  key={`${item.institution}:${item.degree}:${item.period}`}
                  item={item}
                  isGhost={isGhost}
                />
              ))}
            </ul>
          )}

          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 print:mt-4 print:grid-cols-1 print:gap-2">
            {ACHIEVEMENT_CARDS.map((card, i) => {
              const cardSide: KineticSide = i % 2 === 0 ? 'left' : 'right';
              return (
                <li
                  key={card.title}
                  className="resume-feature-card flex flex-col justify-between gap-2.5 p-5 print:break-inside-avoid print:border-0 print:p-0"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-eng">{card.tag}</span>
                      <Trophy className={`h-3.5 w-3.5 print:hidden ${subtle}`} aria-hidden="true" />
                    </div>
                    <h3 className={`mt-2 font-display text-[15.5px] font-semibold tracking-[-0.015em] ${ink}`}>
                      {card.to ? (
                        <Link
                          to={card.to}
                          tabIndex={isGhost ? -1 : undefined}
                          className="underline-offset-4 hover:text-eng hover:underline"
                        >
                          <KineticScrambleHeading as="span" variant="heading" side={cardSide} text={card.title} disabled={isGhost} />
                        </Link>
                      ) : (
                        <KineticScrambleHeading as="span" variant="heading" side={cardSide} text={card.title} disabled={isGhost} />
                      )}
                    </h3>
                    <KineticScrambleHeading
                      as="p"
                      variant="detail"
                      side={cardSide}
                      text={card.detail}
                      disabled={isGhost}
                      className={`mt-1.5 text-[14px] leading-relaxed ${muted}`}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {isCreativeTrack && leadership && leadership.length > 0 && (
          <ul className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3 print:grid-cols-1">
            {leadership.map((item) => (
              <li key={`${item.organisation}:${item.role}`} className="resume-feature-card p-5 print:border-0 print:p-0">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-eng">{item.organisation}</p>
                <h3 className={`mt-1 font-display text-sm font-semibold ${ink}`}>
                  <KineticScrambleHeading as="span" variant="heading" text={item.role} disabled={isGhost} />
                </h3>
                {item.description && (
                  <KineticScrambleHeading
                    as="p"
                    variant="detail"
                    text={item.description}
                    disabled={isGhost}
                    className={`mt-1.5 text-sm leading-relaxed ${muted}`}
                  />
                )}
              </li>
            ))}
          </ul>
        )}
      </BlockSection>

      {/* ── 05 — Technical capabilities ───────────────────────────────────── */}
      {capabilityCards.length > 0 && (
        <BlockSection
          sectionId={isGhost ? undefined : 'sec-skills'}
          index="05"
          eyebrow="Technical Capabilities"
          heading="Technical capabilities."
          subtitle="Grouped by layer so recruiters can scan stack depth at a glance."
          isGhost={isGhost}
        >
          <dl
            className={cn(
              'resume-cells grid-cols-1 sm:grid-cols-2 print:grid-cols-1 print:gap-2',
              capabilityCards.length >= 4 && 'xl:grid-cols-3',
            )}
          >
            {capabilityCards.map((group, index) => {
              const isLast = index === capabilityCards.length - 1;
              const spanOnSm = capabilityCards.length >= 3 && capabilityCards.length % 2 === 1 && isLast;
              const spanOnXl = capabilityCards.length === 5 && isLast;
              return (
                <div
                  key={group.category}
                  className={cn(
                    'resume-cell flex flex-col gap-3 p-5 sm:p-6 print:grid print:grid-cols-[13rem_minmax(0,1fr)] print:gap-x-6 print:p-0',
                    spanOnSm && 'sm:col-span-2',
                    spanOnXl ? 'xl:col-span-2' : 'xl:col-span-1',
                  )}
                >
                  <dt
                    className={`font-mono text-[11.5px] font-medium uppercase tracking-[0.14em] text-eng print:normal-case print:font-sans print:text-sm print:font-medium print:tracking-normal print:text-black`}
                  >
                    <KineticScrambleHeading
                      as="span"
                      variant="subtitle"
                      side={index === 0 || index === 3 ? 'left' : index === 1 ? 'split' : 'right'}
                      text={group.category}
                      disabled={isGhost}
                    />
                  </dt>
                  <dd className="flex flex-wrap gap-1.5 print:block">
                    <span className="hidden print:inline print:text-[14.5px] print:text-neutral-800">
                      {group.items.join(', ')}
                    </span>
                    {group.items.map((item) => (
                      <span
                        key={item}
                        className="inline-flex items-center rounded-full border border-[var(--rs-hair)] bg-[var(--rs-surface-sunk)] px-2.5 py-1 text-[12.5px] font-medium text-fg-muted print:hidden"
                      >
                        {item}
                      </span>
                    ))}
                  </dd>
                </div>
              );
            })}
          </dl>
        </BlockSection>
      )}

      {/* ── 06 — Beyond engineering (low-profile hobbies) ─────────────────── */}
      <BlockSection
        sectionId={isGhost ? undefined : 'sec-beyond'}
        index="06"
        eyebrow="Beyond Engineering"
        heading="Hobbies & interests."
        isGhost={isGhost}
      >
        <div className="xl:flex xl:items-center xl:justify-between xl:gap-8 print:block">
          <KineticScrambleHeading
            as="p"
            variant="detail"
            side="left"
            text="Outside engineering, I compete in table tennis (State Gold Medalist), stay active as a sports enthusiast, and occasionally explore visual design and video editing as a creative side hobby."
            disabled={isGhost}
            className={`max-w-[56ch] text-[14.5px] leading-relaxed ${muted}`}
          />
          <p className="mt-2 hidden print:block print:text-[14px] print:text-neutral-800">
            {HOBBY_ITEMS.join(' · ')}
          </p>
          <ul className="mt-4 flex flex-wrap gap-2 xl:mt-0 xl:justify-end print:hidden">
            {HOBBY_ITEMS.map((hobby) => (
              <li
                key={hobby}
                className={`resume-wall-chip rounded-full px-3.5 py-1.5 text-[13px] ${muted}`}
              >
                {hobby}
              </li>
            ))}
          </ul>
        </div>
      </BlockSection>
    </div>
  );
}

function EngineeringCard({
  project,
  side,
  isGhost = false,
}: {
  project: EngineeringProject;
  side: KineticSide;
  isGhost?: boolean;
}) {
  const meta = [project.status && STATUS_LABEL[project.status], project.year].filter(Boolean).join(' · ');
  const problemText = project.problem ?? project.summary;
  const highlights = (project.approach ?? []).slice(0, 2);
  const outcome = project.results?.[0];

  return (
    <li className="resume-feature-card flex flex-col justify-between gap-4 p-5 sm:p-6 print:break-inside-avoid print:border-0 print:p-0">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          {meta && (
            <p className={`rounded-lg border border-[var(--rs-hair)] bg-[var(--rs-surface-sunk)] px-2.5 py-0.5 font-mono text-[11px] tabular-nums ${subtle} print:border-0 print:bg-transparent print:p-0`}>
              {meta}
            </p>
          )}
          <Link
            to={projectPath(project)}
            tabIndex={isGhost ? -1 : undefined}
            className="inline-flex items-center gap-1 font-mono text-[11px] text-eng underline-offset-4 hover:underline print:hidden"
          >
            <span>Case study</span>
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>

        <h3 className={`mt-3 font-display text-[17px] font-semibold leading-snug tracking-[-0.02em] ${ink}`}>
          <Link
            to={projectPath(project)}
            tabIndex={isGhost ? -1 : undefined}
            className="underline-offset-4 transition-colors duration-200 hover:text-eng hover:underline"
          >
            <KineticScrambleHeading as="span" variant="heading" side={side} text={project.title} disabled={isGhost} />
          </Link>
        </h3>

        <div className="mt-3 space-y-2.5 text-[13.5px] leading-relaxed">
          <p className={`max-w-[65ch] ${muted}`}>
            <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-eng">
              {project.problem ? 'Problem: ' : 'Summary: '}
            </span>
            <KineticScrambleHeading as="span" variant="detail" side={side} text={problemText} disabled={isGhost} />
          </p>

          {highlights.length > 0 && (
            <ul className={`space-y-1.5 ${muted}`}>
              {highlights.map((step) => (
                <li key={step} className="flex items-start gap-2">
                  <span aria-hidden="true" className="mt-[0.58em] h-1 w-1 shrink-0 rounded-full bg-eng" />
                  <KineticScrambleHeading as="span" variant="detail" side={side} text={step} disabled={isGhost} className="min-w-0 flex-1" />
                </li>
              ))}
            </ul>
          )}

          {outcome && (
            <p className={`rounded-xl border border-[var(--rs-hair)] bg-[var(--rs-surface-sunk)] px-3 py-2 text-[13px] ${ink} print:border-0 print:bg-transparent print:p-0 print:text-neutral-800`}>
              <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-eng print:text-neutral-600">
                Outcome:{' '}
              </span>
              <KineticScrambleHeading as="span" variant="detail" side={side} text={outcome} disabled={isGhost} />
            </p>
          )}
        </div>
      </div>

      <div className="space-y-3 border-t border-[var(--rs-hair)] pt-3.5 print:border-0 print:pt-1">
        {project.tags.length > 0 && (
          <ul className="flex flex-wrap gap-1.5 print:hidden" aria-label="Stack">
            {project.tags.slice(0, 6).map((tag) => (
              <li
                key={tag}
                className="rounded-full border border-[var(--rs-hair)] bg-[var(--rs-surface-sunk)] px-2.5 py-0.5 font-mono text-[11px] text-fg-muted"
              >
                {tag}
              </li>
            ))}
          </ul>
        )}
        <p className={`hidden font-mono text-xs print:block ${subtle}`}>{project.tags.join(' · ')}</p>

        {project.links && project.links.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
            {project.links.map((link) => {
              const newTab = opensNewTab(link.href);
              const isGithub = link.kind === 'github' || link.href.includes('github.com');
              return (
                <a
                  key={link.href}
                  href={link.href}
                  tabIndex={isGhost ? -1 : undefined}
                  className="inline-flex items-center gap-1.5 font-mono text-eng underline-offset-4 hover:underline print:text-neutral-800"
                  {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  {isGithub ? (
                    <Github className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{link.label}</span>
                  {newTab && <span className="sr-only"> (opens in a new tab)</span>}
                </a>
              );
            })}
          </div>
        )}
      </div>
    </li>
  );
}

function ExperienceEntry({
  item,
  flip,
  isGhost = false,
}: {
  item: Experience;
  flip: boolean;
  isGhost?: boolean;
}) {
  const meta = [item.period, item.location].filter(Boolean).join(' · ');
  const infoSide: KineticSide = flip ? 'right' : 'left';
  const stageSide: KineticSide = flip ? 'left' : 'right';

  return (
    <li className="resume-feature-card p-2 sm:p-2.5 print:break-inside-avoid print:border-0 print:p-0">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.2fr)] lg:items-stretch print:block">
        <div className={cn('flex flex-col justify-between p-4 sm:p-5 print:p-0', flip && 'lg:order-2')}>
          <div>
            {meta && (
              <p className={`inline-block rounded-lg border border-[var(--rs-hair)] bg-[var(--rs-surface-sunk)] px-3 py-1 font-mono text-[11px] leading-snug tabular-nums ${subtle} print:border-0 print:bg-transparent print:p-0`}>
                {meta}
              </p>
            )}
            <h3 className={`mt-3 font-display text-lg font-semibold tracking-[-0.02em] sm:text-xl print:mt-1 print:text-base ${ink}`}>
              <KineticScrambleHeading
                as="span"
                variant="heading"
                side={infoSide}
                text={`${item.role} · ${item.organisation}`}
                disabled={isGhost}
              />
            </h3>
            {item.description && (
              <KineticScrambleHeading
                as="p"
                variant="detail"
                side={infoSide}
                text={item.description}
                disabled={isGhost}
                className={`mt-2.5 max-w-[65ch] text-[14.5px] leading-relaxed ${muted}`}
              />
            )}
          </div>

          {item.technologies.length > 0 && (
            <div className="mt-4 border-t border-[var(--rs-hair)] pt-3.5 print:mt-2 print:border-0 print:pt-0">
              <p className={`hidden font-mono text-xs print:block ${subtle}`}>
                <span className="sr-only">Technologies: </span>
                {item.technologies.join(' · ')}
              </p>
              <ul className="flex flex-wrap gap-1.5 print:hidden" aria-label="Technologies">
                {item.technologies.map((tech) => (
                  <li
                    key={tech}
                    className="rounded-full border border-[var(--rs-hair)] bg-[var(--rs-surface-sunk)] px-2.5 py-0.5 font-mono text-[11.5px] text-fg-muted"
                  >
                    {tech}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {item.highlights.length > 0 && (
          <div
            className={cn(
              'resume-visual-stage resume-reticle flex flex-col justify-center p-5 sm:p-6 print:mt-2 print:border-0 print:p-0',
              flip && 'lg:order-1',
            )}
          >
            <ul className={`relative z-1 space-y-2.5 text-[14px] leading-relaxed ${muted} print:list-disc print:space-y-1 print:pl-5 print:text-[14.5px]`}>
              {item.highlights.map((highlight) => (
                <li key={highlight} className="flex items-start gap-2.5 print:list-item">
                  <span
                    aria-hidden="true"
                    className="mt-[0.58em] h-1.5 w-1.5 shrink-0 rounded-full bg-eng print:hidden"
                  />
                  <KineticScrambleHeading as="span" variant="detail" side={stageSide} text={highlight} disabled={isGhost} className="min-w-0 flex-1" />
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </li>
  );
}

function EducationEntry({
  item,
  isGhost = false,
}: {
  item: Education;
  isGhost?: boolean;
}) {
  const degree = [item.degree, item.field].filter(Boolean).join(', ');
  return (
    <li className="resume-feature-card resume-reticle p-5 sm:p-6 print:break-inside-avoid print:border-0 print:p-0">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <h3 className={`font-display text-lg font-semibold tracking-[-0.02em] ${ink}`}>
          <KineticScrambleHeading as="span" variant="heading" side="left" text={item.institution} disabled={isGhost} />
        </h3>
        {item.period && (
          <p className={`rounded-lg border border-[var(--rs-hair)] bg-[var(--rs-surface-sunk)] px-3 py-0.5 font-mono text-xs tabular-nums ${subtle} print:border-0 print:bg-transparent print:p-0`}>
            {item.period}
          </p>
        )}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5">
        {degree && (
          <KineticScrambleHeading
            as="p"
            variant="subtitle"
            side="left"
            text={degree}
            disabled={isGhost}
            className={`text-[15px] ${muted}`}
          />
        )}
        {item.grade && (
          <p className="rounded-full border border-eng/30 bg-eng/10 px-2.5 py-0.5 font-mono text-xs font-medium tabular-nums text-eng print:border-0 print:bg-transparent print:p-0 print:text-neutral-600">
            {item.grade}
          </p>
        )}
      </div>
      {item.highlights && item.highlights.length > 0 && (
        <ul className={`mt-3.5 space-y-1.5 text-[14px] leading-relaxed ${muted} print:mt-2 print:list-disc print:pl-5 print:text-[14.5px]`}>
          {item.highlights.map((highlight) => (
            <li key={highlight} className="flex items-start gap-2.5 print:list-item">
              <span aria-hidden="true" className="mt-[0.58em] h-1.5 w-1.5 shrink-0 rounded-full bg-eng print:hidden" />
              <KineticScrambleHeading as="span" variant="detail" side="left" text={highlight} disabled={isGhost} className="min-w-0 flex-1" />
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}
