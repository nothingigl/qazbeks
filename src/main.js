import './style.css';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

import { REDESIGN_ITEMS } from './redesignData.js';
import { createMaterials } from './scene/materials.js';
import { buildArchitecture } from './scene/architecture.js';
import { buildFacade } from './scene/facade.js';
import { buildWindowZone } from './scene/windowZone.js';
import { buildBarZone } from './scene/barZone.js';
import { buildCorridorZone } from './scene/corridorZone.js';
import { buildLoungeZone } from './scene/loungeZone.js';
import { buildLighting } from './scene/lighting.js';
import { createCameraController } from './scene/cameraController.js';
import { createInteractionSystem } from './scene/interaction.js';
import { initUI } from './ui.js';

function bootstrap() {
  const viewport = document.getElementById('viewport');
  const canvas = document.getElementById('scene-canvas');
  const hotspotsLayer = document.getElementById('hotspots-layer');
  const loadingOverlay = document.getElementById('loading-overlay');

  // ==================== APPLICATION STATE ====================
  const state = {
    isAfter: true,
    isEvening: false,
    accentHex: '#4F5D48',
    archMode: 'open', // 'open' | 'curtain'
    selectedItemId: null,
  };

  // ==================== THREE.JS RENDERER & PBR ENVIRONMENT ====================
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(viewport.clientWidth, viewport.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();

  // RoomEnvironment PMREM for realistic chrome, stainless steel, glass, and marble clearcoat reflections
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(50, viewport.clientWidth / viewport.clientHeight, 0.08, 70);

  // ==================== POSTPROCESSING (SUBTLE BLOOM FOR NEON & LEDS) ====================
  const composer = new EffectComposer(renderer);
  const renderPass = new RenderPass(scene, camera);
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(viewport.clientWidth, viewport.clientHeight),
    0.22, // subtle tasteful bloom strength
    0.55, // soft radius
    0.92  // high luminance threshold so only neon/LED/bulbs bloom
  );
  const outputPass = new OutputPass();
  composer.addPass(renderPass);
  composer.addPass(bloomPass);
  composer.addPass(outputPass);

  // ==================== BUILD ALL 5 ZONES & LIGHTING ====================
  const mats = createMaterials();
  const architecture = buildArchitecture(scene, mats);
  const facade = buildFacade(scene, mats);
  const windowZone = buildWindowZone(scene, mats);
  const barZone = buildBarZone(scene, mats);
  const corridorZone = buildCorridorZone(scene, mats);
  const loungeZone = buildLoungeZone(scene, mats);
  const lighting = buildLighting(scene, mats, architecture.ceilingGroup);

  // ==================== CAMERA & INTERACTION ====================
  let ui = null;

  const cameraCtrl = createCameraController(camera, canvas, architecture.ceilingGroup, (walkEnabled) => {
    if (ui) ui.setWalkModeUI(walkEnabled);
  });

  const handleSelectItem = (itemId, flyCamera = false) => {
    state.selectedItemId = itemId;
    interaction.setSelected(itemId);
    ui.showItemCard(itemId);

    if (flyCamera) {
      const item = REDESIGN_ITEMS.find((i) => i.id === itemId);
      if (item && item.cameraPos && item.cameraTarget) {
        cameraCtrl.flyTo(item.cameraPos, item.cameraTarget, null, 0.9);
      }
    }
  };

  const interaction = createInteractionSystem(scene, camera, canvas, hotspotsLayer, handleSelectItem);

  // ==================== APPLY STATE TO 3D SCENE ====================
  const syncSceneState = () => {
    architecture.updateMode(state.isAfter);
    architecture.setAccentColor(state.accentHex);

    facade.updateMode(state.isAfter);
    facade.updateTime(state.isEvening, state.isAfter);

    windowZone.updateMode(state.isAfter);

    barZone.updateMode(state.isAfter);
    barZone.updateTime(state.isEvening, state.isAfter);

    corridorZone.updateMode(state.isAfter);
    corridorZone.updateArchMode(state.archMode);
    corridorZone.updateTime(state.isEvening);

    loungeZone.updateMode(state.isAfter);
    loungeZone.updateTime(state.isEvening, state.isAfter);

    lighting.updateTime(state.isEvening, state.isAfter);

    // Adjust PBR environment intensity, exposure, and Bloom strength for Day vs Evening mood
    scene.environmentIntensity = state.isEvening ? 0.16 : 0.34;
    renderer.toneMappingExposure = state.isEvening ? 0.95 : 0.9;
    bloomPass.strength = state.isEvening ? 0.28 : 0.08;
    bloomPass.threshold = state.isEvening ? 0.94 : 1.18;
    renderer.shadowMap.needsUpdate = true;
  };

  // ==================== RESIZE HANDLER ====================
  const handleResize = () => {
    const w = viewport.clientWidth;
    const h = viewport.clientHeight;
    if (w <= 0 || h <= 0) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    composer.setSize(w, h);
    bloomPass.setSize(w, h);
  };
  window.addEventListener('resize', handleResize);

  // ==================== WIRE UP SIDEBAR UI ====================
  ui = initUI(state, {
    onModeChange(isAfter) {
      state.isAfter = isAfter;
      syncSceneState();
      ui.syncHeaderStatus();
    },
    onTimeChange(isEvening) {
      state.isEvening = isEvening;
      syncSceneState();
      ui.syncHeaderStatus();
    },
    onAccentChange(hex) {
      state.accentHex = hex;
      architecture.setAccentColor(hex);
    },
    onArchChange(archMode) {
      state.archMode = archMode;
      // If user clicks arch option while viewing Before mode, smoothly switch to After so they see it immediately
      if (!state.isAfter) {
        state.isAfter = true;
      }
      syncSceneState();
      ui.syncHeaderStatus();
      ui.renderBudgetList();
      if (state.selectedItemId === 'arch-zone') {
        ui.showItemCard('arch-zone');
      }
    },
    onCameraPreset(camKey) {
      cameraCtrl.goToPreset(camKey);
    },
    onSelectItem(itemId, flyCamera) {
      handleSelectItem(itemId, flyCamera);
    },
    onCloseItemCard() {
      state.selectedItemId = null;
      interaction.setSelected(null);
      ui.hideItemCard();
    },
    onToggleHotspots(visible) {
      interaction.setHotspotsVisible(visible);
    },
    onToggleWalkMode(enabled) {
      cameraCtrl.setWalkMode(enabled);
    },
    onResize: handleResize,
  });

  // Initial sync
  syncSceneState();

  // Hide loading overlay once scene is initialized
  requestAnimationFrame(() => {
    loadingOverlay.classList.add('is-done');
  });

  // ==================== RENDER LOOP ====================
  let lastTime = performance.now();

  const animate = (now) => {
    requestAnimationFrame(animate);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    cameraCtrl.update(dt);
    composer.render();
    interaction.updateHotspots();
  };

  requestAnimationFrame(animate);
}

bootstrap();
