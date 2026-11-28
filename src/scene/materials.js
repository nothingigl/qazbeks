import * as THREE from 'three';
import {
  createMarbleTextures,
  createOakWoodTextures,
  createPlasterDetailMaps,
  createBeforeYellowStripeWallTexture,
  createBeforeOldMuralTexture,
  createVelourTextures,
  createBurlapTextures,
  createLinenTextures,
  createSidewalkTexture,
} from '../textures.js';
import { WALL_BASE_COLOR, CURTAIN_COLOR } from '../redesignData.js';

export function tagInteractive(object, redesignId) {
  object.traverse((child) => {
    if (child.isMesh) {
      child.userData.redesignId = redesignId;
    }
  });
  return object;
}

export function setShadows(object, cast = true, receive = true) {
  object.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
  return object;
}

export function createMaterials() {
  const marble = createMarbleTextures(3.6, 7.4);
  const marbleBacksplash = createMarbleTextures(2.2, 1.0);
  const oak = createOakWoodTextures(101, 'warm');
  const darkOak = createOakWoodTextures(202, 'dark');
  const lightOak = createOakWoodTextures(303, 'light');
  const plaster = createPlasterDetailMaps();
  const velourTex = createVelourTextures(false);
  const velourTuftedTex = createVelourTextures(true);
  const burlapNeatTex = createBurlapTextures(true);
  const burlapMessyTex = createBurlapTextures(false);
  const linenTex = createLinenTextures(CURTAIN_COLOR);

  const wallBeforeCorridorTex = createBeforeYellowStripeWallTexture('corridor');
  const wallBeforeWindowTex = createBeforeYellowStripeWallTexture('window');
  const wallBeforeLoungeRightTex = createBeforeYellowStripeWallTexture('loungeRight');
  const wallOldMuralTex = createBeforeOldMuralTexture();

  const materials = {
    marbleFloor: new THREE.MeshPhysicalMaterial({
      map: marble.map,
      roughnessMap: marble.roughnessMap,
      bumpMap: marble.bumpMap,
      bumpScale: 0.004,
      roughness: 0.14,
      metalness: 0.02,
      clearcoat: 0.85,
      clearcoatRoughness: 0.1,
      reflectivity: 0.9,
    }),

    marbleBacksplash: new THREE.MeshPhysicalMaterial({
      map: marbleBacksplash.map,
      roughness: 0.2,
      metalness: 0.02,
      clearcoat: 0.55,
    }),

    wallMilkBeige: new THREE.MeshStandardMaterial({
      color: new THREE.Color(WALL_BASE_COLOR),
      bumpMap: plaster.bumpMap,
      bumpScale: 0.009,
      roughnessMap: plaster.roughnessMap,
      roughness: 0.92,
      metalness: 0.0,
    }),

    wallAccent: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#4F5D48'),
      bumpMap: plaster.bumpMap,
      bumpScale: 0.011,
      roughnessMap: plaster.roughnessMap,
      roughness: 0.93,
      metalness: 0.0,
    }),

    wallBeforeCorridor: new THREE.MeshStandardMaterial({
      map: wallBeforeCorridorTex,
      bumpMap: plaster.bumpMap,
      bumpScale: 0.01,
      roughnessMap: plaster.roughnessMap,
      roughness: 0.9,
    }),

    wallBeforeWindow: new THREE.MeshStandardMaterial({
      map: wallBeforeWindowTex,
      bumpMap: plaster.bumpMap,
      bumpScale: 0.01,
      roughnessMap: plaster.roughnessMap,
      roughness: 0.9,
    }),

    wallBeforeLoungeRight: new THREE.MeshStandardMaterial({
      map: wallBeforeLoungeRightTex,
      bumpMap: plaster.bumpMap,
      bumpScale: 0.012,
      roughnessMap: plaster.roughnessMap,
      roughness: 0.92,
    }),

    wallBeforePlainWhite: new THREE.MeshStandardMaterial({
      color: '#efede7',
      bumpMap: plaster.bumpMap,
      bumpScale: 0.009,
      roughnessMap: plaster.roughnessMap,
      roughness: 0.92,
    }),

    wallOldMural: new THREE.MeshStandardMaterial({
      map: wallOldMuralTex,
      bumpMap: plaster.bumpMap,
      bumpScale: 0.011,
      roughnessMap: plaster.roughnessMap,
      roughness: 0.91,
    }),

    ceilingWhite: new THREE.MeshStandardMaterial({
      color: '#f6f4ef',
      roughness: 0.95,
      metalness: 0.0,
    }),

    oakWood: new THREE.MeshStandardMaterial({
      map: oak.map,
      bumpMap: oak.bumpMap,
      bumpScale: 0.008,
      roughnessMap: oak.roughnessMap,
      roughness: 0.52,
      metalness: 0.02,
    }),

    darkOakWood: new THREE.MeshStandardMaterial({
      map: darkOak.map,
      bumpMap: darkOak.bumpMap,
      bumpScale: 0.009,
      roughnessMap: darkOak.roughnessMap,
      roughness: 0.56,
      metalness: 0.02,
    }),

    lightOakWood: new THREE.MeshStandardMaterial({
      map: lightOak.map,
      bumpMap: lightOak.bumpMap,
      bumpScale: 0.007,
      roughnessMap: lightOak.roughnessMap,
      roughness: 0.5,
      metalness: 0.02,
    }),

    blackMetal: new THREE.MeshStandardMaterial({
      color: '#1e1d1c',
      roughness: 0.36,
      metalness: 0.78,
    }),

    darkStorefrontMetal: new THREE.MeshStandardMaterial({
      color: '#25292e',
      roughness: 0.34,
      metalness: 0.72,
    }),

    chrome: new THREE.MeshStandardMaterial({
      color: '#eceef1',
      roughness: 0.06,
      metalness: 0.98,
    }),

    brushedSteel: new THREE.MeshStandardMaterial({
      color: '#cfd3d8',
      roughness: 0.26,
      metalness: 0.88,
    }),

    brassAccent: new THREE.MeshStandardMaterial({
      color: '#c99b5d',
      roughness: 0.24,
      metalness: 0.9,
    }),

    whiteCountertop: new THREE.MeshPhysicalMaterial({
      color: '#f6f5f1',
      roughness: 0.2,
      metalness: 0.0,
      clearcoat: 0.45,
      clearcoatRoughness: 0.18,
    }),

    matteWhiteCeramic: new THREE.MeshStandardMaterial({
      color: '#f3efe8',
      roughness: 0.76,
      metalness: 0.0,
    }),

    glossyWhiteCeramic: new THREE.MeshStandardMaterial({
      color: '#faf8f4',
      roughness: 0.16,
      metalness: 0.0,
    }),

    velour: new THREE.MeshStandardMaterial({
      map: velourTex.map,
      bumpMap: velourTex.bumpMap,
      bumpScale: 0.012,
      roughness: 0.88,
      metalness: 0.0,
    }),

    velourTufted: new THREE.MeshStandardMaterial({
      map: velourTuftedTex.map,
      bumpMap: velourTuftedTex.bumpMap,
      bumpScale: 0.038,
      roughness: 0.86,
      metalness: 0.0,
    }),

    burlapNeat: new THREE.MeshStandardMaterial({
      map: burlapNeatTex.map,
      bumpMap: burlapNeatTex.bumpMap,
      bumpScale: 0.02,
      roughness: 0.94,
      metalness: 0.0,
    }),

    burlapMessy: new THREE.MeshStandardMaterial({
      map: burlapMessyTex.map,
      bumpMap: burlapMessyTex.bumpMap,
      bumpScale: 0.026,
      roughness: 0.96,
      metalness: 0.0,
    }),

    linenCurtain: new THREE.MeshStandardMaterial({
      map: linenTex.map,
      bumpMap: linenTex.bumpMap,
      bumpScale: 0.014,
      roughness: 0.92,
      metalness: 0.0,
      side: THREE.DoubleSide,
    }),

    barCurtainWoodTone: new THREE.MeshStandardMaterial({
      color: '#806142',
      bumpMap: linenTex.bumpMap,
      bumpScale: 0.012,
      roughness: 0.9,
      metalness: 0.0,
      side: THREE.DoubleSide,
    }),

    glassStorefront: new THREE.MeshPhysicalMaterial({
      color: '#e8f1f5',
      transparent: true,
      opacity: 0.2,
      roughness: 0.05,
      metalness: 0.05,
      reflectivity: 0.95,
      depthWrite: false,
    }),

    glassVitrine: new THREE.MeshPhysicalMaterial({
      color: '#dff2f5',
      transparent: true,
      opacity: 0.3,
      roughness: 0.06,
      metalness: 0.05,
      depthWrite: false,
    }),

    waterBottleBlue: new THREE.MeshPhysicalMaterial({
      color: '#3485d1',
      transparent: true,
      opacity: 0.65,
      roughness: 0.14,
      metalness: 0.0,
      clearcoat: 0.7,
    }),

    pipeBareWhite: new THREE.MeshStandardMaterial({
      color: '#e5e7ea',
      roughness: 0.42,
      metalness: 0.08,
    }),

    pipePaintedWall: new THREE.MeshStandardMaterial({
      color: WALL_BASE_COLOR,
      roughness: 0.88,
      metalness: 0.0,
    }),

    redStabilizer: new THREE.MeshStandardMaterial({
      color: '#c92323',
      roughness: 0.32,
      metalness: 0.35,
    }),

    redGrinder: new THREE.MeshStandardMaterial({
      color: '#c81d1d',
      roughness: 0.22,
      metalness: 0.35,
    }),

    greyBreakerBox: new THREE.MeshStandardMaterial({
      color: '#c7c9cb',
      roughness: 0.48,
      metalness: 0.25,
    }),

    whiteCableBox: new THREE.MeshStandardMaterial({
      color: '#f3f0e9',
      roughness: 0.65,
      metalness: 0.0,
    }),

    leafGreen: new THREE.MeshStandardMaterial({
      color: '#46613e',
      roughness: 0.62,
      metalness: 0.0,
      side: THREE.DoubleSide,
    }),

    leafDarkGreen: new THREE.MeshStandardMaterial({
      color: '#2e4729',
      roughness: 0.58,
      metalness: 0.0,
      side: THREE.DoubleSide,
    }),

    driedGrass: new THREE.MeshStandardMaterial({
      color: '#d4c4a8',
      roughness: 0.94,
      metalness: 0.0,
    }),

    ledWarmStrip: new THREE.MeshStandardMaterial({
      color: '#ffdfaa',
      emissive: new THREE.Color('#ffbe6b'),
      emissiveIntensity: 2.2,
      roughness: 0.2,
      toneMapped: false,
    }),

    neonWhite: new THREE.MeshStandardMaterial({
      color: '#fffef9',
      emissive: new THREE.Color('#fff5e8'),
      emissiveIntensity: 2.5,
      roughness: 0.15,
      toneMapped: false,
    }),

    bulbWarm: new THREE.MeshStandardMaterial({
      color: '#ffebd0',
      emissive: new THREE.Color('#ffbd63'),
      emissiveIntensity: 2.5,
      roughness: 0.1,
      toneMapped: false,
    }),

    sidewalk: new THREE.MeshStandardMaterial({
      map: createSidewalkTexture(),
      roughness: 0.88,
      metalness: 0.0,
    }),

    exteriorFacadeWall: new THREE.MeshStandardMaterial({
      color: '#2d3138',
      roughness: 0.72,
      metalness: 0.28,
    }),

    neighborWall: new THREE.MeshStandardMaterial({
      color: '#dedad2',
      roughness: 0.92,
    }),

    neighborShelfDark: new THREE.MeshStandardMaterial({
      color: '#484542',
      roughness: 0.8,
    }),
  };

  return materials;
}
