// Bakes the city blocks from CITY_PLAN into the facade / neon / metal buckets.

import { Vector3 } from 'three';
import { BAY_W, COLORS, DAY_TRIM, FLOOR_H, WIN_COLS, WIN_ROWS } from '../constants';
import { CITY_PLAN, type PlanBox } from '../buildingPlan';
import { rgb, trs, unitBox } from '../lib/GeometryBuilder';
import { cylinder, type Builders } from './builders';

const _a = new Vector3();
const _b = new Vector3();

const EPS = 1e-4;

function coveredSides(box: PlanBox, all: readonly PlanBox[]) {
  const skip = { ny: true, px: false, nx: false, pz: false, nz: false };
  for (const other of all) {
    if (other === box) continue;
    const coversY = other.y0 <= box.y0 + EPS && other.y1 >= box.y1 - EPS;
    if (!coversY) continue;
    if (other.z0 <= box.z0 + EPS && other.z1 >= box.z1 - EPS) {
      if (Math.abs(other.x0 - box.x1) < EPS) skip.px = true;
      if (Math.abs(other.x1 - box.x0) < EPS) skip.nx = true;
    }
    if (other.x0 <= box.x0 + EPS && other.x1 >= box.x1 - EPS) {
      if (Math.abs(other.z0 - box.z1) < EPS) skip.pz = true;
      if (Math.abs(other.z1 - box.z0) < EPS) skip.nz = true;
    }
  }
  return skip;
}

/** Subtract `[c0, c1]` intervals from `[s0, s1]`, returning remaining exposed spans. */
function subtractSpans(s0: number, s1: number, cuts: ReadonlyArray<[number, number]>): Array<[number, number]> {
  let spans: Array<[number, number]> = [[s0, s1]];
  for (const [c0, c1] of cuts) {
    spans = spans.flatMap(([a, b]) => {
      if (c1 <= a + EPS || c0 >= b - EPS) return [[a, b]];
      const next: Array<[number, number]> = [];
      if (a + EPS < c0) next.push([a, c0]);
      if (c1 + EPS < b) next.push([c1, b]);
      return next;
    });
  }
  return spans;
}

function parapet(b: Builders, box: PlanBox, all: readonly PlanBox[]): void {
  const c = rgb(COLORS.parapet);
  const t = 0.12;
  const h = 0.28;
  const y0 = box.y1;
  const y1 = box.y1 + h;
  const o = { color: c, skip: { ny: true } };
  // Skip any portion of a parapet strip covered by or flush with a taller tier's wall
  // so lower podiums/annexes never z-fight against upper facades.
  const tall = all.filter((other) => other !== box && other.y0 <= y0 + EPS && other.y1 > y0 + EPS);

  const emitX = (x0: number, x1: number, z0: number, z1: number) => {
    const cuts = tall.filter((u) => z1 > u.z0 - EPS && z0 < u.z1 + EPS).map((u): [number, number] => [u.x0, u.x1]);
    for (const [sx0, sx1] of subtractSpans(x0, x1, cuts)) b.facade.box(sx0, y0, z0, sx1, y1, z1, o);
  };
  const emitZ = (x0: number, x1: number, z0: number, z1: number) => {
    const cuts = tall.filter((u) => x1 > u.x0 - EPS && x0 < u.x1 + EPS).map((u): [number, number] => [u.z0, u.z1]);
    for (const [sz0, sz1] of subtractSpans(z0, z1, cuts)) b.facade.box(x0, y0, sz0, x1, y1, sz1, o);
  };

  emitX(box.x0, box.x1, box.z0, box.z0 + t);
  emitX(box.x0, box.x1, box.z1 - t, box.z1);
  emitZ(box.x0, box.x0 + t, box.z0 + t, box.z1 - t);
  emitZ(box.x1 - t, box.x1, box.z0 + t, box.z1 - t);
}

export function bakeBuildings(b: Builders): void {
  const roof = rgb(COLORS.roof);
  const dayRoof = rgb(DAY_TRIM.roof);
  const dayParapet = rgb(DAY_TRIM.parapet);
  const podiumSet = new Set<string>(DAY_TRIM.podiums);
  for (const box of CITY_PLAN.boxes) {
    // Ground podiums sharing the tower's colour read a shade deeper by day.
    const shade = box.y0 === 0 && box.y1 < 8 && !podiumSet.has(box.dayColor) ? 0.88 : 1;
    b.facade.withPaint(rgb(box.dayColor, shade), () => {
      b.facade.box(box.x0, box.y0, box.z0, box.x1, box.y1, box.z1, {
        color: rgb(box.color),
        top: roof,
        dayTop: dayRoof,
        skip: coveredSides(box, CITY_PLAN.boxes),
        windows: { gain: box.win, uOff: box.uOff, vOff: box.vOff, bayW: BAY_W, floorH: FLOOR_H, cols: WIN_COLS, rows: WIN_ROWS },
      });
    });
    b.facade.withPaint(dayParapet, () => parapet(b, box, CITY_PLAN.boxes));
  }

  const clutter = rgb(COLORS.clutter);
  const dark = rgb(COLORS.metal);
  const dayClutter = rgb(DAY_TRIM.clutter);
  const dayClutterTop = rgb(DAY_TRIM.clutterTop);
  const dayTank = rgb(DAY_TRIM.tank);
  const dayMetal = rgb(DAY_TRIM.metal);
  for (const item of CITY_PLAN.roofItems) {
    if (item.kind === 'ac' || item.kind === 'vent') {
      b.facade.withPaint(dayClutter, () =>
        b.facade.box(item.x - item.sx / 2, item.y, item.z - item.sz / 2, item.x + item.sx / 2, item.y + item.sy, item.z + item.sz / 2, {
          color: clutter,
          top: rgb('#30364b'),
          dayTop: dayClutterTop,
          skip: { ny: true },
        }),
      );
    } else if (item.kind === 'tank') {
      b.facade.withPaint(dayTank, () => {
        b.facade.addGeometry(cylinder(12), trs(item.x, item.y + 0.2 + item.sy / 2, item.z, 0, item.sx, item.sy, item.sx), clutter);
        b.facade.addGeometry(cylinder(12, 0.15, 1), trs(item.x, item.y + 0.2 + item.sy + 0.12, item.z, 0, item.sx, 0.24, item.sx), clutter);
      });
      b.facade.withPaint(dayMetal, () => b.facade.addGeometry(unitBox(), trs(item.x, item.y + 0.1, item.z, 0, item.sx * 1.4, 0.2, item.sx * 1.4), dark));
    } else {
      b.facade.withPaint(dayMetal, () => {
        b.facade.bar(_a.set(item.x, item.y, item.z), _b.set(item.x, item.y + item.sy, item.z), 0.07, dark);
        b.facade.bar(_a.set(item.x - 0.3, item.y + item.sy * 0.7, item.z), _b.set(item.x + 0.3, item.y + item.sy * 0.7, item.z), 0.04, dark);
      });
    }
  }
  b.beacons.push(...CITY_PLAN.beacons);

  for (const crown of CITY_PLAN.crowns) {
    const { x0, x1, z0, z1, y1 } = crown.box;
    const y = y1 + 0.3;
    const col = rgb(crown.color, 1.5);
    const t = 0.055;
    const e = 0.02;
    b.neon.bar(_a.set(x0 - e, y, z0 - e), _b.set(x1 + e, y, z0 - e), t, col);
    b.neon.bar(_a.set(x0 - e, y, z1 + e), _b.set(x1 + e, y, z1 + e), t, col);
    b.neon.bar(_a.set(x0 - e, y, z0 - e), _b.set(x0 - e, y, z1 + e), t, col);
    b.neon.bar(_a.set(x1 + e, y, z0 - e), _b.set(x1 + e, y, z1 + e), t, col);
    if (crown.corners) {
      const vc = rgb(crown.color, 1.05);
      for (const [cx, cz] of [
        [x0 - e, z0 - e],
        [x1 + e, z0 - e],
        [x0 - e, z1 + e],
        [x1 + e, z1 + e],
      ]) {
        b.neon.bar(_a.set(cx, y1 * 0.35, cz), _b.set(cx, y, cz), 0.045, vc);
      }
    }
  }

  // Billboard rails and posts (the letters themselves are Text components).
  b.metal.withPaint(dayMetal, () => {
    for (const board of CITY_PLAN.billboards) {
      const c = Math.cos(board.rotationY);
      const s = Math.sin(board.rotationY);
      const local = (lx: number, y: number, lz: number) => _a.set(board.x + lx * c + lz * s, y, board.z - lx * s + lz * c);
      const base = board.y - board.fontSize * 0.62;
      const roofY = board.y - 1.15;
      const half = board.width * 0.36;
      for (const lx of [-half, half]) {
        const from = local(lx, roofY, -0.08).clone();
        b.metal.bar(from, _b.copy(local(lx, base, -0.08)), 0.08, dark);
      }
      const left = local(-board.width / 2, base, -0.08).clone();
      b.metal.bar(left, _b.copy(local(board.width / 2, base, -0.08)), 0.09, dark);
    }
  });
}
