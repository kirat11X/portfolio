import type { MediaItem, Project } from '@/types';

const isPortraitImage = (item: MediaItem): boolean =>
  item.kind === 'image' && !item.placeholder && Boolean(item.width && item.height && item.height > item.width);

/**
 * Returns the 3 image items `[cover, gallery[0], gallery[1]]` for combined
 * three-poster portrait series so gallery tiles, hero stages, covers, and
 * 3D exhibits display all three posters side by side instead of one cover.
 */
export function triptychImages(
  project: Pick<Project, 'cover' | 'gallery'> & { medium?: string },
): MediaItem[] | undefined {
  if (project.medium && project.medium !== 'image') return undefined;
  const cover = project.cover;
  if (!cover || !isPortraitImage(cover)) return undefined;
  const gallery = project.gallery ?? [];
  if (gallery.length !== 2) return undefined;
  const extras = gallery.filter(isPortraitImage);
  if (extras.length !== 2) return undefined;
  return [cover, ...extras];
}
