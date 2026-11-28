import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { createChalkboardTexture, createShopSignTexture } from '../textures.js';
import { setShadows, tagInteractive } from './materials.js';

/**
 * Zone 4: Photo-exact Left Corridor, Column with White Looped Neon, and Tall Archway (Photos 5, 6, 11)
 * - Column 2 (X = -0.52, Z = -0.38) with white sculptural looped ribbon neon light (exact Photo 6 shape!)
 * - Left wall Before: Klima AC + curved white pipe, black router & dangling cable loop, leaning chalkboard A-frame, black standing coat rack with jacket, white folding bench
 * - Left wall After: bench & floor rack removed, tall real-reflective Mirror in thin black frame, compact wooden wall coat rack with black hooks, white cable box, wall-painted AC pipe
 * - Tall left archway (Z = -2.35..-1.15) into adjacent shop:
 *     1. «Открытая арка»: clean painted reveals, tall narrow privacy plant at sofa edge, hanging shop sign
 *     2. «Плотная штора»: floor-to-ceiling pleated linen curtain (#E8DFD1) on concealed track
 */
export function buildCorridorZone(scene, mats) {
  const group = new THREE.Group();
  group.name = 'CorridorZone';

  // ==================== 1. COLUMN 2 WHITE SCULPTURAL LOOPED NEON LIGHT (Photo 6!) ====================
  const neonGroup = new THREE.Group();
  neonGroup.position.set(-0.52, 2.38, -0.2);

  // Graceful sculptural ribbon loop matching Photo 6 (curving gracefully up-right and looping around)
  const neonCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.18, -0.24, 0.04),
    new THREE.Vector3(-0.08, -0.02, 0.05),
    new THREE.Vector3(0.14, 0.14, 0.06),
    new THREE.Vector3(0.28, 0.02, 0.05),
    new THREE.Vector3(0.2, -0.14, 0.04),
    new THREE.Vector3(0.06, -0.04, 0.05),
    new THREE.Vector3(0.14, 0.18, 0.05),
    new THREE.Vector3(0.32, 0.28, 0.04),
  ]);
  const neonTube = new THREE.Mesh(new THREE.TubeGeometry(neonCurve, 44, 0.011, 8, false), mats.neonWhite);
  neonGroup.add(neonTube);

  const neonLight = new THREE.PointLight('#fff4e6', 0.65, 3.8, 1.8);
  neonLight.position.set(-0.52, 2.36, 0.1);
  group.add(neonGroup, neonLight);

  // ==================== 2. WALL-MOUNTED KLIMA SPLIT AC & CURVED PIPE (Photos 5 & 11) ====================
  const acUnit = new THREE.Group();
  acUnit.position.set(-1.98, 2.26, 3.74);
  const acBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.25, 0.72),
    new THREE.MeshStandardMaterial({ color: '#f3f2ee', roughness: 0.3 })
  );
  const acLip = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.05, 0.64), mats.darkStorefrontMetal);
  acLip.position.set(0.105, -0.065, 0);
  acUnit.add(acBody, acLip);
  setShadows(acUnit, true, true);
  group.add(acUnit);

  // Curved condensate pipe dropping down beside the entrance door frame (Photo 5!)
  const pipeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.06, 2.15, 4.02),
    new THREE.Vector3(-2.06, 1.4, 4.18),
    new THREE.Vector3(-2.06, 0.52, 4.24),
    new THREE.Vector3(-2.06, 0.14, 4.32),
  ]);
  const acPipe = new THREE.Mesh(new THREE.TubeGeometry(pipeCurve, 22, 0.022, 8, false), mats.pipePaintedWall);
  tagInteractive(acPipe, 'wall-paint');
  group.add(acPipe);

  // ==================== 3. LEFT CORRIDOR WALL: BEFORE ELEMENTS (Photos 5, 6, 11) ====================
  const corridorBefore = new THREE.Group();

  // Exposed black Wi-Fi router & dangling curved cable loop next to AC (Photo 11: Z = +3.18, Y = 2.22)
  const routerGroup = new THREE.Group();
  routerGroup.position.set(-2.05, 2.22, 3.18);
  const routerBox = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.24), mats.blackMetal);
  routerGroup.add(routerBox);
  const danglingLoop = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.02, -0.04, 0.16),
    new THREE.Vector3(0.03, -0.45, 0.02),
    new THREE.Vector3(0.02, -0.35, -0.22),
    new THREE.Vector3(0.01, 0.08, -0.3),
  ]);
  const wireMesh = new THREE.Mesh(new THREE.TubeGeometry(danglingLoop, 22, 0.005, 6, false), mats.blackMetal);
  routerGroup.add(wireMesh);
  tagInteractive(routerGroup, 'window-decor');
  corridorBefore.add(routerGroup);

  // Leaning black chalkboard A-frame tucked inside by door (Photos 5 & 11 — moves outside in After!)
  const innerChalk = new THREE.Group();
  innerChalk.position.set(-1.96, 0.45, 3.55);
  innerChalk.rotation.z = -0.14;
  const icFrame = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.9, 0.54), mats.blackMetal);
  const icFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.78),
    new THREE.MeshStandardMaterial({ map: createChalkboardTexture(), roughness: 0.88 })
  );
  icFace.rotation.y = Math.PI / 2;
  icFace.position.x = 0.018;
  innerChalk.add(icFrame, icFace);
  setShadows(innerChalk, true, true);
  tagInteractive(innerChalk, 'facade-decor');
  corridorBefore.add(innerChalk);

  // Standing black coat rack with dark coat (Photos 5 & 11: Z = +2.92)
  const floorRack = new THREE.Group();
  floorRack.position.set(-1.76, 0, 2.92);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 1.72, 10), mats.blackMetal);
  pole.position.y = 0.86;
  floorRack.add(pole);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.3, 8), mats.blackMetal);
    foot.position.set(Math.cos(a) * 0.12, 0.07, Math.sin(a) * 0.12);
    foot.rotation.set(Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1);
    const prong = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.22, 8), mats.blackMetal);
    prong.position.set(Math.cos(a) * 0.06, 1.66, Math.sin(a) * 0.06);
    prong.rotation.set(Math.sin(a) * 0.48, 0, -Math.cos(a) * 0.48);
    floorRack.add(foot, prong);
  }
  // Draped dark winter jacket silhouette on coat rack
  const jacket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.16, 0.78, 12),
    new THREE.MeshStandardMaterial({ color: '#1b1d20', roughness: 0.9 })
  );
  jacket.position.set(0.05, 1.12, 0.03);
  floorRack.add(jacket);
  setShadows(floorRack, true, true);
  tagInteractive(floorRack, 'mirror-corridor');
  corridorBefore.add(floorRack);

  // White folding plastic bench along mid-corridor left wall (Photo 6 & 11: Z = +1.05)
  const bench = new THREE.Group();
  bench.position.set(-1.88, 0, 1.05);
  const benchTop = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.04, 1.48),
    new THREE.MeshStandardMaterial({ color: '#ecebe7', roughness: 0.38 })
  );
  benchTop.position.y = 0.44;
  bench.add(benchTop);
  [-0.58, 0.58].forEach((bz) => {
    [-0.1, 0.1].forEach((bx) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.44, 8), mats.darkStorefrontMetal);
      leg.position.set(bx, 0.22, bz);
      bench.add(leg);
    });
  });
  setShadows(bench, true, true);
  tagInteractive(bench, 'mirror-corridor');
  corridorBefore.add(bench);
  group.add(corridorBefore);

  // ==================== 4. LEFT CORRIDOR WALL: AFTER ELEMENTS ====================
  const corridorAfter = new THREE.Group();

  // Large Tall Vertical Mirror in thin black frame (Real Reflector photo zone! Z = +1.42)
  const mirrorGroup = new THREE.Group();
  mirrorGroup.position.set(-2.075, 1.18, 1.42);
  const mirrorW = 0.84;
  const mirrorH = 1.96;

  const mirrorReflector = new Reflector(new THREE.PlaneGeometry(mirrorW, mirrorH), {
    clipBias: 0.003,
    textureWidth: 256,
    textureHeight: 512,
    color: 0xd9d7d3,
  });
  mirrorReflector.rotation.y = Math.PI / 2;
  mirrorReflector.position.x = 0.016;
  mirrorGroup.add(mirrorReflector);

  const ft = 0.022;
  const fd = 0.03;
  const mfTop = new THREE.Mesh(new THREE.BoxGeometry(fd, ft, mirrorW + ft * 2), mats.blackMetal);
  mfTop.position.set(0.008, mirrorH / 2 + ft / 2, 0);
  const mfBot = mfTop.clone();
  mfBot.position.y = -(mirrorH / 2 + ft / 2);
  const mfL = new THREE.Mesh(new THREE.BoxGeometry(fd, mirrorH, ft), mats.blackMetal);
  mfL.position.set(0.008, 0, -(mirrorW / 2 + ft / 2));
  const mfR = mfL.clone();
  mfR.position.z = mirrorW / 2 + ft / 2;
  const mirrorBack = new THREE.Mesh(new THREE.BoxGeometry(0.012, mirrorH + 0.02, mirrorW + 0.02), mats.blackMetal);
  mirrorGroup.add(mfTop, mfBot, mfL, mfR, mirrorBack);
  setShadows(mirrorGroup, true, false);
  tagInteractive(mirrorGroup, 'mirror-corridor');
  corridorAfter.add(mirrorGroup);

  // Compact wall-mounted warm-oak coat rack with 5 matte black hooks (Z = +2.82, Y = 1.66)
  const wallRack = new THREE.Group();
  wallRack.position.set(-2.065, 1.66, 2.82);
  const rackBoard = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.1, 0.68), mats.oakWood);
  wallRack.add(rackBoard);
  for (let h = 0; h < 5; h++) {
    const hz = -0.26 + h * 0.13;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.05, 8), mats.blackMetal);
    stem.rotation.z = Math.PI / 2;
    stem.position.set(0.03, 0, hz);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), mats.blackMetal);
    knob.position.set(0.056, 0.01, hz);
    wallRack.add(stem, knob);
  }
  setShadows(wallRack, true, true);
  tagInteractive(wallRack, 'mirror-corridor');
  corridorAfter.add(wallRack);

  // Neat white cable box concealing black router & cable loop under/beside AC (Z = +3.18, Y = 2.22)
  const cableBox = new THREE.Group();
  cableBox.position.set(-2.02, 2.22, 3.18);
  const cbMain = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.22, 0.34), mats.whiteCableBox);
  const cbTrunk = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.028, 0.36), mats.whiteCableBox);
  cbTrunk.position.set(-0.055, 0.04, 0.28);
  cableBox.add(cbMain, cbTrunk);
  setShadows(cableBox, true, true);
  tagInteractive(cableBox, 'window-decor');
  corridorAfter.add(cableBox);

  group.add(corridorAfter);

  // ==================== 5. TALL ARCHWAY INTO NEIGHBORING SHOP (Z = -2.35..-1.15) ====================

  // Option A: «Открытая арка» (Clean painted reveals + tall narrow privacy plant + hanging shop sign)
  const archOpenAfter = new THREE.Group();
  const archPlant = new THREE.Group();
  archPlant.position.set(-1.94, 0, -2.22);
  const planter = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.12, 0.38, 18), mats.matteWhiteCeramic);
  planter.position.y = 0.19;
  archPlant.add(planter);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const lh = 0.78 + (i % 4) * 0.2;
    const blade = new THREE.Mesh(
      new THREE.ConeGeometry(0.032, lh, 5),
      i % 2 === 0 ? mats.leafGreen : mats.leafDarkGreen
    );
    blade.scale.set(1, 1, 0.25);
    blade.position.set(Math.cos(a) * 0.04, 0.38 + lh / 2, Math.sin(a) * 0.04);
    blade.rotation.set(Math.sin(a) * 0.09, a, -Math.cos(a) * 0.09);
    archPlant.add(blade);
  }
  setShadows(archPlant, true, true);
  archOpenAfter.add(archPlant);

  // Neat hanging sign on neighbor-shop side of arch lintel
  const hangSign = new THREE.Group();
  hangSign.position.set(-2.46, 2.58, -1.75);
  const signBoard = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.2, 0.64), mats.darkOakWood);
  const signMat = new THREE.MeshStandardMaterial({ map: createShopSignTexture(), roughness: 0.55 });
  const signF = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.175), signMat);
  signF.rotation.y = Math.PI / 2;
  signF.position.x = 0.014;
  const signB = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.175), signMat);
  signB.rotation.y = -Math.PI / 2;
  signB.position.x = -0.014;
  hangSign.add(signBoard, signF, signB);
  [-0.22, 0.22].forEach((rz) => {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.28, 8), mats.blackMetal);
    rod.position.set(0, 0.22, rz);
    hangSign.add(rod);
  });
  archOpenAfter.add(hangSign);
  tagInteractive(archOpenAfter, 'arch-zone');
  group.add(archOpenAfter);

  // Option B: «Плотная штора» (Floor-to-ceiling pleated linen curtain #E8DFD1 on concealed track)
  const archCurtainAfter = new THREE.Group();
  const cWidth = 1.32;
  const cHeight = 2.88;
  const cGeo = new THREE.PlaneGeometry(cWidth, cHeight, 44, 8);
  const cPos = cGeo.attributes.position;
  for (let i = 0; i < cPos.count; i++) {
    const u = cPos.getX(i);
    const v = cPos.getY(i);
    const normY = (v + cHeight / 2) / cHeight;
    const pleat = Math.sin(u * 26) * 0.045 + Math.cos(u * 13) * 0.015;
    cPos.setZ(i, pleat * (1 + (1 - normY) * 0.15));
  }
  cGeo.computeVertexNormals();
  const linenMesh = new THREE.Mesh(cGeo, mats.linenCurtain);
  linenMesh.rotation.y = Math.PI / 2;
  linenMesh.position.set(-2.14, cHeight / 2 + 0.01, -1.75);
  setShadows(linenMesh, true, true);
  archCurtainAfter.add(linenMesh);

  const track = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.022, cWidth + 0.06), mats.whiteCableBox);
  track.position.set(-2.14, cHeight + 0.018, -1.75);
  archCurtainAfter.add(track);
  tagInteractive(archCurtainAfter, 'arch-zone');
  group.add(archCurtainAfter);

  scene.add(group);

  let currentAfter = true;
  let currentArchMode = 'open';

  const syncVisibility = () => {
    corridorBefore.visible = !currentAfter;
    corridorAfter.visible = currentAfter;
    acPipe.material = currentAfter ? mats.pipePaintedWall : mats.pipeBareWhite;
    archOpenAfter.visible = currentAfter && currentArchMode === 'open';
    archCurtainAfter.visible = currentAfter && currentArchMode === 'curtain';
  };

  syncVisibility();

  return {
    group,
    neonLight,
    updateMode(isAfter) {
      currentAfter = isAfter;
      syncVisibility();
    },
    updateArchMode(archMode) {
      currentArchMode = archMode;
      syncVisibility();
    },
    updateTime(isEvening) {
      neonLight.intensity = isEvening ? 1.65 : 0.45;
    },
  };
}
