import * as THREE from 'three';
import { setShadows, tagInteractive } from './materials.js';

/**
 * Photo-accurate Qazbek's Coffee architectural shell:
 * Width: 4.2m (X: -2.1 to +2.1), Depth: 8.8m (Z: -4.4 to +4.4), Ceiling: 3.35m
 * - Glossy white Calacatta marble floor
 * - Two structural white columns separating corridor from bar/window
 * - Tall rounded left archway (Z: -2.35..-1.15, H: 2.85m) into neighboring shop with silhouetted shelves
 * - White marble backsplash behind bar sink & fridge on right wall
 * - Exterior sidewalk & dark corrugated awning overhang above storefront
 */
export function buildArchitecture(scene, mats) {
  const group = new THREE.Group();
  group.name = 'Architecture';

  const W = 4.2; // X: -2.1..+2.1
  const D = 8.8; // Z: -4.4..+4.4
  const H = 3.35; // Y: 0..3.35

  // 1. Glossy White Marble Porcelain Floor
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), mats.marbleFloor);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  // 2. High White Ceiling (auto-hidden in top-down plan view)
  const ceilingGroup = new THREE.Group();
  ceilingGroup.name = 'CeilingGroup';
  const ceilingMesh = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.16, D + 0.16), mats.ceilingWhite);
  ceilingMesh.rotation.x = Math.PI / 2;
  ceilingMesh.position.y = H;
  ceilingMesh.receiveShadow = true;
  ceilingGroup.add(ceilingMesh);
  group.add(ceilingGroup);

  const corridorWalls = [];
  const windowWalls = [];
  const loungeRightWalls = [];
  const plainWalls = [];
  const accentWalls = [];

  // 3. RIGHT WALL (X = +2.1) split accurately into 3 functional bands:
  // A) Window seating wall (Z = +2.05 to +4.4 -> length 2.35m, yellow band below Flavor Wheel in Before)
  const rightWindow = new THREE.Mesh(new THREE.PlaneGeometry(2.35, H), mats.wallMilkBeige);
  rightWindow.rotation.y = -Math.PI / 2;
  rightWindow.position.set(2.1, H / 2, 3.225);
  rightWindow.receiveShadow = true;
  tagInteractive(rightWindow, 'wall-paint');
  windowWalls.push(rightWindow);
  group.add(rightWindow);

  // B) Back-bar wall (Z = -1.15 to +2.05 -> length 3.2m, white above marble backsplash)
  const rightBar = new THREE.Mesh(new THREE.PlaneGeometry(3.2, H), mats.wallMilkBeige);
  rightBar.rotation.y = -Math.PI / 2;
  rightBar.position.set(2.1, H / 2, 0.45);
  rightBar.receiveShadow = true;
  tagInteractive(rightBar, 'wall-paint');
  plainWalls.push(rightBar);
  group.add(rightBar);

  // White marble backsplash behind back-bar sink & stainless fridge (Photos 8 & 12)
  const backsplash = new THREE.Mesh(new THREE.PlaneGeometry(2.85, 0.78), mats.marbleBacksplash);
  backsplash.rotation.y = -Math.PI / 2;
  backsplash.position.set(2.092, 1.24, 0.35);
  backsplash.receiveShadow = true;
  group.add(backsplash);

  // C) Rear right wall between sofa and ice maker (Z = -4.4 to -1.15 -> length 3.25m, uneven yellow patch in Before! Photo 15)
  const rightLounge = new THREE.Mesh(new THREE.PlaneGeometry(3.25, H), mats.wallMilkBeige);
  rightLounge.rotation.y = -Math.PI / 2;
  rightLounge.position.set(2.1, H / 2, -2.775);
  rightLounge.receiveShadow = true;
  tagInteractive(rightLounge, 'wall-paint');
  loungeRightWalls.push(rightLounge);
  group.add(rightLounge);

  // Subtle corner wall pilaster on right window corner (visible in Photo 2 & 4!)
  const rightPilaster = new THREE.Mesh(new THREE.BoxGeometry(0.22, H, 0.48), mats.wallMilkBeige);
  rightPilaster.position.set(1.99, H / 2, 4.16);
  setShadows(rightPilaster, true, true);
  tagInteractive(rightPilaster, 'wall-paint');
  windowWalls.push(rightPilaster);
  group.add(rightPilaster);

  // 4. REAR WALL BEHIND SOFA (Z = -4.4, X: -2.1..+2.1)
  const rearWall = new THREE.Mesh(new THREE.PlaneGeometry(W, H), mats.wallAccent);
  rearWall.position.set(0, H / 2, -4.4);
  rearWall.receiveShadow = true;
  tagInteractive(rearWall, 'accent-wall');
  accentWalls.push(rearWall);
  group.add(rearWall);

  // 5. LEFT WALL (X = -2.1) WITH TALL ARCHWAY CUTOUT (Z = -2.35..-1.15, H = 2.85m - exact Photo 6!)
  // Front corridor wall (Z = -1.15 to +4.4 -> length 5.55m, high butter-yellow band in Before!)
  const leftFront = new THREE.Mesh(new THREE.PlaneGeometry(5.55, H), mats.wallMilkBeige);
  leftFront.rotation.y = Math.PI / 2;
  leftFront.position.set(-2.1, H / 2, 1.625);
  leftFront.receiveShadow = true;
  tagInteractive(leftFront, 'wall-paint');
  corridorWalls.push(leftFront);
  group.add(leftFront);

  // Rear left wall beside sofa (Z = -4.4 to -2.35 -> length 2.05m)
  const leftRear = new THREE.Mesh(new THREE.PlaneGeometry(2.05, H), mats.wallMilkBeige);
  leftRear.rotation.y = Math.PI / 2;
  leftRear.position.set(-2.1, H / 2, -3.375);
  leftRear.receiveShadow = true;
  tagInteractive(leftRear, 'wall-paint');
  windowWalls.push(leftRear);
  group.add(leftRear);

  // Archway upper header & deep reveals (Photo 6: tall elegant rounded top arch)
  const archW = 1.2;
  const archZCenter = -1.75;
  const archTopY = 2.86;
  const archLintel = new THREE.Mesh(new THREE.BoxGeometry(0.24, H - archTopY, archW + 0.04), mats.wallMilkBeige);
  archLintel.position.set(-2.22, archTopY + (H - archTopY) / 2, archZCenter);
  setShadows(archLintel, true, true);
  tagInteractive(archLintel, 'arch-zone');
  plainWalls.push(archLintel);
  group.add(archLintel);

  // Arch jamb sides
  [-2.35, -1.15].forEach((jz) => {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.24, archTopY, 0.05), mats.wallMilkBeige);
    jamb.position.set(-2.22, archTopY / 2, jz);
    setShadows(jamb, true, true);
    tagInteractive(jamb, 'arch-zone');
    corridorWalls.push(jamb);
    group.add(jamb);
  });

  // Rounded arch corners
  const spShape = new THREE.Shape();
  spShape.moveTo(0, 0);
  spShape.lineTo(0.36, 0);
  spShape.lineTo(0.36, 0.36);
  spShape.absarc(0.36, 0, 0.36, Math.PI / 2, Math.PI, false);
  const spGeo = new THREE.ExtrudeGeometry(spShape, { depth: 0.24, bevelEnabled: false });

  const spFront = new THREE.Mesh(spGeo, mats.wallMilkBeige);
  spFront.rotation.set(0, Math.PI / 2, 0);
  spFront.scale.set(-1, 1, 1);
  spFront.position.set(-2.34, archTopY - 0.36, -1.15);
  tagInteractive(spFront, 'arch-zone');
  plainWalls.push(spFront);
  group.add(spFront);

  const spRear = new THREE.Mesh(spGeo, mats.wallMilkBeige);
  spRear.rotation.set(0, Math.PI / 2, 0);
  spRear.position.set(-2.34, archTopY - 0.36, -2.35);
  tagInteractive(spRear, 'arch-zone');
  plainWalls.push(spRear);
  group.add(spRear);

  // 6. TWO REAL STRUCTURAL WHITE COLUMNS SEPARATING CORRIDOR FROM BAR (Photos 3, 6, 8, 9!)
  // Column 1 (front-left of bar, holds wooden figurine/coffee shelf tower on its window side): X = -0.52, Z = +1.85
  const col1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, H, 0.32), mats.wallMilkBeige);
  col1.position.set(-0.52, H / 2, 1.82);
  setShadows(col1, true, true);
  tagInteractive(col1, 'wall-paint');
  plainWalls.push(col1);
  group.add(col1);

  // Column 2 (mid-corridor behind dessert vitrine, holds glowing white looped neon light!): X = -0.52, Z = -0.35
  const col2 = new THREE.Mesh(new THREE.BoxGeometry(0.32, H, 0.32), mats.wallMilkBeige);
  col2.position.set(-0.52, H / 2, -0.38);
  setShadows(col2, true, true);
  tagInteractive(col2, 'wall-paint');
  plainWalls.push(col2);
  group.add(col2);

  // 7. ADJACENT NEIGHBOR SHOP BEHIND LEFT ARCHWAY (Photo 6 shows bright grey shelves inside!)
  const neighborGroup = new THREE.Group();
  neighborGroup.name = 'AdjacentShop';

  const nFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 4.8),
    new THREE.MeshStandardMaterial({ color: '#c8c4bc', roughness: 0.65 })
  );
  nFloor.rotation.x = -Math.PI / 2;
  nFloor.position.set(-4.0, 0.002, -1.75);
  neighborGroup.add(nFloor);

  const nBackWall = new THREE.Mesh(new THREE.PlaneGeometry(4.8, H), mats.neighborWall);
  nBackWall.rotation.y = Math.PI / 2;
  nBackWall.position.set(-5.5, H / 2, -1.75);
  neighborGroup.add(nBackWall);

  const nSideF = new THREE.Mesh(new THREE.PlaneGeometry(3.4, H), mats.neighborWall);
  nSideF.rotation.y = Math.PI;
  nSideF.position.set(-3.9, H / 2, 0.65);
  neighborGroup.add(nSideF);

  const nSideR = new THREE.Mesh(new THREE.PlaneGeometry(3.4, H), mats.neighborWall);
  nSideR.position.set(-3.9, H / 2, -4.15);
  neighborGroup.add(nSideR);

  const nCeiling = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 4.8), mats.ceilingWhite);
  nCeiling.rotation.x = Math.PI / 2;
  nCeiling.position.set(-4.0, H, -1.75);
  ceilingGroup.add(nCeiling);

  // Retail shelving silhouettes visible right through the arch (exact Photo 6 feel!)
  [
    { x: -3.85, z: -2.6, rotY: 0 },
    { x: -3.85, z: -0.9, rotY: 0 },
    { x: -4.95, z: -1.75, rotY: Math.PI / 2 },
  ].forEach((rp) => {
    const rack = new THREE.Group();
    [-0.68, 0.68].forEach((ux) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.15, 0.36), mats.neighborShelfDark);
      post.position.set(ux, 1.075, 0);
      rack.add(post);
    });
    for (let s = 0; s < 5; s++) {
      const sy = 0.25 + s * 0.42;
      const sh = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.025, 0.34), mats.neighborShelfDark);
      sh.position.set(0, sy, 0);
      rack.add(sh);
      for (let b = 0; b < 5; b++) {
        const bw = 0.13 + ((b * 5 + s * 3) % 3) * 0.04;
        const bh = 0.15 + ((b * 3 + s) % 3) * 0.06;
        const item = new THREE.Mesh(
          new THREE.BoxGeometry(bw, bh, 0.2),
          (b + s) % 2 === 0 ? mats.neighborItemA : mats.neighborItemB
        );
        item.position.set(-0.5 + b * 0.25, sy + bh / 2 + 0.015, 0);
        rack.add(item);
      }
    }
    rack.position.set(rp.x, 0, rp.z);
    rack.rotation.y = rp.rotY;
    neighborGroup.add(rack);
  });

  // Emissive neighbor shop ceiling light strip (0 extra dynamic PointLights!)
  const shopStrip = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.03, 2.2),
    new THREE.MeshBasicMaterial({ color: '#f3f6ff' })
  );
  shopStrip.position.set(-3.9, H - 0.04, -1.75);
  ceilingGroup.add(shopStrip);
  group.add(neighborGroup);

  // 8. EXTERIOR SIDEWALK, NEIGHBOR STOREFRONTS & CORRUGATED AWNING OVERHANG (Photo 1!)
  const extGroup = new THREE.Group();
  extGroup.name = 'ExteriorContext';

  const sidewalk = new THREE.Mesh(new THREE.PlaneGeometry(16, 6.2), mats.sidewalk);
  sidewalk.rotation.x = -Math.PI / 2;
  sidewalk.position.set(0, -0.02, 7.5);
  sidewalk.receiveShadow = true;
  extGroup.add(sidewalk);

  const curb = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.12, 0.24),
    new THREE.MeshStandardMaterial({ color: '#9a968e', roughness: 0.88 })
  );
  curb.position.set(0, -0.06, 10.6);
  extGroup.add(curb);

  const asphalt = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 8),
    new THREE.MeshStandardMaterial({ color: '#34363a', roughness: 0.94 })
  );
  asphalt.rotation.x = -Math.PI / 2;
  asphalt.position.set(0, -0.11, 14.6);
  extGroup.add(asphalt);

  // Flanking exterior walls & dark corrugated roof canopy/awning (exact Photo 1!)
  const extLeft = new THREE.Mesh(new THREE.BoxGeometry(4.2, 4.2, 0.45), mats.exteriorFacadeWall);
  extLeft.position.set(-4.2, 2.1, 4.4);
  extGroup.add(extLeft);

  const extRight = new THREE.Mesh(new THREE.BoxGeometry(4.2, 4.2, 0.45), mats.exteriorFacadeWall);
  extRight.position.set(4.2, 2.1, 4.4);
  extGroup.add(extRight);

  // Deep dark overhang canopy above the storefront (Photo 1!)
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.55, 1.35), mats.darkStorefrontMetal);
  canopy.position.set(0, 3.68, 4.92);
  setShadows(canopy, true, true);
  extGroup.add(canopy);

  // Outdoor black metal trash/AC enclosure box on sidewalk left (Photo 1 foreground left!)
  const sideBox = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.72, 0.45), mats.darkStorefrontMetal);
  sideBox.position.set(-2.55, 0.36, 4.78);
  setShadows(sideBox, true, true);
  extGroup.add(sideBox);

  group.add(extGroup);
  scene.add(group);

  return {
    group,
    ceilingGroup,
    updateMode(isAfter) {
      corridorWalls.forEach((m) => {
        m.material = isAfter ? mats.wallMilkBeige : mats.wallBeforeCorridor;
      });
      windowWalls.forEach((m) => {
        m.material = isAfter ? mats.wallMilkBeige : mats.wallBeforeWindow;
      });
      loungeRightWalls.forEach((m) => {
        m.material = isAfter ? mats.wallMilkBeige : mats.wallBeforeLoungeRight;
      });
      plainWalls.forEach((m) => {
        m.material = isAfter ? mats.wallMilkBeige : mats.wallBeforePlainWhite;
      });
      accentWalls.forEach((m) => {
        m.material = isAfter ? mats.wallAccent : mats.wallOldMural;
      });
    },
    setAccentColor(hex) {
      mats.wallAccent.color.set(hex);
    },
  };
}
