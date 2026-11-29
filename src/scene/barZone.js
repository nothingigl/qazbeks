import * as THREE from 'three';
import {
  createSCACertificateTexture,
  createPosStickersTexture,
  createBeforeShelfPaintingTexture,
} from '../textures.js';
import { setShadows, tagInteractive } from './materials.js';

/**
 * Zone 3: Photo-exact U-Shaped Bar Zone (Photos 1, 2, 3, 8, 9, 12, 13, 14)
 * - Front counter facing panoramic window (+Z): warm oak LDSP, white top, curved mirror-chrome 2-group Julius Meinl espresso machine, red & black grinders, tall front-left wooden tower
 * - 2x 19L blue water bottles in front of bar (Before, Photo 3) vs wooden slatted box (After)
 * - Corridor-facing side (-X): glass dessert vitrine with Região do Cerrado Mineiro burlap (loose Before vs thin oak frame After) + POS reception counter with Kaspi/Halyk/Yandex stickers
 * - Right wall back-bar (+X): stainless refrigerated prep table (cup dispenser, blender, gooseneck kettle, Monin syrups), sink cabinet with matte black faucet (yellow jug Before vs matte black dispenser After), 3-tier metal+wood wall shelves (bust/paintings/clutter Before vs black-framed SCA certs + red coffee packs + V60 + 2700K LEDs After)
 * - Rear return counter (-Z): Hurakan stainless ice maker, black contact grill, open lower shelves & trash bin (hidden behind neat wood-tone curtain/facade After)
 */
export function buildBarZone(scene, mats) {
  const group = new THREE.Group();
  group.name = 'BarZone';

  const barH = 0.92;

  // ==================== 1. FRONT ESPRESSO BAR COUNTER FACING WINDOW (Z = +1.92, X = -0.15..+1.52) ====================
  const frontBarBody = new THREE.Mesh(new THREE.BoxGeometry(1.66, barH - 0.04, 0.64), mats.oakWood);
  frontBarBody.position.set(0.68, (barH - 0.04) / 2, 1.92);
  setShadows(frontBarBody, true, true);
  group.add(frontBarBody);

  const frontBarTop = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.044, 0.7), mats.whiteCountertop);
  frontBarTop.position.set(0.68, barH, 1.92);
  setShadows(frontBarTop, true, true);
  group.add(frontBarTop);

  // Tall narrow wooden display shelving tower at front-left of bar (Photo 1 & 3: X = -0.25, Z = +1.85)
  const frontTower = new THREE.Group();
  frontTower.position.set(-0.26, 0, 1.85);
  const tW = 0.38;
  const tH = 2.08;
  const tD = 0.34;
  [-tW / 2, tW / 2].forEach((tx) => {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.026, tH, tD), mats.oakWood);
    s.position.set(tx, tH / 2, 0);
    frontTower.add(s);
  });
  const tBack = new THREE.Mesh(new THREE.BoxGeometry(tW, tH, 0.018), mats.darkOakWood);
  tBack.position.set(0, tH / 2, -tD / 2);
  frontTower.add(tBack);
  for (let i = 0; i <= 8; i++) {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(tW, 0.024, tD), mats.oakWood);
    sh.position.set(0, 0.04 + i * 0.255, 0);
    frontTower.add(sh);
  }
  // Coffee bags always on middle shelves
  [mats.darkStorefrontMetal, mats.darkOakWood, mats.redGrinder].forEach((m, i) => {
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.16, 0.09), m);
    bag.position.set((i - 1) * 0.09, 0.88 + (i % 2) * 0.255, 0.02);
    frontTower.add(bag);
  });
  const towerBeforeClutter = new THREE.Group();
  const figMats = [mats.propGreen, mats.propRed, mats.propBlue, mats.propOrange, mats.propYellow];
  for (let f = 0; f < 5; f++) {
    const fig = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.1, 6), figMats[f]);
    fig.position.set(-0.12 + f * 0.06, 1.62, 0.04);
    towerBeforeClutter.add(fig);
  }
  const pumpkin = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), mats.propOrange);
  pumpkin.position.set(-0.08, 1.12, 0.04);
  towerBeforeClutter.add(pumpkin);
  frontTower.add(towerBeforeClutter);
  setShadows(frontTower, true, true);
  tagInteractive(frontTower, 'bar-tidy');
  group.add(frontTower);

  // ==================== 2. CHROME 2-GROUP JULIUS MEINL ESPRESSO MACHINE ====================
  const espresso = new THREE.Group();
  espresso.position.set(0.34, barH + 0.022, 1.92);

  const emBase = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.09, 0.54), mats.blackMetal);
  emBase.position.y = 0.045;
  const emBody = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.44, 0.42), mats.chrome);
  emBody.position.set(0, 0.28, 0.05);
  [-0.375, 0.375].forEach((sx) => {
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.44, 0.46), mats.blackMetal);
    cheek.position.set(sx, 0.28, 0.03);
    espresso.add(cheek);
  });
  const emHood = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.14, 0.22), mats.chrome);
  emHood.position.set(0, 0.43, -0.18);
  [-0.17, 0.17].forEach((gx) => {
    const grp = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.044, 0.08, 10), mats.chrome);
    grp.position.set(gx, 0.32, -0.2);
    const pf = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.16, 8), mats.blackMetal);
    pf.rotation.x = Math.PI / 2;
    pf.position.set(gx, 0.25, -0.28);
    espresso.add(grp, pf);
  });
  for (let c = 0; c < 8; c++) {
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.026, 0.058, 8),
      c < 4 ? mats.glossyWhiteCeramic : mats.glassVitrine
    );
    cup.position.set(-0.24 + (c % 4) * 0.16, 0.53, -0.05 + Math.floor(c / 4) * 0.14);
    espresso.add(cup);
  }
  espresso.add(emBase, emBody, emHood);
  setShadows(espresso, true, true);
  group.add(espresso);

  const createGrinder = (bodyMat) => {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.32, 0.18), bodyMat);
    body.position.y = 0.16;
    const hopper = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.036, 0.2, 10), mats.glassVitrine);
    hopper.position.y = 0.42;
    const beans = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.038, 0.13, 10), mats.coffeeBeansDark);
    beans.position.y = 0.39;
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, 0.016, 10), mats.blackMetal);
    lid.position.y = 0.525;
    g.add(body, hopper, beans, lid);
    setShadows(g, true, true);
    return g;
  };
  const redGrinder = createGrinder(mats.redGrinder);
  redGrinder.position.set(1.06, barH + 0.022, 1.9);
  const blackGrinder = createGrinder(mats.blackMetal);
  blackGrinder.position.set(1.32, barH + 0.022, 1.9);
  group.add(redGrinder, blackGrinder);

  // ==================== 3. 19L BLUE WATER BOTTLES IN FRONT OF BAR vs SLATTED OAK BOX ====================
  const barBottlesBefore = new THREE.Group();
  [
    [0.24, 2.42],
    [0.54, 2.42],
  ].forEach(([wx, wz]) => {
    const btl = new THREE.Group();
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.38, 12), mats.waterBottleBlue);
    cyl.position.y = 0.19;
    const shoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.13, 0.085, 12), mats.waterBottleBlue);
    shoulder.position.y = 0.42;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.032, 8), mats.whiteCountertop);
    cap.position.y = 0.48;
    btl.add(cyl, shoulder, cap);
    btl.position.set(wx, 0, wz);
    barBottlesBefore.add(btl);
  });
  setShadows(barBottlesBefore, true, true);
  tagInteractive(barBottlesBefore, 'bar-bottle-box');
  group.add(barBottlesBefore);

  const barBottleBoxAfter = new THREE.Group();
  const bxW = 0.72;
  const bxH = 0.58;
  const bxD = 0.36;
  const bxX = 0.39;
  const bxZ = 2.42;

  const bxCore = new THREE.Mesh(new THREE.BoxGeometry(bxW - 0.04, bxH - 0.04, bxD - 0.04), mats.darkInnerShadow);
  bxCore.position.set(bxX, bxH / 2, bxZ);
  barBottleBoxAfter.add(bxCore);

  const bxTop = new THREE.Mesh(new THREE.BoxGeometry(bxW + 0.02, 0.026, bxD + 0.02), mats.oakWood);
  bxTop.position.set(bxX, bxH + 0.013, bxZ);
  barBottleBoxAfter.add(bxTop);

  for (let i = 0; i < 10; i++) {
    const sx = bxX - bxW / 2 + 0.025 + (i / 9) * (bxW - 0.05);
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.038, bxH, 0.02), mats.oakWood);
    slat.position.set(sx, bxH / 2, bxZ + bxD / 2);
    barBottleBoxAfter.add(slat);
  }
  for (let i = 0; i < 5; i++) {
    const sz = bxZ - bxD / 2 + 0.025 + (i / 4) * (bxD - 0.05);
    const slatL = new THREE.Mesh(new THREE.BoxGeometry(0.02, bxH, 0.038), mats.oakWood);
    slatL.position.set(bxX - bxW / 2, bxH / 2, sz);
    const slatR = slatL.clone();
    slatR.position.x = bxX + bxW / 2;
    barBottleBoxAfter.add(slatL, slatR);
  }
  setShadows(barBottleBoxAfter, true, true);
  tagInteractive(barBottleBoxAfter, 'bar-bottle-box');
  group.add(barBottleBoxAfter);

  // ==================== 4. CORRIDOR-FACING DESSERT VITRINE & POS ORDER COUNTER ====================
  const aisleCounterBody = new THREE.Mesh(new THREE.BoxGeometry(0.56, barH - 0.04, 1.74), mats.oakWood);
  aisleCounterBody.position.set(-0.24, (barH - 0.04) / 2, 0.65);
  setShadows(aisleCounterBody, true, true);
  group.add(aisleCounterBody);

  const posTop = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.042, 0.72), mats.whiteCountertop);
  posTop.position.set(-0.24, barH, 0.12);
  setShadows(posTop, true, true);
  group.add(posTop);

  const menuSheet = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.3), mats.glossyWhiteCeramic);
  menuSheet.rotation.x = -Math.PI / 2;
  menuSheet.position.set(-0.25, barH + 0.023, 0.14);
  const barMat = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.008, 0.36), mats.blackMetal);
  barMat.position.set(-0.24, barH + 0.025, -0.08);
  const napkinOrg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.2), mats.blackMetal);
  napkinOrg.position.set(-0.26, barH + 0.08, 0.36);
  group.add(menuSheet, barMat, napkinOrg);

  const posStickers = new THREE.Mesh(
    new THREE.PlaneGeometry(0.58, 0.29),
    new THREE.MeshBasicMaterial({ map: createPosStickersTexture(), transparent: true })
  );
  posStickers.rotation.y = -Math.PI / 2;
  posStickers.position.set(-0.525, 0.7, 0.08);
  group.add(posStickers);

  const vitrine = new THREE.Group();
  vitrine.position.set(-0.2, 0.86, 1.02);

  const vBase = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.16, 0.96), mats.whiteCountertop);
  vBase.position.y = 0.08;
  const vGlass = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.48, 0.94), mats.glassVitrine);
  vGlass.position.y = 0.4;
  const vShelf1 = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.01, 0.88), mats.glassVitrine);
  vShelf1.position.y = 0.36;
  vitrine.add(vBase, vGlass, vShelf1);

  const eclairTray = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.012, 0.34), mats.glossyWhiteCeramic);
  eclairTray.position.set(-0.08, 0.17, -0.05);
  vitrine.add(eclairTray);
  for (let e = 0; e < 4; e++) {
    const ec = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.036, 0.044), mats.propPastry);
    ec.position.set(-0.08, 0.195, -0.17 + e * 0.075);
    vitrine.add(ec);
  }
  for (let b = 0; b < 4; b++) {
    const soda = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.18, 8), mats.propDarkGlass);
    soda.position.set(-0.1, 0.25, 0.22 + b * 0.062);
    vitrine.add(soda);
  }
  const menuStand = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.26, 0.36), mats.darkOakWood);
  menuStand.position.set(-0.05, 0.77, -0.18);
  vitrine.add(menuStand);
  setShadows(vitrine, true, true);
  group.add(vitrine);

  // BURLAP «Região do Cerrado Mineiro»
  const burlapX = -0.528;
  const burlapBefore = new THREE.Group();
  const messyGeo = new THREE.PlaneGeometry(0.84, 0.62, 6, 6);
  const mPos = messyGeo.attributes.position;
  for (let i = 0; i < mPos.count; i++) {
    mPos.setZ(i, Math.sin(mPos.getX(i) * 10 + mPos.getY(i) * 6) * 0.016);
  }
  messyGeo.computeVertexNormals();
  const messyBurlap = new THREE.Mesh(messyGeo, mats.burlapMessy);
  messyBurlap.rotation.y = -Math.PI / 2;
  messyBurlap.rotation.z = 0.025;
  messyBurlap.position.set(burlapX - 0.01, 0.56, 1.02);
  burlapBefore.add(messyBurlap);
  tagInteractive(burlapBefore, 'bar-tidy');
  group.add(burlapBefore);

  const burlapAfter = new THREE.Group();
  const neatBurlap = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.58), mats.burlapNeat);
  neatBurlap.rotation.y = -Math.PI / 2;
  neatBurlap.position.set(burlapX - 0.008, 0.56, 1.02);
  burlapAfter.add(neatBurlap);
  const bfT = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.026, 0.84), mats.darkOakWood);
  bfT.position.set(burlapX - 0.01, 0.56 + 0.295, 1.02);
  const bfB = bfT.clone();
  bfB.position.y = 0.56 - 0.295;
  const bfL = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.61, 0.026), mats.darkOakWood);
  bfL.position.set(burlapX - 0.01, 0.56, 1.02 - 0.41);
  const bfR = bfL.clone();
  bfR.position.z = 1.02 + 0.41;
  burlapAfter.add(bfT, bfB, bfL, bfR);
  setShadows(burlapAfter, true, true);
  tagInteractive(burlapAfter, 'bar-tidy');
  group.add(burlapAfter);

  // ==================== 5. RIGHT-WALL BACK-BAR: FRIDGE + SINK + 3-TIER SHELVES ====================
  const backH = 0.88;

  const fridge = new THREE.Group();
  const frBody = new THREE.Mesh(new THREE.BoxGeometry(0.64, backH, 1.24), mats.brushedSteel);
  frBody.position.set(1.76, backH / 2, 1.02);
  fridge.add(frBody);
  [-0.36, 0.08].forEach((dz) => {
    const dr = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.72, 0.42), mats.brushedSteel);
    dr.position.set(1.43, 0.46, 1.02 + dz);
    fridge.add(dr);
  });
  const cupDisp = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 0.22), mats.blackMetal);
  cupDisp.position.set(1.66, backH + 0.17, 0.56);
  const blender = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.36, 8), mats.blackMetal);
  blender.position.set(1.82, backH + 0.18, 0.68);
  const kettle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 0.15, 10), mats.blackMetal);
  kettle.position.set(1.72, backH + 0.075, 0.92);
  fridge.add(cupDisp, blender, kettle);
  [mats.propYellow, mats.propOrange, mats.coffeeBeansDark, mats.propRed].forEach((m, i) => {
    const syr = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.25, 8), m);
    syr.position.set(1.84, backH + 0.125, 1.25 + i * 0.08);
    fridge.add(syr);
  });
  setShadows(fridge, true, true);
  group.add(fridge);

  const sinkCab = new THREE.Mesh(new THREE.BoxGeometry(0.64, backH, 1.02), mats.oakWood);
  sinkCab.position.set(1.76, backH / 2, -0.16);
  const sinkTop = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.036, 1.05), mats.whiteCountertop);
  sinkTop.position.set(1.75, backH + 0.018, -0.16);
  const sinkBasin = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.02, 0.48), mats.brushedSteel);
  sinkBasin.position.set(1.74, backH + 0.03, -0.24);
  [-0.22, -0.08].forEach((hz) => {
    const h = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.14, 0.018), mats.whiteCountertop);
    h.position.set(1.43, 0.64, hz);
    group.add(h);
  });
  setShadows(sinkCab, true, true);
  group.add(sinkCab, sinkTop, sinkBasin);

  const faucet = new THREE.Group();
  faucet.position.set(1.96, backH + 0.036, -0.22);
  const fStem = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.015, 0.28, 8), mats.blackMetal);
  fStem.position.y = 0.14;
  const fArch = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.011, 8, 12, Math.PI), mats.blackMetal);
  fArch.position.set(-0.08, 0.28, 0);
  const filterTap = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.2, 6), mats.chrome);
  filterTap.position.set(0, 0.1, 0.14);
  faucet.add(fStem, fArch, filterTap);
  group.add(faucet);

  const soapBefore = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.12), mats.propYellow);
  soapBefore.position.set(1.94, backH + 0.12, -0.44);
  tagInteractive(soapBefore, 'bar-tidy');
  group.add(soapBefore);

  const dispenserAfter = new THREE.Group();
  const dB = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.13, 10), mats.blackMetal);
  dB.position.y = 0.065;
  const dP = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.04, 8), mats.blackMetal);
  dP.position.y = 0.15;
  dispenserAfter.add(dB, dP);
  dispenserAfter.position.set(1.94, backH + 0.036, -0.44);
  tagInteractive(dispenserAfter, 'bar-tidy');
  group.add(dispenserAfter);

  const shelfZCenter = 0.62;
  const shelfLen = 1.85;
  const shelfGroup = new THREE.Group();

  [1.66, 1.98, 2.3].forEach((sy) => {
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.028, shelfLen), mats.oakWood);
    board.position.set(1.94, sy, shelfZCenter);
    setShadows(board, true, true);
    shelfGroup.add(board);
  });
  [-0.25, 0.62, 1.48].forEach((bz) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.68, 0.022), mats.blackMetal);
    rail.position.set(1.82, 1.98, bz);
    shelfGroup.add(rail);
  });

  [0.2, 0.55, 0.9].forEach((vz) => {
    const srv = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.056, 0.1, 10), mats.glassVitrine);
    srv.position.set(1.92, 1.72, vz);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.075, 10), mats.blackMetal);
    cone.rotation.x = Math.PI;
    cone.position.set(1.92, 1.8, vz);
    shelfGroup.add(srv, cone);
  });
  for (let r = 0; r < 3; r++) {
    const rBag = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.22, 0.12), mats.redGrinder);
    rBag.position.set(1.92, 2.42, 1.15 + r * 0.16);
    shelfGroup.add(rBag);
  }

  const shelfBeforeClutter = new THREE.Group();
  [0.52, 0.78].forEach((pz, i) => {
    const ptg = new THREE.Mesh(
      new THREE.BoxGeometry(0.02, 0.34, 0.26),
      new THREE.MeshStandardMaterial({ map: createBeforeShelfPaintingTexture(i), roughness: 0.6 })
    );
    ptg.position.set(2.02, 2.49, pz);
    shelfBeforeClutter.add(ptg);
  });
  const bust = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 6), mats.glossyWhiteCeramic);
  bust.scale.set(0.85, 1.25, 0.9);
  bust.position.set(1.9, 2.42, 0.66);
  shelfBeforeClutter.add(bust);
  for (let c = 0; c < 2; c++) {
    const cert = new THREE.Mesh(
      new THREE.PlaneGeometry(0.22, 0.28),
      new THREE.MeshStandardMaterial({ map: createSCACertificateTexture(c), roughness: 0.55 })
    );
    cert.rotation.y = -Math.PI / 2;
    cert.position.set(2.06, 2.46, -0.15 + c * 0.26);
    shelfBeforeClutter.add(cert);
  }
  tagInteractive(shelfBeforeClutter, 'bar-tidy');
  shelfGroup.add(shelfBeforeClutter);

  const shelfAfterClean = new THREE.Group();
  for (let c = 0; c < 3; c++) {
    const cz = -0.12 + c * 0.38;
    const certGrp = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.34, 0.26), mats.blackMetal);
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(0.22, 0.3),
      new THREE.MeshStandardMaterial({ map: createSCACertificateTexture(c), roughness: 0.5 })
    );
    face.rotation.y = -Math.PI / 2;
    face.position.x = -0.012;
    certGrp.add(frame, face);
    certGrp.position.set(2.04, 2.49, cz);
    shelfAfterClean.add(certGrp);
  }
  tagInteractive(shelfAfterClean, 'bar-tidy');
  shelfGroup.add(shelfAfterClean);
  group.add(shelfGroup);

  // ==================== 6. REAR BAR RETURN COUNTER: ICE MAKER + GRILL + OPEN LOWER BAR ====================
  const rearCounterTop = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.04, 0.58), mats.whiteCountertop);
  rearCounterTop.position.set(1.12, barH - 0.02, -0.96);
  setShadows(rearCounterTop, true, true);
  group.add(rearCounterTop);

  const rearSideL = new THREE.Mesh(new THREE.BoxGeometry(0.04, barH - 0.04, 0.56), mats.oakWood);
  rearSideL.position.set(0.42, (barH - 0.04) / 2, -0.96);
  const rearSideR = new THREE.Mesh(new THREE.BoxGeometry(0.04, barH - 0.04, 0.56), mats.oakWood);
  rearSideR.position.set(1.82, (barH - 0.04) / 2, -0.96);
  group.add(rearSideL, rearSideR);

  const iceMaker = new THREE.Group();
  iceMaker.position.set(1.66, barH, -0.98);
  const imBody = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.58, 0.42), mats.brushedSteel);
  imBody.position.y = 0.29;
  const imDoor = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.04), mats.brushedSteel);
  imDoor.position.set(0, 0.18, -0.21);
  imDoor.rotation.x = 0.16;
  const imLed = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.02), mats.propGreen);
  imLed.position.set(0.15, 0.48, -0.21);
  iceMaker.add(imBody, imDoor, imLed);
  setShadows(iceMaker, true, true);
  group.add(iceMaker);

  const grill = new THREE.Group();
  grill.position.set(1.04, barH, -1.0);
  const gB = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.075, 0.34), mats.blackMetal);
  gB.position.y = 0.038;
  const gLid = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.32), mats.brushedSteel);
  gLid.position.y = 0.095;
  grill.add(gB, gLid);
  setShadows(grill, true, true);
  group.add(grill);

  const lowerBarBefore = new THREE.Group();
  const blueTrash = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.48, 10), mats.propBlue);
  blueTrash.position.set(0.68, 0.24, -0.95);
  const jug1 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.065, 0.32, 8), mats.whiteCountertop);
  jug1.position.set(1.08, 0.16, -0.95);
  const jug2 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.28, 8), mats.propOrange);
  jug2.position.set(1.26, 0.14, -0.98);
  lowerBarBefore.add(blueTrash, jug1, jug2);
  tagInteractive(lowerBarBefore, 'bar-tidy');
  group.add(lowerBarBefore);

  const lowerBarAfter = new THREE.Group();
  const cGeo = new THREE.PlaneGeometry(1.36, barH - 0.08, 16, 1);
  const cp = cGeo.attributes.position;
  for (let i = 0; i < cp.count; i++) {
    cp.setZ(i, Math.sin(cp.getX(i) * 18) * 0.016);
  }
  cGeo.computeVertexNormals();
  const barCurtain = new THREE.Mesh(cGeo, mats.barCurtainWoodTone);
  barCurtain.position.set(1.12, (barH - 0.08) / 2 + 0.02, -1.23);
  setShadows(barCurtain, true, true);
  lowerBarAfter.add(barCurtain);
  tagInteractive(lowerBarAfter, 'bar-tidy');
  group.add(lowerBarAfter);

  // ==================== 7. HIDDEN WARM 2700K LED STRIPS + LIGHTWEIGHT GLOW SPRITES ====================
  const ledGroup = new THREE.Group();
  [1.64, 1.96, 2.28].forEach((sy) => {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.01, shelfLen - 0.08), mats.ledWarmStrip);
    s.position.set(1.98, sy, shelfZCenter);
    ledGroup.add(s);
  });
  const frontBarLed = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.012, 0.014), mats.ledWarmStrip);
  frontBarLed.position.set(0.68, barH - 0.032, 2.25);
  const aisleBarLed = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.012, 0.68), mats.ledWarmStrip);
  aisleBarLed.position.set(-0.535, barH - 0.032, 0.12);
  ledGroup.add(frontBarLed, aisleBarLed);

  const ledSprites = [];
  [
    [1.82, 1.85, 0.25, 1.1],
    [1.82, 1.85, 1.05, 1.1],
    [0.68, 0.85, 2.28, 1.0],
  ].forEach(([lx, ly, lz, sc]) => {
    const sp = new THREE.Sprite(mats.glowWarmSprite);
    sp.position.set(lx, ly, lz);
    sp.scale.set(sc, sc * 0.55, 1);
    ledGroup.add(sp);
    ledSprites.push(sp);
  });

  tagInteractive(ledGroup, 'led-lighting');
  group.add(ledGroup);

  scene.add(group);

  return {
    group,
    updateMode(isAfter) {
      towerBeforeClutter.visible = !isAfter;
      barBottlesBefore.visible = !isAfter;
      barBottleBoxAfter.visible = isAfter;
      burlapBefore.visible = !isAfter;
      burlapAfter.visible = isAfter;
      soapBefore.visible = !isAfter;
      dispenserAfter.visible = isAfter;
      shelfBeforeClutter.visible = !isAfter;
      shelfAfterClean.visible = isAfter;
      lowerBarBefore.visible = !isAfter;
      lowerBarAfter.visible = isAfter;
      ledGroup.visible = isAfter;
    },
    updateTime(isEvening, isAfter) {
      ledSprites.forEach((sp) => {
        sp.visible = isEvening && isAfter;
      });
    },
  };
}
