import * as THREE from 'three';
import {
  createMarbleTextures,
  createOakWoodTexture,
  createPlasterBumpMap,
  createBeforeYellowStripeWallTexture,
  createBeforeOldMuralTexture,
  createVelourTextures,
  createBurlapTexture,
  createLinenTexture,
  createMirrorSheenTexture,
  createGlowSpriteTexture,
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

/**
 * Lightweight PBR material registry:
 * - Zero heavy MeshPhysicalMaterial clearcoat shaders
 * - Shared reusable textures & prop material palette (minimizes WebGL shader programs & VRAM!)
 */
export function createMaterials() {
  const marble = createMarbleTextures(3.6, 7.4);
  const oakMap = createOakWoodTexture(101);
  const plasterBump = createPlasterBumpMap();
  const velourTex = createVelourTextures(false);
  const velourTuftedTex = createVelourTextures(true);
  const burlapNeatMap = createBurlapTexture(true);
  const burlapMessyMap = createBurlapTexture(false);
  const linenMap = createLinenTexture(CURTAIN_COLOR);

  const wallBeforeCorridorTex = createBeforeYellowStripeWallTexture('corridor');
  const wallBeforeWindowTex = createBeforeYellowStripeWallTexture('window');
  const wallBeforeLoungeRightTex = createBeforeYellowStripeWallTexture('loungeRight');
  const wallOldMuralTex = createBeforeOldMuralTexture();

  const glowWarmTex = createGlowSpriteTexture('#ffe1a8', 'rgba(255,180,90,0)');
  const glowWhiteTex = createGlowSpriteTexture('#fffaf0', 'rgba(255,244,225,0)');

  const materials = {
    // Glossy white marble floor (MeshStandardMaterial with low roughness = glossy & super light!)
    marbleFloor: new THREE.MeshStandardMaterial({
      map: marble.map,
      roughness: 0.14,
      metalness: 0.08,
    }),

    marbleBacksplash: new THREE.MeshStandardMaterial({
      map: marble.map,
      roughness: 0.22,
      metalness: 0.04,
    }),

    // Matte plaster walls
    wallMilkBeige: new THREE.MeshStandardMaterial({
      color: new THREE.Color(WALL_BASE_COLOR),
      bumpMap: plasterBump,
      bumpScale: 0.008,
      roughness: 0.92,
    }),

    wallAccent: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#4F5D48'),
      bumpMap: plasterBump,
      bumpScale: 0.01,
      roughness: 0.93,
    }),

    wallBeforeCorridor: new THREE.MeshStandardMaterial({
      map: wallBeforeCorridorTex,
      bumpMap: plasterBump,
      bumpScale: 0.009,
      roughness: 0.9,
    }),

    wallBeforeWindow: new THREE.MeshStandardMaterial({
      map: wallBeforeWindowTex,
      bumpMap: plasterBump,
      bumpScale: 0.009,
      roughness: 0.9,
    }),

    wallBeforeLoungeRight: new THREE.MeshStandardMaterial({
      map: wallBeforeLoungeRightTex,
      bumpMap: plasterBump,
      bumpScale: 0.01,
      roughness: 0.92,
    }),

    wallBeforePlainWhite: new THREE.MeshStandardMaterial({
      color: '#efede7',
      bumpMap: plasterBump,
      bumpScale: 0.008,
      roughness: 0.92,
    }),

    wallOldMural: new THREE.MeshStandardMaterial({
      map: wallOldMuralTex,
      bumpMap: plasterBump,
      bumpScale: 0.01,
      roughness: 0.91,
    }),

    ceilingWhite: new THREE.MeshStandardMaterial({
      color: '#f6f4ef',
      roughness: 0.95,
    }),

    // Woods (all share 1 single 256x256 texture, tinted via color!)
    oakWood: new THREE.MeshStandardMaterial({
      map: oakMap,
      roughness: 0.54,
      metalness: 0.02,
    }),

    darkOakWood: new THREE.MeshStandardMaterial({
      map: oakMap,
      color: '#b89474',
      roughness: 0.58,
      metalness: 0.02,
    }),

    // Lightweight glossy corridor mirror (replaces expensive double-render Reflector!)
    mirrorGlass: new THREE.MeshStandardMaterial({
      map: createMirrorSheenTexture(),
      color: '#eef0f2',
      roughness: 0.04,
      metalness: 0.94,
    }),

    // Metals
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
      roughness: 0.08,
      metalness: 0.96,
    }),

    brushedSteel: new THREE.MeshStandardMaterial({
      color: '#cfd3d8',
      roughness: 0.28,
      metalness: 0.85,
    }),

    whiteCountertop: new THREE.MeshStandardMaterial({
      color: '#f6f5f1',
      roughness: 0.22,
      metalness: 0.02,
    }),

    matteWhiteCeramic: new THREE.MeshStandardMaterial({
      color: '#f3efe8',
      roughness: 0.78,
    }),

    glossyWhiteCeramic: new THREE.MeshStandardMaterial({
      color: '#faf8f4',
      roughness: 0.18,
    }),

    // Fabrics
    velour: new THREE.MeshStandardMaterial({
      map: velourTex.map,
      roughness: 0.88,
    }),

    velourTufted: new THREE.MeshStandardMaterial({
      map: velourTuftedTex.map,
      roughness: 0.86,
    }),

    burlapNeat: new THREE.MeshStandardMaterial({
      map: burlapNeatMap,
      roughness: 0.94,
    }),

    burlapMessy: new THREE.MeshStandardMaterial({
      map: burlapMessyMap,
      roughness: 0.96,
    }),

    linenCurtain: new THREE.MeshStandardMaterial({
      map: linenMap,
      roughness: 0.92,
      side: THREE.DoubleSide,
    }),

    barCurtainWoodTone: new THREE.MeshStandardMaterial({
      color: '#806142',
      map: linenMap,
      roughness: 0.9,
      side: THREE.DoubleSide,
    }),

    // Lightweight translucent glass & water bottles (MeshStandardMaterial instead of heavy Physical!)
    glassStorefront: new THREE.MeshStandardMaterial({
      color: '#dce8f0',
      transparent: true,
      opacity: 0.2,
      roughness: 0.08,
      metalness: 0.25,
      depthWrite: false,
    }),

    glassVitrine: new THREE.MeshStandardMaterial({
      color: '#d8eff2',
      transparent: true,
      opacity: 0.28,
      roughness: 0.1,
      metalness: 0.15,
      depthWrite: false,
    }),

    waterBottleBlue: new THREE.MeshStandardMaterial({
      color: '#3485d1',
      transparent: true,
      opacity: 0.68,
      roughness: 0.18,
    }),

    // Utilities & Shared Prop Palette (zero materials created in loops!)
    pipeBareWhite: new THREE.MeshStandardMaterial({ color: '#e5e7ea', roughness: 0.45 }),
    pipePaintedWall: new THREE.MeshStandardMaterial({ color: WALL_BASE_COLOR, roughness: 0.88 }),
    redStabilizer: new THREE.MeshStandardMaterial({ color: '#c92323', roughness: 0.34, metalness: 0.3 }),
    redGrinder: new THREE.MeshStandardMaterial({ color: '#c81d1d', roughness: 0.24, metalness: 0.32 }),
    greyBreakerBox: new THREE.MeshStandardMaterial({ color: '#c7c9cb', roughness: 0.48, metalness: 0.2 }),
    whiteCableBox: new THREE.MeshStandardMaterial({ color: '#f3f0e9', roughness: 0.65 }),
    darkInnerShadow: new THREE.MeshStandardMaterial({ color: '#241b13', roughness: 0.96 }),
    coffeeBeansDark: new THREE.MeshStandardMaterial({ color: '#3b2416', roughness: 0.72 }),

    // Shared prop accents
    propRed: new THREE.MeshStandardMaterial({ color: '#d4332a', roughness: 0.45 }),
    propYellow: new THREE.MeshStandardMaterial({ color: '#eebc24', roughness: 0.4 }),
    propOrange: new THREE.MeshStandardMaterial({ color: '#e86820', roughness: 0.45 }),
    propBlue: new THREE.MeshStandardMaterial({ color: '#2b6cb0', roughness: 0.55 }),
    propGreen: new THREE.MeshStandardMaterial({ color: '#2b8a3e', roughness: 0.45 }),
    propPastry: new THREE.MeshStandardMaterial({ color: '#e5d1ae', roughness: 0.68 }),
    propDarkGlass: new THREE.MeshStandardMaterial({ color: '#1b2233', roughness: 0.22 }),

    // Foliage & Botanicals
    leafGreen: new THREE.MeshStandardMaterial({ color: '#46613e', roughness: 0.65, side: THREE.DoubleSide }),
    leafDarkGreen: new THREE.MeshStandardMaterial({ color: '#2e4729', roughness: 0.6, side: THREE.DoubleSide }),
    driedGrass: new THREE.MeshStandardMaterial({ color: '#d4c4a8', roughness: 0.94 }),
    driedGrassLight: new THREE.MeshStandardMaterial({ color: '#e4d8c5', roughness: 0.96 }),

    // Emissive lights
    ledWarmStrip: new THREE.MeshBasicMaterial({ color: '#ffd996' }),
    neonWhite: new THREE.MeshBasicMaterial({ color: '#fffdf7' }),
    bulbWarm: new THREE.MeshBasicMaterial({ color: '#ffdfa3' }),

    // Ultra-light additive glow sprites (replaces expensive UnrealBloomPass!)
    glowWarmSprite: new THREE.SpriteMaterial({
      map: glowWarmTex,
      color: '#ffbe66',
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),

    glowWhiteSprite: new THREE.SpriteMaterial({
      map: glowWhiteTex,
      color: '#fff4e0',
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),

    // Exterior & Neighbor shop (shared!)
    sidewalk: new THREE.MeshStandardMaterial({ map: createSidewalkTexture(), roughness: 0.88 }),
    exteriorFacadeWall: new THREE.MeshStandardMaterial({ color: '#2d3138', roughness: 0.72, metalness: 0.25 }),
    neighborWall: new THREE.MeshStandardMaterial({ color: '#dedad2', roughness: 0.92 }),
    neighborShelfDark: new THREE.MeshStandardMaterial({ color: '#484542', roughness: 0.8 }),
    neighborItemA: new THREE.MeshStandardMaterial({ color: '#6b6762', roughness: 0.86 }),
    neighborItemB: new THREE.MeshStandardMaterial({ color: '#878078', roughness: 0.86 }),
  };

  return materials;
}
