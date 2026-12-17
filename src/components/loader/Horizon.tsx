import { FLOOR, SKYLINE } from './scenery';

/**
 * Translucent neon horizon backdrop anchored beneath the wordmark: soft cyan/violet
 * aura, delicate silhouette skyline, glowing hairline horizon, and fading perspective
 * floor grid layered lightly over the blurred live 3D district.
 */
export function Horizon() {
  return (
    <div className="ldr-horizon" aria-hidden="true">
      <div className="ldr-glow" />
      <div className="ldr-glow ldr-glow--alt" />
      <div className="ldr-floor">
        <div className="ldr-floor-grid">
          <svg viewBox={`0 0 ${FLOOR.width} ${FLOOR.height}`} preserveAspectRatio="xMidYMin slice" focusable="false">
            <path className="ldr-floor-lines" d={FLOOR.spokes} vectorEffect="non-scaling-stroke" />
            <path className="ldr-floor-lines" d={FLOOR.rows} vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
      </div>
      <svg
        className="ldr-skyline"
        viewBox={`0 0 ${SKYLINE.width} ${SKYLINE.height}`}
        preserveAspectRatio="xMidYMax meet"
        focusable="false"
      >
        <path className="ldr-skyline-body" d={SKYLINE.body} />
        <path className="ldr-skyline-lit" d={SKYLINE.windows} />
        <path className="ldr-skyline-lit-alt" d={SKYLINE.windowsAlt} />
      </svg>
      <div className="ldr-horizon-line" />
    </div>
  );
}
