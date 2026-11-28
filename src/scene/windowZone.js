import * as THREE from 'three';
import { createFlavorWheelTexture } from '../textures.js';
import { setShadows, tagInteractive } from './materials.js';

/**
 * Zone 2: Photo-exact Panoramic Window Zone (Photos 1, 2, 4)
 * - L-shaped high loft bar counter (warm oak top, matte black square steel legs)
 * - 5 rectangular square-frame bar stools with taupe/dark-brown velour cushions & flat backrest bars
 * - Large Coffee Flavor Wheel poster on right wall (unframed Before vs thin black frame After)
 * - Bright orange/yellow autumn plastic flowers (Before) vs fluted matte white vases with dried grasses (After)
 */
export function buildWindowZone(scene, mats) {
  const group = new THREE.Group();
  group.name = 'WindowZone';

  const counterH = 1.04;
  const topThick = 0.04;

  // 1. L-SHAPED HIGH LOFT BAR COUNTER
  // Front leg along panoramic window (X: -0.68 to +1.82, Z = +3.92, depth 0.46)
  const frontTop = new THREE.Mesh(new THREE.BoxGeometry(2.52, topThick, 0.46), mats.oakWood);
  frontTop.position.set(0.56, counterH, 3.92);
  setShadows(frontTop, true, true);
  group.add(frontTop);

  // Right leg along right wall (X = +1.84, Z: +2.22 to +3.68, depth 0.46)
  const rightTop = new THREE.Mesh(new THREE.BoxGeometry(0.46, topThick, 1.48), mats.oakWood);
  rightTop.position.set(1.84, counterH, 2.95);
  setShadows(rightTop, true, true);
  group.add(rightTop);

  // Matte black square-tube loft frames
  const legH = counterH - topThick / 2;
  const addFrameU = (x, z, w, d) => {
    const leg1 = new THREE.Mesh(new THREE.BoxGeometry(0.032, legH, 0.032), mats.blackMetal);
    leg1.position.set(x - w / 2, legH / 2, z - d / 2);
    const leg2 = new THREE.Mesh(new THREE.BoxGeometry(0.032, legH, 0.032), mats.blackMetal);
    leg2.position.set(x + w / 2, legH / 2, z + d / 2);
    const foot = new THREE.Mesh(
      new THREE.BoxGeometry(Math.max(0.03, w), 0.03, Math.max(0.03, d)),
      mats.blackMetal
    );
    foot.position.set(x, 0.02, z);
    const stretch = new THREE.Mesh(
      new THREE.BoxGeometry(Math.max(0.026, w), 0.026, Math.max(0.026, d)),
      mats.blackMetal
    );
    stretch.position.set(x, 0.28, z);
    setShadows(leg1, true, true);
    setShadows(leg2, true, true);
    group.add(leg1, leg2, foot, stretch);
  };

  // Front window bar legs
  [-0.66, 0.56, 1.78].forEach((lx) => addFrameU(lx, 3.92, 0.0, 0.4));
  // Right wall bar legs
  [2.26, 3.64].forEach((lz) => addFrameU(1.84, lz, 0.4, 0.0));

  // Wall power socket strip visible on right window pilaster (Photo 2 & 4!)
  const socketBox = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.07, 0.03), mats.whiteCableBox);
  socketBox.position.set(1.94, 1.24, 3.9);
  group.add(socketBox);

  // 2. FIVE PHOTO-EXACT SQUARE-FRAME LOFT BAR STOOLS (Photos 2 & 4!)
  const createLoftStool = () => {
    const stool = new THREE.Group();
    const seatH = 0.74;
    const sw = 0.36;
    const sd = 0.36;

    // 4 vertical square-tube black steel legs (front legs stop at seat, back legs rise to backrest!)
    const frontLegGeo = new THREE.BoxGeometry(0.024, seatH, 0.024);
    const backLegGeo = new THREE.BoxGeometry(0.024, seatH + 0.28, 0.024);

    [
      [-sw / 2, sd / 2],
      [sw / 2, sd / 2],
    ].forEach(([lx, lz]) => {
      const fl = new THREE.Mesh(frontLegGeo, mats.blackMetal);
      fl.position.set(lx, seatH / 2, lz);
      stool.add(fl);
    });
    [
      [-sw / 2, -sd / 2],
      [sw / 2, -sd / 2],
    ].forEach(([lx, lz]) => {
      const bl = new THREE.Mesh(backLegGeo, mats.blackMetal);
      bl.position.set(lx, (seatH + 0.28) / 2, lz);
      stool.add(bl);
    });

    // Lower footrest frame rails around all 4 sides
    const barF = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.022, 0.022), mats.blackMetal);
    barF.position.set(0, 0.25, sd / 2);
    const barB = barF.clone();
    barB.position.z = -sd / 2;
    const barL = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.022, sd), mats.blackMetal);
    barL.position.set(-sw / 2, 0.25, 0);
    const barR = barL.clone();
    barR.position.x = sw / 2;
    // Bottom side runners
    const runL = barL.clone();
    runL.position.y = 0.015;
    const runR = barR.clone();
    runR.position.y = 0.015;
    stool.add(barF, barB, barL, barR, runL, runR);

    // Square padded taupe-brown velour seat cushion
    const seat = new THREE.Mesh(new THREE.BoxGeometry(sw + 0.02, 0.06, sd + 0.02), mats.velour);
    seat.position.y = seatH + 0.02;
    stool.add(seat);

    // Rectangular flat velour backrest bar between back uprights (exact Photo 2 & 4!)
    const backPad = new THREE.Mesh(new THREE.BoxGeometry(sw + 0.02, 0.14, 0.045), mats.velour);
    backPad.position.set(0, seatH + 0.21, -sd / 2);
    stool.add(backPad);

    setShadows(stool, true, true);
    return stool;
  };

  // 3 stools facing panoramic window (+Z), 2 stools facing right wall counter (+X)
  const stoolConfigs = [
    { x: -0.35, z: 3.55, rotY: 0 },
    { x: 0.42, z: 3.55, rotY: 0.04 },
    { x: 1.15, z: 3.55, rotY: -0.05 },
    { x: 1.45, z: 3.12, rotY: Math.PI / 2 - 0.04 },
    { x: 1.45, z: 2.52, rotY: Math.PI / 2 + 0.05 },
  ];
  stoolConfigs.forEach((sc) => {
    const s = createLoftStool();
    s.position.set(sc.x, 0, sc.z);
    s.rotation.y = sc.rotY;
    group.add(s);
  });

  // 3. LARGE COFFEE FLAVOR WHEEL POSTER ON RIGHT WALL (Photo 2 & 13: X = +2.085, Z = +2.85, Y = 2.02)
  const flavorTex = createFlavorWheelTexture();
  const posterMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.68, 0.84),
    new THREE.MeshStandardMaterial({ map: flavorTex, roughness: 0.52 })
  );
  posterMesh.rotation.y = -Math.PI / 2;
  posterMesh.position.set(2.082, 2.02, 2.85);
  tagInteractive(posterMesh, 'window-decor');
  group.add(posterMesh);

  // Thin black gallery frame around poster (AFTER ONLY)
  const posterFrameAfter = new THREE.Group();
  const ft = 0.02;
  const fd = 0.024;
  const fTop = new THREE.Mesh(new THREE.BoxGeometry(fd, ft, 0.72), mats.blackMetal);
  fTop.position.set(2.084, 2.02 + 0.43, 2.85);
  const fBot = fTop.clone();
  fBot.position.y = 2.02 - 0.43;
  const fL = new THREE.Mesh(new THREE.BoxGeometry(fd, 0.88, ft), mats.blackMetal);
  fL.position.set(2.084, 2.02, 2.85 - 0.35);
  const fR = fL.clone();
  fR.position.z = 2.85 + 0.35;
  posterFrameAfter.add(fTop, fBot, fL, fR);
  setShadows(posterFrameAfter, true, false);
  tagInteractive(posterFrameAfter, 'window-decor');
  group.add(posterFrameAfter);

  // 4. COUNTER DECOR: AUTUMN BRIGHT PLASTIC BOUQUETS (BEFORE, Photo 4) vs WHITE FLUTED VASES WITH DRIED GRASS (AFTER)
  const beforeDecor = new THREE.Group();
  const afterDecor = new THREE.Group();

  const vasePositions = [
    [-0.52, 4.0],
    [0.52, 4.02],
    [1.82, 3.45],
  ];

  const plasticColors = ['#eb3b28', '#f5c018', '#f06e1e', '#d62851'];
  vasePositions.forEach(([vx, vz], idx) => {
    // BEFORE: bright orange/red/yellow autumn plastic flowers in tiny burlap-wrapped base
    const bGroup = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.052, 0.075, 12), mats.burlapMessy);
    base.position.y = 0.038;
    bGroup.add(base);
    for (let f = 0; f < 6; f++) {
      const a = (f / 6) * Math.PI * 2;
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.003, 0.004, 0.16, 6),
        new THREE.MeshStandardMaterial({ color: '#3b8c26', roughness: 0.35 })
      );
      stem.position.set(Math.cos(a) * 0.028, 0.13, Math.sin(a) * 0.028);
      stem.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35);
      bGroup.add(stem);

      const petal = new THREE.Mesh(
        new THREE.ConeGeometry(0.028, 0.075, 6),
        new THREE.MeshStandardMaterial({ color: plasticColors[(f + idx) % plasticColors.length], roughness: 0.3 })
      );
      petal.position.set(Math.cos(a) * 0.055, 0.21 + (f % 2) * 0.03, Math.sin(a) * 0.055);
      petal.rotation.set(Math.sin(a) * 0.3, a, -Math.cos(a) * 0.3);
      bGroup.add(petal);
    }
    bGroup.position.set(vx, counterH + topThick / 2, vz);
    setShadows(bGroup, true, true);
    beforeDecor.add(bGroup);

    // AFTER: minimalist matte white fluted ceramic vase + dried pampas & botanicals
    const aGroup = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.052, 0.19, 16), mats.matteWhiteCeramic);
    body.position.y = 0.095;
    aGroup.add(body);
    for (let s = 0; s < 6; s++) {
      const a = (s / 6) * Math.PI * 2 + idx;
      const h = 0.2 + (s % 3) * 0.05;
      const stalk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0022, 0.0026, h, 6),
        new THREE.MeshStandardMaterial({ color: '#9c8667', roughness: 0.9 })
      );
      stalk.position.set(Math.cos(a) * 0.02, 0.19 + h / 2, Math.sin(a) * 0.02);
      stalk.rotation.set(Math.sin(a) * 0.16, 0, -Math.cos(a) * 0.16);
      aGroup.add(stalk);

      const plume = new THREE.Mesh(
        new THREE.ConeGeometry(0.015, 0.095, 7),
        s % 2 === 0 ? mats.driedGrass : new THREE.MeshStandardMaterial({ color: '#e4d8c5', roughness: 0.96 })
      );
      plume.position.set(Math.cos(a) * 0.04, 0.2 + h * 0.88, Math.sin(a) * 0.04);
      plume.rotation.set(Math.sin(a) * 0.18, 0, -Math.cos(a) * 0.18);
      aGroup.add(plume);
    }
    aGroup.position.set(vx, counterH + topThick / 2, vz);
    setShadows(aGroup, true, true);
    afterDecor.add(aGroup);
  });

  tagInteractive(beforeDecor, 'window-decor');
  tagInteractive(afterDecor, 'window-decor');
  group.add(beforeDecor, afterDecor);

  scene.add(group);

  return {
    group,
    updateMode(isAfter) {
      posterFrameAfter.visible = isAfter;
      beforeDecor.visible = !isAfter;
      afterDecor.visible = isAfter;
    },
  };
}
