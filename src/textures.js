import * as THREE from 'three';

function createCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d') };
}

function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function configureTexture(tex, repeatX = 1, repeatY = 1, isColor = true) {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Glossy white porcelain marble floor tiles matching Qazbek's Coffee photos:
 * dramatic charcoal-grey diagonal veining + crisp 60x60 tile seams
 */
export function createMarbleTextures(rx = 3.6, ry = 7.4) {
  const size = 1024;
  const { canvas: cColor, ctx } = createCanvas(size, size);
  const { canvas: cRough, ctx: rCtx } = createCanvas(size, size);
  const { canvas: cBump, ctx: bCtx } = createCanvas(size, size);

  const rand = seededRandom(42);
  const tiles = 2;
  const tileSize = size / tiles;

  ctx.fillStyle = '#f2f2f0';
  ctx.fillRect(0, 0, size, size);

  rCtx.fillStyle = 'rgb(24, 24, 24)';
  rCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = 'rgb(142, 142, 142)';
  bCtx.fillRect(0, 0, size, size);

  for (let ty = 0; ty < tiles; ty++) {
    for (let tx = 0; tx < tiles; tx++) {
      const ox = tx * tileSize;
      const oy = ty * tileSize;

      ctx.save();
      ctx.beginPath();
      ctx.rect(ox + 2, oy + 2, tileSize - 4, tileSize - 4);
      ctx.clip();

      const shade = 240 + Math.floor(rand() * 7);
      ctx.fillStyle = `rgb(${shade}, ${shade}, ${shade - 1})`;
      ctx.fillRect(ox, oy, tileSize, tileSize);

      // Soft cloudy grey marble mineral patches
      for (let i = 0; i < 10; i++) {
        const cx = ox + rand() * tileSize;
        const cy = oy + rand() * tileSize;
        const rad = 50 + rand() * 130;
        const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
        grad.addColorStop(0, `rgba(155, 158, 164, ${0.08 + rand() * 0.08})`);
        grad.addColorStop(1, 'rgba(240, 240, 240, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(ox, oy, tileSize, tileSize);
      }

      // Dramatic dark-charcoal Calacatta marble veins (matching photos 4, 6, 7, 15)
      const veinCount = 6 + Math.floor(rand() * 4);
      for (let v = 0; v < veinCount; v++) {
        let x = ox + rand() * tileSize;
        let y = oy + rand() * tileSize;
        let angle = -0.7 + (rand() - 0.5) * 1.6;
        const steps = 34 + Math.floor(rand() * 38);
        const alpha = 0.16 + rand() * 0.28;
        const width = 1.2 + rand() * 3.8;

        ctx.beginPath();
        ctx.moveTo(x, y);
        for (let s = 0; s < steps; s++) {
          angle += (rand() - 0.5) * 0.85;
          x += Math.cos(angle) * 13;
          y += Math.sin(angle) * 13;
          ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(92, 95, 102, ${alpha})`;
        ctx.lineWidth = width;
        ctx.lineCap = 'round';
        ctx.stroke();

        // Crisp dark charcoal core filament
        ctx.strokeStyle = `rgba(48, 52, 58, ${alpha * 0.82})`;
        ctx.lineWidth = Math.max(0.7, width * 0.34);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // Tile grout lines
  ctx.strokeStyle = '#c9c9c6';
  ctx.lineWidth = 3;
  rCtx.strokeStyle = 'rgb(195, 195, 195)';
  rCtx.lineWidth = 4;
  bCtx.strokeStyle = 'rgb(48, 48, 48)';
  bCtx.lineWidth = 4;

  for (let i = 0; i <= tiles; i++) {
    const p = i * tileSize;
    [ctx, rCtx, bCtx].forEach((c) => {
      c.beginPath();
      c.moveTo(p, 0);
      c.lineTo(p, size);
      c.stroke();
      c.beginPath();
      c.moveTo(0, p);
      c.lineTo(size, p);
      c.stroke();
    });
  }

  const map = configureTexture(new THREE.CanvasTexture(cColor), rx, ry, true);
  const roughnessMap = configureTexture(new THREE.CanvasTexture(cRough), rx, ry, false);
  const bumpMap = configureTexture(new THREE.CanvasTexture(cBump), rx, ry, false);
  return { map, roughnessMap, bumpMap };
}

/**
 * Warm natural oak LDSP wood textures matching Qazbek's Coffee bar, loft tables, podium & rack
 */
export function createOakWoodTextures(seed = 101, tone = 'warm') {
  const w = 512;
  const h = 512;
  const { canvas: cColor, ctx } = createCanvas(w, h);
  const { canvas: cBump, ctx: bCtx } = createCanvas(w, h);
  const { canvas: cRough, ctx: rCtx } = createCanvas(w, h);

  const rand = seededRandom(seed);

  const base =
    tone === 'dark'
      ? { r: 124, g: 85, b: 50 }
      : tone === 'light'
      ? { r: 196, g: 158, b: 112 }
      : { r: 170, g: 123, b: 74 };

  ctx.fillStyle = `rgb(${base.r}, ${base.g}, ${base.b})`;
  ctx.fillRect(0, 0, w, h);

  bCtx.fillStyle = 'rgb(128, 128, 128)';
  bCtx.fillRect(0, 0, w, h);

  rCtx.fillStyle = 'rgb(138, 138, 138)';
  rCtx.fillRect(0, 0, w, h);

  const planks = 4;
  const ph = h / planks;
  for (let p = 0; p < planks; p++) {
    const delta = Math.floor((rand() - 0.5) * 20);
    ctx.fillStyle = `rgb(${base.r + delta}, ${base.g + Math.floor(delta * 0.8)}, ${base.b + Math.floor(delta * 0.6)})`;
    ctx.fillRect(0, p * ph, w, ph);
  }

  for (let y = 0; y < h; y += 2) {
    const wave = Math.sin(y * 0.045 + seed) * 8;
    const dark = (rand() - 0.5) * 28;
    ctx.strokeStyle = `rgba(${Math.max(25, base.r - 38 + dark)}, ${Math.max(18, base.g - 32 + dark)}, ${Math.max(12, base.b - 26 + dark)}, ${0.2 + rand() * 0.24})`;
    ctx.lineWidth = 1 + rand() * 1.4;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= w; x += 32) {
      const dy = Math.sin((x / w) * Math.PI * 2 + y * 0.025) * 3.2 + wave * 0.2;
      ctx.lineTo(x, y + dy);
    }
    ctx.stroke();

    const bv = Math.floor(115 + rand() * 28);
    bCtx.strokeStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.lineWidth = 1.2;
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.lineTo(w, y);
    bCtx.stroke();

    const rv = Math.floor(118 + rand() * 44);
    rCtx.strokeStyle = `rgb(${rv},${rv},${rv})`;
    rCtx.beginPath();
    rCtx.moveTo(0, y);
    rCtx.lineTo(w, y);
    rCtx.stroke();
  }

  for (let k = 0; k < 4; k++) {
    const kx = 60 + rand() * (w - 120);
    const ky = 40 + rand() * (h - 80);
    const rx = 18 + rand() * 24;
    const ry = 5 + rand() * 7;
    const grad = ctx.createRadialGradient(kx, ky, 1, kx, ky, rx);
    grad.addColorStop(0, 'rgba(68, 40, 20, 0.56)');
    grad.addColorStop(0.55, 'rgba(95, 60, 32, 0.28)');
    grad.addColorStop(1, 'rgba(130, 88, 50, 0)');
    ctx.save();
    ctx.translate(kx, ky);
    ctx.scale(1, ry / rx);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  return {
    map: configureTexture(new THREE.CanvasTexture(cColor), 1.5, 1.5, true),
    bumpMap: configureTexture(new THREE.CanvasTexture(cBump), 1.5, 1.5, false),
    roughnessMap: configureTexture(new THREE.CanvasTexture(cRough), 1.5, 1.5, false),
  };
}

/**
 * Matte mineral plaster bump & roughness maps
 */
export function createPlasterDetailMaps() {
  const size = 512;
  const { canvas: cBump, ctx: bCtx } = createCanvas(size, size);
  const { canvas: cRough, ctx: rCtx } = createCanvas(size, size);
  const rand = seededRandom(303);

  bCtx.fillStyle = 'rgb(128, 128, 128)';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = 'rgb(228, 228, 228)';
  rCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 160; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 12 + rand() * 48;
    const v = 112 + Math.floor(rand() * 32);
    const g = bCtx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, `rgba(${v},${v},${v},0.22)`);
    g.addColorStop(1, 'rgba(128,128,128,0)');
    bCtx.fillStyle = g;
    bCtx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  for (let i = 0; i < 6000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const v = 100 + Math.floor(rand() * 55);
    bCtx.fillStyle = `rgb(${v},${v},${v})`;
    bCtx.fillRect(x, y, 1.5, 1.5);

    const rv = 214 + Math.floor(rand() * 34);
    rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rCtx.fillRect(x, y, 2, 2);
  }

  return {
    bumpMap: configureTexture(new THREE.CanvasTexture(cBump), 3.2, 2.2, false),
    roughnessMap: configureTexture(new THREE.CanvasTexture(cRough), 3.2, 2.2, false),
  };
}

/**
 * BEFORE wall with warm butter-yellow lower band matching real photos
 * @param {'corridor'|'window'|'loungeRight'} variant
 */
export function createBeforeYellowStripeWallTexture(variant = 'window') {
  const w = 1024;
  const h = 512;
  const { canvas, ctx } = createCanvas(w, h);
  const rand = seededRandom(variant === 'loungeRight' ? 777 : variant === 'corridor' ? 666 : 555);

  // Upper warm off-white plaster
  ctx.fillStyle = '#f0eee8';
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 140; i++) {
    ctx.fillStyle = `rgba(180, 174, 162, ${0.025 + rand() * 0.03})`;
    ctx.beginPath();
    ctx.arc(rand() * w, rand() * h, 24 + rand() * 64, 0, Math.PI * 2);
    ctx.fill();
  }

  if (variant === 'corridor') {
    // Photo 5, 6, 11: Left corridor wall has butter-yellow rising to ~60% height (Y = 2.0m of 3.35m)
    const stripeTop = Math.floor(h * 0.38);
    ctx.fillStyle = '#e7cd84';
    ctx.fillRect(0, stripeTop, w, h - stripeTop);
    // Subtle roller sheen band
    ctx.fillStyle = 'rgba(220, 190, 108, 0.22)';
    ctx.fillRect(0, stripeTop + 90, w, 58);
  } else if (variant === 'loungeRight') {
    // Photo 15 (IMG_20261128_191721): Uneven butter-yellow rectangular patch between sofa and ice maker!
    const patchTop = Math.floor(h * 0.44);
    ctx.fillStyle = '#e5cc88';
    ctx.fillRect(0, patchTop, w * 0.78, h - patchTop);
    // Slightly rough hand-rolled vertical edge right behind ice maker
    ctx.fillStyle = '#e5cc88';
    for (let y = patchTop; y < h; y += 6) {
      const jitter = Math.sin(y * 0.14) * 5 + (rand() - 0.5) * 6;
      ctx.fillRect(w * 0.77, y, 12 + jitter, 7);
    }
  } else {
    // Photo 2 & 4: Right wall near window has butter-yellow rising to ~45% height (Y = 1.5m of 3.35m)
    const stripeTop = Math.floor(h * 0.54);
    ctx.fillStyle = '#e7ce89';
    ctx.fillRect(0, stripeTop, w, h - stripeTop);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Photo-exact BEFORE rear wall mural (Photos 6, 7, 10):
 * Bright green coffee branch with lush red coffee cherry clusters + orange-brown coffee sack «QAZBEK'S COFFEE» overflowing with green coffee beans!
 */
export function createBeforeOldMuralTexture() {
  const w = 1024;
  const h = 512;
  const { canvas, ctx } = createCanvas(w, h);

  // Warm cream-white plaster wall
  ctx.fillStyle = '#eeeae0';
  ctx.fillRect(0, 0, w, h);

  // Subtle vertical seam lines visible in photo 7
  ctx.strokeStyle = 'rgba(170, 164, 152, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(42, 92, w - 165, h - 140);

  // 1. Hand-painted Coffee Tree Branch sweeping from lower-left upward-right
  ctx.save();
  ctx.strokeStyle = '#9a7a38';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(w * 0.13, h * 0.74);
  ctx.bezierCurveTo(w * 0.28, h * 0.52, w * 0.44, h * 0.34, w * 0.65, h * 0.25);
  ctx.stroke();

  // Secondary twigs
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(w * 0.26, h * 0.54);
  ctx.quadraticCurveTo(w * 0.34, h * 0.36, w * 0.43, h * 0.24);
  ctx.moveTo(w * 0.42, h * 0.36);
  ctx.quadraticCurveTo(w * 0.52, h * 0.42, w * 0.58, h * 0.49);
  ctx.stroke();

  // Vivid glossy painted green leaves with light-green veins (exact Photo 7 style)
  const leaves = [
    [0.24, 0.46, -1.0, 1.0],
    [0.28, 0.63, 1.25, 0.95],
    [0.32, 0.33, -0.8, 1.05],
    [0.38, 0.21, -0.35, 1.15],
    [0.47, 0.25, -0.1, 1.1],
    [0.57, 0.24, -0.25, 1.15],
    [0.54, 0.42, 0.45, 1.2],
    [0.44, 0.54, 1.1, 1.05],
    [0.37, 0.59, 1.35, 1.0],
    [0.49, 0.49, 0.8, 1.0],
  ];
  leaves.forEach(([lx, ly, ang, sc]) => {
    ctx.save();
    ctx.translate(w * lx, h * ly);
    ctx.rotate(ang);
    ctx.scale(sc, sc);

    const grad = ctx.createLinearGradient(-42, 0, 42, 0);
    grad.addColorStop(0, '#1d6f29');
    grad.addColorStop(0.55, '#3b9c31');
    grad.addColorStop(1, '#71b839');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-46, 0);
    ctx.quadraticCurveTo(0, -28, 48, 0);
    ctx.quadraticCurveTo(0, 28, -46, 0);
    ctx.fill();

    // Central & lateral leaf veins
    ctx.strokeStyle = '#9dd85a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-42, 0);
    ctx.lineTo(42, 0);
    for (let v = -24; v <= 24; v += 12) {
      ctx.moveTo(v, 0);
      ctx.lineTo(v + 9, -11);
      ctx.moveTo(v, 0);
      ctx.lineTo(v + 9, 11);
    }
    ctx.stroke();
    ctx.restore();
  });

  // Vivid glossy red coffee berry clusters (Photos 6 & 7!)
  const berries = [
    // Lower-left cluster
    [0.2, 0.57, 11], [0.22, 0.55, 12], [0.24, 0.58, 11], [0.21, 0.6, 10],
    // Main lush central cluster
    [0.33, 0.41, 15], [0.36, 0.39, 16], [0.39, 0.41, 15], [0.35, 0.45, 15],
    [0.38, 0.46, 16], [0.33, 0.48, 14], [0.41, 0.44, 14], [0.44, 0.39, 14],
    [0.46, 0.43, 13], [0.43, 0.47, 13], [0.37, 0.5, 14],
  ];
  berries.forEach(([bx, by, r]) => {
    const cx = w * bx;
    const cy = h * by;
    const bGrad = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, 2, cx, cy, r);
    bGrad.addColorStop(0, '#f35344');
    bGrad.addColorStop(0.55, '#c81c18');
    bGrad.addColorStop(1, '#7a0c0a');
    ctx.fillStyle = bGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * 1.08, r * 0.9, 0.2, 0, Math.PI * 2);
    ctx.fill();
    // Tiny glossy white highlight
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath();
    ctx.arc(cx - r * 0.3, cy - r * 0.28, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
  });

  // 2. Orange-brown Coffee Sack «QAZBEK'S COFFEE» overflowing with bright green beans (Photos 7 & 10!)
  ctx.save();
  ctx.translate(w * 0.72, h * 0.6);

  // Mound of bright green coffee beans peeking out of top of sack
  for (let i = 0; i < 24; i++) {
    const gx = -38 + (i % 8) * 11 + (Math.floor(i / 8) % 2) * 4;
    const gy = -64 - Math.sin(((gx + 44) / 88) * Math.PI) * 24 + Math.floor(i / 8) * 7;
    ctx.fillStyle = i % 2 === 0 ? '#7ec32c' : '#5aa621';
    ctx.strokeStyle = '#3c7016';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(gx, gy, 8, 5, (i % 3 - 1) * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Sack body (warm ochre-orange burlap shape)
  ctx.fillStyle = '#c87c1e';
  ctx.strokeStyle = '#5c330c';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-48, -62);
  ctx.quadraticCurveTo(-56, -48, -48, -36);
  ctx.bezierCurveTo(-58, 12, -68, 44, -76, 68);
  ctx.lineTo(76, 68);
  ctx.bezierCurveTo(68, 44, 58, 12, 48, -36);
  ctx.quadraticCurveTo(56, -48, 48, -62);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sack fold collar
  ctx.fillStyle = '#d88b26';
  ctx.beginPath();
  ctx.roundRect(-52, -64, 104, 20, 8);
  ctx.fill();
  ctx.stroke();

  // Hand-lettered «QAZBEK'S COFFEE» on sack
  ctx.fillStyle = '#4e2c0b';
  ctx.textAlign = 'center';
  ctx.font = '600 18px sans-serif';
  ctx.fillText("QAZBEK'S", 0, -8);
  ctx.fillText('COFFEE', 0, 14);
  ctx.restore();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Dark-brown velour fabric texture with optional vertical channel tufting (Photos 7 & 10)
 */
export function createVelourTextures(tufted = false) {
  const size = 512;
  const { canvas: cColor, ctx } = createCanvas(size, size);
  const { canvas: cBump, ctx: bCtx } = createCanvas(size, size);
  const rand = seededRandom(tufted ? 912 : 811);

  ctx.fillStyle = '#4f382a';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = 'rgb(135, 135, 135)';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 180; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 16 + rand() * 48;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, `rgba(115, 86, 68, ${0.08 + rand() * 0.08})`);
    g.addColorStop(1, 'rgba(79, 56, 42, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  for (let i = 0; i < 8000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(128, 98, 78, 0.14)' : 'rgba(28, 18, 12, 0.16)';
    ctx.fillRect(x, y, 1.5, 1.5);
  }

  if (tufted) {
    // 10 crisp vertical channel stitching ribs per repeat
    const channels = 10;
    const cw = size / channels;
    for (let i = 0; i < channels; i++) {
      const cx = i * cw;
      const grad = ctx.createLinearGradient(cx, 0, cx + cw, 0);
      grad.addColorStop(0, 'rgba(18, 11, 7, 0.65)');
      grad.addColorStop(0.14, 'rgba(98, 72, 56, 0.14)');
      grad.addColorStop(0.5, 'rgba(125, 92, 72, 0.22)');
      grad.addColorStop(0.86, 'rgba(98, 72, 56, 0.14)');
      grad.addColorStop(1, 'rgba(18, 11, 7, 0.65)');
      ctx.fillStyle = grad;
      ctx.fillRect(cx, 0, cw, size);

      const bGrad = bCtx.createLinearGradient(cx, 0, cx + cw, 0);
      bGrad.addColorStop(0, 'rgb(20,20,20)');
      bGrad.addColorStop(0.18, 'rgb(185,185,185)');
      bGrad.addColorStop(0.5, 'rgb(235,235,235)');
      bGrad.addColorStop(0.82, 'rgb(185,185,185)');
      bGrad.addColorStop(1, 'rgb(20,20,20)');
      bCtx.fillStyle = bGrad;
      bCtx.fillRect(cx, 0, cw, size);
    }
  }

  const rx = tufted ? 2.4 : 2;
  const ry = tufted ? 1 : 2;
  return {
    map: configureTexture(new THREE.CanvasTexture(cColor), rx, ry, true),
    bumpMap: configureTexture(new THREE.CanvasTexture(cBump), rx, ry, false),
  };
}

/**
 * Woven burlap with authentic «Região do Cerrado Mineiro» coffee sack print (Photo 9!)
 */
export function createBurlapTextures(neat = true) {
  const size = 512;
  const { canvas: cColor, ctx } = createCanvas(size, size);
  const { canvas: cBump, ctx: bCtx } = createCanvas(size, size);
  const rand = seededRandom(neat ? 210 : 219);

  ctx.fillStyle = neat ? '#b69054' : '#ab8549';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = 'rgb(110,110,110)';
  bCtx.fillRect(0, 0, size, size);

  const step = 6;
  for (let y = 0; y < size; y += step) {
    const jitter = neat ? 0 : (rand() - 0.5) * 3.5;
    ctx.strokeStyle = `rgba(138, 102, 48, ${0.42 + rand() * 0.2})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, y + jitter);
    ctx.lineTo(size, y - jitter);
    ctx.stroke();

    bCtx.strokeStyle = 'rgb(188,188,188)';
    bCtx.lineWidth = 2;
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.lineTo(size, y);
    bCtx.stroke();
  }
  for (let x = 0; x < size; x += step) {
    const jitter = neat ? 0 : (rand() - 0.5) * 3.5;
    ctx.strokeStyle = `rgba(104, 74, 34, ${0.34 + rand() * 0.22})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + jitter, 0);
    ctx.lineTo(x - jitter, size);
    ctx.stroke();

    bCtx.strokeStyle = 'rgb(212,212,212)';
    bCtx.lineWidth = 2;
    bCtx.beginPath();
    bCtx.moveTo(x, 0);
    bCtx.lineTo(x, size);
    bCtx.stroke();
  }

  // Authentic Cerrado Mineiro printed emblem & typography from Photo 9
  ctx.save();
  ctx.globalAlpha = 0.78;
  // Tree motif on left
  const dotCols = ['#244b3c', '#8c3c24', '#2c5b47'];
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 4; c++) {
      ctx.fillStyle = dotCols[(r + c) % dotCols.length];
      ctx.beginPath();
      ctx.ellipse(115 + c * 22, 160 + r * 26, 7, 10, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#244b3c';
  ctx.fillRect(142, 292, 16, 48);

  // Typography on right
  ctx.fillStyle = '#233b30';
  ctx.textAlign = 'left';
  ctx.font = '600 18px sans-serif';
  ctx.fillText('Origin & Quality', 235, 155);
  ctx.fillText('Certified · Brazil', 235, 178);
  ctx.font = '700 44px Georgia, serif';
  ctx.fillText('Região', 235, 232);
  ctx.fillText('Cerrado', 235, 276);
  ctx.fillText('Mineiro', 235, 320);
  ctx.font = '600 16px sans-serif';
  ctx.fillText('Designation of Origin', 235, 348);
  ctx.restore();

  if (!neat) {
    for (let i = 0; i < 6; i++) {
      const gx = rand() * size;
      const grad = ctx.createLinearGradient(gx - 35, 0, gx + 35, 0);
      grad.addColorStop(0, 'rgba(38, 22, 8, 0)');
      grad.addColorStop(0.5, 'rgba(38, 22, 8, 0.28)');
      grad.addColorStop(1, 'rgba(38, 22, 8, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
    }
  }

  return {
    map: configureTexture(new THREE.CanvasTexture(cColor), 1, 1, true),
    bumpMap: configureTexture(new THREE.CanvasTexture(cBump), 2, 1.6, false),
  };
}

/**
 * Woven linen curtain texture (#E8DFD1)
 */
export function createLinenTextures(hex = '#E8DFD1') {
  const size = 512;
  const { canvas: cColor, ctx } = createCanvas(size, size);
  const { canvas: cBump, ctx: bCtx } = createCanvas(size, size);
  const rand = seededRandom(612);

  ctx.fillStyle = hex;
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = 'rgb(128,128,128)';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < size; i += 3) {
    ctx.fillStyle = `rgba(130, 118, 100, ${0.045 + rand() * 0.05})`;
    ctx.fillRect(i, 0, 1, size);
    ctx.fillRect(0, i, size, 1);

    const bv = 118 + Math.floor(rand() * 24);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(i, 0, 1.5, size);
  }

  return {
    map: configureTexture(new THREE.CanvasTexture(cColor), 3, 4, true),
    bumpMap: configureTexture(new THREE.CanvasTexture(cBump), 3, 4, false),
  };
}

/**
 * Photo-exact Facade Lightbox (Photo 1 IMG_20261128_191541):
 * Left panel: white box with maroon barista pouring V60 pour-over
 * Right panel: white box with refined serif «QAZBEK'S COFFEE» + «ИСКУССТВО В КАЖДОЙ ЧАШКЕ»
 */
export function createLightboxTexture() {
  const w = 1536;
  const h = 320;
  const { canvas, ctx } = createCanvas(w, h);

  // Bright pure white backlit acrylic
  ctx.fillStyle = '#fbfcfe';
  ctx.fillRect(0, 0, w, h);

  // Subtle vertical panel seam separating logo box (left ~22%) from text box (right ~78%)
  const seamX = 335;
  ctx.fillStyle = '#4a4e57';
  ctx.fillRect(seamX, 0, 7, h);

  // Left panel: Maroon-brown illustrated Barista pouring kettle into V60 stand
  ctx.save();
  ctx.translate(168, 165);
  ctx.fillStyle = '#532a32';
  ctx.strokeStyle = '#532a32';
  ctx.lineWidth = 4;

  // Barista head
  ctx.beginPath();
  ctx.ellipse(24, -84, 22, 27, 0, 0, Math.PI * 2);
  ctx.fill();
  // Hair & face detail
  ctx.fillStyle = '#fbfcfe';
  ctx.beginPath();
  ctx.ellipse(22, -80, 14, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#532a32';
  ctx.fillRect(15, -86, 5, 4);
  ctx.fillRect(26, -86, 5, 4);

  // Barista torso & apron
  ctx.beginPath();
  ctx.roundRect(-24, -52, 86, 118, 16);
  ctx.fill();
  // White shirt sleeves & apron straps
  ctx.strokeStyle = '#fbfcfe';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, -48);
  ctx.lineTo(0, 12);
  ctx.moveTo(42, -48);
  ctx.lineTo(42, 12);
  ctx.moveTo(-24, 10);
  ctx.lineTo(62, 10);
  ctx.stroke();

  // Raised arm holding gooseneck kettle on left
  ctx.fillStyle = '#532a32';
  ctx.beginPath();
  ctx.roundRect(-84, -46, 54, 42, 12);
  ctx.fill();
  // Kettle spout pouring stream into V60
  ctx.strokeStyle = '#532a32';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-36, -24);
  ctx.quadraticCurveTo(-18, -14, -18, 22);
  ctx.stroke();

  // V60 dripper + glass server on stand below
  ctx.fillStyle = '#fbfcfe';
  ctx.strokeStyle = '#532a32';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-42, 22);
  ctx.lineTo(4, 22);
  ctx.lineTo(-10, 50);
  ctx.lineTo(-28, 50);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeRect(-44, 52, 50, 44);
  ctx.restore();

  // Right panel: «QAZBEK'S COFFEE» in refined dark-plum serif matching Photo 1
  ctx.fillStyle = '#332838';
  ctx.font = '500 94px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText("QAZBEK'S COFFEE", seamX + (w - seamX) / 2, 132);

  // Tagline below
  ctx.fillStyle = '#2d3740';
  ctx.font = '600 34px sans-serif';
  ctx.fillText('ИСКУССТВО В КАЖДОЙ ЧАШКЕ', seamX + (w - seamX) / 2 + 12, 224);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Photo-exact Glass Door Vinyl Decal (Photos 1 & 5)
 */
export function createDoorScheduleTexture() {
  const w = 512;
  const h = 512;
  const { canvas, ctx } = createCanvas(w, h);
  ctx.clearRect(0, 0, w, h);

  ctx.fillStyle = '#1c1b19';
  ctx.textAlign = 'center';
  ctx.font = '700 34px Georgia, serif';
  ctx.fillText("QAZBEK'S COFFEE", w / 2, 142);

  ctx.font = '600 26px sans-serif';
  ctx.fillText('📅  Демалыссыз', w / 2, 198);
  ctx.fillText('🕒  8:00-22:00', w / 2, 248);
  ctx.fillText('📷  @qazbeks_coffee', w / 2, 298);
  ctx.fillText('📞  +77716378979', w / 2, 348);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Photo-exact Chalkboard A-Frame Stand (Photo 11 IMG_20261128_191657)
 */
export function createChalkboardTexture() {
  const w = 512;
  const h = 768;
  const { canvas, ctx } = createCanvas(w, h);
  const rand = seededRandom(88);

  ctx.fillStyle = '#1d1f1e';
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 65; i++) {
    ctx.fillStyle = `rgba(255, 255, 255, ${0.015 + rand() * 0.025})`;
    ctx.beginPath();
    ctx.arc(rand() * w, rand() * h, 18 + rand() * 55, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = 'rgba(244, 238, 226, 0.72)';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  ctx.fillStyle = '#f2ede2';
  ctx.textAlign = 'center';
  ctx.font = 'italic 700 66px Georgia, serif';
  ctx.fillText("Qazbek's", w / 2, 185);
  ctx.font = 'italic 700 58px Georgia, serif';
  ctx.fillText('Coffee', w / 2, 260);

  // Chalk steaming cup & croissant doodle (matching photo 11)
  ctx.strokeStyle = 'rgba(242, 237, 226, 0.85)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(w / 2 - 48, 340, 96, 72, [4, 4, 24, 24]);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(w / 2 + 48, 372, 16, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  for (let s = -1; s <= 1; s++) {
    ctx.beginPath();
    ctx.moveTo(w / 2 + s * 22, 326);
    ctx.quadraticCurveTo(w / 2 + s * 22 - 10, 304, w / 2 + s * 22 + 4, 286);
    ctx.stroke();
  }

  ctx.font = '600 25px sans-serif';
  ctx.fillText('SPECIALTY COFFEE · V60', w / 2, 495);
  ctx.fillText('ДЕСЕРТЫ · МАТЧА', w / 2, 545);
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('Искусство в каждой чашке ♥', w / 2, 640);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Photo-exact POS payment stickers (Kaspi QR, Halyk POS, Yandex Go - Photo 8)
 */
export function createPosStickersTexture() {
  const w = 512;
  const h = 256;
  const { canvas, ctx } = createCanvas(w, h);
  ctx.clearRect(0, 0, w, h);

  // Kaspi QR red badge
  ctx.fillStyle = '#d93829';
  ctx.beginPath();
  ctx.roundRect(14, 18, 125, 48, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Kaspi QR', 76, 50);

  // Halyk POS green badge
  ctx.fillStyle = '#1c8044';
  ctx.beginPath();
  ctx.roundRect(156, 18, 145, 195, 10);
  ctx.fill();
  ctx.fillStyle = '#f2c94c';
  ctx.font = '700 26px sans-serif';
  ctx.fillText('HALYK', 228, 56);
  ctx.fillText('POS', 228, 86);
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 15px sans-serif';
  ctx.fillText('Apple Pay · GPay', 228, 145);
  ctx.fillText('Halyk QR', 228, 182);

  // Yandex Go yellow badge
  ctx.fillStyle = '#f7cf2c';
  ctx.beginPath();
  ctx.roundRect(318, 18, 174, 195, 14);
  ctx.fill();
  ctx.fillStyle = '#181818';
  ctx.font = '700 24px sans-serif';
  ctx.fillText('Яндекс Go', 405, 56);
  // Black spiral
  ctx.strokeStyle = '#181818';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(405, 122, 34, 0, Math.PI * 1.8);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(405, 122, 18, 0, Math.PI * 1.7);
  ctx.stroke();
  ctx.font = '700 18px sans-serif';
  ctx.fillText('Тағам жеткізу', 405, 192);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Photo-exact Specialty Coffee Flavor Wheel poster (Photos 2 & 13)
 */
export function createFlavorWheelTexture() {
  const w = 512;
  const h = 640;
  const { canvas, ctx } = createCanvas(w, h);

  ctx.fillStyle = '#f8f6f2';
  ctx.fillRect(0, 0, w, h);

  const cx = w / 2;
  const cy = h / 2;
  const segments = [
    '#d9322c', '#e05024', '#e57c24', '#e7b11c', '#9eb832',
    '#348a4e', '#298a99', '#6d7a99', '#9f5074', '#b4483e',
    '#945834', '#723f2a',
  ];

  const outerR = 192;
  const midR = 130;
  const innerR = 46;
  const step = (Math.PI * 2) / segments.length;

  segments.forEach((col, i) => {
    const a0 = i * step;
    const a1 = (i + 1) * step;

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outerR, a0, a1);
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.globalAlpha = 0.88;
    ctx.fill();
    ctx.strokeStyle = '#f8f6f2';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, midR, a0, a1);
    ctx.closePath();
    ctx.globalAlpha = 1;
    ctx.fillStyle = col;
    ctx.fill();
    ctx.stroke();

    // Fine outer flavor descriptor ticks (like real SCA Russian poster in Photo 2)
    for (let t = 0; t < 4; t++) {
      const ang = a0 + ((t + 0.5) / 4) * step;
      ctx.strokeStyle = 'rgba(70,60,55,0.45)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * (outerR + 4), cy + Math.sin(ang) * (outerR + 4));
      ctx.lineTo(cx + Math.cos(ang) * (outerR + 34), cy + Math.sin(ang) * (outerR + 34));
      ctx.stroke();
    }
  });

  ctx.beginPath();
  ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
  ctx.fillStyle = '#f8f6f2';
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * SCA Certificate texture (Photo 8 & 12)
 */
export function createSCACertificateTexture(variant = 0) {
  const w = 360;
  const h = 480;
  const { canvas, ctx } = createCanvas(w, h);

  ctx.fillStyle = '#faf7f1';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = variant === 1 ? '#b47aa0' : '#2c2621';
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, w - 36, h - 36);
  ctx.strokeStyle = '#c59962';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(26, 26, w - 52, h - 52);

  ctx.fillStyle = '#1f1a16';
  ctx.textAlign = 'center';
  ctx.font = '700 32px Georgia, serif';
  ctx.fillText('SCA', w / 2, 92);

  ctx.font = '600 13px sans-serif';
  ctx.fillStyle = '#6f6458';
  ctx.fillText('THE SPECIALTY COFFEE ASSOCIATION', w / 2, 118);

  ctx.fillStyle = '#25201b';
  ctx.font = '700 20px Georgia, serif';
  const titles = ['BARISTA SKILLS', 'BREWING SKILLS', 'SENSORY SKILLS'];
  ctx.fillText(titles[variant % titles.length], w / 2, 195);

  ctx.fillStyle = '#7c7063';
  ctx.font = '14px sans-serif';
  ctx.fillText('CERTIFICATE OF ACHIEVEMENT', w / 2, 228);

  ctx.fillStyle = '#2a241f';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText("Qazbek's Barista", w / 2, 305);

  ctx.strokeStyle = '#b98d56';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(85, 326);
  ctx.lineTo(w - 85, 326);
  ctx.stroke();

  ctx.fillStyle = '#c89b5b';
  ctx.beginPath();
  ctx.arc(w / 2, 392, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#faf7f1';
  ctx.font = '700 12px sans-serif';
  ctx.fillText('SCA', w / 2, 396);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 3 Minimalist specialty coffee posters for accent wall behind sofa (After)
 */
export function createMinimalPosterTexture(variant = 0) {
  const w = 512;
  const h = 680;
  const { canvas, ctx } = createCanvas(w, h);

  ctx.fillStyle = '#f2ece1';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#ebe3d4';
  ctx.fillRect(42, 42, w - 84, h - 140);

  ctx.save();
  if (variant === 0) {
    ctx.fillStyle = '#c88c5c';
    ctx.beginPath();
    ctx.arc(w / 2, 250, 92, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#26201c';
    ctx.beginPath();
    ctx.roundRect(w / 2 - 78, 280, 156, 120, [8, 8, 56, 56]);
    ctx.fill();

    ctx.strokeStyle = '#26201c';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(w / 2 + 78, 332, 28, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();

    ctx.strokeStyle = '#f2ece1';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(w / 2 - 20, 262);
    ctx.bezierCurveTo(w / 2 - 36, 224, w / 2 + 12, 200, w / 2 - 8, 168);
    ctx.stroke();

    ctx.fillStyle = '#2a241f';
    ctx.textAlign = 'center';
    ctx.font = '700 24px Georgia, serif';
    ctx.fillText('ESPRESSO CRAFT', w / 2, 588);
    ctx.font = '500 13px sans-serif';
    ctx.fillStyle = '#75685b';
    ctx.fillText('EXTRACTION · 9 BAR · 93°C', w / 2, 616);
  } else if (variant === 1) {
    ctx.fillStyle = '#5f6f57';
    ctx.beginPath();
    ctx.roundRect(w / 2 - 115, 110, 230, 340, [115, 115, 0, 0]);
    ctx.fill();

    ctx.strokeStyle = '#f2ece1';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(w / 2 - 64, 190);
    ctx.lineTo(w / 2 + 64, 190);
    ctx.lineTo(w / 2 + 14, 276);
    ctx.lineTo(w / 2 - 14, 276);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(w / 2 - 42, 276);
    ctx.lineTo(w / 2 + 42, 276);
    ctx.lineTo(w / 2 + 64, 392);
    ctx.lineTo(w / 2 - 64, 392);
    ctx.closePath();
    ctx.stroke();

    ctx.fillStyle = '#3b2618';
    ctx.beginPath();
    ctx.moveTo(w / 2 - 50, 336);
    ctx.lineTo(w / 2 + 50, 336);
    ctx.lineTo(w / 2 + 60, 389);
    ctx.lineTo(w / 2 - 60, 389);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#2a241f';
    ctx.textAlign = 'center';
    ctx.font = '700 24px Georgia, serif';
    ctx.fillText('SLOW POUR · V60', w / 2, 588);
    ctx.font = '500 13px sans-serif';
    ctx.fillStyle = '#75685b';
    ctx.fillText('SINGLE ORIGIN · FILTER COFFEE', w / 2, 616);
  } else {
    ctx.fillStyle = '#d7c8b2';
    ctx.beginPath();
    ctx.arc(w / 2, 310, 128, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#28211c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(w / 2 - 58, 455);
    ctx.quadraticCurveTo(w / 2 - 10, 310, w / 2 + 42, 130);
    ctx.stroke();

    const pts = [
      [w / 2 - 36, 382, -0.8],
      [w / 2 + 24, 360, 0.7],
      [w / 2 - 28, 298, -0.9],
      [w / 2 + 34, 270, 0.6],
      [w / 2 - 12, 212, -0.7],
      [w / 2 + 44, 192, 0.5],
    ];
    pts.forEach(([x, y, rot]) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = '#3d4c37';
      ctx.beginPath();
      ctx.ellipse(0, 0, 38, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    [
      [w / 2 - 6, 336],
      [w / 2 + 8, 344],
      [w / 2 + 6, 250],
      [w / 2 + 20, 258],
    ].forEach(([cx, cy]) => {
      ctx.fillStyle = '#a65a43';
      ctx.beginPath();
      ctx.arc(cx, cy, 10, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = '#2a241f';
    ctx.textAlign = 'center';
    ctx.font = '700 24px Georgia, serif';
    ctx.fillText('COFFEA ARABICA', w / 2, 588);
    ctx.font = '500 13px sans-serif';
    ctx.fillStyle = '#75685b';
    ctx.fillText("QAZBEK'S SPECIALTY ROAST", w / 2, 616);
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Colorful naive paintings sitting on top back-bar shelf in BEFORE (Photos 3, 8, 13)
 */
export function createBeforeShelfPaintingTexture(variant = 0) {
  const w = 256;
  const h = 320;
  const { canvas, ctx } = createCanvas(w, h);
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  if (variant === 0) {
    grad.addColorStop(0, '#419bd6');
    grad.addColorStop(0.5, '#f29f6d');
    grad.addColorStop(1, '#34588c');
  } else {
    grad.addColorStop(0, '#f2b705');
    grad.addColorStop(0.55, '#43aa58');
    grad.addColorStop(1, '#226f8f');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#f25c3b';
  ctx.beginPath();
  ctx.arc(135, 110, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#214d3c';
  ctx.fillRect(0, 210, w, 110);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Hanging shop sign on neighbor-shop side of archway
 */
export function createShopSignTexture() {
  const w = 512;
  const h = 160;
  const { canvas, ctx } = createCanvas(w, h);

  ctx.fillStyle = '#25211d';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#d4a36a';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, w - 20, h - 20);

  ctx.fillStyle = '#f3ede2';
  ctx.textAlign = 'center';
  ctx.font = '700 34px Georgia, serif';
  ctx.fillText("QAZBEK'S COFFEE", w / 2, 74);
  ctx.fillStyle = '#d4a36a';
  ctx.font = '600 20px sans-serif';
  ctx.fillText('← КОФЕЙНЯ · ЗАЛ ОТДЫХА', w / 2, 118);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Exterior sidewalk paving texture
 */
export function createSidewalkTexture() {
  const size = 512;
  const { canvas, ctx } = createCanvas(size, size);
  const rand = seededRandom(404);

  ctx.fillStyle = '#8b8780';
  ctx.fillRect(0, 0, size, size);

  const rows = 4;
  const cols = 4;
  const pw = size / cols;
  const ph = size / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const v = 128 + Math.floor((rand() - 0.5) * 18);
      ctx.fillStyle = `rgb(${v}, ${v - 2}, ${v - 6})`;
      ctx.fillRect(c * pw + 2, r * ph + 2, pw - 4, ph - 4);
    }
  }

  for (let i = 0; i < 3000; i++) {
    const v = 90 + Math.floor(rand() * 80);
    ctx.fillStyle = `rgba(${v},${v},${v},0.16)`;
    ctx.fillRect(rand() * size, rand() * size, 2, 2);
  }

  return configureTexture(new THREE.CanvasTexture(canvas), 6, 4, true);
}
