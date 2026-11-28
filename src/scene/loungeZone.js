import * as THREE from 'three';
import { createMinimalPosterTexture } from '../textures.js';
import { setShadows, tagInteractive } from './materials.js';

/**
 * Zone 5: Photo-exact Rear Lounge Zone (Photos 6, 7, 10, 15)
 * - Built-in dark-brown vertical-tufted velour sofa on warm oak podium with front power outlet
 * - 3 compact square oak + black-steel loft tables (exact Photos 7 & 10 layout)
 * - Rear wall: Before old mural + exposed grey electrical breaker panel with wires on right (X = +1.72) vs After accent color + 3 framed minimalist posters (right poster masks electrical box) + 2700K LED strip behind sofa backrest
 * - Right wall (Photo 15): horizontal heating pipes (bare Before vs painted After), red voltage stabilizer + 2x 19L blue bottles (exposed Before vs single ventilated slatted oak box + plant on top After)
 * - Foreground glass cabinet + tall vertical oak rack back facing lounge (visible silver screws Before vs smooth matte panel After, Photo 10)
 */
export function buildLoungeZone(scene, mats) {
  const group = new THREE.Group();
  group.name = 'LoungeZone';

  // ==================== 1. BUILT-IN VERTICAL-TUFTED VELOUR SOFA ON OAK PODIUM (Z = -4.02) ====================
  const sofaGroup = new THREE.Group();
  const sofaW = 4.12;

  const podium = new THREE.Mesh(new THREE.BoxGeometry(sofaW, 0.28, 0.72), mats.oakWood);
  podium.position.set(0, 0.14, -4.04);
  sofaGroup.add(podium);

  // Subtle white double power outlet on front of oak podium (visible in Photos 6, 7, 10!)
  const outlet = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.075, 0.015), mats.whiteCableBox);
  outlet.position.set(-0.72, 0.14, -3.675);
  sofaGroup.add(outlet);

  const seat = new THREE.Mesh(new THREE.BoxGeometry(sofaW - 0.02, 0.2, 0.66), mats.velour);
  seat.position.set(0, 0.38, -4.03);
  sofaGroup.add(seat);

  // Vertical channel-tufted dark-brown velour backrest (Photos 7 & 10)
  const backrest = new THREE.Mesh(new THREE.BoxGeometry(sofaW - 0.02, 0.56, 0.15), mats.velourTufted);
  backrest.position.set(0, 0.72, -4.29);
  sofaGroup.add(backrest);

  // Matching dark-brown velour triangular cushions (Photos 7 & 10)
  [-0.52, 0.68, 1.65].forEach((px, i) => {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.3, 0.09), mats.velour);
    pil.position.set(px, 0.6, -4.16);
    pil.rotation.set(-0.18, (i % 2 === 0 ? 1 : -1) * 0.14, 0.18 * (i % 2 === 0 ? 1 : -1));
    sofaGroup.add(pil);
  });

  setShadows(sofaGroup, true, true);
  group.add(sofaGroup);

  // ==================== 2. THREE COMPACT SQUARE LOFT TABLES (Photos 6, 7, 10) ====================
  const tableXs = [-1.42, -0.18, 1.05];
  const tableZ = -3.32;
  const tableH = 0.73;

  const tableDecorBefore = new THREE.Group();
  const tableDecorAfter = new THREE.Group();

  tableXs.forEach((tx, idx) => {
    const tbl = new THREE.Group();
    tbl.position.set(tx, 0, tableZ);

    // Square oak top (0.58m x 0.58m)
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.032, 0.58), mats.oakWood);
    top.position.y = tableH;
    tbl.add(top);

    // Photo-exact square base black metal legs (2 slim central/side uprights + square floor frame!)
    [-0.2, 0.2].forEach((lx) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.028, tableH - 0.02, 0.028), mats.blackMetal);
      post.position.set(lx, (tableH - 0.02) / 2, 0);
      tbl.add(post);
    });
    // Square floor base ring
    const bF = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.024, 0.028), mats.blackMetal);
    bF.position.set(0, 0.012, 0.22);
    const bB = bF.clone();
    bB.position.z = -0.22;
    const bL = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.024, 0.44), mats.blackMetal);
    bL.position.set(-0.22, 0.012, 0);
    const bR = bL.clone();
    bR.position.x = 0.22;
    tbl.add(bF, bB, bL, bR);

    setShadows(tbl, true, true);
    group.add(tbl);

    // Table Centerpiece BEFORE: autumn yellow/orange plastic flowers on outer tables (Photo 7)
    const dBefore = new THREE.Group();
    dBefore.position.set(tx, tableH + 0.016, tableZ);
    if (idx !== 1) {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.044, 0.068, 10), mats.burlapMessy);
      pot.position.y = 0.034;
      dBefore.add(pot);
      ['#f2b705', '#e85814', '#d92929'].forEach((c, f) => {
        const fl = new THREE.Mesh(
          new THREE.ConeGeometry(0.026, 0.09, 6),
          new THREE.MeshStandardMaterial({ color: c, roughness: 0.35 })
        );
        fl.position.set((f - 1) * 0.035, 0.13 + (f % 2) * 0.03, (f % 2 - 0.5) * 0.03);
        dBefore.add(fl);
      });
    } else {
      const v = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.04, 0.16, 14), mats.matteWhiteCeramic);
      v.position.y = 0.08;
      dBefore.add(v);
    }
    tableDecorBefore.add(dBefore);

    // Table Centerpiece AFTER: unified fluted matte white ceramic vase with dried grass
    const dAfter = new THREE.Group();
    dAfter.position.set(tx, tableH + 0.016, tableZ);
    const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.04, 0.16, 14), mats.matteWhiteCeramic);
    vase.position.y = 0.08;
    dAfter.add(vase);
    for (let s = 0; s < 4; s++) {
      const a = (s / 4) * Math.PI * 2 + idx;
      const plume = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.12, 6), mats.driedGrass);
      plume.position.set(Math.cos(a) * 0.02, 0.21, Math.sin(a) * 0.02);
      plume.rotation.set(Math.sin(a) * 0.18, a, -Math.cos(a) * 0.18);
      dAfter.add(plume);
    }
    tableDecorAfter.add(dAfter);
  });

  tagInteractive(tableDecorBefore, 'window-decor');
  tagInteractive(tableDecorAfter, 'window-decor');
  group.add(tableDecorBefore, tableDecorAfter);

  // ==================== 3. GREY ELECTRICAL PANEL ON RIGHT OF REAR WALL (Photo 10: X = +1.68, Y = 1.66) ====================
  const breakerBox = new THREE.Group();
  breakerBox.position.set(1.66, 1.68, -4.34);
  const bbDoor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.11), mats.greyBreakerBox);
  const bbWindow = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 0.01), mats.blackMetal);
  bbWindow.position.set(0.04, 0.06, 0.058);
  // Two dangling black wires descending behind sofa (Photo 10!)
  [-0.04, 0.04].forEach((wx) => {
    const wireCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(wx, -0.21, 0),
      new THREE.Vector3(wx * 2.2, -0.45, 0.01),
      new THREE.Vector3(wx * 0.6, -0.78, 0),
    ]);
    const wMesh = new THREE.Mesh(new THREE.TubeGeometry(wireCurve, 14, 0.005, 6, false), mats.blackMetal);
    breakerBox.add(wMesh);
  });
  breakerBox.add(bbDoor, bbWindow);
  setShadows(breakerBox, true, true);
  tagInteractive(breakerBox, 'accent-wall');
  group.add(breakerBox);

  // ==================== 4. THREE MINIMALIST FRAMED POSTERS ON ACCENT WALL (AFTER ONLY) ====================
  // Right poster sits cleanly at X = +1.62 with deep box depth to conceal the grey electrical panel!
  const postersAfter = new THREE.Group();
  const posterXs = [-1.25, 0.18, 1.62];
  posterXs.forEach((px, idx) => {
    const pGroup = new THREE.Group();
    const depth = idx === 2 ? 0.125 : 0.028; // Rightmost poster masks the grey electrical box!
    const pW = 0.5;
    const pH = 0.66;

    const frameBox = new THREE.Mesh(new THREE.BoxGeometry(pW + 0.034, pH + 0.034, depth), mats.blackMetal);
    const artPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(pW, pH),
      new THREE.MeshStandardMaterial({ map: createMinimalPosterTexture(idx), roughness: 0.58 })
    );
    artPlane.position.z = depth / 2 + 0.002;
    pGroup.add(frameBox, artPlane);
    pGroup.position.set(px, 1.74, -4.385 + depth / 2);
    setShadows(pGroup, true, true);
    postersAfter.add(pGroup);
  });
  tagInteractive(postersAfter, 'accent-wall');
  group.add(postersAfter);

  // ==================== 5. WARM 2700K LED STRIP BEHIND SOFA BACKREST (AFTER ONLY) ====================
  const sofaLedGroup = new THREE.Group();
  const sofaLedMesh = new THREE.Mesh(new THREE.BoxGeometry(sofaW - 0.14, 0.014, 0.016), mats.ledWarmStrip);
  sofaLedMesh.position.set(0, 1.0, -4.36);
  sofaLedGroup.add(sofaLedMesh);

  const sofaLedLightL = new THREE.PointLight('#ffbd6b', 0, 3.8, 1.75);
  sofaLedLightL.position.set(-1.1, 1.24, -4.15);
  const sofaLedLightR = new THREE.PointLight('#ffbd6b', 0, 3.8, 1.75);
  sofaLedLightR.position.set(1.05, 1.24, -4.15);
  sofaLedGroup.add(sofaLedLightL, sofaLedLightR);
  tagInteractive(sofaLedGroup, 'led-lighting');
  group.add(sofaLedGroup);

  // ==================== 6. HORIZONTAL HEATING PIPES ON RIGHT WALL (Photo 15!) ====================
  const heatingPipes = [];
  [0.24, 0.34, 0.52].forEach((py, idx) => {
    const r = idx === 2 ? 0.016 : 0.022;
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 2.95, 10), mats.pipePaintedWall);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(2.06, py, -2.75);
    tagInteractive(pipe, 'wall-paint');
    heatingPipes.push(pipe);
    group.add(pipe);
  });

  // ==================== 7. CORNER UTILITIES: RED STABILIZER + 2x 19L BOTTLES (Photo 10 & 15) vs SINGLE SLATTED VENT BOX + PLANT ====================
  const cornerBefore = new THREE.Group();

  // Red voltage stabilizer with glowing digital screen (Photo 10 & 15: X = +1.76, Z = -3.45)
  const stab = new THREE.Group();
  stab.position.set(1.78, 0.16, -3.42);
  const sBody = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.24), mats.redStabilizer);
  const sFront = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.28, 0.02), mats.blackMetal);
  sFront.position.z = 0.118;
  const sScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.14, 0.055),
    new THREE.MeshStandardMaterial({ color: '#111', emissive: '#38d97c', emissiveIntensity: 1.2 })
  );
  sScreen.position.set(0, 0.06, 0.13);
  stab.add(sBody, sFront, sScreen);
  cornerBefore.add(stab);

  // Two 19L blue water bottles standing along right wall beside stabilizer (Photo 15!)
  [
    [1.82, -2.42],
    [1.82, -2.06],
  ].forEach(([bx, bz]) => {
    const btl = new THREE.Group();
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.38, 16), mats.waterBottleBlue);
    cyl.position.y = 0.19;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.13, 0.085, 16), mats.waterBottleBlue);
    neck.position.y = 0.42;
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.036, 0.032, 12),
      new THREE.MeshStandardMaterial({ color: '#1b64ad', roughness: 0.4 })
    );
    cap.position.y = 0.48;
    btl.add(cyl, neck, cap);
    btl.position.set(bx, 0, bz);
    cornerBefore.add(btl);
  });
  setShadows(cornerBefore, true, true);
  tagInteractive(cornerBefore, 'corner-box');
  group.add(cornerBefore);

  // AFTER: Single ventilated wooden slatted box enclosing stabilizer & 2 bottles + lush potted plant on top!
  const cornerAfter = new THREE.Group();
  const cX = 1.82;
  const cZ = -2.75;
  const cW = 0.48;
  const cH = 0.64;
  const cD = 1.72;

  const cCore = new THREE.Mesh(
    new THREE.BoxGeometry(cW - 0.06, cH - 0.04, cD - 0.06),
    new THREE.MeshStandardMaterial({ color: '#241b13', roughness: 0.96 })
  );
  cCore.position.set(cX + 0.02, cH / 2, cZ);
  cornerAfter.add(cCore);

  const cTop = new THREE.Mesh(new THREE.BoxGeometry(cW + 0.02, 0.028, cD + 0.02), mats.oakWood);
  cTop.position.set(cX, cH + 0.014, cZ);
  cornerAfter.add(cTop);

  // Ventilated oak slats along guest-facing -X side & front/back ends
  const nSlats = 26;
  for (let i = 0; i < nSlats; i++) {
    const sz = cZ - cD / 2 + 0.025 + (i / (nSlats - 1)) * (cD - 0.05);
    const sl = new THREE.Mesh(new THREE.BoxGeometry(0.02, cH, 0.032), mats.oakWood);
    sl.position.set(cX - cW / 2, cH / 2, sz);
    cornerAfter.add(sl);
  }
  const nEnd = 8;
  for (let i = 0; i < nEnd; i++) {
    const sx = cX - cW / 2 + 0.025 + (i / (nEnd - 1)) * (cW - 0.05);
    const slF = new THREE.Mesh(new THREE.BoxGeometry(0.032, cH, 0.02), mats.oakWood);
    slF.position.set(sx, cH / 2, cZ + cD / 2);
    const slB = slF.clone();
    slB.position.z = cZ - cD / 2;
    cornerAfter.add(slF, slB);
  }

  // Lush potted plant on top of corner slatted box
  const cornerPlant = new THREE.Group();
  cornerPlant.position.set(cX - 0.02, cH + 0.028, cZ + 0.25);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.105, 0.22, 18), mats.matteWhiteCeramic);
  pot.position.y = 0.11;
  cornerPlant.add(pot);
  for (let l = 0; l < 12; l++) {
    const ang = (l / 12) * Math.PI * 2;
    const len = 0.24 + (l % 3) * 0.09;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0055, len, 6), mats.leafDarkGreen);
    stem.position.set(Math.cos(ang) * 0.045, 0.22 + len / 2, Math.sin(ang) * 0.045);
    stem.rotation.set(Math.sin(ang) * 0.35, ang, -Math.cos(ang) * 0.35);
    cornerPlant.add(stem);
    const leaf = new THREE.Mesh(
      new THREE.SphereGeometry(0.078, 8, 6),
      l % 2 === 0 ? mats.leafGreen : mats.leafDarkGreen
    );
    leaf.scale.set(1.2, 0.22, 0.85);
    leaf.position.set(Math.cos(ang) * (0.09 + (l % 2) * 0.05), 0.24 + len * 0.88, Math.sin(ang) * (0.09 + (l % 2) * 0.05));
    leaf.rotation.set(0.32, ang, 0.24);
    cornerPlant.add(leaf);
  }
  cornerAfter.add(cornerPlant);
  setShadows(cornerAfter, true, true);
  tagInteractive(cornerAfter, 'corner-box');
  group.add(cornerAfter);

  // ==================== 8. FOREGROUND GLASS CABINET & WOODEN RACK BACK WITH SCREWS (Photos 7 & 10!) ====================
  // Located right between bar aisle and lounge right side (X = -0.05..+0.42, Z = -1.32)
  const fgCabinet = new THREE.Group();
  fgCabinet.position.set(0.06, 0, -1.26);

  // Lower glass-front display cabinet (glasses & blue bottled water visible in Photo 7 & 10!)
  const cabBody = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.78, 0.34), mats.oakWood);
  cabBody.position.y = 0.39;
  const cabTop = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.028, 0.36), mats.whiteCountertop);
  cabTop.position.y = 0.795;
  const cabGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.68), mats.glassVitrine);
  cabGlass.position.set(0, 0.4, -0.175);
  fgCabinet.add(cabBody, cabTop, cabGlass);
  setShadows(fgCabinet, true, true);
  group.add(fgCabinet);

  // Tall narrow wooden rack standing behind Column 2 / beside cabinet whose back faces the sofa lounge (Photo 10 right foreground!)
  const rackX = -0.34;
  const rackZ = -0.82;
  const rackH = 2.02;
  const rackW = 0.34;

  const rackBackBefore = new THREE.Group();
  const rawPanel = new THREE.Mesh(new THREE.BoxGeometry(rackW, rackH, 0.025), mats.oakWood);
  rawPanel.position.set(rackX, rackH / 2, rackZ);
  rackBackBefore.add(rawPanel);
  // Visible silver screw heads along the back facing the sofa lounge (exact Photo 10 detail!)
  const screwGeo = new THREE.CylinderGeometry(0.009, 0.009, 0.008, 10);
  for (let row = 0; row < 5; row++) {
    const sy = 0.35 + row * 0.39;
    [-0.1, 0.1].forEach((sx) => {
      const sc = new THREE.Mesh(screwGeo, mats.chrome);
      sc.rotation.x = Math.PI / 2;
      sc.position.set(rackX + sx, sy, rackZ - 0.015);
      rackBackBefore.add(sc);
    });
  }
  tagInteractive(rackBackBefore, 'corner-box');
  group.add(rackBackBefore);

  // AFTER: Smooth matte panel covering rack back with zero visible screws
  const rackBackAfter = new THREE.Mesh(new THREE.BoxGeometry(rackW + 0.02, rackH + 0.01, 0.03), mats.wallMilkBeige);
  rackBackAfter.position.set(rackX, rackH / 2, rackZ - 0.004);
  setShadows(rackBackAfter, true, true);
  tagInteractive(rackBackAfter, 'corner-box');
  group.add(rackBackAfter);

  scene.add(group);

  return {
    group,
    updateMode(isAfter) {
      breakerBox.visible = !isAfter;
      postersAfter.visible = isAfter;
      sofaLedGroup.visible = isAfter;
      cornerBefore.visible = !isAfter;
      cornerAfter.visible = isAfter;
      rackBackBefore.visible = !isAfter;
      rackBackAfter.visible = isAfter;
      tableDecorBefore.visible = !isAfter;
      tableDecorAfter.visible = isAfter;

      const pipeMat = isAfter ? mats.pipePaintedWall : mats.pipeBareWhite;
      heatingPipes.forEach((p) => {
        p.material = pipeMat;
      });
    },
    updateTime(isEvening, isAfter) {
      const active = isAfter ? (isEvening ? 1.0 : 0.2) : 0;
      sofaLedLightL.intensity = active * 1.65;
      sofaLedLightR.intensity = active * 1.65;
    },
  };
}
