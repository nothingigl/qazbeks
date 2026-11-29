import * as THREE from 'three';
import {
  createLightboxTexture,
  createDoorScheduleTexture,
  createChalkboardTexture,
} from '../textures.js';
import { setShadows, tagInteractive } from './materials.js';

/**
 * Zone 1: Photo-exact Front Facade & Entrance (Z = +4.4, Photos 1 & 5)
 * - Dark-grey aluminum storefront frame (X: -2.1..+2.1)
 * - Left glass entrance door with exact vinyl schedule decal & indoor doormat
 * - Right 2-pane panoramic window over dark marble plinth
 * - Upper 2-panel glowing white lightbox: barista V60 emblem + «QAZBEK'S COFFEE — ИСКУССТВО В КАЖДОЙ ЧАШКЕ»
 * - After mode: warm belt-light garland around window + wooden chalkboard A-frame moved outside onto sidewalk
 */
export function buildFacade(scene, mats) {
  const group = new THREE.Group();
  group.name = 'FacadeZone';
  const Z = 4.4;

  const addFrameBar = (w, h, d, x, y, z = Z) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.darkStorefrontMetal);
    mesh.position.set(x, y, z);
    setShadows(mesh, true, true);
    group.add(mesh);
    return mesh;
  };

  // Perimeter aluminum storefront mullions (exact Photo 1 proportions)
  addFrameBar(0.1, 3.35, 0.12, -2.05, 1.675); // Left outer post
  addFrameBar(0.1, 3.35, 0.12, 2.05, 1.675); // Right outer post
  addFrameBar(0.09, 3.35, 0.12, -0.78, 1.675); // Door / panoramic window divider
  addFrameBar(4.2, 0.1, 0.12, 0, 2.74); // Top transom bar below lightbox
  addFrameBar(4.2, 0.08, 0.12, 0, 3.31); // Upper frame header

  // Panoramic window lower dark marble plinth (X: -0.74 to +2.02, height 0.56m matching Photo 1 & 4!)
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(2.78, 0.56, 0.18),
    new THREE.MeshStandardMaterial({ color: '#1b1d20', roughness: 0.28, metalness: 0.15 })
  );
  plinth.position.set(0.64, 0.28, Z);
  setShadows(plinth, true, true);
  group.add(plinth);

  // Indoor white marble radiator/window sill ledge (visible right under window bar in Photo 4!)
  const innerSill = new THREE.Mesh(new THREE.BoxGeometry(2.76, 0.52, 0.18), mats.marbleBacksplash);
  innerSill.position.set(0.64, 0.26, Z - 0.14);
  group.add(innerSill);

  // Vertical mullion dividing panoramic window into wider left pane & narrower right pane (Photo 1!)
  addFrameBar(0.065, 2.18, 0.1, 1.05, 1.65);

  // Panoramic window clear glass
  const windowGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.74, 2.14), mats.glassStorefront);
  windowGlass.position.set(0.64, 1.65, Z);
  group.add(windowGlass);

  // Left Glass Entrance Door (X: -2.0 to -0.82 -> width 1.18m, Photo 1 & 5)
  const doorGroup = new THREE.Group();
  doorGroup.position.set(-1.41, 0, Z);
  const addDoorPart = (w, h, d, x, y) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.darkStorefrontMetal);
    m.position.set(x, y, 0);
    setShadows(m, true, true);
    doorGroup.add(m);
  };
  addDoorPart(0.08, 2.28, 0.08, -0.5, 1.14);
  addDoorPart(0.08, 2.28, 0.08, 0.5, 1.14);
  addDoorPart(1.08, 0.12, 0.08, 0, 0.06);
  addDoorPart(1.08, 0.08, 0.08, 0, 2.24);
  // Door transom bar
  addDoorPart(1.18, 0.08, 0.1, 0, 2.3);

  const doorGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 2.06), mats.glassStorefront);
  doorGlass.position.set(0, 1.15, 0);
  doorGroup.add(doorGlass);

  // Transom glass above door
  const doorTransomGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.42), mats.glassStorefront);
  doorTransomGlass.position.set(0, 2.52, 0);
  doorGroup.add(doorTransomGlass);

  // Long dark-grey vertical pull handles (Photo 5!)
  [-0.07, 0.07].forEach((hz) => {
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.35, 12), mats.darkStorefrontMetal);
    handle.position.set(-0.38, 1.12, hz);
    doorGroup.add(handle);
  });

  // Exact Vinyl Schedule Decal on door glass (Photos 1 & 5)
  const scheduleMat = new THREE.MeshBasicMaterial({
    map: createDoorScheduleTexture(),
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const scheduleDecal = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.68), scheduleMat);
  scheduleDecal.position.set(0.02, 1.38, 0.045);
  doorGroup.add(scheduleDecal);
  group.add(doorGroup);

  // Dark grey indoor doormat right inside entrance door (Photo 5!)
  const doormat = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.012, 0.56),
    new THREE.MeshStandardMaterial({ color: '#58524b', roughness: 0.96 })
  );
  doormat.position.set(-1.42, 0.006, Z - 0.36);
  doormat.receiveShadow = true;
  group.add(doormat);

  // PHOTO-EXACT 2-PANEL ILLUMINATED LIGHTBOX SIGN (Photo 1!)
  const lightboxGroup = new THREE.Group();
  lightboxGroup.position.set(-0.08, 3.04, Z + 0.14);

  const lightboxBody = new THREE.Mesh(new THREE.BoxGeometry(3.88, 0.64, 0.16), mats.darkStorefrontMetal);
  setShadows(lightboxBody, true, true);
  lightboxGroup.add(lightboxBody);

  const lightboxTex = createLightboxTexture();
  const lightboxFaceMat = new THREE.MeshStandardMaterial({
    map: lightboxTex,
    emissiveMap: lightboxTex,
    emissive: new THREE.Color('#f7fbff'),
    emissiveIntensity: 0.5,
    roughness: 0.22,
  });
  const lightboxFace = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 0.58), lightboxFaceMat);
  lightboxFace.position.z = 0.084;
  lightboxGroup.add(lightboxFace);
  group.add(lightboxGroup);

  // ==================== AFTER-ONLY FACADE REDESIGN ELEMENTS ====================
  const afterFacadeGroup = new THREE.Group();
  afterFacadeGroup.name = 'FacadeAfterDecor';

  // 1. Warm Belt-Light Garland tracing the panoramic window perimeter
  const garlandGroup = new THREE.Group();
  const garlandZ = Z - 0.07;
  const leftX = -0.7;
  const rightX = 1.98;
  const topY = 2.66;
  const botY = 0.64;

  const cableMat = mats.blackMetal;
  const topCable = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, rightX - leftX, 8), cableMat);
  topCable.rotation.z = Math.PI / 2;
  topCable.position.set((leftX + rightX) / 2, topY, garlandZ);
  garlandGroup.add(topCable);

  [leftX, rightX].forEach((cx) => {
    const sideCable = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, topY - botY, 8), cableMat);
    sideCable.position.set(cx, (topY + botY) / 2, garlandZ);
    garlandGroup.add(sideCable);
  });

  const bulbGeo = new THREE.SphereGeometry(0.024, 8, 6);
  const socketGeo = new THREE.CylinderGeometry(0.011, 0.013, 0.028, 6);
  const garlandSprites = [];

  const addGarlandBulb = (x, y, withGlow = false) => {
    const socket = new THREE.Mesh(socketGeo, cableMat);
    socket.position.set(x, y + 0.022, garlandZ);
    garlandGroup.add(socket);
    const bulb = new THREE.Mesh(bulbGeo, mats.bulbWarm);
    bulb.position.set(x, y - 0.006, garlandZ);
    garlandGroup.add(bulb);
    if (withGlow) {
      const sp = new THREE.Sprite(mats.glowWarmSprite);
      sp.position.set(x, y - 0.006, garlandZ + 0.02);
      sp.scale.set(0.28, 0.28, 1);
      garlandGroup.add(sp);
      garlandSprites.push(sp);
    }
  };

  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const bx = leftX + t * (rightX - leftX);
    const sag = Math.sin(t * Math.PI) * 0.035;
    addGarlandBulb(bx, topY - 0.045 - sag, i % 2 === 0);
  }
  for (let i = 1; i <= 5; i++) {
    const by = topY - 0.1 - (i / 5) * (topY - botY - 0.1);
    addGarlandBulb(leftX + 0.035, by, i % 2 === 1);
    addGarlandBulb(rightX - 0.035, by, i % 2 === 1);
  }

  afterFacadeGroup.add(garlandGroup);

  // 2. Wooden Chalkboard A-Frame Stand («Qazbek's Coffee») moved outside to the sidewalk!
  const aframe = new THREE.Group();
  aframe.position.set(0.32, 0, Z + 0.92);
  aframe.rotation.y = -0.22;

  const chalkMat = new THREE.MeshStandardMaterial({
    map: createChalkboardTexture(),
    roughness: 0.88,
  });

  [-1, 1].forEach((dir) => {
    const panelGroup = new THREE.Group();
    panelGroup.position.set(0, 0.48, dir * 0.14);
    panelGroup.rotation.x = dir * -0.16;

    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.94, 0.034), mats.darkOakWood);
    setShadows(frame, true, true);
    panelGroup.add(frame);

    [-0.245, 0.245].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.02, 0.038), mats.darkOakWood);
      leg.position.set(lx, -0.04, 0);
      setShadows(leg, true, true);
      panelGroup.add(leg);
    });

    const board = new THREE.Mesh(new THREE.PlaneGeometry(0.47, 0.78), chalkMat);
    board.position.set(0, 0.025, dir * 0.019);
    if (dir < 0) board.rotation.y = Math.PI;
    panelGroup.add(board);

    aframe.add(panelGroup);
  });

  afterFacadeGroup.add(aframe);
  tagInteractive(afterFacadeGroup, 'facade-decor');
  group.add(afterFacadeGroup);

  scene.add(group);

  return {
    group,
    lightboxFaceMat,
    updateMode(isAfter) {
      afterFacadeGroup.visible = isAfter;
    },
    updateTime(isEvening, isAfter) {
      lightboxFaceMat.emissiveIntensity = isEvening ? 1.25 : 0.45;
      garlandSprites.forEach((sp) => {
        sp.visible = isEvening && isAfter;
      });
    },
  };
}
