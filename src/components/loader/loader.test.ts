import { describe, expect, it } from 'vitest';
import { buildLattice, projectLattice } from './dotChamber';
import { deriveStages, letterState, mapLetters, percentOf, statusMessage, viewFor } from './model';

describe('dotChamber lattice', () => {
  it('builds a 9 × 12 × 9 prism lattice with 8 corners and symmetric coordinates', () => {
    const dots = buildLattice(9, 12);
    expect(dots).toHaveLength(9 * 12 * 9);
    const corners = dots.filter((d) => d.edges === 3);
    expect(corners).toHaveLength(8);
    for (const dot of dots) {
      expect(dot.x).toBeGreaterThanOrEqual(-1);
      expect(dot.x).toBeLessThanOrEqual(1);
      expect(dot.y).toBeGreaterThanOrEqual(-1);
      expect(dot.y).toBeLessThanOrEqual(1);
      expect(dot.z).toBeGreaterThanOrEqual(-1);
      expect(dot.z).toBeLessThanOrEqual(1);
    }
  });

  it('projects dots in isometric view sorted back-to-front with positive finite bounds', () => {
    const projected = projectLattice(buildLattice(9, 12), 70, 90, -35.264, 45, 2.25);
    expect(projected.dots).toHaveLength(972);
    expect(projected.points).toHaveLength(972);
    expect(projected.halfWidth).toBeGreaterThan(20);
    expect(projected.halfHeight).toBeGreaterThan(30);
    for (const pt of projected.points) {
      expect(Number.isFinite(pt.x)).toBe(true);
      expect(Number.isFinite(pt.y)).toBe(true);
      expect(Math.abs(pt.x)).toBeLessThanOrEqual(projected.halfWidth);
      expect(Math.abs(pt.y)).toBeLessThanOrEqual(projected.halfHeight);
    }
  });
});

describe('loader model helpers', () => {
  it('derives the expected view from status and slowness', () => {
    expect(viewFor('loading', false)).toBe('loading');
    expect(viewFor('loading', true)).toBe('slow');
    expect(viewFor('ready', true)).toBe('ready');
    expect(viewFor('error', false)).toBe('error');
    expect(viewFor('error', true)).toBe('error');
  });

  it('maps wordmark letters sequentially across stages and derives neon states', () => {
    const slots = mapLetters('KRITANSH UPPAL', 5);
    expect(slots).toHaveLength(14);
    expect(slots[8]).toEqual({ char: ' ', stages: [] });
    expect(slots[0].stages[0]).toBe(0);
    expect(slots[13].stages.at(-1)).toBe(4);

    const stages = deriveStages(
      { engine: 'done', fonts: 'done', world: 'active', shaders: 'pending', frame: 'pending' },
      { world: 0.4 },
      0.58,
      'loading',
    );
    expect(stages[0].fill).toBe(1);
    expect(stages[2].current).toBe(true);
    expect(letterState(slots[0], stages, false)).toBe('on');
    expect(letterState(slots[slots.length - 1], stages, false)).toBe('off');
    expect(letterState(slots[0], stages, true)).toBe('on');

    const errorStages = deriveStages(
      { engine: 'done', fonts: 'done', world: 'error', shaders: 'pending', frame: 'pending' },
      {},
      0.5,
      'error',
    );
    const worldSlot = slots.find((slot) => slot.stages.includes(2));
    expect(worldSlot).toBeDefined();
    if (worldSlot) expect(letterState(worldSlot, errorStages, true)).toBe('error');
  });

  it('clamps and floors percentOf so displayed percentage never exceeds real progress', () => {
    expect(percentOf(-0.2)).toBe(0);
    expect(percentOf(Number.NaN)).toBe(0);
    expect(percentOf(0.499)).toBe(49);
    expect(percentOf(0.999)).toBe(99);
    expect(percentOf(1)).toBe(100);
    expect(percentOf(1.5)).toBe(100);
  });

  it('produces clear accessible status messages without colliding with enter button copy', () => {
    const ready = statusMessage({
      view: 'ready',
      returning: false,
      stageLabel: 'Ready',
      stageNumber: 5,
      stageCount: 5,
      error: null,
    });
    expect(ready).not.toContain('Enter the district');
    expect(ready).toContain('ready to explore');

    const slow = statusMessage({
      view: 'slow',
      returning: false,
      stageLabel: 'Compiling shaders',
      stageNumber: 4,
      stageCount: 5,
      error: null,
    });
    expect(slow).toContain('Compiling shaders, step 4 of 5.');
    expect(slow).toContain('classic view');

    const failed = statusMessage({
      view: 'error',
      returning: false,
      stageLabel: 'Loading',
      stageNumber: 1,
      stageCount: 5,
      error: 'WebGL error',
    });
    expect(failed).toContain('WebGL error');
  });
});
