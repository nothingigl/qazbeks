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
  tex.anisotropy = 2;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Lightweight 512x512 white Calacatta marble porcelain tiles (4x less VRAM than 1024x1024)
 */
export function createMarbleTextures(rx = 3.6, ry = 7.4) {
  const size = 512;
  const { canvas: cColor, ctx } = createCanvas(size, size);
  const rand = seededRandom(42);
  const tiles = 2;
  const tileSize = size / tiles;

  ctx.fillStyle = '#f2f2f0';
  ctx.fillRect(0, 0, size, size);

  for (let ty = 0; ty < tiles; ty++) {
    for (let tx = 0; tx < tiles; tx++) {
      const ox = tx * tileSize;
      const oy = ty * tileSize;

      ctx.save();
      ctx.beginPath();
      ctx.rect(ox + 1, oy + 1, tileSize - 2, tileSize - 2);
      ctx.clip();

      const shade = 240 + Math.floor(rand() * 7);
      ctx.fillStyle = `rgb(${shade}, ${shade}, ${shade - 1})`;
      ctx.fillRect(ox, oy, tileSize, tileSize);

      for (let i = 0; i < 6; i++) {
        const cx = ox + rand() * tileSize;
        const cy = oy + rand() * tileSize;
        const rad = 28 + rand() * 68;
        const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, rad);
        grad.addColorStop(0, `rgba(150, 154, 160, ${0.08 + rand() * 0.08})`);
        grad.addColorStop(1, 'rgba(240, 240, 240, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(ox, oy, tileSize, tileSize);
      }

      const veinCount = 5 + Math.floor(rand() * 3);
      for (let v = 0; v < veinCount; v++) {
        let x = ox + rand() * tileSize;
        let y = oy + rand() * tileSize;
        let angle = -0.7 + (rand() - 0.5) * 1.6;
        const steps = 24 + Math.floor(rand() * 24);
        const alpha = 0.16 + rand() * 0.28;
        const width = 0.8 + rand() * 2.2;

        ctx.beginPath();
        ctx.moveTo(x, y);
        for (let s = 0; s < steps; s++) {
          angle += (rand() - 0.5) * 0.85;
          x += Math.cos(angle) * 7.5;
          y += Math.sin(angle) * 7.5;
          ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(92, 95, 102, ${alpha})`;
        ctx.lineWidth = width;
        ctx.lineCap = 'round';
        ctx.stroke();

        ctx.strokeStyle = `rgba(48, 52, 58, ${alpha * 0.82})`;
        ctx.lineWidth = Math.max(0.5, width * 0.36);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  ctx.strokeStyle = '#c9c9c6';
  ctx.lineWidth = 2;
  for (let i = 0; i <= tiles; i++) {
    const p = i * tileSize;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }

  const map = configureTexture(new THREE.CanvasTexture(cColor), rx, ry, true);
  return { map };
}

/**
 * Single shared 256x256 warm oak wood texture (tinted via material.color for dark/light variants)
 */
export function createOakWoodTexture(seed = 101) {
  const size = 256;
  const { canvas, ctx } = createCanvas(size, size);
  const rand = seededRandom(seed);

  const base = { r: 178, g: 132, b: 82 };
  ctx.fillStyle = `rgb(${base.r}, ${base.g}, ${base.b})`;
  ctx.fillRect(0, 0, size, size);

  const planks = 4;
  const ph = size / planks;
  for (let p = 0; p < planks; p++) {
    const delta = Math.floor((rand() - 0.5) * 20);
    ctx.fillStyle = `rgb(${base.r + delta}, ${base.g + Math.floor(delta * 0.8)}, ${base.b + Math.floor(delta * 0.6)})`;
    ctx.fillRect(0, p * ph, size, ph);
  }

  for (let y = 0; y < size; y += 2) {
    const wave = Math.sin(y * 0.08 + seed) * 4;
    const dark = (rand() - 0.5) * 28;
    ctx.strokeStyle = `rgba(${Math.max(25, base.r - 38 + dark)}, ${Math.max(18, base.g - 32 + dark)}, ${Math.max(12, base.b - 26 + dark)}, ${0.22 + rand() * 0.22})`;
    ctx.lineWidth = 1 + rand() * 1.1;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= size; x += 32) {
      ctx.lineTo(x, y + Math.sin((x / size) * Math.PI * 2 + y * 0.05) * 2 + wave * 0.2);
    }
    ctx.stroke();
  }

  for (let k = 0; k < 3; k++) {
    const kx = 30 + rand() * (size - 60);
    const ky = 20 + rand() * (size - 40);
    const rx = 10 + rand() * 14;
    const ry = 3 + rand() * 4;
    const grad = ctx.createRadialGradient(kx, ky, 1, kx, ky, rx);
    grad.addColorStop(0, 'rgba(68, 40, 20, 0.54)');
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

  return configureTexture(new THREE.CanvasTexture(canvas), 1.5, 1.5, true);
}

/**
 * Lightweight 256x256 plaster micro-bump map
 */
export function createPlasterBumpMap() {
  const size = 256;
  const { canvas, ctx } = createCanvas(size, size);
  const rand = seededRandom(303);

  ctx.fillStyle = 'rgb(128, 128, 128)';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 60; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 8 + rand() * 26;
    const v = 114 + Math.floor(rand() * 28);
    const g = ctx.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, `rgba(${v},${v},${v},0.22)`);
    g.addColorStop(1, 'rgba(128,128,128,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (let i = 0; i < 1800; i++) {
    const v = 104 + Math.floor(rand() * 48);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(rand() * size, rand() * size, 1.5, 1.5);
  }

  return configureTexture(new THREE.CanvasTexture(canvas), 3.2, 2.2, false);
}

/**
 * Lightweight 512x256 BEFORE yellow-stripe walls matching real photos
 */
export function createBeforeYellowStripeWallTexture(variant = 'window') {
  const w = 512;
  const h = 256;
  const { canvas, ctx } = createCanvas(w, h);
  const rand = seededRandom(variant === 'loungeRight' ? 777 : variant === 'corridor' ? 666 : 555);

  ctx.fillStyle = '#f0eee8';
  ctx.fillRect(0, 0, w, h);

  if (variant === 'corridor') {
    const stripeTop = Math.floor(h * 0.38);
    ctx.fillStyle = '#e7cd84';
    ctx.fillRect(0, stripeTop, w, h - stripeTop);
  } else if (variant === 'loungeRight') {
    const patchTop = Math.floor(h * 0.44);
    ctx.fillStyle = '#e5cc88';
    ctx.fillRect(0, patchTop, w * 0.78, h - patchTop);
    for (let y = patchTop; y < h; y += 5) {
      ctx.fillRect(w * 0.77, y, 8 + (rand() - 0.5) * 6, 6);
    }
  } else {
    const stripeTop = Math.floor(h * 0.54);
    ctx.fillStyle = '#e7ce89';
    ctx.fillRect(0, stripeTop, w, h - stripeTop);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Lightweight 512x256 BEFORE rear wall mural (coffee cherry branch + Qazbek's Coffee sack)
 */
export function createBeforeOldMuralTexture() {
  const w = 512;
  const h = 256;
  const { canvas, ctx } = createCanvas(w, h);
  ctx.scale(0.5, 0.5); // draw in 1024x512 logical space -> sharp 512x256 texture!

  ctx.fillStyle = '#eeeae0';
  ctx.fillRect(0, 0, 1024, 512);

  ctx.strokeStyle = 'rgba(170, 164, 152, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(42, 92, 817, 372);

  ctx.save();
  ctx.strokeStyle = '#9a7a38';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(133, 379);
  ctx.bezierCurveTo(286, 266, 450, 174, 666, 128);
  ctx.stroke();

  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(266, 276);
  ctx.quadraticCurveTo(348, 184, 440, 123);
  ctx.moveTo(430, 184);
  ctx.quadraticCurveTo(532, 215, 594, 250);
  ctx.stroke();

  const leaves = [
    [245, 235, -1.0, 1.0],
    [286, 322, 1.25, 0.95],
    [328, 169, -0.8, 1.05],
    [389, 108, -0.35, 1.15],
    [481, 128, -0.1, 1.1],
    [583, 123, -0.25, 1.15],
    [553, 215, 0.45, 1.2],
    [450, 276, 1.1, 1.05],
    [379, 302, 1.35, 1.0],
    [502, 251, 0.8, 1.0],
  ];
  leaves.forEach(([lx, ly, ang, sc]) => {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(ang);
    ctx.scale(sc, sc);
    ctx.fillStyle = '#338c2e';
    ctx.beginPath();
    ctx.moveTo(-46, 0);
    ctx.quadraticCurveTo(0, -28, 48, 0);
    ctx.quadraticCurveTo(0, 28, -46, 0);
    ctx.fill();
    ctx.strokeStyle = '#9dd85a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-40, 0);
    ctx.lineTo(40, 0);
    ctx.stroke();
    ctx.restore();
  });

  const berries = [
    [205, 292, 11], [225, 282, 12], [245, 297, 11],
    [338, 210, 15], [369, 200, 16], [399, 210, 15],
    [358, 230, 15], [389, 236, 16], [338, 246, 14],
    [420, 225, 14], [450, 200, 14], [471, 220, 13],
    [440, 241, 13], [379, 256, 14],
  ];
  berries.forEach(([cx, cy, r]) => {
    ctx.fillStyle = '#c81c18';
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * 1.08, r * 0.9, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.arc(cx - r * 0.3, cy - r * 0.28, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.save();
  ctx.translate(737, 307);
  for (let i = 0; i < 16; i++) {
    const gx = -38 + (i % 8) * 11;
    const gy = -64 - Math.sin(((gx + 44) / 88) * Math.PI) * 20 + Math.floor(i / 8) * 10;
    ctx.fillStyle = i % 2 === 0 ? '#7ec32c' : '#5aa621';
    ctx.beginPath();
    ctx.ellipse(gx, gy, 8, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#c87c1e';
  ctx.strokeStyle = '#5c330c';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-48, -62);
  ctx.lineTo(-74, 68);
  ctx.lineTo(74, 68);
  ctx.lineTo(48, -62);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#4e2c0b';
  ctx.textAlign = 'center';
  ctx.font = '700 18px sans-serif';
  ctx.fillText("QAZBEK'S", 0, -6);
  ctx.fillText('COFFEE', 0, 16);
  ctx.restore();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Lightweight 256x256 dark-brown velour fabric (with optional vertical channel tufting)
 */
export function createVelourTextures(tufted = false) {
  const size = 256;
  const { canvas: cColor, ctx } = createCanvas(size, size);
  const rand = seededRandom(tufted ? 912 : 811);

  ctx.fillStyle = '#4f382a';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(128, 98, 78, 0.14)' : 'rgba(28, 18, 12, 0.16)';
    ctx.fillRect(rand() * size, rand() * size, 2, 2);
  }

  if (tufted) {
    const channels = 8;
    const cw = size / channels;
    for (let i = 0; i < channels; i++) {
      const cx = i * cw;
      const grad = ctx.createLinearGradient(cx, 0, cx + cw, 0);
      grad.addColorStop(0, 'rgba(18, 11, 7, 0.68)');
      grad.addColorStop(0.15, 'rgba(98, 72, 56, 0.14)');
      grad.addColorStop(0.5, 'rgba(128, 94, 74, 0.24)');
      grad.addColorStop(0.85, 'rgba(98, 72, 56, 0.14)');
      grad.addColorStop(1, 'rgba(18, 11, 7, 0.68)');
      ctx.fillStyle = grad;
      ctx.fillRect(cx, 0, cw, size);
    }
  }

  const rx = tufted ? 2.8 : 2;
  const ry = tufted ? 1 : 2;
  return {
    map: configureTexture(new THREE.CanvasTexture(cColor), rx, ry, true),
  };
}

/**
 * Lightweight 256x256 burlap with «Região do Cerrado Mineiro» print
 */
export function createBurlapTexture(neat = true) {
  const size = 256;
  const { canvas, ctx } = createCanvas(size, size);
  const rand = seededRandom(neat ? 210 : 219);

  ctx.fillStyle = neat ? '#b69054' : '#ab8549';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < size; i += 4) {
    ctx.strokeStyle = 'rgba(128, 92, 42, 0.4)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
  }

  ctx.save();
  ctx.globalAlpha = 0.8;
  ctx.fillStyle = '#244b3c';
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#244b3c' : '#8c3c24';
      ctx.beginPath();
      ctx.arc(54 + c * 14, 80 + r * 14, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#233b30';
  ctx.font = '700 22px Georgia, serif';
  ctx.fillText('Região', 112, 112);
  ctx.fillText('Cerrado', 112, 136);
  ctx.fillText('Mineiro', 112, 160);
  ctx.restore();

  if (!neat) {
    for (let i = 0; i < 4; i++) {
      const gx = rand() * size;
      const grad = ctx.createLinearGradient(gx - 20, 0, gx + 20, 0);
      grad.addColorStop(0, 'rgba(38, 22, 8, 0)');
      grad.addColorStop(0.5, 'rgba(38, 22, 8, 0.28)');
      grad.addColorStop(1, 'rgba(38, 22, 8, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
    }
  }

  return configureTexture(new THREE.CanvasTexture(canvas), 1, 1, true);
}

/**
 * Lightweight 128x128 woven linen curtain texture (#E8DFD1)
 */
export function createLinenTexture(hex = '#E8DFD1') {
  const size = 128;
  const { canvas, ctx } = createCanvas(size, size);
  ctx.fillStyle = hex;
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < size; i += 3) {
    ctx.fillStyle = 'rgba(130, 118, 100, 0.07)';
    ctx.fillRect(i, 0, 1, size);
    ctx.fillRect(0, i, size, 1);
  }
  return configureTexture(new THREE.CanvasTexture(canvas), 4, 5, true);
}

/**
 * Ultra-lightweight glossy mirror reflection sheen texture (replaces expensive double-render Reflector!)
 */
export function createMirrorSheenTexture() {
  const w = 128;
  const h = 256;
  const { canvas, ctx } = createCanvas(w, h);

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#d8d4cc');
  bg.addColorStop(0.35, '#ece8e0');
  bg.addColorStop(0.65, '#c7c2b9');
  bg.addColorStop(1, '#ded9cf');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle reflected warm cafe tones & soft specular glass streak
  const streak = ctx.createLinearGradient(0, 0, w, h * 0.85);
  streak.addColorStop(0.28, 'rgba(255,255,255,0)');
  streak.addColorStop(0.42, 'rgba(255,252,245,0.45)');
  streak.addColorStop(0.5, 'rgba(255,255,255,0)');
  ctx.fillStyle = streak;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Tiny 64x64 additive radial glow sprite texture (replaces heavy UnrealBloomPass!)
 */
export function createGlowSpriteTexture(innerColor = '#ffe4b5', outerColor = 'rgba(255, 180, 90, 0)') {
  const size = 64;
  const { canvas, ctx } = createCanvas(size, size);
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.25, innerColor);
  grad.addColorStop(0.65, 'rgba(255, 195, 110, 0.25)');
  grad.addColorStop(1, outerColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Lightweight 768x160 2-panel Facade Lightbox (exact Photo 1!)
 */
export function createLightboxTexture() {
  const w = 768;
  const h = 160;
  const { canvas, ctx } = createCanvas(w, h);
  ctx.scale(0.5, 0.5);

  ctx.fillStyle = '#fbfcfe';
  ctx.fillRect(0, 0, 1536, 320);

  const seamX = 335;
  ctx.fillStyle = '#4a4e57';
  ctx.fillRect(seamX, 0, 7, 320);

  ctx.save();
  ctx.translate(168, 165);
  ctx.fillStyle = '#532a32';
  ctx.beginPath();
  ctx.ellipse(24, -84, 22, 27, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(-24, -52, 86, 118, 16);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(-84, -46, 54, 42, 12);
  ctx.fill();
  ctx.strokeStyle = '#532a32';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-36, -24);
  ctx.quadraticCurveTo(-18, -14, -18, 22);
  ctx.stroke();
  ctx.fillStyle = '#fbfcfe';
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

  ctx.fillStyle = '#332838';
  ctx.font = '500 94px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText("QAZBEK'S COFFEE", seamX + (1536 - seamX) / 2, 132);

  ctx.fillStyle = '#2d3740';
  ctx.font = '600 34px sans-serif';
  ctx.fillText('ИСКУССТВО В КАЖДОЙ ЧАШКЕ', seamX + (1536 - seamX) / 2 + 12, 224);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createDoorScheduleTexture() {
  const size = 256;
  const { canvas, ctx } = createCanvas(size, size);
  ctx.scale(0.5, 0.5);
  ctx.fillStyle = '#1c1b19';
  ctx.textAlign = 'center';
  ctx.font = '700 34px Georgia, serif';
  ctx.fillText("QAZBEK'S COFFEE", 256, 142);
  ctx.font = '600 26px sans-serif';
  ctx.fillText('Демалыссыз', 256, 198);
  ctx.fillText('8:00-22:00', 256, 248);
  ctx.fillText('@qazbeks_coffee', 256, 298);
  ctx.fillText('+77716378979', 256, 348);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createChalkboardTexture() {
  const w = 256;
  const h = 384;
  const { canvas, ctx } = createCanvas(w, h);
  ctx.scale(0.5, 0.5);

  ctx.fillStyle = '#1d1f1e';
  ctx.fillRect(0, 0, 512, 768);
  ctx.strokeStyle = 'rgba(244, 238, 226, 0.72)';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, 464, 720);

  ctx.fillStyle = '#f2ede2';
  ctx.textAlign = 'center';
  ctx.font = 'italic 700 66px Georgia, serif';
  ctx.fillText("Qazbek's", 256, 185);
  ctx.font = 'italic 700 58px Georgia, serif';
  ctx.fillText('Coffee', 256, 260);

  ctx.strokeStyle = 'rgba(242, 237, 226, 0.85)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(208, 340, 96, 72, [4, 4, 24, 24]);
  ctx.stroke();

  ctx.font = '600 25px sans-serif';
  ctx.fillText('SPECIALTY COFFEE · V60', 256, 495);
  ctx.fillText('ДЕСЕРТЫ · МАТЧА', 256, 545);
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('Искусство в каждой чашке ♥', 256, 640);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPosStickersTexture() {
  const w = 256;
  const h = 128;
  const { canvas, ctx } = createCanvas(w, h);
  ctx.scale(0.5, 0.5);

  ctx.fillStyle = '#d93829';
  ctx.fillRect(14, 18, 125, 48);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Kaspi QR', 76, 50);

  ctx.fillStyle = '#1c8044';
  ctx.fillRect(156, 18, 145, 195);
  ctx.fillStyle = '#f2c94c';
  ctx.font = '700 26px sans-serif';
  ctx.fillText('HALYK', 228, 60);
  ctx.fillText('POS', 228, 92);

  ctx.fillStyle = '#f7cf2c';
  ctx.fillRect(318, 18, 174, 195);
  ctx.fillStyle = '#181818';
  ctx.font = '700 24px sans-serif';
  ctx.fillText('Яндекс Go', 405, 60);
  ctx.strokeStyle = '#181818';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(405, 126, 30, 0, Math.PI * 1.8);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createFlavorWheelTexture() {
  const w = 256;
  const h = 320;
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
  const step = (Math.PI * 2) / segments.length;
  segments.forEach((col, i) => {
    const a0 = i * step;
    const a1 = (i + 1) * step;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 96, a0, a1);
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill();
    ctx.strokeStyle = '#f8f6f2';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });
  ctx.beginPath();
  ctx.arc(cx, cy, 24, 0, Math.PI * 2);
  ctx.fillStyle = '#f8f6f2';
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSCACertificateTexture(variant = 0) {
  const w = 180;
  const h = 240;
  const { canvas, ctx } = createCanvas(w, h);
  ctx.scale(0.5, 0.5);

  ctx.fillStyle = '#faf7f1';
  ctx.fillRect(0, 0, 360, 480);
  ctx.strokeStyle = variant === 1 ? '#b47aa0' : '#2c2621';
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, 324, 444);

  ctx.fillStyle = '#1f1a16';
  ctx.textAlign = 'center';
  ctx.font = '700 32px Georgia, serif';
  ctx.fillText('SCA', 180, 96);
  ctx.font = '700 20px Georgia, serif';
  const titles = ['BARISTA SKILLS', 'BREWING SKILLS', 'SENSORY SKILLS'];
  ctx.fillText(titles[variant % 3], 180, 198);
  ctx.fillStyle = '#c89b5b';
  ctx.beginPath();
  ctx.arc(180, 385, 26, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMinimalPosterTexture(variant = 0) {
  const w = 256;
  const h = 340;
  const { canvas, ctx } = createCanvas(w, h);
  ctx.scale(0.5, 0.5);

  ctx.fillStyle = '#f2ece1';
  ctx.fillRect(0, 0, 512, 680);
  ctx.fillStyle = '#ebe3d4';
  ctx.fillRect(42, 42, 428, 540);

  if (variant === 0) {
    ctx.fillStyle = '#c88c5c';
    ctx.beginPath();
    ctx.arc(256, 250, 92, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#26201c';
    ctx.beginPath();
    ctx.roundRect(178, 280, 156, 120, [8, 8, 56, 56]);
    ctx.fill();
    ctx.fillStyle = '#2a241f';
    ctx.textAlign = 'center';
    ctx.font = '700 24px Georgia, serif';
    ctx.fillText('ESPRESSO CRAFT', 256, 608);
  } else if (variant === 1) {
    ctx.fillStyle = '#5f6f57';
    ctx.beginPath();
    ctx.roundRect(141, 110, 230, 340, [115, 115, 0, 0]);
    ctx.fill();
    ctx.strokeStyle = '#f2ece1';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(192, 190);
    ctx.lineTo(320, 190);
    ctx.lineTo(270, 276);
    ctx.lineTo(242, 276);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = '#3b2618';
    ctx.fillRect(204, 336, 104, 54);
    ctx.fillStyle = '#2a241f';
    ctx.textAlign = 'center';
    ctx.font = '700 24px Georgia, serif';
    ctx.fillText('SLOW POUR · V60', 256, 608);
  } else {
    ctx.fillStyle = '#d7c8b2';
    ctx.beginPath();
    ctx.arc(256, 310, 128, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#28211c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(198, 455);
    ctx.quadraticCurveTo(246, 310, 298, 130);
    ctx.stroke();
    [
      [220, 382, -0.8], [280, 360, 0.7], [228, 298, -0.9], [290, 270, 0.6], [244, 212, -0.7],
    ].forEach(([x, y, rot]) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = '#3d4c37';
      ctx.beginPath();
      ctx.ellipse(0, 0, 38, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    ctx.fillStyle = '#2a241f';
    ctx.textAlign = 'center';
    ctx.font = '700 24px Georgia, serif';
    ctx.fillText('COFFEA ARABICA', 256, 608);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createBeforeShelfPaintingTexture(variant = 0) {
  const w = 128;
  const h = 160;
  const { canvas, ctx } = createCanvas(w, h);
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, variant === 0 ? '#419bd6' : '#f2b705');
  grad.addColorStop(1, variant === 0 ? '#34588c' : '#226f8f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#f25c3b';
  ctx.beginPath();
  ctx.arc(68, 56, 22, 0, Math.PI * 2);
  ctx.fill();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createShopSignTexture() {
  const w = 256;
  const h = 80;
  const { canvas, ctx } = createCanvas(w, h);
  ctx.scale(0.5, 0.5);
  ctx.fillStyle = '#25211d';
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = '#d4a36a';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 492, 140);
  ctx.fillStyle = '#f3ede2';
  ctx.textAlign = 'center';
  ctx.font = '700 34px Georgia, serif';
  ctx.fillText("QAZBEK'S COFFEE", 256, 74);
  ctx.fillStyle = '#d4a36a';
  ctx.font = '600 20px sans-serif';
  ctx.fillText('← КОФЕЙНЯ · ЗАЛ ОТДЫХА', 256, 118);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSidewalkTexture() {
  const size = 256;
  const { canvas, ctx } = createCanvas(size, size);
  const rand = seededRandom(404);
  ctx.fillStyle = '#8b8780';
  ctx.fillRect(0, 0, size, size);
  const pw = size / 4;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const v = 128 + Math.floor((rand() - 0.5) * 18);
      ctx.fillStyle = `rgb(${v}, ${v - 2}, ${v - 6})`;
      ctx.fillRect(c * pw + 1, r * pw + 1, pw - 2, pw - 2);
    }
  }
  return configureTexture(new THREE.CanvasTexture(canvas), 6, 4, true);
}
