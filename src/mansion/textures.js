import * as THREE from 'three';

const cache = new Map();

function makeCanvasTexture(key, width, height, drawFn, repeatX = 1, repeatY = 1) {
  if (cache.has(key)) return cache.get(key);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, width, height);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeatX > 1 || repeatY > 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  cache.set(key, tex);
  return tex;
}

/**
 * Carga una foto real y la reescala a max 320px con recorte tipo object-fit: cover
 * para los cuadros decorativos de las paredes.
 */
export function loadDownscaledPhotoTexture(url, aspectW = 3, aspectH = 4) {
  const key = `photo-${url}-${aspectW}x${aspectH}`;
  if (cache.has(key)) return cache.get(key);

  const baseSize = 320;
  const cw = aspectW >= aspectH ? baseSize : Math.round((baseSize * aspectW) / aspectH);
  const ch = aspectH > aspectW ? baseSize : Math.round((baseSize * aspectH) / aspectW);

  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#d8c3a8';
  ctx.fillRect(0, 0, cw, ch);
  ctx.strokeStyle = '#6e5644';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, cw - 16, ch - 16);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, tex);

  if (typeof Image !== 'undefined') {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const targetRatio = cw / ch;
      const srcRatio = img.width / Math.max(1, img.height);
      let sx = 0;
      let sy = 0;
      let sw = img.width;
      let sh = img.height;

      if (srcRatio > targetRatio) {
        sw = img.height * targetRatio;
        sx = (img.width - sw) * 0.5;
      } else {
        sh = img.width / targetRatio;
        sy = (img.height - sh) * 0.35;
      }

      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch);
      tex.needsUpdate = true;
    };
    img.src = url;
  }

  return tex;
}

/**
 * Crea una textura transparente 320x320 para colocar directamente la imagen
 * de la cara/cabeza sobre el cuello del personaje (sin esfera de cabeza 3D).
 */
export function createFaceCanvasTexture(placeholderLabel = '+ FOTO') {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.userData = { canvas, ctx, placeholderLabel };

  resetFacePlaceholderTexture(tex);
  return tex;
}

export function resetFacePlaceholderTexture(faceTexture) {
  const { canvas, ctx, placeholderLabel } = faceTexture.userData;
  const w = canvas.width;
  const h = canvas.height;

  ctx.clearRect(0, 0, w, h);

  // Marco circular limpio tipo portarretrato listo para subir la imagen
  ctx.save();
  ctx.fillStyle = 'rgba(244, 234, 216, 0.88)';
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, w * 0.42, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#3b261d';
  ctx.lineWidth = 6;
  ctx.setLineDash([12, 9]);
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, w * 0.39, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#3b261d';
  ctx.font = 'bold 26px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(placeholderLabel || '+ FOTO', w / 2, h / 2 - 10);
  ctx.font = 'bold 16px "Courier New", monospace';
  ctx.fillStyle = '#8b2928';
  ctx.fillText('PONER IMAGEN', w / 2, h / 2 + 24);
  ctx.restore();

  faceTexture.needsUpdate = true;
  return canvas.toDataURL('image/png');
}

export function drawFaceIntoTexture(faceTexture, img) {
  const { canvas, ctx } = faceTexture.userData;
  const w = canvas.width;
  const h = canvas.height;

  ctx.clearRect(0, 0, w, h);

  // Detectar si la imagen subida es un recorte PNG/WebP con fondo transparente
  let hasAlphaCutout = false;
  try {
    const probe = document.createElement('canvas');
    probe.width = 32;
    probe.height = 32;
    const pctx = probe.getContext('2d');
    pctx.drawImage(img, 0, 0, 32, 32);
    const corners = [
      pctx.getImageData(0, 0, 1, 1).data[3],
      pctx.getImageData(31, 0, 1, 1).data[3],
      pctx.getImageData(0, 31, 1, 1).data[3],
      pctx.getImageData(31, 31, 1, 1).data[3]
    ];
    hasAlphaCutout = corners.some((a) => a < 210);
  } catch {
    hasAlphaCutout = false;
  }

  if (hasAlphaCutout) {
    // Respeta la silueta recortada tal cual sin esfera ni recorte circular
    const scale = Math.min((w - 12) / Math.max(1, img.width), (h - 12) / Math.max(1, img.height));
    const dw = img.width * scale;
    const dh = img.height * scale;
    const dx = (w - dw) * 0.5;
    const dy = h - dh - 4;
    ctx.drawImage(img, dx, dy, dw, dh);
  } else {
    // Foto normal: recorte circular nitido con borde fino estilo foto instantanea
    const side = Math.min(img.width, img.height);
    const sx = (img.width - side) * 0.5;
    const sy = (img.height - side) * 0.22;

    ctx.save();
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.52, w * 0.44, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(img, sx, sy, side, side, 12, 16, w - 24, h - 24);
    ctx.restore();

    ctx.strokeStyle = '#f4ead8';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.52, w * 0.44, 0, Math.PI * 2);
    ctx.stroke();
  }

  faceTexture.needsUpdate = true;
  return canvas.toDataURL('image/png');
}

/**
 * Pantalla de la TV de la Sala 04: "CUPON PARA UNA CITA EMPIERNADOS"
 */
export function getCouponTvTexture() {
  const drawTv = (ctx, w, h) => {
    const bg = ctx.createRadialGradient(w / 2, h / 2, 24, w / 2, h / 2, w * 0.65);
    bg.addColorStop(0, '#3e1a28');
    bg.addColorStop(0.6, '#23101a');
    bg.addColorStop(1, '#12080e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#f3c677';
    ctx.lineWidth = 5;
    ctx.strokeRect(18, 18, w - 36, h - 36);

    ctx.strokeStyle = 'rgba(243, 198, 119, 0.45)';
    ctx.setLineDash([10, 8]);
    ctx.lineWidth = 2.5;
    ctx.strokeRect(30, 30, w - 60, h - 60);
    ctx.setLineDash([]);

    ctx.fillStyle = '#ff6b81';
    drawHeart(ctx, w / 2, 70, 20);

    ctx.fillStyle = '#ffd166';
    [
      [96, 68],
      [416, 68],
      [76, 248],
      [436, 248]
    ].forEach(([sx, sy]) => {
      ctx.beginPath();
      ctx.arc(sx, sy, 4, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = '#ffdfb0';
    ctx.font = 'bold 17px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('VALE ESPECIAL // SALA 04', w / 2, 112);

    ctx.fillStyle = '#fff8ee';
    ctx.font = '700 44px "Dancing Script", "Segoe Script", Georgia, cursive';
    ctx.fillText('Cupón para una', w / 2, 166);

    ctx.fillStyle = '#ffb703';
    ctx.font = '700 48px "Dancing Script", "Segoe Script", Georgia, cursive';
    ctx.fillText('Cita Empiernados', w / 2, 218);

    ctx.fillStyle = '#f4a988';
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillText('[ CLIC IZQUIERDO PARA VER CUPÓN ]', w / 2, 268);
  };

  const tex = makeCanvasTexture('tv-cupon-empiernados', 512, 320, drawTv);
  if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      const canvas = tex.image;
      if (canvas && canvas.getContext) {
        drawTv(canvas.getContext('2d'), canvas.width, canvas.height);
        tex.needsUpdate = true;
      }
    });
  }
  return tex;
}

function drawHeart(ctx, cx, cy, size) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx, cy + size * 0.45);
  ctx.bezierCurveTo(cx - size, cy - size * 0.25, cx - size * 0.55, cy - size, cx, cy - size * 0.35);
  ctx.bezierCurveTo(cx + size * 0.55, cy - size, cx + size, cy - size * 0.25, cx, cy + size * 0.45);
  ctx.fill();
  ctx.restore();
}

export function getHarvestMoonCoverTexture() {
  return makeCanvasTexture('harvest-moon-cover', 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f3ead8';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#c8b496';
    ctx.lineWidth = 5;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    // Gran luna cosecha naranja-dorada
    const moonGrad = ctx.createRadialGradient(w * 0.5, h * 0.52, 8, w * 0.5, h * 0.52, 68);
    moonGrad.addColorStop(0, '#ffd166');
    moonGrad.addColorStop(0.65, '#e76f51');
    moonGrad.addColorStop(1, '#b5442a');
    ctx.fillStyle = moonGrad;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.52, 64, 0, Math.PI * 2);
    ctx.fill();

    // Silueta sutil sobre la luna
    ctx.fillStyle = '#241915';
    ctx.fillRect(28, 188, w - 56, 3);
    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('NEIL YOUNG', w / 2, 42);
    ctx.font = 'bold 18px "Courier New", monospace';
    ctx.fillStyle = '#8b2928';
    ctx.fillText('HARVEST MOON', w / 2, 224);
  });
}

export function getBacardiLabelTexture() {
  return makeCanvasTexture('bacardi-label', 128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#f8f3e8';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#b01c2e';
    ctx.lineWidth = 7;
    ctx.strokeRect(5, 5, w - 10, h - 10);

    ctx.strokeStyle = '#d4a84f';
    ctx.lineWidth = 3;
    ctx.strokeRect(12, 12, w - 24, h - 24);

    // Emblema circular rojo/negro estilo murcielago clasico
    ctx.fillStyle = '#b01c2e';
    ctx.beginPath();
    ctx.arc(w / 2, 44, 19, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#151316';
    ctx.beginPath();
    ctx.moveTo(w / 2, 40);
    ctx.lineTo(w / 2 - 13, 35);
    ctx.lineTo(w / 2 - 8, 47);
    ctx.lineTo(w / 2, 44);
    ctx.lineTo(w / 2 + 8, 47);
    ctx.lineTo(w / 2 + 13, 35);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#181515';
    ctx.font = 'bold 18px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('BACARDÍ', w / 2, 84);

    ctx.fillStyle = '#8f6b29';
    ctx.font = 'bold 11px "Courier New", monospace';
    ctx.fillText('CARTA BLANCA', w / 2, 102);
  });
}

/**
 * Textura vibrante para la bolsa inflada de Tostitos (estilo clasico Salsa Verde para aguachile).
 */
export function getTostitosBagTexture() {
  return makeCanvasTexture('tostitos-bag', 256, 340, (ctx, w, h) => {
    // Fondo metalizado verde esmeralda clasico de Tostitos Salsa Verde
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#0c7c38');
    grad.addColorStop(0.45, '#18ad52');
    grad.addColorStop(0.55, '#25c463');
    grad.addColorStop(1, '#085e29');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Brillo especular vertical de bolsa metalizada
    const sheen = ctx.createLinearGradient(0, 0, w, 0);
    sheen.addColorStop(0, 'rgba(0,0,0,0.22)');
    sheen.addColorStop(0.28, 'rgba(255,255,255,0.22)');
    sheen.addColorStop(0.5, 'rgba(255,255,255,0.03)');
    sheen.addColorStop(0.78, 'rgba(255,255,255,0.16)');
    sheen.addColorStop(1, 'rgba(0,0,0,0.25)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, w, h);

    // Sellos dentados superior e inferior de la bolsa
    ctx.fillStyle = '#d9dee2';
    ctx.fillRect(0, 0, w, 14);
    ctx.fillRect(0, h - 14, w, 14);
    ctx.strokeStyle = 'rgba(70,80,85,0.5)';
    ctx.lineWidth = 2;
    for (let x = 4; x < w; x += 7) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 14);
      ctx.moveTo(x, h - 14);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    // Franja central amarilla/naranja con contorno rojo del logo TOSTITOS
    ctx.fillStyle = '#ffd000';
    ctx.beginPath();
    ctx.roundRect(16, 78, w - 32, 76, 16);
    ctx.fill();
    ctx.strokeStyle = '#c81d25';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Letras TOSTITOS
    ctx.textAlign = 'center';
    ctx.font = '900 37px Impact, "Arial Black", sans-serif';
    ctx.fillStyle = '#181313';
    ctx.fillText('TOSTITOS', w / 2, 128);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.8;
    ctx.strokeText('TOSTITOS', w / 2, 128);

    // Puntito rojo festivo sobre el centro del logo
    ctx.fillStyle = '#d91e2a';
    ctx.beginPath();
    ctx.arc(w / 2 - 4, 92, 6, 0, Math.PI * 2);
    ctx.arc(w / 2 + 12, 92, 6, 0, Math.PI * 2);
    ctx.fill();

    // Cintillo "SALSA VERDE"
    ctx.fillStyle = '#6c1d7b';
    ctx.beginPath();
    ctx.roundRect(52, 164, w - 104, 30, 8);
    ctx.fill();
    ctx.fillStyle = '#fff9e6';
    ctx.font = 'bold 16px "Arial Black", sans-serif';
    ctx.fillText('SALSA VERDE', w / 2, 185);

    // Totopos dorados ilustrados en la parte baja de la bolsa
    const chips = [
      [82, 255, -0.25],
      [134, 245, 0.18],
      [176, 262, 0.42]
    ];
    chips.forEach(([cx, cy, rot]) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.fillStyle = '#f4b942';
      ctx.strokeStyle = '#b57416';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.lineTo(32, 26);
      ctx.lineTo(-32, 26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
  });
}

export function getPaperNoteSurfaceTexture(withWaxSeal = false) {
  return makeCanvasTexture(`paper-note-${withWaxSeal ? 'seal' : 'plain'}`, 128, 160, (ctx, w, h) => {
    ctx.fillStyle = '#fbf3e4';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#d8c5a8';
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, w - 8, h - 8);

    ctx.fillStyle = '#5c4638';
    for (let y = 26; y < h - 28; y += 14) {
      const lineW = y % 28 === 0 ? w - 34 : w - 46;
      ctx.fillRect(16, y, lineW, 2.5);
    }

    if (withWaxSeal) {
      ctx.fillStyle = '#a41623';
      ctx.beginPath();
      ctx.arc(w - 28, h - 28, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd6dc';
      drawHeart(ctx, w - 28, h - 27, 7);
    }
  });
}

/**
 * Textura frontal de sobre de carta fino con pliegues diagonales y filete dorado.
 */
export function getRomanticEnvelopeTexture() {
  return makeCanvasTexture('romantic-envelope-front', 256, 176, (ctx, w, h) => {
    ctx.fillStyle = '#fcf4e6';
    ctx.fillRect(0, 0, w, h);

    // Pliegues laterales e inferior del sobre con sombreado suave de papel
    ctx.fillStyle = '#f5e7d0';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w * 0.5, h * 0.54);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(w, 0);
    ctx.lineTo(w * 0.5, h * 0.54);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Solapa inferior del bolsillo del sobre
    ctx.fillStyle = '#f9eedc';
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(w * 0.5, h * 0.46);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(130, 96, 68, 0.32)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(w * 0.5, h * 0.46);
    ctx.lineTo(w, h);
    ctx.stroke();

    // Sombra proyectada bajo la solapa triangular superior en V
    ctx.strokeStyle = 'rgba(95, 62, 42, 0.28)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(4, 3);
    ctx.lineTo(w * 0.5, h * 0.58);
    ctx.lineTo(w - 4, 3);
    ctx.stroke();

    // Solapa superior en V
    const flapGrad = ctx.createLinearGradient(0, 0, 0, h * 0.58);
    flapGrad.addColorStop(0, '#fff9ef');
    flapGrad.addColorStop(1, '#efe0c6');
    ctx.fillStyle = flapGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w, 0);
    ctx.lineTo(w * 0.5, h * 0.56);
    ctx.closePath();
    ctx.fill();

    // Filete dorado delicado en la solapa y borde
    ctx.strokeStyle = 'rgba(205, 158, 78, 0.55)';
    ctx.lineWidth = 2;
    ctx.strokeRect(6, 6, w - 12, h - 12);

    // Caligrafia "Para ti" en la esquina inferior
    ctx.fillStyle = '#6e4736';
    ctx.font = 'italic bold 20px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('Para ti ♥', w - 20, h - 18);
  });
}

/**
 * Textura de hojita de carta manuscrita con detalle floral y trazos suaves de tinta.
 */
export function getRomanticLetterSheetTexture() {
  return makeCanvasTexture('romantic-letter-sheet', 240, 320, (ctx, w, h) => {
    ctx.fillStyle = '#fffaf2';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#e2a3b3';
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.strokeStyle = 'rgba(212, 166, 86, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(16, 16, w - 32, h - 32);

    // Pequeno adorno floral de peonia y rosa arriba
    ctx.fillStyle = '#437a49';
    ctx.beginPath();
    ctx.ellipse(w / 2 - 16, 38, 10, 4, -0.35, 0, Math.PI * 2);
    ctx.ellipse(w / 2 + 16, 38, 10, 4, 0.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#d62839';
    ctx.beginPath();
    ctx.arc(w / 2 - 6, 36, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f497b0';
    ctx.beginPath();
    ctx.arc(w / 2 + 7, 37, 8, 0, Math.PI * 2);
    ctx.fill();

    // Encabezado manuscrito
    ctx.fillStyle = '#4a2e24';
    ctx.font = 'italic bold 21px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('Mi amor,', 28, 78);

    // Renglones suaves simulando caligrafia a mano
    ctx.strokeStyle = '#5c4135';
    ctx.lineWidth = 2.1;
    ctx.lineCap = 'round';
    const rowWidths = [172, 180, 158, 176, 140, 178, 166, 122];
    rowWidths.forEach((rw, idx) => {
      const y = 106 + idx * 21;
      ctx.beginPath();
      ctx.moveTo(28, y);
      for (let x = 36; x <= 28 + rw; x += 14) {
        const wave = Math.sin(x * 0.25 + idx) * 1.6;
        ctx.lineTo(x, y + wave);
      }
      ctx.stroke();
    });

    ctx.fillStyle = '#b81d35';
    drawHeart(ctx, w - 42, h - 38, 10);
  });
}

/**
 * Genera boletos/cupones ilustrados nitidos para el modal de cupones.
 */
export function getGeneratedCouponDataUrl(theme) {
  const key = `coupon-card-${theme}`;
  if (cache.has(key)) return cache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 380;
  const ctx = canvas.getContext('2d');

  const isPassion = theme === 'pasion';
  const bg = isPassion ? '#2a0912' : '#fbf2e1';
  const ink = isPassion ? '#ffe9ee' : '#241814';
  const accent = isPassion ? '#ff1e42' : '#a3262a';
  const gold = '#d89c3e';

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 640, 380);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, 604, 344);

  ctx.strokeStyle = gold;
  ctx.setLineDash([12, 8]);
  ctx.lineWidth = 3;
  ctx.strokeRect(32, 32, 576, 316);
  ctx.setLineDash([]);

  ctx.fillStyle = accent;
  drawHeart(ctx, 320, 86, 26);

  ctx.textAlign = 'center';
  ctx.fillStyle = isPassion ? '#ff8fa3' : '#7a5948';
  ctx.font = 'bold 20px "Courier New", monospace';

  if (theme === 'fresas') {
    ctx.fillText('CUPÓN ESPECIAL // JARDÍN', 320, 142);
    ctx.fillStyle = ink;
    ctx.font = 'bold 34px "Courier New", monospace';
    ctx.fillText('VALE POR UNAS', 320, 198);
    ctx.fillStyle = accent;
    ctx.font = 'bold 38px "Courier New", monospace';
    ctx.fillText('FRESAS CON CREMA', 320, 246);
    ctx.fillStyle = '#6c5244';
    ctx.font = 'bold 18px "Courier New", monospace';
    ctx.fillText('Canjeable cuando tú quieras', 320, 306);
  } else if (theme === 'empiernados') {
    ctx.fillText('CUPÓN DE SALA // CINE EN CASA', 320, 142);
    ctx.fillStyle = ink;
    ctx.font = 'bold 34px "Courier New", monospace';
    ctx.fillText('CUPÓN PARA UNA', 320, 198);
    ctx.fillStyle = accent;
    ctx.font = 'bold 38px "Courier New", monospace';
    ctx.fillText('CITA EMPIERNADOS', 320, 246);
    ctx.fillStyle = '#6c5244';
    ctx.font = 'bold 18px "Courier New", monospace';
    ctx.fillText('Pelis, cobijita y cero prisas', 320, 306);
  } else if (theme === 'neil-young') {
    ctx.fillText('SALA 05 // TOCADISCOS & BACARDÍ', 320, 142);
    ctx.fillStyle = ink;
    ctx.font = 'bold 34px "Courier New", monospace';
    ctx.fillText('NEIL YOUNG', 320, 198);
    ctx.fillStyle = '#c85525';
    ctx.font = 'bold 36px "Courier New", monospace';
    ctx.fillText('HARVEST MOON & BACARDÍ', 320, 246);
    ctx.fillStyle = '#6c5244';
    ctx.font = 'bold 18px "Courier New", monospace';
    ctx.fillText('Sonando en el tocadiscos para nosotros', 320, 306);
  } else if (theme === 'pasion') {
    ctx.fillText('SALA 06 // LUCES ROJAS ENCENDIDAS', 320, 142);
    ctx.fillStyle = ink;
    ctx.font = 'bold 34px "Courier New", monospace';
    ctx.fillText('CUPÓN PARA UNA', 320, 198);
    ctx.fillStyle = '#ff3355';
    ctx.font = 'bold 38px "Courier New", monospace';
    ctx.fillText('NOCHE DE PASIÓN', 320, 246);
    ctx.fillStyle = '#ffb3c1';
    ctx.font = 'bold 18px "Courier New", monospace';
    ctx.fillText('Sin fecha de vencimiento', 320, 306);
  }

  const url = canvas.toDataURL('image/png');
  cache.set(key, url);
  return url;
}

export function getWoodFloorTexture(repeatX = 4, repeatY = 2) {
  return makeCanvasTexture(
    `wood-${repeatX}-${repeatY}`,
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#8b4923';
      ctx.fillRect(0, 0, w, h);

      const rows = 8;
      const rowH = h / rows;
      const tones = ['#9a5329', '#83421e', '#a55b2f', '#7a3c1a', '#934d25'];

      for (let r = 0; r < rows; r++) {
        const y = r * rowH;
        const offset = (r % 2) * 64 + ((r * 29) % 37);
        for (let c = -1; c < 4; c++) {
          const x = c * 96 + offset;
          ctx.fillStyle = tones[(r + c + 5) % tones.length];
          ctx.fillRect(x, y, 95, rowH - 1.5);

          ctx.fillStyle = 'rgba(255, 195, 140, 0.08)';
          ctx.fillRect(x + 4, y + rowH * 0.28, 86, 3);
          ctx.fillStyle = 'rgba(40, 14, 4, 0.16)';
          ctx.fillRect(x, y + rowH - 2, 96, 2);
          ctx.fillRect(x + 94, y, 2, rowH);
        }
      }
    },
    repeatX,
    repeatY
  );
}

export function getGrassLawnTexture() {
  return makeCanvasTexture(
    'garden-grass',
    128,
    128,
    (ctx, w, h) => {
      ctx.fillStyle = '#284a2a';
      ctx.fillRect(0, 0, w, h);
      const blades = ['#315a33', '#213f23', '#3b6838'];
      for (let i = 0; i < 180; i++) {
        ctx.fillStyle = blades[i % blades.length];
        const gx = (i * 47) % w;
        const gy = (i * 73) % h;
        ctx.fillRect(gx, gy, 4, 7);
      }
    },
    3,
    3
  );
}

export function getCheckerboardRugTexture() {
  return makeCanvasTexture('checker-rug', 256, 256, (ctx, w, h) => {
    const cols = 12;
    const rows = 8;
    const cw = w / cols;
    const ch = h / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const isDark = (r + c) % 2 === 0;
        ctx.fillStyle = isDark ? '#1a1718' : '#efe2ce';
        ctx.fillRect(c * cw, r * ch, cw + 0.5, ch + 0.5);

        ctx.fillStyle = isDark ? 'rgba(255,255,255,0.04)' : 'rgba(120,85,55,0.08)';
        ctx.fillRect(c * cw + 2, r * ch + 2, cw - 4, 2);
      }
    }

    ctx.strokeStyle = '#e5d3ba';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, w - 6, h - 6);
  });
}

export function getPersianRugTexture(variant = 'navy') {
  return makeCanvasTexture(`persian-${variant}`, 256, 256, (ctx, w, h) => {
    const isNavy = variant === 'navy';
    ctx.fillStyle = isNavy ? '#192036' : '#7b4646';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = isNavy ? '#8b2635' : '#c99b7b';
    ctx.lineWidth = 22;
    ctx.strokeRect(14, 14, w - 28, h - 28);

    ctx.strokeStyle = isNavy ? '#d6a86e' : '#3a2428';
    ctx.lineWidth = 5;
    ctx.strokeRect(28, 28, w - 56, h - 56);

    ctx.fillStyle = isNavy ? '#7d2331' : '#a86b5c';
    ctx.beginPath();
    ctx.ellipse(w / 2, h / 2, 62, 82, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isNavy ? '#dfb78c' : '#e6cbb3';
    ctx.beginPath();
    ctx.ellipse(w / 2, h / 2, 32, 46, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isNavy ? '#4a6b6e' : '#523438';
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const px = w / 2 + Math.cos(ang) * 58;
      const py = h / 2 + Math.sin(ang) * 72;
      ctx.beginPath();
      ctx.arc(px, py, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

export function getCorduroyTexture() {
  return makeCanvasTexture(
    'corduroy-olive',
    128,
    128,
    (ctx, w, h) => {
      ctx.fillStyle = '#2d3728';
      ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 4) {
        ctx.fillStyle = 'rgba(255, 220, 180, 0.07)';
        ctx.fillRect(x, 0, 2, h);
      }
    },
    3,
    3
  );
}

export function getPaperLanternTexture() {
  return makeCanvasTexture('paper-lantern', 128, 128, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#ff9a5a');
    grad.addColorStop(0.5, '#ffd29d');
    grad.addColorStop(1, '#ff8547');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(180, 65, 20, 0.22)';
    for (let y = 8; y < h; y += 10) {
      ctx.fillRect(0, y, w, 1.5);
    }
  });
}

export function getVinylSleeveTexture(index = 0) {
  return makeCanvasTexture(`vinyl-sleeve-${index}`, 128, 128, (ctx, w, h) => {
    const palettes = [
      ['#2b161b', '#d95d39', '#f2b880'],
      ['#1a1d24', '#c83e2b', '#e69f45'],
      ['#3b1518', '#9e2a2b', '#f0a202'],
      ['#1f2833', '#e07a5f', '#81b29a']
    ];
    const pal = palettes[index % palettes.length];
    ctx.fillStyle = pal[0];
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#101014';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.54, w * 0.36, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = pal[1];
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.54, w * 0.13, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = pal[2];
    ctx.fillRect(14, 12, w - 28, 10);
  });
}

export function getWindowViewTexture(mood = 'crimson') {
  return makeCanvasTexture(`window-${mood}`, 128, 256, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    if (mood === 'crimson') {
      grad.addColorStop(0, '#ffd6e0');
      grad.addColorStop(0.55, '#f6bd98');
      grad.addColorStop(1, '#6b4c5c');
    } else {
      grad.addColorStop(0, '#2a1f4a');
      grad.addColorStop(0.6, '#7a3e65');
      grad.addColorStop(1, '#f29e6d');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(42, 38, 48, 0.32)';
    ctx.beginPath();
    ctx.arc(30, 185, 45, 0, Math.PI * 2);
    ctx.arc(95, 175, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(0, 195, w, h - 195);
  });
}

export function getGlowSpriteTexture() {
  return makeCanvasTexture('glow-halo', 64, 64, (ctx, w, h) => {
    const grad = ctx.createRadialGradient(w / 2, h / 2, 1, w / 2, h / 2, w / 2);
    grad.addColorStop(0, 'rgba(255, 240, 210, 0.95)');
    grad.addColorStop(0.32, 'rgba(255, 165, 95, 0.48)');
    grad.addColorStop(0.7, 'rgba(255, 100, 55, 0.12)');
    grad.addColorStop(1, 'rgba(255, 80, 40, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  });
}

export function getContactShadowTexture() {
  return makeCanvasTexture('contact-shadow', 64, 64, (ctx, w, h) => {
    const grad = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
    grad.addColorStop(0, 'rgba(18, 7, 4, 0.55)');
    grad.addColorStop(0.65, 'rgba(18, 7, 4, 0.24)');
    grad.addColorStop(1, 'rgba(18, 7, 4, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  });
}
