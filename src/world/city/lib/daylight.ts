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

/** Direction toward the sun: high in the south-west, so facades get clear light/shade sides. */
export const SUN_DIR = new Vector3(0.48, 0.74, 0.47).normalize();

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
    background: '#a9c6e8',
    fog: { color: '#c3d5ea', near: 120, far: 340 },
    hemi: { sky: '#cfe2ff', ground: '#7a705f', intensity: 0.85 },
    key: { color: '#fff0d6', intensity: 3.4 },
    points: 0.25,
    envIntensity: 0.9,
    bloom: { threshold: 1.25, intensity: 0.55, mediumIntensity: 0.45 },
    vignette: { high: 0.32, medium: 0.26 },
    skyline: { base: '#6d7c96', fog: '#c3d5ea' },
    sky: {
      zenith: '#3f7fd0',
      horizon: '#c4d8ee',
      band: '#f3efe6',
      bandGain: 0.18,
      nadir: '#9fb6cf',
      disc: '#fff6e2',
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
  vec3 kiratDaylight(vec3 c) {
    vec3 lifted = sqrt(max(c, vec3(0.0)));
    float l = dot(lifted, vec3(0.2126, 0.7152, 0.0722));
    lifted = mix(lifted, vec3(l), uDayLift.y) * uDayTint * uDayLift.x;
    return mix(c, lifted, uDay);
  }
`;

/**
 * Adds the daylight lift to a lit (or basic) material: the albedo after vertex
 * colours / maps is raised toward a sunlit value as uDay goes 0 → 1. Chains any
 * existing onBeforeCompile and extends the program cache key.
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
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${GLSL_LIFT}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = kiratDaylight( diffuseColor.rgb );');
  };
  material.customProgramCacheKey = () => `${previousKey()}|daylight`;
  return material;
}
