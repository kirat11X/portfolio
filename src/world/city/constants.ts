// Shared numbers and colours for the city art. Everything is derived from the
// lead's layout (src/world/config/layout.ts) and design tokens; this file only
// adds the art-specific constants (layer heights, facade grid, materials).

import { Vector3 } from 'three';
import { neon, palette } from '@/styles/tokens';
import type { DistrictId } from '../config/layout';

/** Width of one facade bay and height of one storey, in world units. */
export const BAY_W = 1.1;
export const FLOOR_H = 0.9;
/** Window cells in the shared window texture. */
export const WIN_COLS = 16;
export const WIN_ROWS = 32;

/**
 * Ground layers. Generous gaps (plus polygon offset on the upper layers) keep
 * the stack free of z-fighting even from the far overview camera.
 */
export const Y = {
  ground: 0,
  avenue: 0.012,
  plaza: 0.026,
  marking: 0.04,
  inlay: 0.046,
  pad: 0.052,
  decal: 0.06,
  sidewalk: 0.12,
} as const;

/** Thickness of the island slab below y = 0. */
export const ISLAND_DEPTH = 1.5;

export const ACCENT: Record<DistrictId, string> = {
  hub: neon.white,
  engineering: neon.cyan,
  creative: neon.violet,
  about: neon.blue,
  gaming: neon.orange,
};

export const COLORS = {
  void: palette.void,
  fog: '#070915',
  ground: '#191e2e',
  sidewalk: '#222839',
  curb: '#353c55',
  asphalt: '#0e111a',
  marking: '#1b1f2c',
  facades: ['#121626', '#141829', '#161a2c', '#111423', '#181c2f', '#13172a'],
  roof: '#1a1e2f',
  parapet: '#232839',
  clutter: '#2a2f42',
  metal: '#161a27',
  darkMetal: '#0c0e16',
  obsidian: '#06070c',
  glass: '#0a1322',
  islandSide: '#161b2b',
  islandBottom: '#05060a',
  tree: '#0f2629',
} as const;

/**
 * Daytime facade paints (sRGB). Night facades are near-black blues; by day each
 * block gets a sunlit render / brick / painted-concrete colour, biased by the
 * nearest district so the quarters read apart: cool tones near Engineering,
 * warm near Creative, sandstone near About, playful near Gaming.
 */
export const DAY_FACADES: Record<DistrictId, string[]> = {
  hub: ['#d8cbb8', '#cbb698', '#aebdcc', '#d6ae92'],
  engineering: ['#5d8fae', '#73a69c', '#547f8c', '#9eb4c7', '#6c8ab5', '#c8c2b4'],
  creative: ['#cc6b52', '#d69c4e', '#c76b78', '#d98f6c', '#9e77a3', '#d9c2a7'],
  about: ['#cfb07e', '#bd8858', '#b58b68', '#d6c5a3', '#8ea378', '#c79362'],
  gaming: ['#d97248', '#8f78bf', '#db9f46', '#5fa896', '#cf748e', '#d6c6a9'],
};

/** Daytime trim / roof paints shared by every block. */
export const DAY_TRIM = {
  podiums: ['#c7beb0', '#9da6b2', '#b8ab99'],
  parapet: '#e3dacb',
  roof: '#8c8982',
  clutter: '#b8bec7',
  clutterTop: '#9ea5b0',
  tank: '#a67b56',
  metal: '#656d7a',
} as const;

/** Daytime ground, paving and dark backing-plate paints. */
export const DAY_GROUND = {
  island: '#9ea6b2',
  islandEdge: '#b8b2a6',
  islandSideTop: '#7b8494',
  islandSideBottom: '#454d5c',
  sidewalk: '#cfc6b6',
  curb: '#9c9589',
  parking: '#858d99',
  concourse: '#b8b3a8',
  darkPlate: '#181d2a',
} as const;

export type DistrictAccent = keyof typeof ACCENT;

/** Direction toward the moon (sky glow and the moonlight both use it). */
export const MOON_DIR = new Vector3(-0.42, 0.34, -0.84).normalize();

/** Complementary accents layered over each district's lead colour. */
export const EXTRA = {
  coral: '#ff7a6b',
  teal: '#2de2c8',
  amber: neon.amber,
  magenta: neon.magenta,
} as const;

export const SECONDARY: Record<DistrictId, string[]> = {
  hub: [neon.cyan, EXTRA.amber],
  engineering: [EXTRA.teal, EXTRA.amber],
  creative: [EXTRA.magenta, EXTRA.coral, EXTRA.amber],
  about: [EXTRA.amber, neon.violet],
  gaming: [EXTRA.magenta, EXTRA.amber],
};
