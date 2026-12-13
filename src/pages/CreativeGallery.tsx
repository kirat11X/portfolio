import { useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowRight, ChevronDown, ImageOff, Shuffle } from 'lucide-react';
import type { CreativeCategory, CreativeProject, MediaItem } from '@/types';
import { creativeCategories, getCategory } from '@/data/categories';
import { countByCategory, getProjects, selectFeaturedCreativeMix } from '@/lib/projects';
import { paths } from '@/lib/routes';
import { usePageTitle } from '@/lib/usePageTitle';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { FilterBar, type FilterOption } from '@/components/ui/FilterBar';
import { Lightbox } from '@/components/ui/Lightbox';
import { PageHeader } from '@/components/ui/PageHeader';
import { CreativeTile } from '@/components/creative/CreativeTile';
import { FeaturedCarousel } from '@/components/creative/FeaturedCarousel';
import { Masonry } from '@/components/creative/Masonry';
import { canQuickView, coverMedia, forViewer, isPlaceholder, tileRatio } from '@/components/creative/media';

type FormatFilter = 'graphic-post' | 'graphic-printable' | 'brochure' | 'ppt';
type Filter = 'all' | 'featured' | CreativeCategory | FormatFilter;
type PrintableCollection = 'all' | 'pecfest' | 'orientation' | 'convocation' | 'id-cards' | 'gtta-sports' | 'maps';

const FEATURED_MIX_SIZE = 10;
const projects = getProjects('creative');
const counts = countByCategory('creative');
const categoryIds = new Set<string>(creativeCategories.map((category) => category.id));

const FORMAT_FILTERS: Array<{ id: FormatFilter; label: string; tag: string; description: string }> = [
  { id: 'graphic-post', label: 'Graphic Posts', tag: 'Graphic post', description: 'Selected Instagram posters and social event campaigns.' },
  { id: 'graphic-printable', label: 'Graphic Printables', tag: 'Graphic printable', description: 'Printables' },
  { id: 'brochure', label: 'Brochure', tag: 'Brochure', description: 'Multi-page marketing, sponsorship, and conference brochures.' },
  { id: 'ppt', label: 'PPT', tag: 'PPT', description: 'Presentation and editorial slide decks.' },
];
const formatById = new Map(FORMAT_FILTERS.map((f) => [f.id, f]));
const tagCount = (tag: string) => projects.filter((p) => p.tags.includes(tag)).length;

const PRINTABLE_COLLECTIONS: Array<{ id: PrintableCollection; label: string; tag?: string }> = [
  { id: 'all', label: 'All Printables' },
  { id: 'pecfest', label: 'PECFEST', tag: 'PECFEST' },
  { id: 'orientation', label: 'Orientation', tag: 'Orientation' },
  { id: 'convocation', label: 'Convocation', tag: 'Convocation' },
  { id: 'id-cards', label: 'ID Cards', tag: 'ID card' },
  { id: 'gtta-sports', label: 'GTTA & Sports', tag: 'GTTA & Sports' },
  { id: 'maps', label: 'Campus Maps', tag: 'Campus map' },
];
const printableCollectionById = new Map(PRINTABLE_COLLECTIONS.map((c) => [c.id, c]));

function parseFilter(value: string | null): Filter {
  if (value === 'featured') return 'featured';
  if (value !== null && formatById.has(value as FormatFilter)) return value as FormatFilter;
  return value !== null && categoryIds.has(value) ? (value as CreativeCategory) : 'all';
}

function parseCollection(value: string | null): PrintableCollection {
  return value !== null && printableCollectionById.has(value as PrintableCollection)
    ? (value as PrintableCollection)
    : 'all';
}

const getSlug = (project: CreativeProject) => project.slug;

export default function CreativeGallery() {
  usePageTitle('Creative Studio');
  const [searchParams, setSearchParams] = useSearchParams();
  const active = parseFilter(searchParams.get('category'));
  const collection = parseCollection(searchParams.get('collection'));
  const activeFormat = formatById.get(active as FormatFilter) ?? null;
  const activeCollection = active === 'graphic-printable' ? (printableCollectionById.get(collection) ?? null) : null;
  const activeCategory = active === 'all' || active === 'featured' || activeFormat ? null : getCategory(active as CreativeCategory);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [featuredMix, setFeaturedMix] = useState<CreativeProject[]>(() => selectFeaturedCreativeMix(FEATURED_MIX_SIZE));

  const printableProjects = useMemo(() => projects.filter((p) => p.tags.includes('Graphic printable')), []);

  const visible = useMemo(() => {
    if (active === 'featured') return featuredMix;
    if (active === 'all') return projects;
    if (active === 'graphic-printable') {
      if (!activeCollection?.tag) return printableProjects;
      const tag = activeCollection.tag;
      return printableProjects.filter((p) => p.tags.includes(tag));
    }
    if (activeFormat) return projects.filter((p) => p.tags.includes(activeFormat.tag));
    return projects.filter((p) => p.category === active);
  }, [active, activeCollection, activeFormat, featuredMix, printableProjects]);

  const printableCounts = useMemo(
    () =>
      new Map(
        PRINTABLE_COLLECTIONS.map((item) => [
          item.id,
          item.tag ? printableProjects.filter((p) => p.tags.includes(item.tag!)).length : printableProjects.length,
        ]),
      ),
    [printableProjects],
  );

  // Quick view steps through the visible image and design entries, in gallery order.
  const previewable = useMemo(() => visible.filter(canQuickView), [visible]);
  const viewerItems = useMemo<MediaItem[]>(() => previewable.map((project) => forViewer(coverMedia(project))), [previewable]);

  const options = useMemo<FilterOption<Filter>[]>(
    () => [
      { id: 'featured', label: 'Featured', count: featuredMix.length },
      { id: 'all', label: 'All', count: projects.length },
      ...creativeCategories
        .filter((category) => category.id !== 'graphic-design' && (counts.has(category.id) || category.id === active))
        .map((category) => ({ id: category.id, label: category.shortLabel, count: counts.get(category.id) ?? 0 })),
      ...(active === 'graphic-design'
        ? [{ id: 'graphic-design' as const, label: 'Graphic & Print', count: counts.get('graphic-design') ?? 0 }]
        : []),
      ...FORMAT_FILTERS.filter((fmt) => tagCount(fmt.tag) > 0 || fmt.id === active).map((fmt) => ({
        id: fmt.id,
        label: fmt.label,
        count: tagCount(fmt.tag),
      })),
    ],
    [active, featuredMix.length],
  );

  const reshuffleFeatured = useCallback(() => {
    setFeaturedMix((current) => selectFeaturedCreativeMix(FEATURED_MIX_SIZE, new Set(current.map((p) => p.slug))));
  }, []);

  const setFilter = useCallback(
    (next: Filter) => {
      if (next === 'featured' && active !== 'featured') reshuffleFeatured();
      setSearchParams(
        (current) => {
          const params = new URLSearchParams(current);
          if (next === 'all') params.delete('category');
          else params.set('category', next);
          if (next !== 'graphic-printable') params.delete('collection');
          return params;
        },
        { replace: true, preventScrollReset: true },
      );
    },
    [active, reshuffleFeatured, setSearchParams],
  );

  const setCollection = useCallback(
    (next: PrintableCollection) => {
      setSearchParams(
        (current) => {
          const params = new URLSearchParams(current);
          params.set('category', 'graphic-printable');
          if (next === 'all') params.delete('collection');
          else params.set('collection', next);
          return params;
        },
        { replace: true, preventScrollReset: true },
      );
    },
    [setSearchParams],
  );

  const openQuickView = useCallback(
    (project: CreativeProject) => {
      const index = previewable.findIndex((candidate) => candidate.slug === project.slug);
      if (index !== -1) setViewerIndex(index);
    },
    [previewable],
  );
  const closeViewer = useCallback(() => setViewerIndex(null), []);

  const placeholderCount = projects.filter(isPlaceholder).length;

  return (
    <div className="relative isolate">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-(--nav-h) -z-10 h-[36rem] bg-[radial-gradient(50%_60%_at_80%_0%,rgb(var(--cre-rgb)/0.13),transparent_72%)]"
      />
      <Container>
        <PageHeader
          eyebrow="Creative"
          tone="cre"
          title="Reels, interfaces and print"
          lede={
            <>
              <p>
                Selected samples from a wider creative archive—aftermovies, Instagram reels, UI/UX concepts, graphic
                posts, printables (flexes, standees, campus maps, ID cards, newspaper print), brochures and PPT decks,
                with several more produced across campus fests and events.
              </p>
              {placeholderCount > 0 && (
                <p className="mt-3 text-base text-fg-subtle">
                  {placeholderCount === projects.length
                    ? 'The studio is still being curated. Every tile below is a labelled placeholder slot, showing abstract artwork until the original piece is added.'
                    : 'The studio is still being curated. Tiles marked “Placeholder” show abstract artwork until the original piece is added.'}
                </p>
              )}
            </>
          }
        />

        <div className="flex flex-col gap-3 border-t border-line pt-6">
          <FilterBar options={options} value={active} onChange={setFilter} label="Filter creative work by discipline" tone="cre" />
          <div className="flex shrink-0 items-center justify-end gap-3">
            {active === 'featured' && (
              <Button
                type="button"
                onClick={reshuffleFeatured}
                variant="ghost"
                tone="cre"
                size="sm"
                iconLeft={<Shuffle className="h-3.5 w-3.5" />}
              >
                Shuffle
              </Button>
            )}
            <p className="font-mono text-xs text-fg-subtle" aria-live="polite">
              Showing {visible.length} of {projects.length}
              {active === 'featured' && <span className="text-fg-muted"> · Featured mix</span>}
              {activeFormat && (
                <span className="text-fg-muted">
                  {' '}
                  · {activeFormat.label}
                  {activeCollection && activeCollection.id !== 'all' ? ` (${activeCollection.label})` : ''}
                </span>
              )}
              {activeCategory && <span className="text-fg-muted"> · {activeCategory.label}</span>}
            </p>
          </div>
        </div>
        {active === 'graphic-printable' && (
          <div className="mt-5 flex flex-col gap-3 rounded-card border border-line bg-ink-900/50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-fg-muted">{activeFormat?.description}</p>
            <div className="flex shrink-0 items-center gap-2.5">
              <label htmlFor="printable-collection-select" className="font-mono text-[11px] uppercase tracking-[0.12em] text-fg-subtle">
                Print series
              </label>
              <div className="relative">
                <select
                  id="printable-collection-select"
                  value={collection}
                  onChange={(event) => setCollection(parseCollection(event.target.value))}
                  aria-label="Filter printables by event series"
                  className="h-11 appearance-none rounded-full border border-line-strong bg-ink-950 pl-4 pr-10 text-sm font-medium text-fg transition-colors hover:border-cre/50 focus-visible:border-cre focus-visible:outline-none"
                >
                  {PRINTABLE_COLLECTIONS.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label} ({printableCounts.get(item.id) ?? 0})
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>
        )}
        {activeFormat && active !== 'graphic-printable' && <p className="mt-4 max-w-2xl text-sm text-fg-muted">{activeFormat.description}</p>}
        {activeCategory && <p className="mt-4 max-w-2xl text-sm text-fg-muted">{activeCategory.description}</p>}

        {active === 'featured' && visible.length > 0 && (
          <FeaturedCarousel
            items={visible}
            onQuickView={openQuickView}
            onShuffle={reshuffleFeatured}
            className="mt-8"
          />
        )}

        <div className="mt-8 sm:mt-10">
          {visible.length > 0 ? (
            <Masonry
              items={visible}
              getKey={getSlug}
              getRatio={tileRatio}
              label={activeCategory ? `${activeCategory.label} work` : activeFormat ? `${activeFormat.label} work` : 'Creative work'}
              renderItem={(project, index) => (
                <CreativeTile project={project} onQuickView={openQuickView} priority={index < 3} />
              )}
            />
          ) : (
            <EmptyState label={activeCategory?.label ?? activeFormat?.label} onReset={() => setFilter('all')} hasAny={projects.length > 0} />
          )}
        </div>

        {placeholderCount > 0 && (
        <aside
          aria-label="About this studio"
          className="mb-20 mt-16 flex flex-col gap-6 rounded-panel border border-line bg-ink-900/60 p-6 sm:mt-20 sm:p-8 lg:flex-row lg:items-center lg:justify-between"
        >
          <div className="max-w-2xl">
            <p className="eyebrow text-cre">Work in progress</p>
            <p className="mt-3 text-base leading-relaxed text-fg-muted">
              Original photographs, edits and designs are being selected and exported for the web. The engineering side
              is documented in full in the meantime.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button to={paths.engineering} variant="secondary" tone="neutral" iconRight={<ArrowRight className="h-4 w-4" />}>
              Engineering projects
            </Button>
            <Button to={paths.contact} variant="ghost" tone="cre">
              Get in touch
            </Button>
          </div>
        </aside>
        )}
        {placeholderCount === 0 && <div className="pb-20" />}
      </Container>

      <Lightbox items={viewerItems} index={viewerIndex} onClose={closeViewer} onIndexChange={setViewerIndex} label="Quick view" />
    </div>
  );
}

interface EmptyStateProps {
  label?: string;
  hasAny: boolean;
  onReset: () => void;
}

function EmptyState({ label, hasAny, onReset }: EmptyStateProps) {
  return (
    <div className="rounded-panel border border-dashed border-line-strong px-6 py-16 text-center sm:py-20">
      <ImageOff className="mx-auto h-8 w-8 text-cre" aria-hidden="true" />
      <h2 className="mt-5 text-lg font-semibold text-fg">{label ? `No ${label.toLowerCase()} work yet` : 'Nothing here yet'}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-fg-muted">
        {hasAny
          ? 'This discipline doesn’t have any entries yet. The rest of the studio is a click away.'
          : 'The studio is being curated. Check back soon.'}
      </p>
      {hasAny && (
        <Button onClick={onReset} variant="secondary" tone="cre" className="mt-6">
          Show all work
        </Button>
      )}
    </div>
  );
}
