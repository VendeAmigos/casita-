import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const gltfLoader = new GLTFLoader();

const sharedKittyMaterial = new THREE.MeshLambertMaterial({
  vertexColors: true,
  side: THREE.DoubleSide
});

const templates = {
  tu: null,
  yo: null
};

const pendingMounts = {
  tu: [],
  yo: []
};

const animatedKittyInstances = [];
const roomKittyGroups = new Map();

function srgbChannelToLinear(c) {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

/**
 * Crea la textura flotante en letra cursiva bonita para "Tú" o "Yo" arriba de cada gatito.
 */
const labelTextureCache = new Map();

function createKittyNameTexture(who) {
  if (labelTextureCache.has(who)) return labelTextureCache.get(who);

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  const labelText = who === 'tu' ? 'Tú' : 'Yo';

  const drawBadge = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Sombra suave
    ctx.save();
    ctx.fillStyle = 'rgba(18, 10, 12, 0.34)';
    drawSpeechPill(ctx, 38, 18, 186, 74, 28, 131, 107);
    ctx.fill();
    ctx.restore();

    // Fondo crema calido tipo tarjetita
    ctx.fillStyle = '#fff8ec';
    drawSpeechPill(ctx, 34, 14, 186, 74, 28, 127, 103);
    ctx.fill();

    ctx.strokeStyle = '#b5243a';
    ctx.lineWidth = 4.5;
    ctx.stroke();

    // Borde interior dorado sutil
    ctx.strokeStyle = 'rgba(212, 162, 84, 0.65)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(41, 21, 172, 60, 22);
    ctx.stroke();

    // Texto en cursiva ("Tú" / "Yo") + pequeño corazon
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#261512';
    ctx.font = '700 48px "Dancing Script", "Segoe Script", Georgia, cursive';
    ctx.fillText(labelText, 116, 53);

    ctx.fillStyle = '#c91f37';
    ctx.font = '24px Georgia, serif';
    ctx.fillText('♥', 173, 52);
  };

  drawBadge();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  labelTextureCache.set(who, tex);

  if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      drawBadge();
      tex.needsUpdate = true;
    });
  }

  return tex;
}

function drawSpeechPill(ctx, x, y, w, h, r, tipX, tipY) {
  const bottom = y + h;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, bottom - r);
  ctx.quadraticCurveTo(x + w, bottom, x + w - r, bottom);
  ctx.lineTo(tipX + 11, bottom);
  ctx.lineTo(tipX, tipY);
  ctx.lineTo(tipX - 11, bottom);
  ctx.lineTo(x + r, bottom);
  ctx.quadraticCurveTo(x, bottom, x, bottom - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function mountTemplateIntoSpot(template, entry) {
  const clone = template.clone(true);
  clone.scale.setScalar(entry.targetHeight);
  entry.animGroup.add(clone);
}

function loadKittyTemplateOnce(who, url, convertSrgb) {
  gltfLoader.load(
    url,
    (gltf) => {
      const model = gltf.scene;

      model.traverse((child) => {
        if (!child.isMesh) return;
        const colorAttr = child.geometry && child.geometry.attributes.color;
        if (convertSrgb && colorAttr && !child.geometry.userData.srgbConverted) {
          const arr = colorAttr.array;
          const itemSize = colorAttr.itemSize;
          for (let i = 0; i < arr.length; i += itemSize) {
            arr[i] = srgbChannelToLinear(arr[i]);
            arr[i + 1] = srgbChannelToLinear(arr[i + 1]);
            arr[i + 2] = srgbChannelToLinear(arr[i + 2]);
          }
          colorAttr.needsUpdate = true;
          child.geometry.userData.srgbConverted = true;
        }
        child.material = sharedKittyMaterial;
      });

      model.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      // Normalizar a altura 1.0 con base en y = 0
      const unitScale = 1 / Math.max(0.001, size.y);
      const normalizedTemplate = new THREE.Group();
      model.scale.setScalar(unitScale);
      model.position.set(-center.x * unitScale, -box.min.y * unitScale, -center.z * unitScale);
      normalizedTemplate.add(model);

      templates[who] = normalizedTemplate;
      pendingMounts[who].forEach((entry) => mountTemplateIntoSpot(normalizedTemplate, entry));
      pendingMounts[who].length = 0;
    },
    undefined,
    (err) => {
      console.error(`Error cargando modelo de gatito (${who}):`, err);
    }
  );
}

let loaderInitialized = false;
function ensureTemplatesLoading() {
  if (loaderInitialized) return;
  loaderInitialized = true;
  // "Tú": gatito con fresas | "Yo": gatito tierno
  loadKittyTemplateOnce('tu', '/models/cat-strawberries/scene.gltf', true);
  loadKittyTemplateOnce('yo', '/models/cute-cat.glb', false);
}

/**
 * Coloca a "Tú" o "Yo" en cualquier sala con su letrerito flotante arriba.
 */
export function placeKittyInRoom(
  parent,
  {
    who = 'tu',
    roomIndex = 0,
    x = 0,
    y = 0,
    z = 0,
    rotY = 0,
    targetHeight = 0.56,
    labelScale = 1
  }
) {
  ensureTemplatesLoading();

  const spotGroup = new THREE.Group();
  spotGroup.position.set(x, y, z);
  spotGroup.rotation.y = rotY;
  parent.add(spotGroup);

  const animGroup = new THREE.Group();
  spotGroup.add(animGroup);

  const spriteMat = new THREE.SpriteMaterial({
    map: createKittyNameTexture(who),
    transparent: true,
    depthTest: true,
    depthWrite: false
  });
  const labelSprite = new THREE.Sprite(spriteMat);
  labelSprite.scale.set(0.38 * labelScale, 0.19 * labelScale, 1);
  const baseLabelY = targetHeight + 0.125;
  labelSprite.position.set(0, baseLabelY, 0);
  spotGroup.add(labelSprite);

  const phase = roomIndex * 1.1 + (who === 'tu' ? 0 : 1.75);
  const entry = {
    spotGroup,
    animGroup,
    labelSprite,
    baseLabelY,
    targetHeight,
    phase,
    roomIndex
  };

  if (templates[who]) {
    mountTemplateIntoSpot(templates[who], entry);
  } else {
    pendingMounts[who].push(entry);
  }

  animatedKittyInstances.push(entry);
  if (!roomKittyGroups.has(roomIndex)) {
    roomKittyGroups.set(roomIndex, []);
  }
  roomKittyGroups.get(roomIndex).push(spotGroup);

  return spotGroup;
}

/**
 * Muestra solo los gatitos de la sala actual cuando estamos adentro (maximo FPS),
 * o muestra los gatitos en todas las salas cuando vemos la casa completa desde afuera.
 */
export function updateKittiesVisibility(currentRoomIndex, isExteriorHouseView) {
  roomKittyGroups.forEach((groups, rIdx) => {
    const show = isExteriorHouseView || rIdx === currentRoomIndex;
    for (let i = 0; i < groups.length; i++) {
      groups[i].visible = show;
    }
  });
}

export function animateAllKitties(now) {
  for (let i = 0; i < animatedKittyInstances.length; i++) {
    const k = animatedKittyInstances[i];
    if (!k.spotGroup.visible) continue;
    const breathe = Math.sin(now * 0.0028 + k.phase);
    k.animGroup.rotation.z = Math.sin(now * 0.0018 + k.phase) * 0.026;
    k.animGroup.scale.y = 1 + breathe * 0.014;
    k.labelSprite.position.y = k.baseLabelY + breathe * 0.012;
  }
}
