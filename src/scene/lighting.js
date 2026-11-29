import * as THREE from 'three';
import { setShadows } from './materials.js';

/**
 * Ultra-Lightweight Ceiling Lighting Rig:
 * - Total dynamic lights reduced from 16 -> 5 (1 Directional Sun 1024x1024 + 1 Hemisphere + 3 Interior PointLights)
 * - Uses shared additive glow sprites on black dome pendants for warm 2700K evening ambiance with zero Bloom overhead!
 */
export function buildLighting(scene, mats, ceilingGroup) {
  const fixtureGroup = new THREE.Group();
  fixtureGroup.name = 'CeilingFixtures';

  const pendantGlowSprites = [];
  const ceilingY = 3.35;

  const innerDomeMat = new THREE.MeshStandardMaterial({
    color: '#dfba84',
    roughness: 0.45,
    metalness: 0.35,
    side: THREE.BackSide,
  });

  const domeGeo = new THREE.SphereGeometry(0.15, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.56);
  const innerDomeGeo = new THREE.SphereGeometry(0.144, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.54);
  const bulbGeo = new THREE.SphereGeometry(0.034, 8, 6);
  const canopyGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.028, 10);

  const createDomePendant = (x, z, dropY = 2.34) => {
    const p = new THREE.Group();
    p.position.set(x, 0, z);

    const canopy = new THREE.Mesh(canopyGeo, mats.blackMetal);
    canopy.position.y = ceilingY - 0.014;
    p.add(canopy);

    const cordLen = ceilingY - dropY;
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.0038, 0.0038, cordLen, 5), mats.blackMetal);
    cord.position.y = dropY + cordLen / 2;
    p.add(cord);

    const dome = new THREE.Mesh(domeGeo, mats.blackMetal);
    dome.position.y = dropY - 0.01;
    p.add(dome);

    const innerDome = new THREE.Mesh(innerDomeGeo, innerDomeMat);
    innerDome.position.y = dropY - 0.01;
    p.add(innerDome);

    const bulb = new THREE.Mesh(bulbGeo, mats.bulbWarm);
    bulb.position.y = dropY + 0.022;
    p.add(bulb);

    const glow = new THREE.Sprite(mats.glowWarmSprite);
    glow.position.y = dropY - 0.02;
    glow.scale.set(0.75, 0.75, 1);
    p.add(glow);
    pendantGlowSprites.push(glow);

    return p;
  };

  // Row of 3 black dome pendants over sofa tables
  fixtureGroup.add(createDomePendant(-1.42, -3.32, 2.32));
  fixtureGroup.add(createDomePendant(-0.18, -3.32, 2.32));
  fixtureGroup.add(createDomePendant(1.05, -3.32, 2.32));

  // Black dome pendants over window bar & espresso station
  fixtureGroup.add(createDomePendant(-0.22, 3.65, 2.52));
  fixtureGroup.add(createDomePendant(0.42, 2.15, 2.48));
  fixtureGroup.add(createDomePendant(1.38, 3.35, 2.52));

  // Ceiling black track rails & spotlights
  const tracks = [
    { x: 0.85, zStart: 0.2, zEnd: 3.9, count: 4 },
    { x: -1.3, zStart: -0.6, zEnd: 3.6, count: 4 },
  ];
  const canGeo = new THREE.CylinderGeometry(0.032, 0.036, 0.11, 8);
  const lensGeo = new THREE.CircleGeometry(0.03, 8);
  tracks.forEach((tr) => {
    const len = tr.zEnd - tr.zStart;
    const zMid = (tr.zStart + tr.zEnd) / 2;
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.024, len), mats.blackMetal);
    rail.position.set(tr.x, ceilingY - 0.02, zMid);
    fixtureGroup.add(rail);

    for (let i = 0; i < tr.count; i++) {
      const sz = tr.zStart + 0.35 + (i / Math.max(1, tr.count - 1)) * (len - 0.7);
      const spot = new THREE.Group();
      spot.position.set(tr.x, ceilingY - 0.08, sz);
      const can = new THREE.Mesh(canGeo, mats.blackMetal);
      can.rotation.z = tr.x < 0 ? 0.35 : -0.35;
      const lens = new THREE.Mesh(lensGeo, mats.bulbWarm);
      lens.rotation.x = Math.PI / 2;
      lens.position.y = -0.056;
      can.add(lens);
      spot.add(can);
      fixtureGroup.add(spot);
    }
  });

  setShadows(fixtureGroup, false, false);
  ceilingGroup.add(fixtureGroup);

  // ==================== COMPACT 5-LIGHT RIG (FAST ON 8GB LAPTOPS & INTEGRATED GPUS!) ====================
  const hemiLight = new THREE.HemisphereLight('#edf2f7', '#7d7063', 0.62);
  scene.add(hemiLight);

  // Directional Sun with compact 1024x1024 static shadow map (4x less VRAM than 2048x2048!)
  const sunLight = new THREE.DirectionalLight('#fff5e6', 1.45);
  sunLight.position.set(-1.8, 5.8, 12.2);
  sunLight.target.position.set(0.2, 0.5, 0.2);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 22;
  sunLight.shadow.camera.left = -5.5;
  sunLight.shadow.camera.right = 5.5;
  sunLight.shadow.camera.top = 5.5;
  sunLight.shadow.camera.bottom = -5.5;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.025;
  sunLight.shadow.radius = 2.5;
  scene.add(sunLight, sunLight.target);

  // Only 3 interior PointLights total (Bar/Window, Corridor, Rear Lounge)
  const barWindowLight = new THREE.PointLight('#fff0dc', 0.75, 9.0, 1.55);
  barWindowLight.position.set(0.65, 2.55, 2.35);
  scene.add(barWindowLight);

  const corridorLight = new THREE.PointLight('#fff1df', 0.65, 8.5, 1.55);
  corridorLight.position.set(-1.25, 2.55, 0.75);
  scene.add(corridorLight);

  const loungeLight = new THREE.PointLight('#ffebd2', 0.75, 9.0, 1.55);
  loungeLight.position.set(0.0, 2.45, -3.15);
  scene.add(loungeLight);

  const daySkyColor = new THREE.Color('#c8d8e6');
  const eveningSkyColor = new THREE.Color('#101521');

  return {
    sunLight,
    hemiLight,
    updateTime(isEvening, isAfter) {
      if (isEvening) {
        scene.background = eveningSkyColor;
        scene.fog = new THREE.Fog(eveningSkyColor, 14, 34);

        sunLight.intensity = 0.2;
        sunLight.color.set('#7592c4');
        hemiLight.intensity = 0.28;
        hemiLight.color.set('#ffd29e');
        hemiLight.groundColor.set('#261c14');

        barWindowLight.intensity = isAfter ? 3.8 : 3.2;
        barWindowLight.color.set('#ffbe6b');
        corridorLight.intensity = 2.6;
        corridorLight.color.set('#ffc478');
        loungeLight.intensity = isAfter ? 3.9 : 3.1;
        loungeLight.color.set('#ffbe6b');

        mats.bulbWarm.color.set('#ffe7b8');
        mats.ledWarmStrip.color.set('#ffd996');
        mats.neonWhite.color.set('#ffffff');

        pendantGlowSprites.forEach((sp) => {
          sp.visible = true;
        });
      } else {
        scene.background = daySkyColor;
        scene.fog = new THREE.Fog(daySkyColor, 18, 42);

        sunLight.intensity = 1.45;
        sunLight.color.set('#fff5e6');
        hemiLight.intensity = 0.62;
        hemiLight.color.set('#edf2f7');
        hemiLight.groundColor.set('#7d7063');

        barWindowLight.intensity = 0.78;
        barWindowLight.color.set('#fff1de');
        corridorLight.intensity = 0.68;
        corridorLight.color.set('#fff1de');
        loungeLight.intensity = 0.8;
        loungeLight.color.set('#ffebd2');

        mats.bulbWarm.color.set('#e8c78a');
        mats.ledWarmStrip.color.set('#f3cf8d');
        mats.neonWhite.color.set('#f8f4ee');

        pendantGlowSprites.forEach((sp) => {
          sp.visible = false;
        });
      }
    },
  };
}
