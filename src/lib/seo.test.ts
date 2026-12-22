import { describe, expect, it } from 'vitest';
import { profileData } from '@/data/profile';
import { creativeProjects } from '@/data/creativeProjects';
import { engineeringProjects } from '@/data/engineeringProjects';
import {
  DEFAULT_OG_IMAGE,
  HOME_TITLE,
  MAX_DESCRIPTION_LENGTH,
  MAX_TITLE_LENGTH,
  MIN_DESCRIPTION_LENGTH,
  SITE_NAME,
  SITE_URL,
  buildHeadTagsHtml,
  buildNoscriptHtml,
  buildPersonJsonLd,
  buildSeoTitle,
  buildWebSiteJsonLd,
  getPublicRoutes,
  resolveRouteSeo,
} from './seo';

const PUBLIC_FILES = new Set(Object.keys(import.meta.glob('/public/**/*')).map((key) => key.replace(/^\/public/, '')));

describe('seo metadata', () => {
  const routes = getPublicRoutes();

  it('covers all 7 top-level routes plus every engineering and creative project', () => {
    const expectedCount = 7 + engineeringProjects.length + creativeProjects.length;
    expect(routes).toHaveLength(expectedCount);
    expect(new Set(routes.map((route) => route.path)).size).toBe(expectedCount);
    expect(routes.map((route) => route.path)).toContain('/');
    expect(routes.map((route) => route.path)).toContain('/resume');
    expect(routes.map((route) => route.path)).toContain('/featured');
  });

  it(`every route title leads with "${SITE_NAME}" and is under 60 characters`, () => {
    const problems = routes.flatMap((route) => {
      const issues: string[] = [];
      if (!route.title.startsWith(SITE_NAME)) issues.push(`${route.path}: title "${route.title}" does not lead with ${SITE_NAME}`);
      if (route.title.length > MAX_TITLE_LENGTH) issues.push(`${route.path}: title is ${route.title.length} chars (max ${MAX_TITLE_LENGTH})`);
      return issues;
    });
    expect(problems).toEqual([]);
  });

  it(`every route description is ${MIN_DESCRIPTION_LENGTH}–${MAX_DESCRIPTION_LENGTH} characters`, () => {
    const problems = routes
      .filter((route) => route.description.length < MIN_DESCRIPTION_LENGTH || route.description.length > MAX_DESCRIPTION_LENGTH)
      .map((route) => `${route.path}: ${route.description.length} chars ("${route.description}")`);
    expect(problems).toEqual([]);
  });

  it('every public route has a clean canonical URL and existing raster og:image', () => {
    const problems = routes.flatMap((route) => {
      const issues: string[] = [];
      const expectedCanonical = route.path === '/' ? `${SITE_URL}/` : `${SITE_URL}${route.path}`;
      if (route.canonical !== expectedCanonical) issues.push(`${route.path}: canonical "${route.canonical}" != "${expectedCanonical}"`);
      if (route.ogUrl !== expectedCanonical) issues.push(`${route.path}: ogUrl "${route.ogUrl}" != "${expectedCanonical}"`);
      if (route.robots !== 'index, follow') issues.push(`${route.path}: robots "${route.robots}"`);
      if (!route.ogImage.startsWith(`${SITE_URL}/`)) issues.push(`${route.path}: non-canonical ogImage "${route.ogImage}"`);
      if (/\.svg(\?|$)/i.test(route.ogImage)) issues.push(`${route.path}: SVG ogImage "${route.ogImage}"`);
      const assetPath = route.ogImage.slice(SITE_URL.length);
      if (!PUBLIC_FILES.has(assetPath)) issues.push(`${route.path}: missing file public${assetPath}`);
      return issues;
    });
    expect(problems).toEqual([]);
  });

  it('marks 404 and unknown project slugs as noindex without canonical', () => {
    for (const missing of ['/does-not-exist', '/engineering/not-a-real-slug', '/creative/not-a-real-slug']) {
      const seo = resolveRouteSeo(missing, 'Page not found');
      expect(seo.robots).toBe('noindex, follow');
      expect(seo.canonical).toBeUndefined();
      expect(seo.title.startsWith(SITE_NAME)).toBe(true);
      expect(seo.title.length).toBeLessThanOrEqual(MAX_TITLE_LENGTH);
    }
  });

  it('keeps home title exact with 3D keyword and uses the default 1200x630 OG image', () => {
    const home = resolveRouteSeo('/');
    expect(home.title).toBe(HOME_TITLE);
    expect(home.title).toContain('3D');
    expect(home.title.length).toBeLessThan(60);
    expect(buildSeoTitle()).toBe(HOME_TITLE);
    expect(home.ogImage).toBe(DEFAULT_OG_IMAGE);
    expect(home.ogImageWidth).toBe(1200);
    expect(home.ogImageHeight).toBe(630);
    expect(home.twitterCard).toBe('summary_large_image');
    expect(PUBLIC_FILES.has('/llms.txt')).toBe(true);
  });

  it('builds valid Person and WebSite JSON-LD grounded in profileData', () => {
    const person = buildPersonJsonLd();
    const expectedSameAs = profileData.socials.map((social) => social.href).filter((href) => href.startsWith('https://'));

    expect(person['@context']).toBe('https://schema.org');
    expect(person['@type']).toBe('Person');
    expect(person.name).toBe('Kritansh Uppal');
    expect(person.url).toBe(SITE_URL);
    expect(person.sameAs).toEqual(expectedSameAs);
    expect(person.sameAs.some((href) => href.startsWith('mailto:'))).toBe(false);

    const website = buildWebSiteJsonLd();
    expect(website['@type']).toBe('WebSite');
    expect(website.url).toBe(SITE_URL);
    expect(website.alternateName).toContain('Kritansh 3D Portfolio');
    expect(website.keywords).toContain('3D portfolio');
  });

  it('emits valid head HTML with parseable JSON-LD scripts and semantic noscript fallback', () => {
    const html = buildHeadTagsHtml(resolveRouteSeo('/resume'));
    expect(html).toContain('<link rel="canonical" href="https://www.kritansh.in/resume" />');
    expect(html).toContain(`<meta name="author" content="${SITE_NAME}" />`);
    expect(html).toContain('<meta name="keywords" content="');
    expect(html).toContain('<link rel="me" href="https://github.com/kirat11X" />');
    expect(html).toContain('<meta property="og:type" content="profile" />');
    expect(html).toContain('<meta name="twitter:card" content="summary_large_image" />');
    const jsonBlocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) =>
      JSON.parse(match[1]),
    );
    expect(jsonBlocks).toHaveLength(2);
    expect(jsonBlocks[0]['@type']).toBe('Person');
    expect(jsonBlocks[1]['@type']).toBe('WebSite');

    const noscript = buildNoscriptHtml(resolveRouteSeo('/'));
    expect(noscript).toContain('<main');
    expect(noscript).toContain(`<h1>${HOME_TITLE.replaceAll('&', '&amp;')}</h1>`);
    expect(noscript).toContain('href="/engineering"');
    expect(noscript).toContain('href="https://github.com/kirat11X"');
  });
});
