import * as THREE from 'three';
import { setShadows } from './materials.js';

/**
 * Photo-exact Ceiling Lighting Fixtures (Photos 1, 6, 7, 10)
 * - Matte black dome pendants hanging over sofa tables (row of 3), window counter, and bar
 * - Ceiling black track spotlights
 * - Unified warm 2700K color temperature & balanced Day / Evening PBR lighting rig
 */
export function buildLighting(scene, mats, ceilingGroup) {
  const fixtureGroup = new THREE.Group();
  fixtureGroup.name = 'CeilingFixtures';

  const pendantLights = [];
  const ceilingY = 3.35;

  const createDomePendant = (x, z, dropY = 2.34, addLight = false) => {
    const p = new THREE.Group();
    p.position.set(x, 0, z);

    const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.028, 14), mats.blackMetal);
    canopy.position.y = ceilingY - 0.014;
    p.add(canopy);

    const cordLen = ceilingY - dropY;
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.0038, 0.0038, cordLen, 8), mats.blackMetal);
    cord.position.y = dropY + cordLen / 2;
    p.add(cord);

    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
      mats.blackMetal
    );
    dome.position.y = dropY - 0.01;
    dome.castShadow = true;
    p.add(dome);

    const innerDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.144, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.54),
      new THREE.MeshStandardMaterial({
        color: '#dfba84',
        roughness: 0.45,
        metalness: 0.35,
        side: THREE.BackSide,
      })
    );
    innerDome.position.y = dropY - 0.01;
    p.add(innerDome);

    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.034, 12, 10), mats.bulbWarm);
    bulb.position.y = dropY + 0.022;
    p.add(bulb);

    if (addLight) {
      const pt = new THREE.PointLight('#ffc478', 0.4, 5.8, 1.75);
      pt.position.set(0, dropY - 0.14, 0);
      p.add(pt);
      pendantLights.push(pt);
    }

    return p;
  };

  // 1. Row of 3 black dome pendants directly over the 3 sofa loft tables (Photos 6 & 7!)
  fixtureGroup.add(createDomePendant(-1.42, -3.32, 2.32, true));
  fixtureGroup.add(createDomePendant(-0.18, -3.32, 2.32, false));
  fixtureGroup.add(createDomePendant(1.05, -3.32, 2.32, true));

  // 2. Black dome pendants over front window bar & espresso station (Photo 1!)
  fixtureGroup.add(createDomePendant(-0.22, 3.65, 2.52, true));
  fixtureGroup.add(createDomePendant(0.42, 2.15, 2.48, true));
  fixtureGroup.add(createDomePendant(1.38, 3.35, 2.52, false));

  // 3. Ceiling black track rails & track spotlights (Photo 1 & 4!)
  const tracks = [
    { x: 0.85, zStart: 0.2, zEnd: 3.9, count: 4 },
    { x: -1.3, zStart: -0.6, zEnd: 3.6, count: 4 },
  ];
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
      const can = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.11, 12), mats.blackMetal);
      can.rotation.z = tr.x < 0 ? 0.35 : -0.35;
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.03, 12), mats.bulbWarm);
      lens.rotation.x = Math.PI / 2;
      lens.position.y = -0.056;
      can.add(lens);
      spot.add(can);
      fixtureGroup.add(spot);
    }
  });

  setShadows(fixtureGroup, false, false);
  ceilingGroup.add(fixtureGroup);

  // ==================== GLOBAL LIGHTING RIG ====================
  const hemiLight = new THREE.HemisphereLight('#edf2f7', '#7d7063', 0.52);
  scene.add(hemiLight);

  // Sunlight streaming through the panoramic storefront window
  const sunLight = new THREE.DirectionalLight('#fff5e6', 1.45);
  sunLight.position.set(-1.8, 5.8, 12.2);
  sunLight.target.position.set(0.2, 0.5, 0.2);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 24;
  sunLight.shadow.camera.left = -6.2;
  sunLight.shadow.camera.right = 6.2;
  sunLight.shadow.camera.top = 6.2;
  sunLight.shadow.camera.bottom = -6.2;
  sunLight.shadow.bias = -0.00045;
  sunLight.shadow.normalBias = 0.02;
  sunLight.shadow.radius = 3.2;
  scene.add(sunLight, sunLight.target);

  // Soft interior bounce fill lights
  const corridorFill = new THREE.PointLight('#fff1de', 0.52, 7.5, 1.7);
  corridorFill.position.set(-1.3, 2.75, 1.5);
  scene.add(corridorFill);

  const loungeFill = new THREE.PointLight('#ffebd2', 0.58, 7.5, 1.7);
  loungeFill.position.set(0.0, 2.7, -2.9);
  scene.add(loungeFill);

  const barFill = new THREE.PointLight('#fff2e0', 0.55, 7.5, 1.7);
  barFill.position.set(0.85, 2.75, 1.2);
  scene.add(barFill);

  const daySkyColor = new THREE.Color('#c8d8e6');
  const eveningSkyColor = new THREE.Color('#101521');

  return {
    sunLight,
    hemiLight,
    pendantLights,
    updateTime(isEvening, isAfter) {
      if (isEvening) {
        scene.background = eveningSkyColor;
        scene.fog = new THREE.Fog(eveningSkyColor, 14, 34);

        sunLight.intensity = 0.22;
        sunLight.color.set('#7592c4');
        hemiLight.intensity = 0.26;
        hemiLight.color.set('#ffd29e');
        hemiLight.groundColor.set('#261c14');

        pendantLights.forEach((pt) => {
          pt.intensity = 2.25;
          pt.color.set('#ffbe6b');
        });
        corridorFill.intensity = 1.0;
        corridorFill.color.set('#ffc478');
        loungeFill.intensity = 1.2;
        loungeFill.color.set('#ffbe6b');
        barFill.intensity = 1.3;
        barFill.color.set('#ffc67c');

        mats.bulbWarm.emissiveIntensity = 2.6;
        mats.ledWarmStrip.emissiveIntensity = isAfter ? 2.5 : 0;
        mats.neonWhite.emissiveIntensity = 2.75;
      } else {
        scene.background = daySkyColor;
        scene.fog = new THREE.Fog(daySkyColor, 18, 42);

        sunLight.intensity = 1.45;
        sunLight.color.set('#fff5e6');
        hemiLight.intensity = 0.52;
        hemiLight.color.set('#edf2f7');
        hemiLight.groundColor.set('#7d7063');

        pendantLights.forEach((pt) => {
          pt.intensity = 0.22;
          pt.color.set('#ffd49e');
        });
        corridorFill.intensity = 0.52;
        corridorFill.color.set('#fff1de');
        loungeFill.intensity = 0.58;
        loungeFill.color.set('#ffebd2');
        barFill.intensity = 0.55;
        barFill.color.set('#fff2e0');

        mats.bulbWarm.emissiveIntensity = 0.85;
        mats.ledWarmStrip.emissiveIntensity = isAfter ? 0.9 : 0;
        mats.neonWhite.emissiveIntensity = 1.35;
      }
    },
  };
}
