// Exhibit panel faces: the project's generative cover art composited on a
// canvas with a legibility scrim and its labels (category, title, "view"
// hint, placeholder flag) drawn in the site's own typefaces. One texture —
// and one draw call — per panel, cached per exhibit with reference counting
// and disposed when the last user unmounts.

import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, SRGBColorSpace, type Texture } from 'three';
import { palette } from '@/styles/tokens';
import { artDataUrl } from '@/lib/generativeArt';
import { triptychImages } from '@/lib/media';
import { getCategory } from '@/data/categories';
import type { WorldExhibit } from '../config/exhibits';
import { CANVAS_FONTS, canvasFontsReady, setTracking } from './lib/canvasFonts';
import { safeText } from './lib/text';

interface Entry {
  texture: CanvasTexture;
  refs: number;
}

const cache = new Map<string, Entry>();
export const ART_PX = { w: 1024, h: 640 } as const;
const M = 52; // margin in px

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width <= maxWidth || !line) line = next;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawLabels(ctx: CanvasRenderingContext2D, exhibit: WorldExhibit, accent: string): void {
  const { w, h } = ART_PX;
  const project = exhibit.project;
  ctx.textBaseline = 'alphabetic';
  // Category, top left.
  ctx.font = `500 26px ${CANVAS_FONTS.mono}`;
  setTracking(ctx, 4);
  ctx.fillStyle = accent;
  ctx.textAlign = 'left';
  ctx.fillText(safeText(getCategory(project.category).label.toUpperCase()), M, M + 18);
  if (project.placeholder) {
    ctx.textAlign = 'right';
    ctx.fillStyle = palette.signal;
    ctx.font = `500 22px ${CANVAS_FONTS.mono}`;
    ctx.fillText('PLACEHOLDER', w - M, M + 16);
  }
  // Title, bottom left, at most two lines.
  setTracking(ctx, 0);
  ctx.textAlign = 'left';
  const title = safeText(project.title);
  const maxWidth = w - 2 * M;
  let size = 70;
  let lines: string[] = [];
  for (; size >= 46; size -= 4) {
    ctx.font = `600 ${size}px ${CANVAS_FONTS.body}`;
    lines = wrap(ctx, title, maxWidth);
    if (lines.length <= 2) break;
  }
  if (lines.length > 2) {
    lines = lines.slice(0, 2);
    let last = lines[1];
    while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) last = last.slice(0, -1);
    lines[1] = `${last.trimEnd()}…`;
  }
  ctx.fillStyle = palette.fg;
  const lineH = size * 1.12;
  const baseY = h - M - 56;
  lines.forEach((line, i) => ctx.fillText(line, M, baseY - (lines.length - 1 - i) * lineH));
  // "View" hint.
  ctx.font = `500 22px ${CANVAS_FONTS.mono}`;
  setTracking(ctx, 5);
  ctx.fillStyle = 'rgba(242,244,248,0.78)';
  ctx.fillText('VIEW PROJECT  ›', M, h - M + 4);
  setTracking(ctx, 0);
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
): void {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) {
    ctx.drawImage(img, dx, dy, dw, dh);
    return;
  }
  const scale = Math.max(dw / iw, dh / ih);
  const sw = dw / scale;
  const sh = dh / scale;
  const sx = (iw - sw) / 2;
  const sy = (ih - sh) / 2;
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

function loadCanvasImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function compose(texture: CanvasTexture, exhibit: WorldExhibit, accent: string, images: HTMLImageElement[]): void {
  const canvas = texture.image as HTMLCanvasElement;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { w, h } = ART_PX;
  ctx.fillStyle = palette.ink900;
  ctx.fillRect(0, 0, w, h);
  if (images.length > 0) {
    try {
      if (images.length > 1) {
        const padX = 28;
        const gap = 14;
        const slotW = (w - padX * 2 - gap * (images.length - 1)) / images.length;
        const slotH = Math.min(h - 90, slotW * 1.25);
        const y = (h - slotH) / 2 - 22;
        images.forEach((img, i) => {
          drawImageCover(ctx, img, padX + i * (slotW + gap), y, slotW, slotH);
        });
      } else {
        drawImageCover(ctx, images[0], 0, 0, w, h);
      }
      ctx.getImageData(0, 0, 1, 1); // throws if drawing the SVG tainted the canvas
    } catch {
      // Tainted (very old engines): start over without the artwork.
      const fresh = document.createElement('canvas');
      fresh.width = w;
      fresh.height = h;
      texture.image = fresh;
      compose(texture, exhibit, accent, []);
      return;
    }
  }
  const bottom = ctx.createLinearGradient(0, h * 0.38, 0, h);
  bottom.addColorStop(0, 'rgba(4,5,10,0)');
  bottom.addColorStop(0.5, 'rgba(4,5,10,0.74)');
  bottom.addColorStop(1, 'rgba(4,5,10,0.94)');
  ctx.fillStyle = bottom;
  ctx.fillRect(0, 0, w, h);
  const top = ctx.createLinearGradient(0, 0, 0, h * 0.24);
  top.addColorStop(0, 'rgba(4,5,10,0.72)');
  top.addColorStop(1, 'rgba(4,5,10,0)');
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, w, h);
  drawLabels(ctx, exhibit, accent);
  texture.needsUpdate = true;
}

export function acquireExhibitFace(exhibit: WorldExhibit, accent: string): Texture {
  let entry = cache.get(exhibit.id);
  if (!entry) {
    const canvas = document.createElement('canvas');
    canvas.width = ART_PX.w;
    canvas.height = ART_PX.h;
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.magFilter = LinearFilter;
    texture.anisotropy = 4;
    const created: Entry = { texture, refs: 0 };
    entry = created;
    cache.set(exhibit.id, created);
    compose(texture, exhibit, accent, []);
    const { project } = exhibit;
    const triptych = project.discipline === 'creative' ? triptychImages(project) : undefined;
    const sources: string[] = triptych
      ? triptych.map((item) => item.src)
      : [
          project.slug === 'profitlens-amex-challenge'
            ? '/world/profitlens-3d.jpg'
            : project.slug === 'libreshare-p2p-transfer'
              ? '/world/libreshare-3d.png'
              : (project.cover?.kind === 'image' && !project.cover.placeholder
                  ? project.cover.src
                  : project.cover?.kind === 'video' && project.cover.poster && !project.cover.placeholder
                    ? project.cover.poster
                    : null) ?? artDataUrl({ seed: project.slug, category: project.category }),
        ];
    const loaded = Promise.all(sources.map(loadCanvasImage));
    Promise.all([loaded, canvasFontsReady()]).then(([images]) => {
      if (cache.get(exhibit.id) === created) {
        const valid = images.filter((img): img is HTMLImageElement => img !== null);
        compose(texture, exhibit, accent, valid);
      }
    });
  }
  entry.refs++;
  return entry.texture;
}

export function releaseExhibitFace(id: string): void {
  const entry = cache.get(id);
  if (!entry) return;
  entry.refs--;
  if (entry.refs <= 0) {
    entry.texture.dispose();
    cache.delete(id);
  }
}
