// Isometric 3D dot-lattice geometry and projection for the loader's central
// chamber, matching the atrium template's 9 × 12 × 9 prism with falling rain
// drops, surface ripples, edge scan pulse, and rising liquid fill.

export interface LatticeDot {
  i: number;
  j: number;
  k: number;
  x: number;
  y: number;
  z: number;
  edges: number;
}

export interface ProjectedLattice {
  dots: LatticeDot[];
  points: ReadonlyArray<{ x: number; y: number }>;
  halfWidth: number;
  halfHeight: number;
}

export interface VesselState {
  fill: number;
  hover: number;
}

/** Builds a centered `steps × heightSteps × steps` 3D grid with normalized coordinates in [-1, 1]. */
export function buildLattice(steps: number, heightSteps: number): LatticeDot[] {
  const maxX = Math.max(1, Math.round(steps)) - 1;
  const maxY = Math.max(1, Math.round(heightSteps)) - 1;
  const halfX = maxX / 2;
  const halfY = maxY / 2;
  const norm = (idx: number, half: number) => (half === 0 ? 0 : (idx - half) / half);
  const atEdge = (idx: number, max: number) => idx === 0 || idx === max;

  const dots: LatticeDot[] = [];
  for (let i = 0; i <= maxX; i += 1) {
    for (let j = 0; j <= maxY; j += 1) {
      for (let k = 0; k <= maxX; k += 1) {
        const edges = [atEdge(i, maxX), atEdge(j, maxY), atEdge(k, maxX)].filter(Boolean).length;
        dots.push({
          i,
          j,
          k,
          x: norm(i, halfX),
          y: norm(j, halfY),
          z: norm(k, halfX),
          edges,
        });
      }
    }
  }
  return dots;
}

/** Projects the 3D lattice in isometric space and sorts back-to-front by depth. */
export function projectLattice(
  dots: readonly LatticeDot[],
  size: number,
  height: number,
  tiltXDeg: number,
  tiltYDeg: number,
  maxDotDiameter: number,
): ProjectedLattice {
  const rx = (tiltXDeg * Math.PI) / 180;
  const ry = (tiltYDeg * Math.PI) / 180;
  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const rxHalf = size / 2;
  const ryHalf = height / 2;

  const projected = dots.map((dot) => {
    const px = rxHalf * dot.x;
    const py = ryHalf * dot.y;
    const pz = rxHalf * dot.z;
    const x1 = px * cosY + pz * sinY;
    const z1 = pz * cosY - px * sinY;
    return {
      dot,
      depth: py * sinX + z1 * cosX,
      x: x1,
      y: py * cosX - z1 * sinX,
    };
  });

  projected.sort((a, b) => a.depth - b.depth);

  const pad = maxDotDiameter / 2;
  let maxHalfW = 0;
  let maxHalfH = 0;
  for (const item of projected) {
    maxHalfW = Math.max(maxHalfW, Math.abs(item.x) + pad);
    maxHalfH = Math.max(maxHalfH, Math.abs(item.y) + pad);
  }

  return {
    dots: projected.map((item) => item.dot),
    points: projected.map((item) => ({ x: item.x, y: item.y })),
    halfWidth: Math.ceil(maxHalfW),
    halfHeight: Math.ceil(maxHalfH),
  };
}

interface Drop {
  i: number;
  k: number;
  h: number;
  v: number;
}

interface Ripple {
  x: number;
  z: number;
  age: number;
}

export interface VesselRenderOptions {
  activeOpacity: number;
  activeScale: number;
  dotSize: number;
  restOpacity: number;
  inkColor: string;
  accentColor: string;
  reducedMotion: boolean;
  halted: boolean;
}

const APPEAR_SECONDS = 0.5;
const DROP_INTERVAL_REST = 0.9;
const DROP_INTERVAL_HOVER = 0.4;
const RIPPLE_SECONDS = 0.7;
const SCAN_ACTIVE = 1.1;
const SCAN_IDLE = 1.5;
const SCAN_WIDTH = 0.2;
const GRAVITY = 2.6;
const WAVE_AMPLITUDE = 0.025;

/**
 * Runs the interactive 2D-canvas vessel animation inside the projected dot lattice:
 * subtle edge scan + rain drops at rest, rising liquid surface + meniscus ripples when holding.
 */
export function startVesselLoop(
  ctx: CanvasRenderingContext2D,
  lattice: ProjectedLattice,
  vessel: VesselState,
  options: VesselRenderOptions,
): () => void {
  const { dots, points, halfWidth, halfHeight } = lattice;
  const heights = dots.map((dot) => (1 - dot.y) / 2);
  const maxJ = dots.reduce((acc, dot) => Math.max(acc, dot.j), 0);
  const maxI = dots.reduce((acc, dot) => Math.max(acc, dot.i), 0);
  const layerStep = 1 / Math.max(1, maxJ);

  const indexByCoord = new Map<string, number>();
  for (let idx = 0; idx < dots.length; idx += 1) {
    const dot = dots[idx];
    indexByCoord.set(`${dot.i},${dot.j},${dot.k}`, idx);
  }
  const lookup = (i: number, k: number, h: number) =>
    indexByCoord.get(`${i},${Math.round((1 - h) * maxJ)},${k}`);

  const opacities = new Float32Array(dots.length);
  const scales = new Float32Array(dots.length);
  const tints = new Float32Array(dots.length);
  const drops: Drop[] = [];
  const ripples: Ripple[] = [];
  const tau = Math.PI * 2;

  let hoverEase = 0;
  let elapsed = options.reducedMotion || options.halted ? APPEAR_SECONDS : 0;
  let idleMix = 1;
  let nextDropIn = 0.4;
  let lastTime = performance.now();
  let rafId = 0;

  const drawFrame = (now: number) => {
    const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;
    if (!options.reducedMotion && !options.halted) elapsed += dt;

    hoverEase += ((vessel.hover ? 1 : 0) - hoverEase) * Math.min(1, dt * 8);
    const appear = Math.min(1, elapsed / APPEAR_SECONDS);
    const fill = Math.min(1, Math.max(0, vessel.fill));
    const filling = fill > 0 && fill < 1;
    idleMix += ((fill === 0 ? 1 : 0) - idleMix) * Math.min(1, dt * 6);

    const scanCycle = SCAN_ACTIVE + SCAN_IDLE;
    const scanPhase = elapsed % scanCycle;
    const scanY = scanPhase < SCAN_ACTIVE ? -0.2 + (scanPhase / SCAN_ACTIVE) * 1.4 : -1;

    const surfaceAt = (x: number, z: number) =>
      filling ? fill + WAVE_AMPLITUDE * Math.sin(x * 2.6 + elapsed * 3.1) * Math.cos(z * 2.2 + elapsed * 2.3) : fill;

    if (!options.reducedMotion && !options.halted) {
      nextDropIn -= dt;
      if (nextDropIn <= 0 && fill < 0.95) {
        nextDropIn =
          (DROP_INTERVAL_REST + (DROP_INTERVAL_HOVER - DROP_INTERVAL_REST) * hoverEase) * (0.6 + Math.random() * 0.8);
        const randInterior = () => 1 + Math.floor(Math.random() * Math.max(1, maxI - 1));
        drops.push({ i: randInterior(), k: randInterior(), h: 1, v: 0 });
      }

      for (let idx = drops.length - 1; idx >= 0; idx -= 1) {
        const drop = drops[idx];
        drop.v += GRAVITY * dt;
        drop.h -= drop.v * dt;
        const x = (drop.i / Math.max(1, maxI)) * 2 - 1;
        const z = (drop.k / Math.max(1, maxI)) * 2 - 1;
        if (drop.h <= surfaceAt(x, z)) {
          ripples.push({ x, z, age: 0 });
          drops.splice(idx, 1);
        }
      }

      for (let idx = ripples.length - 1; idx >= 0; idx -= 1) {
        ripples[idx].age += dt;
        if (ripples[idx].age > RIPPLE_SECONDS) ripples.splice(idx, 1);
      }
    }

    for (let idx = 0; idx < dots.length; idx += 1) {
      const dot = dots[idx];
      const h = heights[idx];
      let alpha =
        (dot.edges >= 2 ? 0.3 + 0.7 * hoverEase : options.restOpacity * (1 + 2 * hoverEase)) * appear;
      let scale = dot.edges >= 2 ? 1 + 0.5 * hoverEase : 1;
      let accent = 0;

      if (dot.edges >= 2 && scanY > -1 && !options.halted) {
        const pulse = Math.exp(-(((h - scanY) / SCAN_WIDTH) ** 2)) * idleMix * appear;
        alpha += 0.75 * pulse;
        scale += 0.7 * pulse;
        accent = Math.max(accent, pulse * 0.45);
      }

      const surf = surfaceAt(dot.x, dot.z);
      const onMeniscus = Math.abs(h - surf) < layerStep / 2;

      if (fill > 0 && dot.edges >= 1 && h < surf) {
        alpha = Math.max(alpha, options.activeOpacity * 0.7);
        scale = Math.max(scale, options.activeScale * 0.85);
        accent = Math.max(accent, 0.55);
      }
      if (fill > 0 && onMeniscus) {
        alpha = Math.max(alpha, 1);
        scale = Math.max(scale, options.activeScale * 1.1);
        accent = 1;
      }

      if (onMeniscus || (fill === 0 && dot.j === maxJ)) {
        for (const ripple of ripples) {
          const dist = Math.hypot(dot.x - ripple.x, dot.z - ripple.z);
          const fade = 1 - ripple.age / RIPPLE_SECONDS;
          const wave = Math.exp(-((dist - ripple.age * 2.4) ** 2) * 18) * fade;
          alpha += 0.7 * wave;
          scale += 0.6 * wave;
          accent = Math.max(accent, wave * 0.85);
        }
      }

      opacities[idx] = Math.min(1, alpha);
      scales[idx] = scale;
      tints[idx] = accent;
    }

    for (const drop of drops) {
      const headIdx = lookup(drop.i, drop.k, drop.h);
      const tailIdx = lookup(drop.i, drop.k, drop.h + layerStep);
      if (headIdx !== undefined) {
        opacities[headIdx] = 1;
        scales[headIdx] = options.activeScale * 1.1;
        tints[headIdx] = 0.85;
      }
      if (tailIdx !== undefined) {
        opacities[tailIdx] = Math.max(opacities[tailIdx], 0.35);
      }
    }

    ctx.clearRect(-halfWidth, -halfHeight, halfWidth * 2, halfHeight * 2);

    // Draw base ink dots, then cyan-accented dots in two clean fillStyle passes.
    ctx.fillStyle = options.inkColor;
    for (let idx = 0; idx < points.length; idx += 1) {
      const alpha = opacities[idx];
      if (alpha < 0.004 || tints[idx] >= 0.5) continue;
      const point = points[idx];
      const radius = (options.dotSize * scales[idx]) / 2;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(point.x, point.y, radius, 0, tau);
      ctx.fill();
    }

    ctx.fillStyle = options.accentColor;
    for (let idx = 0; idx < points.length; idx += 1) {
      const alpha = opacities[idx];
      if (alpha < 0.004 || tints[idx] < 0.5) continue;
      const point = points[idx];
      const radius = (options.dotSize * scales[idx]) / 2;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(point.x, point.y, radius, 0, tau);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    if (!options.reducedMotion && !options.halted) {
      rafId = requestAnimationFrame(drawFrame);
    }
  };

  rafId = requestAnimationFrame(drawFrame);
  return () => cancelAnimationFrame(rafId);
}
