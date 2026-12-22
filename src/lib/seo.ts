import { creativeProjects } from '@/data/creativeProjects';
import { engineeringProjects } from '@/data/engineeringProjects';
import { profileData } from '@/data/profile';
import { paths, projectPath } from '@/lib/routes';
import type { Project } from '@/types';

export const SITE_URL = 'https://www.kritansh.in';
export const SITE_NAME = profileData.name;
export const HOME_TITLE = `${SITE_NAME} — Interactive 3D & ML Portfolio`;
export const SITE_KEYWORDS = [
  'Kritansh Uppal',
  'Kritansh portfolio',
  '3D portfolio',
  'interactive 3D portfolio',
  'Three.js portfolio',
  'React Three Fiber portfolio',
  'AI engineer',
  'machine learning',
  'computer vision',
  'full-stack software engineer',
  'PEC Chandigarh',
  'TBRL DRDO',
  'Kirat',
].join(', ');
export const DEFAULT_OG_IMAGE_PATH = '/og-image.png';
export const DEFAULT_OG_IMAGE = `${SITE_URL}${DEFAULT_OG_IMAGE_PATH}`;
export const DEFAULT_OG_IMAGE_WIDTH = 1200;
export const DEFAULT_OG_IMAGE_HEIGHT = 630;
export const DEFAULT_OG_IMAGE_ALT = HOME_TITLE;
export const PERSON_IMAGE = `${SITE_URL}/about/kritansh-portrait-framed.jpg`;

export const MAX_TITLE_LENGTH = 59;
export const MIN_DESCRIPTION_LENGTH = 140;
export const MAX_DESCRIPTION_LENGTH = 155;

const TITLE_PREFIX = `${SITE_NAME} — `;
const RASTER_EXT_RE = /\.(png|jpe?g|webp)$/i;

export type OgType = 'website' | 'profile' | 'article';

export interface ResolvedSeo {
  path: string;
  title: string;
  description: string;
  canonical?: string;
  robots: 'index, follow' | 'noindex, follow';
  ogType: OgType;
  ogUrl: string;
  ogImage: string;
  ogImageAlt: string;
  ogImageWidth?: number;
  ogImageHeight?: number;
  twitterCard: 'summary_large_image' | 'summary';
}

interface StaticRouteMeta {
  title: string;
  description: string;
  ogType: OgType;
}

const STATIC_ROUTES: Record<string, StaticRouteMeta> = {
  [paths.home]: {
    title: HOME_TITLE,
    description:
      'Interactive 3D portfolio of Kritansh Uppal (Kirat), CSE at PEC Chandigarh — AI, ML, computer vision, full-stack engineering, and creative design work.',
    ogType: 'website',
  },
  [paths.engineering]: {
    title: `${TITLE_PREFIX}Engineering Projects`,
    description:
      'Engineering projects by Kritansh Uppal spanning software systems, machine learning, computer vision, algorithms, and research at PEC Chandigarh.',
    ogType: 'website',
  },
  [paths.creative]: {
    title: `${TITLE_PREFIX}Creative Studio`,
    description:
      'Creative portfolio of Kritansh Uppal featuring aftermovies, Instagram reels, UI/UX concepts, posters, brochures, decks, and campus print design.',
    ogType: 'website',
  },
  '/featured': {
    title: `${TITLE_PREFIX}Featured Work`,
    description:
      'Curated showcase of featured engineering and creative projects by Kritansh Uppal — reels, UI/UX concepts, print design, and technical case studies.',
    ogType: 'website',
  },
  [paths.about]: {
    title: `${TITLE_PREFIX}About`,
    description:
      'Learn about Kritansh Uppal (Kirat), CSE undergraduate at PEC Chandigarh, TBRL (DRDO) & Zimo One intern, competitive programmer, and creative lead.',
    ogType: 'profile',
  },
  [paths.resume]: {
    title: `${TITLE_PREFIX}Resume`,
    description:
      'View and download role-tailored resumes for Kritansh Uppal across SDE, ML/CV, Data & Product, and Creative tracks, plus experience and skills.',
    ogType: 'profile',
  },
  [paths.contact]: {
    title: `${TITLE_PREFIX}Contact`,
    description:
      'Connect with Kritansh Uppal for software engineering, ML, computer vision, research, or creative collaborations via email, GitHub, and LinkedIn.',
    ogType: 'website',
  },
};

const HOME_DESCRIPTION = STATIC_ROUTES[paths.home].description;

const engineeringBySlug = new Map(engineeringProjects.map((project) => [project.slug, project]));
const creativeBySlug = new Map(creativeProjects.map((project) => [project.slug, project]));

function normalizeWhitespace(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

export function normalizePathname(rawPathname: string): string {
  const withoutQuery = rawPathname.split(/[?#]/)[0] || '/';
  const withLeadingSlash = withoutQuery.startsWith('/') ? withoutQuery : `/${withoutQuery}`;
  if (withLeadingSlash === '/') return '/';
  return withLeadingSlash.replace(/\/+$/, '') || '/';
}

function truncateAtWord(text: string, maxChars: number): string {
  const clean = normalizeWhitespace(text);
  if (clean.length <= maxChars) return clean;
  const slice = clean.slice(0, maxChars - 1);
  const lastSpace = slice.lastIndexOf(' ');
  const base = lastSpace >= Math.floor(maxChars * 0.55) ? slice.slice(0, lastSpace) : slice;
  return `${base.replace(/[\s,;:.—–-]+$/, '')}…`;
}

/** Formats a page title so it always leads with "Kritansh Uppal" and stays under 60 chars. */
export function buildSeoTitle(pageTitle?: string): string {
  if (!pageTitle || !pageTitle.trim()) return HOME_TITLE;
  const trimmed = normalizeWhitespace(pageTitle);
  if (trimmed === SITE_NAME) return HOME_TITLE;
  const raw = trimmed.startsWith(SITE_NAME) ? trimmed : `${TITLE_PREFIX}${trimmed}`;
  if (raw.length <= MAX_TITLE_LENGTH) return raw;

  const withoutParens = trimmed.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
  const compact = `${TITLE_PREFIX}${withoutParens}`;
  if (compact.length <= MAX_TITLE_LENGTH) return compact;

  return `${TITLE_PREFIX}${truncateAtWord(withoutParens, MAX_TITLE_LENGTH - TITLE_PREFIX.length)}`;
}

/** Normalizes a meta description to 140–155 characters cleanly on word boundaries. */
export function buildSeoDescription(raw: string, fallback: string = HOME_DESCRIPTION): string {
  const cleaned = normalizeWhitespace(raw);
  if (!cleaned) return fallback;
  if (cleaned.length >= MIN_DESCRIPTION_LENGTH && cleaned.length <= MAX_DESCRIPTION_LENGTH) {
    return cleaned;
  }

  if (cleaned.length > MAX_DESCRIPTION_LENGTH) {
    const truncated = truncateAtWord(cleaned, MAX_DESCRIPTION_LENGTH);
    if (truncated.length >= MIN_DESCRIPTION_LENGTH) return truncated;
    return `${cleaned.slice(0, MAX_DESCRIPTION_LENGTH - 1).replace(/[\s,;:.—–-]+$/, '')}…`;
  }

  const withPeriod = /[.!?…]$/.test(cleaned) ? cleaned : `${cleaned}.`;
  const hasName = cleaned.toLowerCase().includes(SITE_NAME.toLowerCase());
  const candidates = hasName
    ? [
        `${withPeriod} View architecture notes, visuals, and project details in the portfolio.`,
        `${withPeriod} Built and documented in the engineering and creative portfolio.`,
        `${withPeriod} Explore the full case study, visuals, and links online.`,
        `${withPeriod} Explore more work and details in the portfolio.`,
        `${withPeriod} View full details in the portfolio.`,
        `${withPeriod} Read more in the portfolio.`,
        `${withPeriod} Portfolio showcase.`,
      ]
    : [
        `${withPeriod} Explore engineering, machine learning, and creative work by ${SITE_NAME} at PEC Chandigarh.`,
        `${withPeriod} Built by ${SITE_NAME}, CSE student at Punjab Engineering College, Chandigarh.`,
        `${withPeriod} Portfolio project by ${SITE_NAME} at PEC Chandigarh.`,
        `${withPeriod} By ${SITE_NAME} — engineering & creative portfolio.`,
        `${withPeriod} Portfolio project by ${SITE_NAME}.`,
        `${withPeriod} By ${SITE_NAME}.`,
      ];

  for (const candidate of candidates) {
    if (candidate.length >= MIN_DESCRIPTION_LENGTH && candidate.length <= MAX_DESCRIPTION_LENGTH) {
      return candidate;
    }
  }

  const longest = candidates[0];
  if (longest.length > MAX_DESCRIPTION_LENGTH) {
    const truncated = truncateAtWord(longest, MAX_DESCRIPTION_LENGTH);
    if (truncated.length >= MIN_DESCRIPTION_LENGTH) return truncated;
  }
  return fallback;
}

function resolveProjectImage(project: Project): {
  url: string;
  alt: string;
  width?: number;
  height?: number;
} {
  const cover = project.cover;
  if (cover && cover.kind === 'image' && cover.src.startsWith('/') && RASTER_EXT_RE.test(cover.src)) {
    return {
      url: `${SITE_URL}${cover.src}`,
      alt: cover.alt || project.title,
      width: cover.width,
      height: cover.height,
    };
  }
  return {
    url: DEFAULT_OG_IMAGE,
    alt: DEFAULT_OG_IMAGE_ALT,
    width: DEFAULT_OG_IMAGE_WIDTH,
    height: DEFAULT_OG_IMAGE_HEIGHT,
  };
}

function buildProjectSeo(project: Project): ResolvedSeo {
  const path = projectPath(project);
  const canonical = `${SITE_URL}${path}`;
  const image = resolveProjectImage(project);
  const disciplineLabel = project.discipline === 'engineering' ? 'Engineering project' : 'Creative work';
  const rawDescription =
    project.summary.length >= 60 ? project.summary : `${project.tagline} ${disciplineLabel} by ${SITE_NAME}.`;
  return {
    path,
    title: buildSeoTitle(project.title),
    description: buildSeoDescription(rawDescription),
    canonical,
    robots: 'index, follow',
    ogType: 'article',
    ogUrl: canonical,
    ogImage: image.url,
    ogImageAlt: image.alt,
    ogImageWidth: image.width,
    ogImageHeight: image.height,
    twitterCard: 'summary_large_image',
  };
}

/** Resolves complete head SEO metadata for any route pathname. */
export function resolveRouteSeo(rawPathname: string, titleOverride?: string): ResolvedSeo {
  const path = normalizePathname(rawPathname);
  const staticMeta = STATIC_ROUTES[path];
  if (staticMeta) {
    const canonical = path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`;
    return {
      path,
      title: staticMeta.title,
      description: staticMeta.description,
      canonical,
      robots: 'index, follow',
      ogType: staticMeta.ogType,
      ogUrl: canonical,
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: DEFAULT_OG_IMAGE_ALT,
      ogImageWidth: DEFAULT_OG_IMAGE_WIDTH,
      ogImageHeight: DEFAULT_OG_IMAGE_HEIGHT,
      twitterCard: 'summary_large_image',
    };
  }

  if (path.startsWith(`${paths.engineering}/`)) {
    const slug = path.slice(`${paths.engineering}/`.length);
    const project = engineeringBySlug.get(slug);
    if (project) return buildProjectSeo(project);
  }

  if (path.startsWith(`${paths.creative}/`)) {
    const slug = path.slice(`${paths.creative}/`.length);
    const project = creativeBySlug.get(slug);
    if (project) return buildProjectSeo(project);
  }

  return {
    path,
    title: buildSeoTitle(titleOverride ?? 'Page Not Found'),
    description: HOME_DESCRIPTION,
    canonical: undefined,
    robots: 'noindex, follow',
    ogType: 'website',
    ogUrl: `${SITE_URL}${path}`,
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: DEFAULT_OG_IMAGE_ALT,
    ogImageWidth: DEFAULT_OG_IMAGE_WIDTH,
    ogImageHeight: DEFAULT_OG_IMAGE_HEIGHT,
    twitterCard: 'summary_large_image',
  };
}

/** All public indexable routes for sitemap.xml and per-route static HTML generation. */
export function getPublicRoutes(): ResolvedSeo[] {
  const staticRoutes = Object.keys(STATIC_ROUTES).map((routePath) => resolveRouteSeo(routePath));
  const engineeringRoutes = engineeringProjects.map((project) => buildProjectSeo(project));
  const creativeRoutes = creativeProjects.map((project) => buildProjectSeo(project));
  return [...staticRoutes, ...engineeringRoutes, ...creativeRoutes];
}

/** Schema.org Person structured data strictly grounded in profileData (no invented URLs). */
export function buildPersonJsonLd() {
  const sameAs = profileData.socials
    .map((social) => social.href)
    .filter((href) => href.startsWith('https://'));

  const [city = 'Chandigarh'] = (profileData.location ?? '').split(',').map((part) => part.trim());
  const education = profileData.education[0];

  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${SITE_URL}/#person`,
    name: profileData.name,
    alternateName: ['Kirat', 'kirat11X'],
    url: SITE_URL,
    image: PERSON_IMAGE,
    jobTitle: profileData.title,
    description: profileData.bio[0],
    ...(education
      ? {
          alumniOf: {
            '@type': 'CollegeOrUniversity',
            name: education.institution,
          },
        }
      : {}),
    address: {
      '@type': 'PostalAddress',
      addressLocality: city,
      addressCountry: 'IN',
    },
    knowsAbout: [
      'Artificial Intelligence',
      'Computer Vision',
      'Machine Learning',
      'Deep Learning',
      'Software Engineering',
      'Full-Stack Engineering',
      'Interactive 3D Web',
      'Three.js',
      'Data Structures & Algorithms',
      'Python',
      'C++',
      'Go',
      'Rust',
      'PyTorch',
      'React',
    ],
    sameAs,
  };
}

/** Companion Schema.org WebSite structured data for site-name recognition. */
export function buildWebSiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: SITE_URL,
    name: profileData.name,
    alternateName: [
      'Kritansh Uppal Portfolio',
      'Kritansh 3D Portfolio',
      'Kritansh Portfolio',
      'Kirat Portfolio',
    ],
    description: HOME_DESCRIPTION,
    keywords: SITE_KEYWORDS,
    inLanguage: 'en',
    author: {
      '@id': `${SITE_URL}/#person`,
    },
  };
}

function escapeHtmlAttr(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function escapeHtmlText(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replaceAll('<', '\\u003c');
}

/** Renders the static `<head>` SEO block for `index.html` and per-route HTML shells. */
export function buildHeadTagsHtml(seo: ResolvedSeo): string {
  const verifiedLinks = profileData.socials
    .map((social) => social.href)
    .filter((href) => href.startsWith('https://'));

  const lines = [
    `<title>${escapeHtmlText(seo.title)}</title>`,
    `<meta name="description" content="${escapeHtmlAttr(seo.description)}" />`,
    `<meta name="author" content="${escapeHtmlAttr(SITE_NAME)}" />`,
    `<meta name="keywords" content="${escapeHtmlAttr(SITE_KEYWORDS)}" />`,
    `<meta name="robots" content="${escapeHtmlAttr(seo.robots)}" />`,
    ...(seo.canonical ? [`<link rel="canonical" href="${escapeHtmlAttr(seo.canonical)}" />`] : []),
    ...verifiedLinks.map((href) => `<link rel="me" href="${escapeHtmlAttr(href)}" />`),
    `<meta property="og:site_name" content="${escapeHtmlAttr(SITE_NAME)}" />`,
    `<meta property="og:type" content="${escapeHtmlAttr(seo.ogType)}" />`,
    `<meta property="og:url" content="${escapeHtmlAttr(seo.ogUrl)}" />`,
    `<meta property="og:title" content="${escapeHtmlAttr(seo.title)}" />`,
    `<meta property="og:description" content="${escapeHtmlAttr(seo.description)}" />`,
    `<meta property="og:image" content="${escapeHtmlAttr(seo.ogImage)}" />`,
    `<meta property="og:image:alt" content="${escapeHtmlAttr(seo.ogImageAlt)}" />`,
    ...(seo.ogImageWidth && seo.ogImageHeight
      ? [
          `<meta property="og:image:width" content="${seo.ogImageWidth}" />`,
          `<meta property="og:image:height" content="${seo.ogImageHeight}" />`,
        ]
      : []),
    `<meta name="twitter:card" content="${escapeHtmlAttr(seo.twitterCard)}" />`,
    `<meta name="twitter:title" content="${escapeHtmlAttr(seo.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtmlAttr(seo.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtmlAttr(seo.ogImage)}" />`,
    `<meta name="twitter:image:alt" content="${escapeHtmlAttr(seo.ogImageAlt)}" />`,
    `<script type="application/ld+json">${serializeJsonLd(buildPersonJsonLd())}</script>`,
    `<script type="application/ld+json">${serializeJsonLd(buildWebSiteJsonLd())}</script>`,
  ];
  return lines.map((line) => `    ${line}`).join('\n');
}

/** Semantic `<noscript>` fallback for non-JS crawlers (never rendered when JS is enabled). */
export function buildNoscriptHtml(seo: ResolvedSeo): string {
  const navLinks = [
    { href: '/', label: 'Home (3D Portfolio)' },
    { href: '/engineering', label: 'Engineering Projects' },
    { href: '/creative', label: 'Creative Studio' },
    { href: '/about', label: 'About' },
    { href: '/resume', label: 'Resume' },
    { href: '/contact', label: 'Contact' },
  ];
  const profileLinks = profileData.socials.filter((social) => social.href.startsWith('https://'));
  const navHtml = navLinks
    .map((item) => `<a href="${item.href}" style="color: #3ee0ff">${escapeHtmlText(item.label)}</a>`)
    .join(' · ');
  const socialHtml = profileLinks
    .map(
      (social) =>
        `<a href="${escapeHtmlAttr(social.href)}" rel="me noopener noreferrer" style="color: #b48cff">${escapeHtmlText(social.label)}</a>`,
    )
    .join(' · ');

  return [
    `      <main style="font-family: system-ui, sans-serif; color: #f2f4f8; padding: 2rem; max-width: 72ch; margin: 0 auto; line-height: 1.6">`,
    `        <h1>${escapeHtmlText(seo.title)}</h1>`,
    `        <p>${escapeHtmlText(seo.description)}</p>`,
    `        <p>${escapeHtmlText(profileData.bio[0])}</p>`,
    `        <p>This interactive 3D portfolio uses JavaScript for WebGL rendering. Browse sections: ${navHtml}.</p>`,
    `        <p>Profiles: ${socialHtml}.</p>`,
    `      </main>`,
  ].join('\n');
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function removeMeta(attr: 'name' | 'property', key: string): void {
  document.head.querySelector(`meta[${attr}="${key}"]`)?.remove();
}

/** Syncs runtime head tags cleanly on client-side route navigation without touching body DOM. */
export function applyDocumentSeo(seo: ResolvedSeo): void {
  document.title = seo.title;
  upsertMeta('name', 'description', seo.description);
  upsertMeta('name', 'robots', seo.robots);

  const existingCanonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (seo.canonical) {
    if (existingCanonical) {
      existingCanonical.setAttribute('href', seo.canonical);
    } else {
      const link = document.createElement('link');
      link.setAttribute('rel', 'canonical');
      link.setAttribute('href', seo.canonical);
      document.head.appendChild(link);
    }
  } else {
    existingCanonical?.remove();
  }

  upsertMeta('property', 'og:site_name', SITE_NAME);
  upsertMeta('property', 'og:type', seo.ogType);
  upsertMeta('property', 'og:url', seo.ogUrl);
  upsertMeta('property', 'og:title', seo.title);
  upsertMeta('property', 'og:description', seo.description);
  upsertMeta('property', 'og:image', seo.ogImage);
  upsertMeta('property', 'og:image:alt', seo.ogImageAlt);

  if (seo.ogImageWidth && seo.ogImageHeight) {
    upsertMeta('property', 'og:image:width', String(seo.ogImageWidth));
    upsertMeta('property', 'og:image:height', String(seo.ogImageHeight));
  } else {
    removeMeta('property', 'og:image:width');
    removeMeta('property', 'og:image:height');
  }

  upsertMeta('name', 'twitter:card', seo.twitterCard);
  upsertMeta('name', 'twitter:title', seo.title);
  upsertMeta('name', 'twitter:description', seo.description);
  upsertMeta('name', 'twitter:image', seo.ogImage);
  upsertMeta('name', 'twitter:image:alt', seo.ogImageAlt);
}
