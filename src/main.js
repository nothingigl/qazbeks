import './style.css';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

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

/**
 * Lightweight 100% Static Client-Side 3D Visualizer (Zero Backend / Zero DB):
 * - Direct WebGLRenderer (no heavy multi-pass EffectComposer / UnrealBloomPass VRAM buffers)
 * - Smart On-Demand Render Loop (0% CPU/GPU usage when idle, smooth 60fps while interacting!)
 * - Capped pixelRatio <= 1.25 & static 1024x1024 shadow map for 8GB RAM laptops & mobile devices
 */
function bootstrap() {
  const viewport = document.getElementById('viewport');
  const canvas = document.getElementById('scene-canvas');
  const hotspotsLayer = document.getElementById('hotspots-layer');
  const loadingOverlay = document.getElementById('loading-overlay');

  const state = {
    isAfter: true,
    isEvening: false,
    accentHex: '#4F5D48',
    archMode: 'open',
    selectedItemId: null,
  };

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'default',
    stencil: false,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
  renderer.setSize(viewport.clientWidth, viewport.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.96;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();

  // Generate compact RoomEnvironment once and immediately dispose temporary PMREM resources!
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new RoomEnvironment();
  const envTarget = pmrem.fromScene(envScene, 0.04);
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 0.34;
  envScene.dispose();
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(50, viewport.clientWidth / viewport.clientHeight, 0.08, 60);

  // ==================== BUILD ALL 5 ZONES & LIGHTING ====================
  const mats = createMaterials();
  const architecture = buildArchitecture(scene, mats);
  const facade = buildFacade(scene, mats);
  const windowZone = buildWindowZone(scene, mats);
  const barZone = buildBarZone(scene, mats);
  const corridorZone = buildCorridorZone(scene, mats);
  const loungeZone = buildLoungeZone(scene, mats);
  const lighting = buildLighting(scene, mats, architecture.ceilingGroup);

  // ==================== ON-DEMAND RENDER SCHEDULER ====================
  let rafId = null;
  let lastTime = performance.now();
  let idleFramesLeft = 0;

  const requestRender = (extraFrames = 6) => {
    idleFramesLeft = Math.max(idleFramesLeft, extraFrames);
    if (rafId === null) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(renderLoop);
    }
  };

  let ui = null;

  const cameraCtrl = createCameraController(
    camera,
    canvas,
    architecture.ceilingGroup,
    (walkEnabled) => {
      if (ui) ui.setWalkModeUI(walkEnabled);
      requestRender(8);
    },
    () => requestRender(6)
  );

  const handleSelectItem = (itemId, flyCamera = false) => {
    state.selectedItemId = itemId;
    interaction.setSelected(itemId);
    ui.showItemCard(itemId);

    if (flyCamera) {
      const item = REDESIGN_ITEMS.find((i) => i.id === itemId);
      if (item && item.cameraPos && item.cameraTarget) {
        cameraCtrl.flyTo(item.cameraPos, item.cameraTarget, null, 0.85);
      }
    }
    requestRender(4);
  };

  const interaction = createInteractionSystem(scene, camera, canvas, hotspotsLayer, handleSelectItem);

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

    scene.environmentIntensity = state.isEvening ? 0.16 : 0.34;
    renderer.toneMappingExposure = state.isEvening ? 0.98 : 0.94;
    renderer.shadowMap.needsUpdate = true;
    requestRender(4);
  };

  const handleResize = () => {
    const w = viewport.clientWidth;
    const h = viewport.clientHeight;
    if (w <= 0 || h <= 0) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    requestRender(4);
  };
  window.addEventListener('resize', handleResize);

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
      requestRender(3);
    },
    onArchChange(archMode) {
      state.archMode = archMode;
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
      requestRender(12);
    },
    onSelectItem(itemId, flyCamera) {
      handleSelectItem(itemId, flyCamera);
    },
    onCloseItemCard() {
      state.selectedItemId = null;
      interaction.setSelected(null);
      ui.hideItemCard();
      requestRender(2);
    },
    onToggleHotspots(visible) {
      interaction.setHotspotsVisible(visible);
      requestRender(2);
    },
    onToggleWalkMode(enabled) {
      cameraCtrl.setWalkMode(enabled);
      requestRender(6);
    },
    onResize: handleResize,
  });

  function renderLoop(now) {
    rafId = null;
    const dt = Math.min(Math.max((now - lastTime) / 1000, 0), 0.05);
    lastTime = now;

    const moving = cameraCtrl.update(dt);
    renderer.render(scene, camera);
    interaction.updateHotspots();

    if (moving) {
      idleFramesLeft = 4;
    } else if (idleFramesLeft > 0) {
      idleFramesLeft--;
    }

    if (moving || idleFramesLeft > 0) {
      rafId = requestAnimationFrame(renderLoop);
    }
  }

  // Initial sync & single crisp boot render
  syncSceneState();
  requestRender(4);

  requestAnimationFrame(() => {
    loadingOverlay.classList.add('is-done');
  });
}

bootstrap();
