import { describe, expect, it } from 'vitest';
import { selectFeaturedCreativeMix, sortedCreative } from './projects';

const topVideoSlugs = new Set(sortedCreative.filter((p) => p.category === 'video').slice(0, 10).map((p) => p.slug));
const uiuxSlugs = new Set(sortedCreative.filter((p) => p.category === 'ui-ux').map((p) => p.slug));
const deckSlugs = new Set(
  sortedCreative
    .filter((p) => p.category === 'graphic-design' && (p.tags[0] === 'PPT' || p.tags[0] === 'Brochure'))
    .map((p) => p.slug),
);
const photoSlugs = new Set(
  sortedCreative
    .filter((p) => p.category === 'graphic-design' && p.tags[0] === 'Graphic post')
    .map((p) => p.slug),
);
const printableSlugs = new Set(
  sortedCreative
    .filter((p) => p.category === 'graphic-design' && p.tags[0] === 'Graphic printable')
    .map((p) => p.slug),
);

describe('selectFeaturedCreativeMix', () => {
  it('draws 10 unique items balancing top videos, top photos, UI/UX, decks and printables', () => {
    for (let run = 0; run < 20; run++) {
      const sample = selectFeaturedCreativeMix(10);
      expect(sample).toHaveLength(10);
      expect(new Set(sample.map((p) => p.slug)).size).toBe(10);

      const videos = sample.filter((p) => p.category === 'video');
      const photos = sample.filter((p) => photoSlugs.has(p.slug));
      const uiux = sample.filter((p) => uiuxSlugs.has(p.slug));
      const decks = sample.filter((p) => deckSlugs.has(p.slug));
      const printables = sample.filter((p) => printableSlugs.has(p.slug));

      expect(videos.length).toBeGreaterThanOrEqual(2);
      expect(videos.length).toBeLessThanOrEqual(3);
      for (const video of videos) expect(topVideoSlugs.has(video.slug)).toBe(true);

      expect(photos.length).toBeGreaterThanOrEqual(2);
      expect(photos.length).toBeLessThanOrEqual(3);
      expect(uiux.length).toBeGreaterThanOrEqual(1);
      expect(decks.length).toBeGreaterThanOrEqual(1);
      expect(printables.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('produces varied draws across shuffles', () => {
    const first = selectFeaturedCreativeMix(10);
    const second = selectFeaturedCreativeMix(10, new Set(first.map((p) => p.slug)));
    const firstSlugs = new Set(first.map((p) => p.slug));
    const overlap = second.filter((p) => firstSlugs.has(p.slug));
    expect(overlap.length).toBeLessThan(10);
  });
});
