// Day / night lighting for the district. The art is authored for night (dark
// facades, HDR neon); day mode re-lights the same baked geometry instead of
// re-baking it: a sun + bright sky replace the moon, and every lit city
// material gets a shader "daylight lift" (driven by cityUniforms.uDay) that
// raises the dark night albedo to sunlit concrete / asphalt / glass.
//
// Which mode shows: `?time=day|night` (URL) > the in-world override (store) >
// the site theme (light theme = day, dark theme = night).

import { useEffect } from 'react';
import { create } from 'zustand';
import { Vector3, type Material } from 'three';
import { useResolvedTheme } from '@/lib/theme';
import { cityUniforms } from './cityUniforms';

export type TimeOfDay = 'day' | 'night';

interface DaylightState {
  /** Explicit choice made inside the world (null = follow the site theme). */
  override: TimeOfDay | null;
  setOverride: (override: TimeOfDay | null) => void;
}

export const useDaylightStore = create<DaylightState>((set) => ({
  override: null,
  setOverride: (override) => set({ override }),
}));

function readUrlTime(): TimeOfDay | null {
  if (typeof window === 'undefined') return null;
  const value = new URLSearchParams(window.location.search).get('time');
  return value === 'day' || value === 'night' ? value : null;
}
const URL_TIME = readUrlTime();

/** The district's current time of day. */
export function useTimeOfDay(): TimeOfDay {
  const theme = useResolvedTheme();
  const override = useDaylightStore((s) => s.override);
  return URL_TIME ?? override ?? (theme === 'light' ? 'day' : 'night');
}

/** Mirrors the time of day onto the shared shader uniform (mounted once, in CityScene). */
export function useDaylightUniform(time: TimeOfDay) {
  useEffect(() => {
    cityUniforms.uDay.value = time === 'day' ? 1 : 0;
  }, [time]);
}

/** Direction toward the sun: 3/4 architectural angle so light/shade sides and shadows read clearly. */
export const SUN_DIR = new Vector3(-0.62, 0.6, 0.51).normalize();

/** Everything that differs between the two lighting setups. */
export const LIGHTING = {
  night: {
    background: '#05060c',
    fog: { color: '#070915', near: 70, far: 210 },
    hemi: { sky: '#7488d0', ground: '#0d0e18', intensity: 0.75 },
    key: { color: '#a9b9ff', intensity: 0.55 },
    points: 1,
    envIntensity: 0.45,
    bloom: { threshold: 0.92, intensity: 1, mediumIntensity: 0.82 },
    vignette: { high: 0.62, medium: 0.52 },
    skyline: { base: '#0e1222', fog: '#070915' },
    sky: {
      zenith: '#03040a',
      horizon: '#0b0f26',
      band: '#1a1c45',
      bandGain: 0.55,
      nadir: '#040510',
      disc: '#dfe8ff',
    },
    islandGlow: 0.5,
    decalOpacity: 1,
  },
  day: {
    background: '#9ec2e8',
    fog: { color: '#cbe0f5', near: 175, far: 430 },
    hemi: { sky: '#b8d8ff', ground: '#9e866b', intensity: 0.95 },
    key: { color: '#fff0cf', intensity: 3.05 },
    points: 0.15,
    envIntensity: 0.85,
    bloom: { threshold: 1.25, intensity: 0.55, mediumIntensity: 0.45 },
    vignette: { high: 0.32, medium: 0.26 },
    skyline: { base: '#7b8da6', fog: '#cbe0f5' },
    sky: {
      zenith: '#2c6db8',
      horizon: '#c9e0f5',
      band: '#fff2db',
      bandGain: 0.24,
      nadir: '#98b3cf',
      disc: '#fff5dc',
    },
    islandGlow: 0,
    decalOpacity: 0.32,
  },
} as const;

export interface DaylightLift {
  /** Brightness of the lifted albedo (linear multiplier after the lift curve). */
  gain: number;
  /** 0 keeps the authored hue, 1 turns it fully grey. Night palettes are very blue. */
  desaturate: number;
  /** Warm tint applied to the lifted colour (sunlit concrete reads slightly warm). */
  tint?: [number, number, number];
}

const GLSL_LIFT = /* glsl */ `
  uniform float uDay;
  uniform vec3 uDayTint;
  uniform vec2 uDayLift; // gain, desaturate
  varying vec3 vDayPaint;
  // c: albedo after maps and vertex colour. base: albedo after maps only (before
  // the night vertex colour), used by painted vertices (GeometryBuilder.withPaint).
  vec3 kiratDaylight(vec3 c, vec3 base) {
    vec3 lifted = sqrt(max(c, vec3(0.0)));
    float l = dot(lifted, vec3(0.2126, 0.7152, 0.0722));
    lifted = mix(lifted, vec3(l), uDayLift.y) * uDayTint * uDayLift.x;
    float painted = step(1e-4, max(vDayPaint.r, max(vDayPaint.g, vDayPaint.b)));
    vec3 day = mix(lifted, base * vDayPaint, painted);
    return mix(c, day, uDay);
  }
`;

/**
 * Adds the daylight lift to a lit (or basic) material: the albedo after vertex
 * colours / maps is raised toward a sunlit value as uDay goes 0 → 1. Vertices
 * carrying a day paint (`aDay`, from GeometryBuilder.withPaint) use that colour
 * instead. Chains any existing onBeforeCompile and extends the program cache key.
 * The geometry must have an `aDay` attribute (every GeometryBuilder output does).
 */
export function withDaylight<T extends Material>(material: T, lift: DaylightLift): T {
  const previous = material.onBeforeCompile.bind(material);
  const previousKey = material.customProgramCacheKey.bind(material);
  const tint = lift.tint ?? [1.0, 0.97, 0.92];
  material.onBeforeCompile = (shader, renderer) => {
    previous(shader, renderer);
    shader.uniforms.uDay = cityUniforms.uDay;
    shader.uniforms.uDayTint = { value: tint };
    shader.uniforms.uDayLift = { value: [lift.gain, lift.desaturate] };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aDay;\nvarying vec3 vDayPaint;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvDayPaint = aDay;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${GLSL_LIFT}`)
      .replace(
        '#include <color_fragment>',
        'vec3 kiratBase = diffuseColor.rgb;\n#include <color_fragment>\ndiffuseColor.rgb = kiratDaylight( diffuseColor.rgb, kiratBase );',
      );
  };
  material.customProgramCacheKey = () => `${previousKey()}|daylight-v2`;
  return material;
}
