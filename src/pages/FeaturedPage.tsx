import { useCallback, useMemo, useState } from 'react';
import { ArrowRight, Shuffle } from 'lucide-react';
import type { CreativeProject, MediaItem } from '@/types';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { Lightbox } from '@/components/ui/Lightbox';
import { PageHeader } from '@/components/ui/PageHeader';
import { Tag } from '@/components/ui/Tag';
import { CreativeTile } from '@/components/creative/CreativeTile';
import { FeaturedCarousel } from '@/components/creative/FeaturedCarousel';
import { Masonry } from '@/components/creative/Masonry';
import { canQuickView, coverMedia, forViewer, tileRatio } from '@/components/creative/media';
import { FeaturedProject } from '@/components/gallery/FeaturedProject';
import { getFeatured, selectFeaturedCreativeMix } from '@/lib/projects';
import { paths } from '@/lib/routes';
import { usePageTitle } from '@/lib/usePageTitle';

const FEATURED_COUNT = 10;
const getSlug = (project: CreativeProject) => project.slug;
const spotlightEngineering = getFeatured('engineering', 1)[0];

export default function FeaturedPage() {
  usePageTitle('Featured');
  const [items, setItems] = useState<CreativeProject[]>(() => selectFeaturedCreativeMix(FEATURED_COUNT));
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  const reshuffle = useCallback(() => {
    setItems((current) => selectFeaturedCreativeMix(FEATURED_COUNT, new Set(current.map((p) => p.slug))));
  }, []);

  const previewable = useMemo(() => items.filter(canQuickView), [items]);
  const viewerItems = useMemo<MediaItem[]>(() => previewable.map((project) => forViewer(coverMedia(project))), [previewable]);

  const breakdown = useMemo(() => {
    const videos = items.filter((p) => p.category === 'video').length;
    const uiux = items.filter((p) => p.category === 'ui-ux').length;
    const graphicPosts = items.filter((p) => p.tags[0] === 'Graphic post').length;
    const brochurePpt = items.filter((p) => p.tags[0] === 'Brochure' || p.tags[0] === 'PPT').length;
    const printables = items.filter((p) => p.tags[0] === 'Graphic printable').length;
    return [
      { label: 'Videos', count: videos },
      { label: 'UI / UX', count: uiux },
      { label: 'Graphic Posts', count: graphicPosts },
      { label: 'Brochure & PPTs', count: brochurePpt },
      { label: 'Graphic Printables', count: printables },
    ].filter((bucket) => bucket.count > 0);
  }, [items]);

  const openQuickView = useCallback(
    (project: CreativeProject) => {
      const index = previewable.findIndex((candidate) => candidate.slug === project.slug);
      if (index !== -1) setViewerIndex(index);
    },
    [previewable],
  );
  const closeViewer = useCallback(() => setViewerIndex(null), []);

  return (
    <div className="relative isolate">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-(--nav-h) -z-10 h-[38rem] bg-[radial-gradient(50%_60%_at_70%_0%,rgb(var(--cre-rgb)/0.14),transparent_72%)]"
      />
      <Container>
        <PageHeader
          eyebrow="Featured"
          tone="cre"
          title="Selected showcase mix"
          lede={
            <p>
              Selected samples drawn dynamically from a wider portfolio—balancing top-viewed reels and aftermovies, top
              Instagram graphic posts, UI/UX concepts, brochure/PPT decks and graphic printables.
            </p>
          }
        />

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
          <div className="flex flex-wrap items-center gap-2" aria-label="Selection breakdown">
            <Tag tone="cre" casing="plain" size="md">
              {items.length} picks
            </Tag>
            {breakdown.map((bucket) => (
              <Tag key={bucket.label} tone="neutral" casing="plain" size="md">
                {bucket.label} · {bucket.count}
              </Tag>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Button type="button" onClick={reshuffle} variant="secondary" tone="cre" iconLeft={<Shuffle className="h-4 w-4" />}>
              Shuffle selection
            </Button>
            <Button to={paths.creative} variant="outline" tone="neutral" iconRight={<ArrowRight className="h-4 w-4" />}>
              All creative work
            </Button>
          </div>
        </div>

        <FeaturedCarousel
          items={items}
          onQuickView={openQuickView}
          onShuffle={reshuffle}
          className="mt-8"
        />

        <div className="mt-10 sm:mt-12">
          <Masonry
            items={items}
            getKey={getSlug}
            getRatio={tileRatio}
            label="Featured creative mix"
            renderItem={(project, index) => (
              <CreativeTile project={project} onQuickView={openQuickView} priority={index < 3} />
            )}
          />
        </div>

        {spotlightEngineering && (
          <section aria-labelledby="featured-eng-heading" className="mt-20 border-t border-line pb-24 pt-14 sm:pb-28 sm:pt-16">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow text-eng">Engineering</p>
                <h2 id="featured-eng-heading" className="mt-2 font-display text-display-sm font-semibold text-fg">
                  Engineering spotlight
                </h2>
              </div>
              <Button to={paths.engineering} variant="outline" tone="eng" iconRight={<ArrowRight className="h-4 w-4" />}>
                All engineering projects
              </Button>
            </div>
            <FeaturedProject project={spotlightEngineering} />
          </section>
        )}
        {!spotlightEngineering && <div className="pb-20" />}
      </Container>

      <Lightbox items={viewerItems} index={viewerIndex} onClose={closeViewer} onIndexChange={setViewerIndex} label="Quick view" />
    </div>
  );
}
