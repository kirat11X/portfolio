// The neon district (night, or sunlit day: lib/daylight.ts): everything static or ambient in the world.
// Rendered by World.tsx inside its Canvas (and by dev/city-preview.html).
// Gameplay owns the camera, vehicle, input and HUD; this owns the look.

import { useLayoutEffect, useRef } from 'react';
import { Environment, Lightformer } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import type { DirectionalLight } from 'three';
import { neon } from '@/styles/tokens';
import { ISLAND_CENTER } from '../config/layout';
import { useWorldStore } from '../state/worldStore';
import { MOON_DIR } from './constants';
import { CityClock } from './lib/cityClock';
import { LIGHTING, SUN_DIR, useDaylightUniform, useTimeOfDay } from './lib/daylight';
import { Sky } from './Sky';
import { StaticCity } from './StaticCity';
import { Signs } from './Signs';
import { Kinetics } from './Kinetics';
import { NeuralNet } from './NeuralNet';
import { EducationDisplay } from './EducationDisplay';
import { PdcSign } from './PdcSign';
import { Exhibits } from './Exhibits';
import { Portals } from './Portals';
import { Skyline } from './Skyline';
import { Ambient } from './Ambient';
import { SocialBadges } from './SocialBadges';
import { GamingZone } from './Gaming';

/** Baked once into a cube map: gives glossy asphalt and glass neon reflections. */
function NightEnvironment() {
  return (
    <Environment frames={1} resolution={128} environmentIntensity={0.45}>
      <color attach="background" args={['#05060c']} />
      <Lightformer form="rect" intensity={2.2} color={neon.cyan} position={[-30, 4, 0]} rotation-y={Math.PI / 2} scale={[14, 5, 1]} />
      <Lightformer form="rect" intensity={2.2} color={neon.violet} position={[30, 4, 0]} rotation-y={-Math.PI / 2} scale={[14, 5, 1]} />
      <Lightformer form="rect" intensity={1.6} color={neon.blue} position={[0, 4, -30]} scale={[14, 5, 1]} />
      <Lightformer form="rect" intensity={1.3} color={neon.orange} position={[0, 4, 30]} rotation-y={Math.PI} scale={[14, 5, 1]} />
      <Lightformer form="ring" intensity={0.9} color="#8fa6ff" position={[0, 40, 0]} rotation-x={Math.PI / 2} scale={18} />
      <Lightformer form="rect" intensity={0.5} color={neon.amber} position={[0, -3, 0]} rotation-x={-Math.PI / 2} scale={[60, 60, 1]} />
    </Environment>
  );
}

/** Daytime reflections: a bright sky dome, a warm sun panel and a pale ground bounce. */
function DayEnvironment() {
  return (
    <Environment frames={1} resolution={128} environmentIntensity={LIGHTING.day.envIntensity}>
      <color attach="background" args={['#9cbbe0']} />
      <Lightformer form="circle" intensity={6} color="#fff3dd" position={[SUN_DIR.x * 40, SUN_DIR.y * 40, SUN_DIR.z * 40]} scale={10} target={[0, 0, 0]} />
      <Lightformer form="ring" intensity={1.4} color="#dceaff" position={[0, 40, 0]} rotation-x={Math.PI / 2} scale={30} />
      <Lightformer form="rect" intensity={0.8} color="#cfe0f5" position={[-30, 6, 0]} rotation-y={Math.PI / 2} scale={[40, 10, 1]} />
      <Lightformer form="rect" intensity={0.8} color="#cfe0f5" position={[30, 6, 0]} rotation-y={-Math.PI / 2} scale={[40, 10, 1]} />
      <Lightformer form="rect" intensity={0.6} color="#b9a88f" position={[0, -3, 0]} rotation-x={-Math.PI / 2} scale={[60, 60, 1]} />
    </Environment>
  );
}

export function CityScene() {
  const quality = useWorldStore((s) => s.quality);
  const dpr = useThree((s) => s.viewport.dpr);
  const scene = useThree((s) => s.scene);
  const time = useTimeOfDay();
  useDaylightUniform(time);
  const day = time === 'day';
  const L = LIGHTING[time];
  const keyDir = day ? SUN_DIR : MOON_DIR;
  const points = quality !== 'low' ? L.points : 0;
  const shadowSize = quality === 'high' ? 2048 : 1024;
  const keyRef = useRef<DirectionalLight>(null);
  const shadowFrames = useRef(0);

  useLayoutEffect(() => {
    const light = keyRef.current;
    if (!light) return;
    light.target.position.set(ISLAND_CENTER.x, 0, ISLAND_CENTER.z);
    scene.add(light.target);
    light.target.updateMatrixWorld();
    return () => {
      scene.remove(light.target);
    };
  }, [scene]);

  useLayoutEffect(() => {
    const light = keyRef.current;
    if (!light) return;
    light.shadow.autoUpdate = false;
    if (light.shadow.map && (light.shadow.map.width !== shadowSize || light.shadow.map.height !== shadowSize)) {
      light.shadow.map.dispose();
      light.shadow.map = null;
    }
    if (day && quality !== 'low') {
      light.shadow.needsUpdate = true;
      shadowFrames.current = 2;
    } else {
      shadowFrames.current = 0;
    }
  }, [day, quality, shadowSize]);

  useFrame(() => {
    const light = keyRef.current;
    if (!light || shadowFrames.current <= 0) return;
    light.shadow.needsUpdate = true;
    shadowFrames.current--;
  }, -1);

  return (
    <>
      <color attach="background" args={[L.background]} />
      <fog attach="fog" args={[L.fog.color, L.fog.near, L.fog.far]} />
      <CityClock />
      <hemisphereLight args={[L.hemi.sky, L.hemi.ground, L.hemi.intensity]} />
      <directionalLight
        ref={keyRef}
        color={L.key.color}
        intensity={L.key.intensity}
        position={[ISLAND_CENTER.x + keyDir.x * 100, keyDir.y * 100, ISLAND_CENTER.z + keyDir.z * 100]}
        castShadow={day && quality !== 'low'}
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-camera-left={-84}
        shadow-camera-right={84}
        shadow-camera-top={76}
        shadow-camera-bottom={-76}
        shadow-camera-near={10}
        shadow-camera-far={220}
        shadow-bias={-0.0005}
        shadow-normalBias={0.04}
        shadow-radius={2.2}
      />
      {/* Always mounted: toggling lights changes the light count baked into every
          lit shader and would recompile them all on a quality change. Low just dims them. */}
      <pointLight color="#d8e8ff" intensity={30 * points} distance={24} decay={2} position={[0, 7.5, 2.5]} />
      <pointLight color={neon.cyan} intensity={60 * points} distance={22} decay={2} position={[-27, 2.6, 0]} />
      <pointLight color={neon.violet} intensity={60 * points} distance={22} decay={2} position={[27, 2.6, 0]} />
      {day ? <DayEnvironment key="day" /> : <NightEnvironment key="night" />}
      <Sky stars={quality === 'low' ? 350 : 700} time={time} />
      <Skyline count={quality === 'high' ? 150 : quality === 'medium' ? 110 : 70} />
      <StaticCity />
      <Signs />
      <Kinetics />
      <NeuralNet />
      <EducationDisplay />
      <PdcSign />
      <Exhibits />
      <Portals />
      <SocialBadges />
      <GamingZone />
      <Ambient quality={quality} dpr={dpr} day={day} />
    </>
  );
}
