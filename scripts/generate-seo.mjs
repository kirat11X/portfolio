// Post-build SEO generator: reuses src/lib/seo.ts via Vite's SSR loader so
// dist/sitemap.xml and per-route static HTML <head> shells stay in sync with
// the app's single source of truth (zero new dependencies, zero visual change).
import fs from 'node:fs/promises';
import path from 'node:path';
import { createServer } from 'vite';

const DIST_DIR = path.resolve('dist');
const START_MARKER = '<!-- seo:start -->';
const END_MARKER = '<!-- seo:end -->';

function escapeXml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function replaceSeoBlock(template, headHtml) {
  const start = template.indexOf(START_MARKER);
  const end = template.indexOf(END_MARKER);
  if (start === -1 || end === -1 || end < start) {
    throw new Error(`Missing ${START_MARKER} ... ${END_MARKER} markers in dist/index.html`);
  }
  return `${template.slice(0, start + START_MARKER.length)}\n${headHtml}\n    ${template.slice(end)}`;
}

function buildSitemapXml(routes) {
  const urls = routes
    .map((route) => `  <url>\n    <loc>${escapeXml(route.canonical)}</loc>\n  </url>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

async function main() {
  const indexPath = path.join(DIST_DIR, 'index.html');
  const template = await fs.readFile(indexPath, 'utf8');

  const vite = await createServer({
    logLevel: 'silent',
    server: { middlewareMode: true },
    appType: 'custom',
  });

  let routes;
  let buildHeadTagsHtml;
  try {
    const seo = await vite.ssrLoadModule('/src/lib/seo.ts');
    routes = seo.getPublicRoutes();
    buildHeadTagsHtml = seo.buildHeadTagsHtml;
  } finally {
    await vite.close();
  }

  // Write per-route static HTML shells (head-only metadata; body/assets identical).
  // With vercel.json cleanUrls: true & trailingSlash: false, dist/resume.html serves /resume with 200 OK.
  for (const route of routes) {
    const html = replaceSeoBlock(template, buildHeadTagsHtml(route));
    const targetFile =
      route.path === '/' ? indexPath : path.join(DIST_DIR, `${route.path.replace(/^\/+/, '')}.html`);
    await fs.mkdir(path.dirname(targetFile), { recursive: true });
    await fs.writeFile(targetFile, html, 'utf8');
  }

  const sitemapPath = path.join(DIST_DIR, 'sitemap.xml');
  await fs.writeFile(sitemapPath, buildSitemapXml(routes), 'utf8');

  // Verify static crawlability & preview assets were copied into dist/.
  for (const required of ['robots.txt', 'og-image.png']) {
    await fs.access(path.join(DIST_DIR, required));
  }

  console.log(`[seo] Generated ${routes.length} HTML shells and dist/sitemap.xml`);
}

main().catch((error) => {
  console.error('[seo] Generation failed:', error);
  process.exitCode = 1;
});
