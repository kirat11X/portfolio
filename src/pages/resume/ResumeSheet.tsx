import { useId, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink } from 'lucide-react';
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

const STATUS_LABEL: Record<ProjectStatus, string> = {
  shipped: 'Shipped',
  prototype: 'Prototype',
  'in-progress': 'In progress',
  research: 'Research',
  coursework: 'Coursework',
  competition: 'Competition',
  archived: 'Archived',
};

const ink = 'text-fg print:text-black';
const muted = 'text-fg-muted print:text-neutral-800';
const subtle = 'text-fg-subtle print:text-neutral-600';
const rule = 'border-[var(--rs-hair)] print:border-neutral-300';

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
}

function enterStyle(index: number): CSSProperties {
  return { '--enter-i': index } as CSSProperties;
}

export function ResumeSheet({ data, isGhost = false }: ResumeSheetProps) {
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
    achievements,
    leadership,
    interests,
  } = data;

  const leadershipFirst = track.id === 'creative';

  const leadershipNode = leadership && leadership.length > 0 && (
    <ul
      data-resume-enter={isGhost ? undefined : ''}
      data-enter-state={isGhost ? undefined : 'in'}
      className={cn(
        'resume-cells grid-cols-1',
        leadership.length >= 2 && 'sm:grid-cols-2',
        leadership.length >= 3 && 'lg:grid-cols-3',
        'print:grid-cols-1 print:gap-3',
      )}
    >
      {leadership.map((item, i) => (
        <LeadershipEntry
          key={`${item.organisation}:${item.role}`}
          item={item}
          index={i}
          spanMid={leadership.length === 3 && i === 2}
          isGhost={isGhost}
        />
      ))}
    </ul>
  );

  const sections: Array<{ key: string; title: string; content: ReactNode }> = [];

  if (summary.length > 0) {
    sections.push({
      key: 'profile',
      title: 'Profile',
      content: (
        <div className="space-y-4 border-l border-[var(--rs-hair-strong)] pl-5 sm:pl-6 print:border-0 print:pl-0">
          {summary.map((paragraph, i) => (
            <p
              key={paragraph}
              data-resume-enter={isGhost ? undefined : ''}
              data-enter-state={isGhost ? undefined : 'in'}
              style={enterStyle(i)}
              className={`text-[15.5px] leading-[1.68] sm:text-base ${muted}`}
            >
              {paragraph}
            </p>
          ))}
        </div>
      ),
    });
  }

  if (leadershipFirst && leadershipNode) {
    sections.push({ key: 'leadership', title: 'Leadership', content: leadershipNode });
  }

  if (trackSkills.length > 0) {
    sections.push({
      key: 'skills',
      title: 'Skills',
      content: (
        <dl
          data-resume-enter={isGhost ? undefined : ''}
          data-enter-state={isGhost ? undefined : 'in'}
          className={cn(
            'resume-cells grid-cols-1',
            trackSkills.length >= 2 && 'sm:grid-cols-2',
            'print:grid-cols-1 print:gap-2.5',
          )}
        >
          {trackSkills.map((group) => (
            <div
              key={group.category}
              className={cn(
                'resume-cell flex flex-col gap-3 p-5 sm:p-6 print:grid print:grid-cols-[12rem_minmax(0,1fr)] print:gap-x-6 print:p-0',
                trackSkills.length >= 3 && trackSkills.length % 2 === 1 && 'sm:last:col-span-2',
              )}
            >
              <dt
                className={`font-mono text-xs font-medium uppercase tracking-[0.14em] ${subtle} print:normal-case print:font-sans print:text-sm print:font-medium print:tracking-normal print:text-black`}
              >
                {group.category}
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
          ))}
        </dl>
      ),
    });
  }

  if (experience.length > 0) {
    sections.push({
      key: 'experience',
      title: 'Experience',
      content: (
        <ul className="space-y-6 print:space-y-5">
          {experience.map((item, i) => (
            <ExperienceEntry
              key={`${item.organisation}:${item.role}:${item.period}`}
              item={item}
              flip={i % 2 === 1}
              index={i}
              isGhost={isGhost}
            />
          ))}
        </ul>
      ),
    });
  }

  if (education.length > 0) {
    sections.push({
      key: 'education',
      title: 'Education',
      content: (
        <ul className="space-y-5">
          {education.map((item, i) => (
            <EducationEntry
              key={`${item.institution}:${item.degree}:${item.period}`}
              item={item}
              index={i}
              isGhost={isGhost}
            />
          ))}
        </ul>
      ),
    });
  }

  if (trackProjects.length > 0) {
    sections.push({
      key: 'projects',
      title: 'Selected projects',
      content: (
        <>
          <ul
            data-resume-enter={isGhost ? undefined : ''}
            data-enter-state={isGhost ? undefined : 'in'}
            className={cn(
              'resume-cells grid-cols-1',
              trackProjects.length >= 2 && 'md:grid-cols-2',
              'print:grid-cols-1 print:gap-4',
            )}
          >
            {trackProjects.map((project, i) => (
              <ProjectEntry
                key={project.slug}
                project={project}
                index={i}
                spanFull={trackProjects.length >= 3 && trackProjects.length % 2 === 1 && i === trackProjects.length - 1}
                isGhost={isGhost}
              />
            ))}
          </ul>
          <p className="pt-2 text-sm print:hidden">
            <Link
              to={paths.engineering}
              tabIndex={isGhost ? -1 : undefined}
              className="group inline-flex min-h-11 items-center gap-2 font-medium text-[var(--rs-ember-label)] underline-offset-4 hover:underline"
            >
              All engineering case studies
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </p>
        </>
      ),
    });
  }

  if (achievements && achievements.length > 0) {
    sections.push({
      key: 'achievements',
      title: 'Achievements',
      content: (
        <ul
          data-resume-enter={isGhost ? undefined : ''}
          data-enter-state={isGhost ? undefined : 'in'}
          className={cn(
            'resume-cells grid-cols-1',
            achievements.length >= 2 && 'sm:grid-cols-2',
            'print:list-disc print:grid-cols-1 print:gap-1.5 print:pl-5',
          )}
        >
          {achievements.map((achievement, i) => (
            <li
              key={achievement}
              className={cn(
                'resume-cell flex items-start gap-3.5 p-5 sm:p-6 print:block print:break-inside-avoid print:p-0',
                achievements.length >= 3 && achievements.length % 2 === 1 && 'sm:last:col-span-2',
              )}
            >
              <span
                aria-hidden="true"
                className="mt-0.5 shrink-0 font-mono text-[11px] font-medium text-[var(--rs-ember-label)] print:hidden"
              >
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className={`text-[14.5px] leading-relaxed sm:text-[15px] ${muted}`}>{achievement}</span>
            </li>
          ))}
        </ul>
      ),
    });
  }

  if (!leadershipFirst && leadershipNode) {
    sections.push({ key: 'leadership', title: 'Leadership', content: leadershipNode });
  }

  if (selectedCreative.length > 0) {
    sections.push({
      key: 'creative',
      title: 'Creative work',
      content: (
        <ul
          data-resume-enter={isGhost ? undefined : ''}
          data-enter-state={isGhost ? undefined : 'in'}
          className={cn(
            'resume-cells grid-cols-1',
            selectedCreative.length >= 2 && 'md:grid-cols-2',
            'print:grid-cols-1 print:gap-4',
          )}
        >
          {selectedCreative.map((project, i) => (
            <ProjectEntry
              key={project.slug}
              project={project}
              index={i}
              spanFull={selectedCreative.length >= 3 && selectedCreative.length % 2 === 1 && i === selectedCreative.length - 1}
              isGhost={isGhost}
            />
          ))}
        </ul>
      ),
    });
  }

  if (interests.length > 0) {
    sections.push({
      key: 'interests',
      title: 'Interests',
      content: (
        <>
          <p className="hidden print:block print:text-[14.5px] print:leading-relaxed print:text-neutral-800">
            {interests.join(', ')}
          </p>
          <ul className="flex flex-wrap gap-2 print:hidden">
            {interests.map((interest, i) => (
              <li
                key={interest}
                data-resume-enter={isGhost ? undefined : ''}
                data-enter-state={isGhost ? undefined : 'in'}
                style={enterStyle(i % 6)}
                className={`resume-wall-chip rounded-full px-3.5 py-1.5 text-[13px] ${muted}`}
              >
                {interest}
              </li>
            ))}
          </ul>
        </>
      ),
    });
  }

  return (
    <div className="p-6 sm:p-10 lg:p-14 print:p-0">
      {/* ── Sheet identity strip ───────────────────────────────────────────── */}
      <header className="pb-8 sm:pb-10 print:pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p
            className={cn(
              'inline-flex items-center rounded-full border border-[var(--rs-hair-strong)] bg-[var(--rs-surface-sunk)] px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.14em]',
              'text-[var(--rs-ember-label)]',
              'print:rounded-none print:border-0 print:bg-transparent print:p-0 print:text-xs print:text-neutral-600',
            )}
          >
            {track.label} resume
          </p>
          {identity && <p className={`text-xs sm:text-sm ${subtle}`}>{identity}</p>}
        </div>

        <p className={`mt-4 font-display text-xl font-medium tracking-[-0.02em] sm:text-2xl print:mt-2 print:text-lg ${ink}`}>
          {track.headline ?? title}
        </p>

        {socials.length > 0 && (
          <ul className="mt-6 flex flex-wrap gap-2.5 text-sm print:mt-4 print:gap-x-6 print:gap-y-1.5">
            {socials.map((social) => {
              const newTab = opensNewTab(social.href);
              return (
                <li key={social.href} className="min-w-0 max-w-full">
                  <a
                    href={social.href}
                    className={cn(
                      'resume-wall-chip inline-flex min-w-0 max-w-full items-center gap-2 rounded-full px-3.5 py-1.5 text-xs sm:text-[13px]',
                      'hover:text-fg focus-visible:text-fg',
                      'print:border-0 print:bg-transparent print:p-0 print:shadow-none',
                      muted,
                    )}
                    {...(newTab ? { target: '_blank', rel: 'me noopener noreferrer' } : {})}
                    tabIndex={isGhost ? -1 : undefined}
                  >
                    <SocialIcon kind={social.kind} className={`h-3.5 w-3.5 shrink-0 ${subtle}`} />
                    <span className={`shrink-0 ${subtle}`}>{social.label}</span>
                    <span className="truncate font-mono text-[12px] text-fg print:text-neutral-800">
                      {displayUrl(social.href)}
                    </span>
                    {newTab && <span className="sr-only"> (opens in a new tab)</span>}
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </header>

      {sections.map((section, idx) => (
        <ResumeSection
          key={section.key}
          index={String(idx + 1).padStart(2, '0')}
          title={section.title}
          isGhost={isGhost}
        >
          {section.content}
        </ResumeSection>
      ))}
    </div>
  );
}

function ResumeSection({
  index,
  title,
  children,
  isGhost = false,
}: {
  index: string;
  title: string;
  children: ReactNode;
  isGhost?: boolean;
}) {
  const rawId = useId();
  const headingId = isGhost ? undefined : rawId;

  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        'grid gap-6 border-t py-10 last:pb-0 sm:py-12 lg:grid-cols-[12.5rem_minmax(0,1fr)] lg:gap-10 print:grid-cols-[9rem_minmax(0,1fr)] print:gap-6 print:py-5',
        rule,
      )}
    >
      <div
        data-resume-enter={isGhost ? undefined : ''}
        data-enter-sticky={isGhost ? undefined : 'true'}
        data-enter-state={isGhost ? undefined : 'in'}
        className="lg:sticky lg:top-[calc(var(--nav-h)+1.5rem)] lg:self-start print:static"
      >
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--rs-ember-label)] print:hidden">
          {index}
        </p>
        <h2
          id={headingId}
          className={cn(
            'mt-1.5 font-display text-lg font-semibold tracking-[-0.02em] print:mt-0 print:break-after-avoid print:font-mono print:text-xs print:uppercase print:tracking-[0.16em]',
            ink,
            'print:text-neutral-600',
          )}
        >
          {title}
        </h2>
      </div>
      <div className="min-w-0 space-y-5">{children}</div>
    </section>
  );
}

function ProjectEntry({
  project,
  index,
  spanFull = false,
  isGhost = false,
}: {
  project: Project;
  index: number;
  spanFull?: boolean;
  isGhost?: boolean;
}) {
  const meta = [project.status && STATUS_LABEL[project.status], project.year].filter(Boolean).join(' · ');
  return (
    <li
      className={cn(
        'resume-cell flex flex-col justify-between gap-4 p-5 sm:p-6 print:block print:break-inside-avoid print:p-0',
        spanFull && 'md:col-span-2',
      )}
    >
      <div
        data-resume-enter={isGhost ? undefined : ''}
        data-enter-state={isGhost ? undefined : 'in'}
        style={enterStyle(index % 4)}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 className={`font-display text-base font-semibold tracking-[-0.015em] ${ink}`}>
            <Link
              to={projectPath(project)}
              tabIndex={isGhost ? -1 : undefined}
              className="underline-offset-4 transition-colors duration-200 hover:text-[var(--rs-ember-label)] hover:underline"
            >
              {project.title}
            </Link>
          </h3>
          {meta && (
            <p className={`rounded-full border border-[var(--rs-hair)] bg-[var(--rs-surface-sunk)] px-2.5 py-0.5 font-mono text-[11px] ${subtle} print:border-0 print:bg-transparent print:p-0`}>
              {meta}
            </p>
          )}
        </div>
        <p className={`mt-2.5 text-[14.5px] leading-relaxed ${muted}`}>{project.summary}</p>
      </div>

      <div className="space-y-3 print:mt-2 print:space-y-1.5">
        {project.tags.length > 0 && (
          <p className={`font-mono text-[11.5px] leading-relaxed ${subtle}`}>
            <span className="sr-only">Technologies: </span>
            {project.tags.join(' · ')}
          </p>
        )}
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
                  <span className="hidden font-mono text-xs text-neutral-600 print:inline">
                    {' '}
                    ({displayUrl(link.href)})
                  </span>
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

function LeadershipEntry({
  item,
  index,
  spanMid = false,
  isGhost = false,
}: {
  item: LeadershipExperience;
  index: number;
  spanMid?: boolean;
  isGhost?: boolean;
}) {
  return (
    <li
      className={cn(
        'resume-cell flex flex-col gap-2 p-5 sm:p-6 print:break-inside-avoid print:p-0',
        spanMid && 'sm:col-span-2 lg:col-span-1',
      )}
    >
      <div
        data-resume-enter={isGhost ? undefined : ''}
        data-enter-state={isGhost ? undefined : 'in'}
        style={enterStyle(index)}
        className="flex flex-col gap-2"
      >
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--rs-ember-label)] print:hidden">
          {item.organisation}
        </p>
        <h3 className={`font-display text-[15.5px] font-semibold tracking-[-0.015em] ${ink}`}>
          {item.role}
          <span className="hidden print:inline">, {item.organisation}</span>
        </h3>
        {item.description && <p className={`text-[14.5px] leading-relaxed ${muted}`}>{item.description}</p>}
      </div>
    </li>
  );
}

function ExperienceEntry({
  item,
  flip,
  index,
  isGhost = false,
}: {
  item: Experience;
  flip: boolean;
  index: number;
  isGhost?: boolean;
}) {
  const meta = [item.period, item.location].filter(Boolean).join(' · ');
  return (
    <li
      data-resume-enter={isGhost ? undefined : ''}
      data-enter-state={isGhost ? undefined : 'in'}
      style={enterStyle(index)}
      className="resume-feature-card p-2 sm:p-2.5 print:break-inside-avoid print:border-0 print:p-0"
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.15fr)] lg:items-stretch print:block">
        <div className={cn('flex flex-col justify-between p-4 sm:p-6 print:p-0', flip && 'lg:order-2')}>
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              {meta && (
                <p className={`rounded-lg border border-[var(--rs-hair)] bg-[var(--rs-surface-sunk)] px-3 py-1 font-mono text-[11px] leading-snug ${subtle} print:border-0 print:bg-transparent print:p-0`}>
                  {meta}
                </p>
              )}
            </div>
            <h3 className={`mt-3 font-display text-lg font-semibold tracking-[-0.02em] sm:text-xl print:mt-1 print:text-base ${ink}`}>
              {item.role}
              <span className={`font-normal ${muted}`}> · {item.organisation}</span>
            </h3>
            {item.description && (
              <p className={`mt-2.5 text-[15px] leading-relaxed ${muted}`}>{item.description}</p>
            )}
          </div>

          {item.technologies.length > 0 && (
            <div className="mt-5 pt-4 border-t border-[var(--rs-hair)] print:mt-2 print:border-0 print:pt-0">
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
              'resume-visual-stage resume-reticle flex flex-col justify-center p-5 sm:p-7 print:mt-2 print:border-0 print:p-0',
              flip && 'lg:order-1',
            )}
          >
            <ul className={`relative z-1 space-y-3 text-[14.5px] leading-relaxed ${muted} print:list-disc print:space-y-1 print:pl-5 print:text-[15px]`}>
              {item.highlights.map((highlight) => (
                <li key={highlight} className="flex items-start gap-3 print:list-item">
                  <span
                    aria-hidden="true"
                    className="mt-[0.58em] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--rs-ember-hot)] print:hidden"
                  />
                  <span>{highlight}</span>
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
  index,
  isGhost = false,
}: {
  item: Education;
  index: number;
  isGhost?: boolean;
}) {
  const degree = [item.degree, item.field].filter(Boolean).join(', ');
  return (
    <li
      data-resume-enter={isGhost ? undefined : ''}
      data-enter-state={isGhost ? undefined : 'in'}
      style={enterStyle(index)}
      className="resume-feature-card resume-reticle p-6 sm:p-7 print:break-inside-avoid print:border-0 print:p-0"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <h3 className={`font-display text-lg font-semibold tracking-[-0.02em] ${ink}`}>{item.institution}</h3>
        {item.period && (
          <p className={`rounded-full border border-[var(--rs-hair)] bg-[var(--rs-surface-sunk)] px-3 py-0.5 font-mono text-xs ${subtle} print:border-0 print:bg-transparent print:p-0`}>
            {item.period}
          </p>
        )}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
        {degree && <p className={`text-[15px] ${muted}`}>{degree}</p>}
        {item.grade && (
          <p className="rounded-full border border-[var(--rs-hair-strong)] bg-[var(--rs-surface-sunk)] px-2.5 py-0.5 font-mono text-xs font-medium text-[var(--rs-ember-label)] print:border-0 print:bg-transparent print:p-0 print:text-neutral-600">
            {item.grade}
          </p>
        )}
      </div>
      {item.highlights && item.highlights.length > 0 && (
        <ul className={`mt-4 space-y-1.5 text-[14.5px] leading-relaxed ${muted} print:mt-2 print:list-disc print:pl-5 print:text-[15px]`}>
          {item.highlights.map((highlight) => (
            <li key={highlight} className="flex items-start gap-2.5 print:list-item">
              <span
                aria-hidden="true"
                className="mt-[0.58em] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--rs-ember-hot)] print:hidden"
              />
              <span>{highlight}</span>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}
