import { useEffect, useMemo, useRef, useState, type FocusEvent, type KeyboardEvent, type TouchEvent } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Expand, Play, Shuffle, Sparkles, Volume2, VolumeX } from 'lucide-react';
import type { CreativeProject, MediaItem } from '@/types';
import { getCategory } from '@/data/categories';
import { cn } from '@/lib/cn';
import { useReducedMotion } from '@/lib/motion';
import { paths } from '@/lib/routes';
import { Button } from '@/components/ui/Button';
import { Tag } from '@/components/ui/Tag';
import { coverMedia, findPlayable } from './media';

function autoplayEmbedUrl(src: string): string {
  try {
    const url = new URL(src);
    const segments = url.pathname.split('/').filter(Boolean);
    const id = segments[segments.length - 1] ?? '';
    url.searchParams.set('autoplay', '1');
    url.searchParams.set('mute', '1');
    url.searchParams.set('loop', '1');
    if (id) url.searchParams.set('playlist', id);
    url.searchParams.set('playsinline', '1');
    url.searchParams.set('controls', '0');
    url.searchParams.set('rel', '0');
    url.searchParams.set('modestbranding', '1');
    url.searchParams.set('enablejsapi', '1');
    return url.toString();
  } catch {
    return src;
  }
}

function syncYoutubeMute(iframe: HTMLIFrameElement | null, isMuted: boolean) {
  iframe?.contentWindow?.postMessage(
    JSON.stringify({ event: 'command', func: isMuted ? 'mute' : 'unMute', args: [] }),
    '*',
  );
}

const AUTO_ADVANCE_MS = 5000;

interface FeaturedCarouselProps {
  items: CreativeProject[];
  onQuickView?: (project: CreativeProject) => void;
  onShuffle?: () => void;
  title?: string;
  showHeader?: boolean;
  className?: string;
}

/**
 * Steam-style spotlight carousel for browsing randomized creative picks
 * with flanking navigation arrows, edge peeks, a 2x2 detail/preview pane, and
 * clickable slide indicators.
 */
export function FeaturedCarousel({
  items,
  onQuickView,
  onShuffle,
  title = 'Featured & Recommended',
  showHeader = true,
  className,
}: FeaturedCarouselProps) {
  const [indexState, setIndexState] = useState(() => ({ ref: items, index: 0 }));
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);
  const reducedMotion = useReducedMotion();
  const touchStartX = useRef<number | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const count = items.length;
  const rawIndex = indexState.ref === items ? indexState.index : 0;
  const activeIndex = count > 0 ? ((rawIndex % count) + count) % count : 0;

  const setActiveIndex = (next: number | ((current: number) => number)) => {
    setIndexState((current) => {
      const base = current.ref === items ? current.index : 0;
      const value = typeof next === 'function' ? next(base) : next;
      return { ref: items, index: value };
    });
  };

  const prevProject = count > 1 ? items[(activeIndex - 1 + count) % count] : null;
  const activeProject = items[activeIndex];
  const nextProject = count > 1 ? items[(activeIndex + 1) % count] : null;

  const go = (delta: number) => {
    if (count <= 1) return;
    setActiveIndex((current) => (current + delta + count) % count);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      go(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      go(1);
    }
  };

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.changedTouches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const delta = (event.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) >= 44) {
      go(delta < 0 ? 1 : -1);
    }
  };

  const activeMedia = useMemo(() => {
    if (!activeProject) return null;
    const cover = coverMedia(activeProject);
    const playable = findPlayable(activeProject);
    const embedSrc = playable?.kind === 'embed' ? autoplayEmbedUrl(playable.src) : null;
    const galleryImages = (activeProject.gallery ?? []).filter((item): item is MediaItem => item.kind === 'image');
    const previewFrames = galleryImages.slice(0, 4);
    const formatLabel =
      activeProject.category === 'graphic-design' && activeProject.tags[0]
        ? activeProject.tags[0]
        : getCategory(activeProject.category).shortLabel;
    const portraitCover =
      (cover.width !== undefined && cover.height !== undefined && cover.height > cover.width) ||
      activeProject.aspect === 'portrait';
    return { cover, playable, embedSrc, previewFrames, formatLabel, portraitCover };
  }, [activeProject]);

  const activePlayableSrc = activeMedia?.playable?.src;

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = muted;
      void videoRef.current.play().catch(() => {});
    }
    syncYoutubeMute(iframeRef.current, muted);
  }, [muted, activePlayableSrc]);

  const toggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (videoRef.current) videoRef.current.muted = nextMuted;
    syncYoutubeMute(iframeRef.current, nextMuted);
  };

  useEffect(() => {
    if (count <= 1 || reducedMotion || paused) return;
    let timer = 0;
    const schedule = () => {
      window.clearTimeout(timer);
      if (document.visibilityState === 'hidden') return;
      timer = window.setTimeout(() => {
        setIndexState((current) => {
          const base = current.ref === items ? current.index : 0;
          return { ref: items, index: (base + 1) % count };
        });
      }, AUTO_ADVANCE_MS);
    };
    schedule();
    document.addEventListener('visibilitychange', schedule);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', schedule);
    };
  }, [activeIndex, count, items, paused, reducedMotion]);

  const handleFocusCapture = () => setPaused(true);
  const handleBlurCapture = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false);
  };

  if (!activeProject || !activeMedia) return null;

  const { cover, playable, embedSrc, previewFrames, formatLabel, portraitCover } = activeMedia;
  const rankLabel = String(activeIndex + 1).padStart(2, '0');
  const totalLabel = String(count).padStart(2, '0');

  return (
    <section
      aria-label={title}
      aria-roledescription="carousel"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={handleFocusCapture}
      onBlurCapture={handleBlurCapture}
      className={cn('relative outline-none', className)}
    >
      {showHeader && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.14em] text-cre">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {title}
            </span>
            <span className="font-mono text-xs text-fg-subtle">
              {rankLabel} / {totalLabel}
            </span>
          </div>
          {onShuffle && (
            <Button
              type="button"
              onClick={onShuffle}
              variant="ghost"
              tone="cre"
              size="sm"
              iconLeft={<Shuffle className="h-3.5 w-3.5" />}
            >
              Randomize picks
            </Button>
          )}
        </div>
      )}

      <div
        className="relative flex items-stretch gap-2 sm:gap-3"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {prevProject && (
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label={`Previous featured item: ${prevProject.title}`}
            className="hidden w-12 shrink-0 overflow-hidden rounded-panel border border-line bg-ink-900/60 opacity-45 blur-[1px] transition-opacity duration-200 hover:opacity-75 xl:block"
          >
            <img
              src={coverMedia(prevProject).src}
              alt=""
              aria-hidden="true"
              className="h-full w-full object-cover"
              loading="lazy"
            />
          </button>
        )}

        {count > 1 && (
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous featured item"
            className="glass z-20 hidden shrink-0 items-center justify-center self-center rounded-xl text-fg shadow-card transition-all duration-200 hover:border-cre/50 hover:text-cre sm:inline-flex sm:h-16 sm:w-10"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
        )}

        <div className="relative min-w-0 flex-1">
          {count > 1 && (
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous featured item"
              className="glass absolute left-2 top-24 z-20 inline-flex h-10 w-10 items-center justify-center rounded-xl text-fg shadow-card transition-all duration-200 hover:border-cre/50 hover:text-cre sm:hidden"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
          )}

          <div className="overflow-hidden rounded-panel border border-line-strong bg-ink-900/85 shadow-panel">
            <div className="grid lg:grid-cols-12">
              <div className="relative flex overflow-hidden bg-ink-950 lg:col-span-7">
                <div className="relative aspect-[16/10] w-full overflow-hidden sm:aspect-[16/9] lg:aspect-auto lg:min-h-[23rem]">
                  {playable?.kind === 'video' ? (
                    portraitCover ? (
                      <>
                        <img
                          src={cover.src}
                          alt=""
                          aria-hidden="true"
                          className="absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-2xl saturate-125"
                        />
                        <video
                          key={playable.src}
                          ref={videoRef}
                          src={playable.src}
                          poster={playable.poster ?? cover.src}
                          autoPlay
                          muted={muted}
                          loop
                          playsInline
                          preload="metadata"
                          aria-label={playable.alt || activeProject.title}
                          className="relative z-10 h-full w-full object-contain p-2 sm:p-4"
                        />
                      </>
                    ) : (
                      <video
                        key={playable.src}
                        ref={videoRef}
                        src={playable.src}
                        poster={playable.poster ?? cover.src}
                        autoPlay
                        muted={muted}
                        loop
                        playsInline
                        preload="metadata"
                        aria-label={playable.alt || activeProject.title}
                        className="h-full w-full object-cover"
                      />
                    )
                  ) : playable?.kind === 'embed' && embedSrc ? (
                    <iframe
                      key={embedSrc}
                      ref={iframeRef}
                      src={embedSrc}
                      title={playable.alt || activeProject.title}
                      onLoad={() => syncYoutubeMute(iframeRef.current, muted)}
                      allow="autoplay; fullscreen; picture-in-picture; encrypted-media; compute-pressure"
                      allowFullScreen
                      referrerPolicy="strict-origin-when-cross-origin"
                      className="h-full w-full border-0 bg-black"
                    />
                  ) : portraitCover ? (
                    <>
                      <img
                        src={cover.src}
                        alt=""
                        aria-hidden="true"
                        className="absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-2xl saturate-125"
                      />
                      <img
                        src={cover.src}
                        alt={cover.alt}
                        className="relative z-10 h-full w-full object-contain p-2 sm:p-4"
                      />
                    </>
                  ) : (
                    <img
                      src={cover.src}
                      alt={cover.alt}
                      className="h-full w-full object-cover transition-transform duration-500 ease-out-expo"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/70 via-black/25 to-transparent"
                  />
                  <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-wrap items-center gap-2 sm:left-4 sm:top-4">
                    <span className="glass inline-flex h-7 items-center gap-1.5 rounded-full px-3 font-mono text-[10.5px] uppercase tracking-[0.12em] text-fg">
                      {playable && <Play className="h-3 w-3 fill-current text-cre" aria-hidden="true" />}
                      {formatLabel}
                    </span>
                  </div>
                  {playable ? (
                    <button
                      type="button"
                      onClick={toggleMute}
                      aria-pressed={!muted}
                      aria-label={muted ? 'Unmute video' : 'Mute video'}
                      className="glass absolute bottom-3 right-3 z-20 inline-flex h-10 items-center gap-2 rounded-full px-4 text-xs font-medium text-fg transition-colors duration-200 hover:border-cre/50 hover:text-contrast sm:bottom-4 sm:right-4"
                    >
                      {muted ? (
                        <VolumeX className="h-3.5 w-3.5 text-cre" aria-hidden="true" />
                      ) : (
                        <Volume2 className="h-3.5 w-3.5 text-cre" aria-hidden="true" />
                      )}
                      {muted ? 'Unmute' : 'Mute'}
                    </button>
                  ) : (
                    onQuickView && (
                      <button
                        type="button"
                        onClick={() => onQuickView(activeProject)}
                        aria-label={`Quick view: ${activeProject.title}`}
                        aria-haspopup="dialog"
                        className="glass absolute bottom-3 right-3 z-10 inline-flex h-10 items-center gap-2 rounded-full px-4 text-xs font-medium text-fg transition-colors duration-200 hover:border-cre/50 hover:text-contrast sm:bottom-4 sm:right-4"
                      >
                        <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                        Quick view
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="flex flex-col justify-between gap-5 p-5 sm:p-6 lg:col-span-5">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-fg-subtle">
                    <span className="font-mono uppercase tracking-[0.12em] text-cre">{formatLabel}</span>
                    <span className="font-mono">
                      {[activeProject.client, activeProject.year].filter(Boolean).join(' · ') || 'Portfolio showcase'}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-xl font-semibold leading-snug text-fg sm:text-2xl">
                    {activeProject.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-fg-muted">{activeProject.tagline}</p>

                  {previewFrames.length >= 2 ? (
                    <div className="mt-4 grid grid-cols-2 gap-2" aria-label="Additional frames">
                      {previewFrames.map((frame, frameIdx) => (
                        <button
                          key={frame.src}
                          type="button"
                          onClick={() => onQuickView?.(activeProject)}
                          className="group/thumb relative aspect-[16/10] overflow-hidden rounded-lg border border-line bg-ink-950 text-left"
                        >
                          <img
                            src={frame.src}
                            alt={frame.alt}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover/thumb:scale-105"
                          />
                          <span className="sr-only">Preview frame {frameIdx + 1}</span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-4 rounded-xl border border-line bg-ink-950/60 p-3.5">
                      <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-fg-subtle">About this piece</p>
                      <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-fg-muted">{activeProject.summary}</p>
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-3 border-t border-line pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {activeProject.tags.slice(0, 3).map((tag) => (
                        <Tag key={tag} casing="plain">
                          {tag}
                        </Tag>
                      ))}
                    </div>
                    <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-cre">Pick #{activeIndex + 1}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Button
                      to={`${paths.creative}/${activeProject.slug}`}
                      variant="primary"
                      tone="cre"
                      size="sm"
                      iconRight={<ArrowRight className="h-3.5 w-3.5" />}
                    >
                      Open piece
                    </Button>
                    {onQuickView && (
                      <Button type="button" onClick={() => onQuickView(activeProject)} variant="secondary" tone="neutral" size="sm">
                        Quick view
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {count > 1 && (
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next featured item"
              className="glass absolute right-2 top-24 z-20 inline-flex h-10 w-10 items-center justify-center rounded-xl text-fg shadow-card transition-all duration-200 hover:border-cre/50 hover:text-cre sm:hidden"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
        </div>

        {count > 1 && (
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next featured item"
            className="glass z-20 hidden shrink-0 items-center justify-center self-center rounded-xl text-fg shadow-card transition-all duration-200 hover:border-cre/50 hover:text-cre sm:inline-flex sm:h-16 sm:w-10"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        )}

        {nextProject && (
          <button
            type="button"
            onClick={() => go(1)}
            aria-label={`Next featured item: ${nextProject.title}`}
            className="hidden w-12 shrink-0 overflow-hidden rounded-panel border border-line bg-ink-900/60 opacity-45 blur-[1px] transition-opacity duration-200 hover:opacity-75 xl:block"
          >
            <img
              src={coverMedia(nextProject).src}
              alt=""
              aria-hidden="true"
              className="h-full w-full object-cover"
              loading="lazy"
            />
          </button>
        )}
      </div>

      {count > 1 && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <div className="flex flex-wrap items-center justify-center gap-1.5" role="tablist" aria-label="Spotlight slides">
            {items.map((item, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={item.slug}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-label={`Slide ${idx + 1}: ${item.title}`}
                  onClick={() => setActiveIndex(idx)}
                  className={cn(
                    'h-2.5 rounded-full transition-all duration-200',
                    selected ? 'w-8 bg-cre' : 'w-4 bg-line-strong hover:bg-fg-subtle',
                  )}
                />
              );
            })}
          </div>
          {!showHeader && onShuffle && (
            <Button
              type="button"
              onClick={onShuffle}
              variant="ghost"
              tone="cre"
              size="sm"
              iconLeft={<Shuffle className="h-3.5 w-3.5" />}
              aria-label="Shuffle spotlight picks"
            >
              Shuffle
            </Button>
          )}
        </div>
      )}
    </section>
  );
}
