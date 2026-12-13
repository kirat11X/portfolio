import type { CreativeProject, Discipline, EngineeringProject, Project, ProjectCategory } from '@/types';
import { engineeringProjects } from '@/data/engineeringProjects';
import { creativeProjects } from '@/data/creativeProjects';

const byOrder = <T extends Project>(list: readonly T[]): T[] =>
  [...list].sort((a, b) => (a.order ?? 999) - (b.order ?? 999));

function shuffled<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickFromPool<T extends { slug: string }>(
  pool: readonly T[],
  count: number,
  pickedSlugs: Set<string>,
  excludeSlugs?: ReadonlySet<string>,
): T[] {
  if (count <= 0 || pool.length === 0) return [];
  const eligible = pool.filter((item) => !pickedSlugs.has(item.slug));
  const preferred = excludeSlugs?.size ? eligible.filter((item) => !excludeSlugs.has(item.slug)) : eligible;
  const fallback = excludeSlugs?.size ? eligible.filter((item) => excludeSlugs.has(item.slug)) : [];
  const chosen = [...shuffled(preferred), ...shuffled(fallback)].slice(0, count);
  for (const item of chosen) pickedSlugs.add(item.slug);
  return chosen;
}

const PHOTO_POPULARITY_RANK: Record<string, number> = {
  'pecfest-memories-posters': 458,
  'pecfest-kaustubh-aggarwal-poster': 424,
  'pecfest-dj-night-asar': 240,
  'pecfest-pragati-nagpal-poster': 210,
  'pecfest-aashish-solanki-poster': 195,
  'lumiere-2026-festival-poster': 150,
  'pec-dramatics-standup-poster': 68,
  'pdc-costume-designing-poster': 45,
  'pdc-bit-brush-poster': 33,
  'pecfest-icici-sponsor-poster': 28,
};

function creativeMixPools(source: readonly CreativeProject[]) {
  const real = source.filter((project) => !project.placeholder);
  const base = real.length ? real : source;
  const topVideos = base.filter((p) => p.category === 'video').slice(0, 10);
  const topPhotos = base
    .filter(
      (p) =>
        p.category === 'photography' ||
        (p.category === 'graphic-design' && (p.tags[0] === 'Graphic post' || Boolean(p.links?.some((l) => l.kind === 'instagram')))),
    )
    .sort((a, b) => (PHOTO_POPULARITY_RANK[b.slug] ?? 0) - (PHOTO_POPULARITY_RANK[a.slug] ?? 0))
    .slice(0, 10);
  const uiux = base.filter((p) => p.category === 'ui-ux');
  const decks = base.filter(
    (p) => p.category === 'graphic-design' && (p.tags[0] === 'PPT' || p.tags[0] === 'Brochure' || p.tags.some((t) => /deck|brochure/i.test(t))),
  );
  const topPhotoSlugs = new Set(topPhotos.map((p) => p.slug));
  const deckSlugs = new Set(decks.map((p) => p.slug));
  const printables = base.filter(
    (p) => p.category === 'graphic-design' && (p.tags[0] === 'Graphic printable' || (!topPhotoSlugs.has(p.slug) && !deckSlugs.has(p.slug))),
  );
  return { base, topVideos, topPhotos, uiux, decks, printables };
}

/**
 * Draw a balanced randomized showcase across Creative Studio disciplines:
 * ~2-3 from the top 10 videos, ~2-3 from top Instagram photos/posters,
 * 1+ UI/UX design, 1+ presentation deck/brochure, and the rest from printables
 * (maps, ID cards, flexes, newspaper print) when drawing 8-10 items.
 */
export function selectFeaturedCreativeMix(size = 10, excludeSlugs?: ReadonlySet<string>): CreativeProject[] {
  const { base, topVideos, topPhotos, uiux, decks, printables } = creativeMixPools(sortedCreative);
  if (size <= 0) return [];
  if (base.length <= size) return shuffled(base);

  const picked = new Set<string>();
  const videoTarget = size >= 8 ? (Math.random() < 0.5 ? 2 : 3) : size >= 5 ? (Math.random() < 0.5 ? 1 : 2) : 1;
  const photoTarget =
    size >= 8
      ? videoTarget === 3
        ? 2
        : Math.random() < 0.5
          ? 3
          : 2
      : 1;
  const uiuxTarget = size >= 9 && uiux.length >= 2 && Math.random() < 0.25 ? 2 : 1;
  const deckTarget = size >= 9 && decks.length >= 2 && Math.random() < 0.3 ? 2 : 1;

  const chosen: CreativeProject[] = [
    ...pickFromPool(topVideos, videoTarget, picked, excludeSlugs),
    ...pickFromPool(topPhotos, photoTarget, picked, excludeSlugs),
    ...pickFromPool(uiux, uiuxTarget, picked, excludeSlugs),
    ...pickFromPool(decks, deckTarget, picked, excludeSlugs),
  ];

  const remaining = Math.max(0, size - chosen.length);
  chosen.push(...pickFromPool(printables, remaining, picked, excludeSlugs));

  if (chosen.length < size) {
    chosen.push(...pickFromPool(base, size - chosen.length, picked, excludeSlugs));
  }
  return shuffled(chosen);
}

export const sortedEngineering: EngineeringProject[] = byOrder(engineeringProjects);
export const sortedCreative: CreativeProject[] = byOrder(creativeProjects);
export const allProjects: Project[] = [...sortedEngineering, ...sortedCreative];

const seededShowcase = selectFeaturedCreativeMix(6);
const seededSlugs = new Set(seededShowcase.map((project) => project.slug));
const randomCreativePool: CreativeProject[] = [
  ...seededShowcase,
  ...shuffled(sortedCreative.filter((project) => !project.placeholder && !seededSlugs.has(project.slug))),
];

export function getProjects(discipline: 'engineering'): EngineeringProject[];
export function getProjects(discipline: 'creative'): CreativeProject[];
export function getProjects(discipline: Discipline): Project[];
export function getProjects(discipline: Discipline): Project[] {
  return discipline === 'engineering' ? sortedEngineering : sortedCreative;
}

export function getEngineeringProject(slug: string | undefined): EngineeringProject | undefined {
  return sortedEngineering.find((project) => project.slug === slug);
}

export function getCreativeProject(slug: string | undefined): CreativeProject | undefined {
  return sortedCreative.find((project) => project.slug === slug);
}

/** Featured projects first (by order), or a balanced randomized creative mix when none are pinned. */
export function getFeatured(discipline: 'engineering', limit?: number): EngineeringProject[];
export function getFeatured(discipline: 'creative', limit?: number): CreativeProject[];
export function getFeatured(discipline: Discipline, limit?: number): Project[];
export function getFeatured(discipline: Discipline, limit = Infinity): Project[] {
  const list = getProjects(discipline);
  const featured = list.filter((project) => project.featured);
  if (featured.length) return featured.slice(0, limit);
  return (discipline === 'creative' ? randomCreativePool : list).slice(0, limit);
}

/** Sample `limit` random creative entries across disciplines, avoiding `excludeSlugs` when possible. */
export function sampleFeaturedCreative(limit: number, excludeSlugs?: ReadonlySet<string>): CreativeProject[] {
  return selectFeaturedCreativeMix(limit, excludeSlugs);
}

/** Previous and next project within the same discipline, wrapping around. */
export function getAdjacent(project: Project): { previous: Project | null; next: Project | null } {
  const list: Project[] = getProjects(project.discipline);
  const index = list.findIndex((candidate) => candidate.slug === project.slug);
  if (index === -1 || list.length < 2) return { previous: null, next: null };
  return {
    previous: list[(index - 1 + list.length) % list.length],
    next: list[(index + 1) % list.length],
  };
}

export function countByCategory(discipline: Discipline): Map<ProjectCategory, number> {
  const counts = new Map<ProjectCategory, number>();
  for (const project of getProjects(discipline)) {
    counts.set(project.category, (counts.get(project.category) ?? 0) + 1);
  }
  return counts;
}
