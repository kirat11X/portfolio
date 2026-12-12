// Shared animation uniforms for every city shader. Written once per frame by
// <CityClock />; with reduced motion the clock freezes and uMotion is 0.
// uDay is 0 at night and 1 in day mode (lib/daylight.ts).
export const cityUniforms = {
  uTime: { value: 0 },
  uMotion: { value: 1 },
  uDay: { value: 0 },
};
