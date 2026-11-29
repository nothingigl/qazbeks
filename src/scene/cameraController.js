import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CAMERA_PRESETS } from '../redesignData.js';

/**
 * Lightweight Camera Controller with On-Demand Render Wakeup:
 * - Smooth OrbitControls with damping
 * - Animated transitions across 5 zone presets + clickable item focus
 * - First-Person Walk Mode (WASD / Arrow keys + drag-to-look + interior collision bounds)
 * - Calls onActivity() whenever movement starts so main loop sleeps at 0% CPU/GPU when idle!
 */
export function createCameraController(camera, domElement, ceilingGroup, onModeChange, onActivity) {
  const controls = new OrbitControls(camera, domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.rotateSpeed = 0.72;
  controls.zoomSpeed = 0.9;
  controls.panSpeed = 0.75;
  controls.minDistance = 0.45;
  controls.maxDistance = 15.5;
  controls.maxPolarAngle = Math.PI * 0.495;

  let anim = null;
  let activePreset = 'barWindow';
  let walkMode = false;

  const keys = new Set();
  let yaw = 0;
  let pitch = 0;
  let isDraggingWalk = false;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let walkBobTime = 0;
  const eyeHeight = 1.58;

  const prevPos = new THREE.Vector3();
  const prevQuat = new THREE.Quaternion();

  const wake = () => {
    if (onActivity) onActivity();
  };

  const setPresetImmediate = (presetKey) => {
    const p = CAMERA_PRESETS[presetKey];
    if (!p) return;
    activePreset = presetKey;
    camera.position.set(...p.position);
    controls.target.set(...p.target);
    controls.update();
    wake();
  };

  const flyTo = (posArr, targetArr, presetKey = null, duration = 0.85) => {
    if (walkMode) {
      setWalkMode(false);
    }
    if (presetKey) activePreset = presetKey;
    anim = {
      startPos: camera.position.clone(),
      endPos: new THREE.Vector3(...posArr),
      startTarget: controls.target.clone(),
      endTarget: new THREE.Vector3(...targetArr),
      elapsed: 0,
      duration,
    };
    wake();
  };

  const goToPreset = (presetKey) => {
    const p = CAMERA_PRESETS[presetKey];
    if (!p) return;
    flyTo(p.position, p.target, presetKey, 0.85);
  };

  const setWalkMode = (enabled) => {
    if (walkMode === enabled) return;
    walkMode = enabled;
    anim = null;
    controls.enabled = !walkMode;

    if (walkMode) {
      if (camera.position.y > 3.0 || Math.abs(camera.position.x) > 2.0 || camera.position.z < -3.6 || camera.position.z > 8.0) {
        camera.position.set(-1.32, eyeHeight, 3.6);
        yaw = 0;
        pitch = -0.04;
      } else {
        camera.position.y = eyeHeight;
        const euler = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ');
        yaw = euler.y;
        pitch = THREE.MathUtils.clamp(euler.x, -0.85, 0.75);
      }
      keys.clear();
    } else {
      const forward = new THREE.Vector3(0, 0, -2.0).applyQuaternion(camera.quaternion);
      controls.target.copy(camera.position).add(forward);
      controls.target.y = THREE.MathUtils.clamp(controls.target.y, 0.5, 2.3);
      controls.update();
    }

    wake();
    if (onModeChange) onModeChange(walkMode);
  };

  const onKeyDown = (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    const code = e.code;
    if (walkMode) {
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
        keys.add(code);
        e.preventDefault();
        wake();
      } else if (code === 'Escape') {
        setWalkMode(false);
      }
    }
  };

  const onKeyUp = (e) => {
    keys.delete(e.code);
  };

  const onPointerDown = (e) => {
    if (!walkMode || e.button !== 0) return;
    isDraggingWalk = true;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    wake();
  };

  const onPointerMove = (e) => {
    if (!walkMode || !isDraggingWalk) return;
    const dx = e.clientX - lastPointerX;
    const dy = e.clientY - lastPointerY;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;

    yaw -= dx * 0.0042;
    pitch = THREE.MathUtils.clamp(pitch - dy * 0.0038, -1.05, 0.95);
    wake();
  };

  const onPointerUp = () => {
    isDraggingWalk = false;
  };

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  domElement.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);

  let isUpdating = false;

  controls.addEventListener('start', () => {
    anim = null;
    wake();
  });
  controls.addEventListener('change', () => {
    if (!isUpdating) wake();
  });

  /**
   * Updates camera and returns true if another animation frame is still needed.
   */
  const update = (dt) => {
    prevPos.copy(camera.position);
    prevQuat.copy(camera.quaternion);
    let stillActive = false;

    if (walkMode) {
      const euler = new THREE.Euler(pitch, yaw, 0, 'YXZ');
      camera.quaternion.setFromEuler(euler);

      const moveZ =
        (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) -
        (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
      const moveX =
        (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) -
        (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);

      if (moveZ !== 0 || moveX !== 0) {
        stillActive = true;
        const speed = 2.15 * dt;
        const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)).normalize();
        const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)).normalize();

        const nextPos = camera.position
          .clone()
          .addScaledVector(forward, moveZ * speed)
          .addScaledVector(right, moveX * speed);

        nextPos.x = THREE.MathUtils.clamp(nextPos.x, -1.78, 1.55);
        nextPos.z = THREE.MathUtils.clamp(nextPos.z, -3.25, 8.2);

        if (camera.position.z <= 4.4 && nextPos.z > 4.05 && nextPos.x > -0.82) {
          nextPos.z = 4.05;
        }
        if (camera.position.z > 4.4 && nextPos.z < 4.75 && nextPos.x > -0.82) {
          nextPos.z = 4.75;
        }

        if (nextPos.x > -0.7 && nextPos.z > -1.35 && nextPos.z < 2.28) {
          if (camera.position.x <= -0.7) {
            nextPos.x = -0.7;
          } else if (camera.position.z >= 2.28) {
            nextPos.z = 2.28;
          } else if (camera.position.z <= -1.35) {
            nextPos.z = -1.35;
          }
        }

        camera.position.x = nextPos.x;
        camera.position.z = nextPos.z;

        walkBobTime += dt * 9.5;
        camera.position.y = eyeHeight + Math.sin(walkBobTime) * 0.02;
      } else {
        const dy = Math.abs(camera.position.y - eyeHeight);
        if (dy > 0.001) {
          camera.position.y = THREE.MathUtils.lerp(camera.position.y, eyeHeight, Math.min(1, dt * 8));
          stillActive = true;
        }
      }
      if (isDraggingWalk) stillActive = true;
    } else {
      if (anim) {
        stillActive = true;
        anim.elapsed += dt;
        const t = THREE.MathUtils.clamp(anim.elapsed / anim.duration, 0, 1);
        const ease = 1 - Math.pow(1 - t, 3);
        camera.position.lerpVectors(anim.startPos, anim.endPos, ease);
        controls.target.lerpVectors(anim.startTarget, anim.endTarget, ease);
        if (t >= 1) anim = null;
      }
      isUpdating = true;
      controls.update();
      isUpdating = false;
    }

    if (ceilingGroup) {
      ceilingGroup.visible = camera.position.y < 3.25;
    }

    const posDelta = prevPos.distanceToSquared(camera.position);
    const quatDelta = 1 - Math.abs(prevQuat.dot(camera.quaternion));
    return stillActive || posDelta > 1e-6 || quatDelta > 1e-6;
  };

  setPresetImmediate('barWindow');

  return {
    controls,
    goToPreset,
    flyTo,
    setWalkMode,
    isWalkMode: () => walkMode,
    getActivePreset: () => activePreset,
    update,
  };
}
