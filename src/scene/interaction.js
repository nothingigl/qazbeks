import * as THREE from 'three';
import { REDESIGN_ITEMS } from '../redesignData.js';

/**
 * Interactive Raycaster + 3D-to-2D Projected Hotspot Pins
 * Clicking any tagged redesign object in 3D or its hotspot pin opens the item detail card.
 */
export function createInteractionSystem(scene, camera, canvas, hotspotsLayer, onSelectItem) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const projVec = new THREE.Vector3();

  let downX = 0;
  let downY = 0;
  let selectedId = null;
  let hotspotsVisible = true;

  // Build projected hotspot DOM buttons
  const pinMap = new Map();
  hotspotsLayer.innerHTML = '';

  REDESIGN_ITEMS.forEach((item) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hotspot-pin';
    btn.dataset.id = item.id;
    btn.innerHTML = `<span class="hotspot-pin__dot"></span><span>${item.shortLabel}</span>`;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      onSelectItem(item.id, true);
    });
    hotspotsLayer.appendChild(btn);
    pinMap.set(item.id, {
      el: btn,
      anchor: new THREE.Vector3(...item.hotspot),
    });
  });

  const getPointerNDC = (event) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  };

  const pickRedesignId = (event) => {
    getPointerNDC(event);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(scene.children, true);
    for (let i = 0; i < hits.length; i++) {
      const obj = hits[i].object;
      if (!obj.visible) continue;
      // Verify all ancestors are visible
      let ancestor = obj.parent;
      let allVisible = true;
      while (ancestor) {
        if (!ancestor.visible) {
          allVisible = false;
          break;
        }
        ancestor = ancestor.parent;
      }
      if (!allVisible) continue;

      if (obj.userData && obj.userData.redesignId) {
        return obj.userData.redesignId;
      }
      // Stop on opaque structural blockers (like floor/bar) so we don't click through solid furniture
      if (obj.isMesh && obj.material && !obj.material.transparent) {
        return null;
      }
    }
    return null;
  };

  canvas.addEventListener('pointerdown', (e) => {
    downX = e.clientX;
    downY = e.clientY;
  });

  canvas.addEventListener('pointerup', (e) => {
    if (e.button !== 0) return;
    const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
    if (dist > 6) return; // user was orbiting/dragging, not clicking

    const hitId = pickRedesignId(e);
    if (hitId) {
      onSelectItem(hitId, false);
    }
  });

  // Lightweight throttled hover cursor check
  let lastHoverCheck = 0;
  canvas.addEventListener('pointermove', (e) => {
    const now = performance.now();
    if (now - lastHoverCheck < 55) return;
    lastHoverCheck = now;
    const hitId = pickRedesignId(e);
    canvas.classList.toggle('is-hovering', Boolean(hitId));
  });

  const setSelected = (id) => {
    selectedId = id;
    pinMap.forEach(({ el }, key) => {
      el.classList.toggle('is-selected', key === selectedId);
    });
  };

  const setHotspotsVisible = (visible) => {
    hotspotsVisible = visible;
    hotspotsLayer.classList.toggle('is-hidden', !visible);
  };

  const updateHotspots = () => {
    if (!hotspotsVisible) return;
    const rect = canvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;

    pinMap.forEach(({ el, anchor }) => {
      projVec.copy(anchor).project(camera);

      // Behind camera or outside viewport bounds
      if (projVec.z > 1 || projVec.x < -0.96 || projVec.x > 0.96 || projVec.y < -0.92 || projVec.y > 0.9) {
        el.style.display = 'none';
        return;
      }

      const x = (projVec.x * 0.5 + 0.5) * w;
      const y = (-projVec.y * 0.5 + 0.5) * h;

      const dist = camera.position.distanceTo(anchor);
      if (dist > 16.5) {
        el.style.display = 'none';
        return;
      }

      el.style.display = 'inline-flex';
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      const opacity = dist > 11 ? Math.max(0.35, 1 - (dist - 11) / 6) : 1;
      el.style.opacity = opacity.toFixed(2);
    });
  };

  return {
    setSelected,
    setHotspotsVisible,
    isHotspotsVisible: () => hotspotsVisible,
    updateHotspots,
  };
}
