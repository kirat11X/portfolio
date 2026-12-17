import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { buildLattice, projectLattice, startVesselLoop, type VesselState } from './dotChamber';

interface DotChamberProps {
  vesselRef: RefObject<VesselState>;
  reducedMotion: boolean;
  halted: boolean;
}

const STEPS = 9;
const HEIGHT_STEPS = 12;
const SIZE = 50;
const HEIGHT = 64;
const DOT_SIZE = 1.35;
const ACTIVE_SCALE = 1.5;
const ACTIVE_OPACITY = 0.88;
const REST_OPACITY = 0.12;
const TILT_X = -35.264;
const TILT_Y = 45;

/**
 * Isometric 3D dot-lattice chamber drawn on a 2D canvas.
 * Rests with subtle rain drops and an edge scan; fills upward as the visitor holds to enter.
 */
export function DotChamber({ vesselRef, reducedMotion, halted }: DotChamberProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const lattice = useMemo(
    () => projectLattice(buildLattice(STEPS, HEIGHT_STEPS), SIZE, HEIGHT, TILT_X, TILT_Y, DOT_SIZE * ACTIVE_SCALE),
    [],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(lattice.halfWidth * 2 * dpr);
    canvas.height = Math.round(lattice.halfHeight * 2 * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, lattice.halfWidth * dpr, lattice.halfHeight * dpr);

    const styles = getComputedStyle(canvas);
    const inkColor = styles.color || '#e8ecef';
    const accentColor = halted ? '#ffb547' : styles.getPropertyValue('--ldr-accent').trim() || '#3ee0ff';

    return startVesselLoop(ctx, lattice, vesselRef.current, {
      activeOpacity: ACTIVE_OPACITY,
      activeScale: ACTIVE_SCALE,
      dotSize: DOT_SIZE,
      restOpacity: REST_OPACITY,
      inkColor,
      accentColor,
      reducedMotion,
      halted,
    });
  }, [lattice, vesselRef, reducedMotion, halted]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="block"
      style={{
        width: `${lattice.halfWidth * 2}px`,
        height: `${lattice.halfHeight * 2}px`,
      }}
    />
  );
}
