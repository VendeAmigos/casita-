import * as THREE from 'three';
import {
  getBacardiLabelTexture,
  getContactShadowTexture,
  getGlowSpriteTexture,
  getPaperLanternTexture,
  getPaperNoteSurfaceTexture,
  getRomanticEnvelopeTexture,
  getRomanticLetterSheetTexture,
  getTostitosBagTexture,
  getVinylSleeveTexture,
  loadDownscaledPhotoTexture
} from './textures.js';
import { getCollectibleById, getPhotoFrameById } from './interactiveData.js';

const sharedBox = new THREE.BoxGeometry(1, 1, 1);
const sharedCyl = new THREE.CylinderGeometry(1, 1, 1, 12);
const sharedPotGeo = new THREE.CylinderGeometry(0.22, 0.16, 0.34, 10);
const sharedSphereLow = new THREE.SphereGeometry(1, 12, 10);
const sharedBulbGeo = new THREE.SphereGeometry(0.042, 6, 5);
const sharedPlane = new THREE.PlaneGeometry(1, 1);

const leafMaterials = [
  new THREE.MeshLambertMaterial({ color: 0x2d5a34, side: THREE.DoubleSide }),
  new THREE.MeshLambertMaterial({ color: 0x3c7342, side: THREE.DoubleSide }),
  new THREE.MeshLambertMaterial({ color: 0x204427, side: THREE.DoubleSide })
];

const shadowMat = new THREE.MeshBasicMaterial({
  map: getContactShadowTexture(),
  transparent: true,
  depthWrite: false
});

export const invisibleHitMat = new THREE.MeshBasicMaterial({ visible: false });

export const interactiveTargets = [];
export const cutawayElements = [];
export const inspectableSceneItems = new Map();

export function registerInspectableTarget(collectibleId, config) {
  inspectableSceneItems.set(collectibleId, config);
}

export function makeBox(w, h, d, material) {
  const m = new THREE.Mesh(sharedBox, material);
  m.scale.set(w, h, d);
  return m;
}

export function makeCyl(rt, rb, h, material, segments = 12) {
  const geo =
    rt === 1 && rb === 1 && segments === 12
      ? sharedCyl
      : new THREE.CylinderGeometry(rt, rb, h, segments);
  const m = new THREE.Mesh(geo, material);
  if (geo === sharedCyl) m.scale.set(rt, h, rb);
  return m;
}

export function addContactShadow(parent, x, y, z, w, d, opacity = 0.75) {
  const mat = opacity === 0.75 ? shadowMat : shadowMat.clone();
  if (opacity !== 0.75) mat.opacity = opacity;
  const mesh = new THREE.Mesh(sharedPlane, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y + 0.006, z);
  mesh.scale.set(w, d, 1);
  parent.add(mesh);
  return mesh;
}

export function createGlowHalo(colorHex = 0xff9d5c, scale = 1.6, opacity = 0.65) {
  const mat = new THREE.SpriteMaterial({
    map: getGlowSpriteTexture(),
    color: colorHex,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(scale, scale, 1);
  return sprite;
}

/**
 * Registra unicamente los objetos especiales interactivos (cupones, carta, tocadiscos, nota).
 */
export function registerCollectibleHitbox(
  parent,
  { collectibleId, label, x = 0, y = 0.5, z = 0, w = 1, h = 1, d = 1 }
) {
  const info = getCollectibleById(collectibleId);
  const hit = makeBox(w, h, d, invisibleHitMat);
  hit.position.set(x, y, z);
  hit.userData = {
    interactType: 'collectible',
    itemId: collectibleId,
    label: label || (info ? info.hoverLabel || info.title : 'Interactuar')
  };
  parent.add(hit);
  interactiveTargets.push(hit);
  return hit;
}

/**
 * Puerta fisica cerrada e interactiva para pasar de una sala a la siguiente.
 */
export function createDoorPortal({
  parent,
  x,
  y,
  z,
  rotY = 0,
  targetRoomId,
  label = 'Siguiente sala ->'
}) {
  const doorGroup = new THREE.Group();
  doorGroup.position.set(x, y, z);
  doorGroup.rotation.y = rotY;

  const doorWoodMat = new THREE.MeshLambertMaterial({ color: 0x562f1d });
  const panelMat = new THREE.MeshLambertMaterial({ color: 0x432314 });
  const trimFrameMat = new THREE.MeshLambertMaterial({ color: 0xf2e3d6 });
  const brassMat = new THREE.MeshBasicMaterial({ color: 0xe6b566 });

  const outerFrame = makeBox(1.94, 2.74, 0.12, trimFrameMat);
  outerFrame.position.y = 1.37;
  doorGroup.add(outerFrame);

  const panel = makeBox(1.76, 2.62, 0.15, doorWoodMat);
  panel.position.y = 1.31;
  doorGroup.add(panel);

  [0.72, 1.88].forEach((py) => {
    const inset = makeBox(1.32, 0.82, 0.17, panelMat);
    inset.position.y = py;
    doorGroup.add(inset);
  });

  [-0.12, 0.12].forEach((hz) => {
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 7), brassMat);
    knob.position.set(0.66, 1.24, hz);
    doorGroup.add(knob);
  });

  const hit = makeBox(1.95, 2.75, 0.45, invisibleHitMat);
  hit.position.y = 1.36;
  hit.userData = {
    interactType: 'door',
    targetRoomId,
    label
  };
  doorGroup.add(hit);
  interactiveTargets.push(hit);

  parent.add(doorGroup);
  return doorGroup;
}

export function createPaperLantern({
  x = 0,
  y = 3.2,
  z = 0,
  radius = 0.42,
  cordLength = 0.9,
  glowColor = 0xff9654
}) {
  const group = new THREE.Group();
  group.position.set(x, y, z);

  const cordMat = new THREE.MeshBasicMaterial({ color: 0xd8c3b0 });
  const cord = makeBox(0.018, cordLength, 0.018, cordMat);
  cord.position.y = cordLength / 2 + radius * 0.85;
  group.add(cord);

  const globeMat = new THREE.MeshBasicMaterial({
    map: getPaperLanternTexture(),
    color: 0xffe6cc
  });
  const globe = new THREE.Mesh(sharedSphereLow, globeMat);
  globe.scale.set(radius, radius * 0.92, radius);
  group.add(globe);

  const rimMat = new THREE.MeshLambertMaterial({ color: 0x4a2c1d });
  const topRim = makeCyl(radius * 0.28, radius * 0.28, 0.04, rimMat, 8);
  topRim.position.y = radius * 0.88;
  group.add(topRim);

  const halo = createGlowHalo(glowColor, radius * 5.2, 0.58);
  group.add(halo);
  group.userData = { halo, globeMat };
  return group;
}

/**
 * Cuadro decorativo en pared (sin hitbox interactiva para que solo sean interactivas las cosas elegidas).
 */
export function createInspectablePhotoFrame({
  frameId,
  w = 0.95,
  h = 1.22,
  frameColor = 0x3b2216
}) {
  const frameInfo = getPhotoFrameById(frameId);
  const group = new THREE.Group();

  const outerMat = new THREE.MeshLambertMaterial({ color: frameColor });
  const matBoard = new THREE.MeshLambertMaterial({ color: 0xf4ead8 });
  const brassTrim = new THREE.MeshBasicMaterial({ color: 0xd9a760 });

  const outer = makeBox(w + 0.14, h + 0.14, 0.06, outerMat);
  const trim = makeBox(w + 0.05, h + 0.05, 0.066, brassTrim);
  const passepartout = makeBox(w, h, 0.07, matBoard);
  group.add(outer, trim, passepartout);

  if (frameInfo) {
    const tex = loadDownscaledPhotoTexture(frameInfo.imageUrl, w, h);
    const photoMat = new THREE.MeshBasicMaterial({ map: tex });
    const photoPlane = new THREE.Mesh(sharedPlane, photoMat);
    photoPlane.scale.set(w - 0.08, h - 0.08, 1);
    photoPlane.position.z = 0.039;
    group.add(photoPlane);
  }

  return group;
}

export function createVinylWallSleeve({ size = 0.62, index = 0 } = {}) {
  const group = new THREE.Group();
  const ledge = makeBox(
    size + 0.06,
    0.04,
    0.09,
    new THREE.MeshLambertMaterial({ color: 0x382015 })
  );
  ledge.position.set(0, -size / 2 - 0.01, 0.03);
  group.add(ledge);

  const sleeve = new THREE.Mesh(
    sharedPlane,
    new THREE.MeshBasicMaterial({ map: getVinylSleeveTexture(index) })
  );
  sleeve.scale.set(size, size, 1);
  sleeve.position.z = 0.025;
  group.add(sleeve);
  return group;
}

export function createStrawberryCup({ scale = 1 } = {}) {
  const group = new THREE.Group();

  const cupMat = new THREE.MeshLambertMaterial({
    color: 0xffe4e8,
    transparent: true,
    opacity: 0.84
  });
  const strawberryLayerMat = new THREE.MeshLambertMaterial({ color: 0xc91f37 });
  const creamMat = new THREE.MeshBasicMaterial({ color: 0xfff8ee });
  const berryMat = new THREE.MeshLambertMaterial({ color: 0xd92338 });
  const leafMat = new THREE.MeshLambertMaterial({ color: 0x2e6f34 });
  const spoonMat = new THREE.MeshLambertMaterial({ color: 0xe68fa0 });

  const cup = makeCyl(0.115, 0.082, 0.24, cupMat, 10);
  cup.position.y = 0.12;
  group.add(cup);

  const berryCore = makeCyl(0.098, 0.075, 0.13, strawberryLayerMat, 10);
  berryCore.position.y = 0.1;
  group.add(berryCore);

  const creamTop = new THREE.Mesh(sharedSphereLow, creamMat);
  creamTop.scale.set(0.108, 0.075, 0.108);
  creamTop.position.y = 0.24;
  group.add(creamTop);

  [-0.038, 0.042].forEach((bx, idx) => {
    const berry = new THREE.Mesh(sharedSphereLow, berryMat);
    berry.scale.set(0.042, 0.052, 0.042);
    berry.position.set(bx, 0.295, idx === 0 ? 0.02 : -0.02);
    const calyx = makeBox(0.045, 0.012, 0.045, leafMat);
    calyx.position.set(bx, 0.342, idx === 0 ? 0.02 : -0.02);
    group.add(berry, calyx);
  });

  const spoon = makeBox(0.018, 0.16, 0.012, spoonMat);
  spoon.position.set(0.055, 0.32, 0.03);
  spoon.rotation.z = -0.35;
  group.add(spoon);

  group.scale.setScalar(scale);
  return group;
}

/**
 * Bolsa inflada realista de Tostitos en 3D (con sellos prensados arriba/abajo y totopos asomandose).
 */
export function createTostitosBag({ scale = 1 } = {}) {
  const bagGroup = new THREE.Group();

  const bagW = 0.22;
  const bagH = 0.3;
  const bagD = 0.095;

  // Geometria subdividida deformada como bolsa inflada (pellizcada en los sellos superior e inferior y abombada al centro)
  const bagGeo = new THREE.BoxGeometry(bagW, bagH, bagD, 10, 14, 6);
  const pos = bagGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let vx = pos.getX(i);
    const vy = pos.getY(i);
    let vz = pos.getZ(i);

    const nx = vx / (bagW * 0.5); // -1..1
    const ny = vy / (bagH * 0.5); // -1..1

    // Pellizcar suavemente el grosor Z en los sellos superior e inferior como bolsa real de papas/totopos
    const sealPinch = Math.max(0.07, 1 - Math.pow(Math.abs(ny), 3.4));
    // Abombar la pancita central y redondear los costados para que no tenga esquinas cuadradas
    const bellyPuff = 1 + 0.28 * Math.cos(nx * Math.PI * 0.5) * Math.cos(ny * Math.PI * 0.5);
    const sideRound = Math.sqrt(Math.max(0.08, 1 - 0.55 * nx * nx));

    vz = vz * sealPinch * bellyPuff * sideRound;
    // Ligero ensanchamiento en las pestanas selladas arriba y abajo
    const crimpFlare = 1 + 0.06 * Math.pow(Math.abs(ny), 4);
    vx = vx * (0.94 + 0.06 * Math.cos(ny * Math.PI * 0.5)) * crimpFlare;

    pos.setXYZ(i, vx, vy, vz);
  }
  bagGeo.computeVertexNormals();

  const sideFoilMat = new THREE.MeshLambertMaterial({ color: 0x118d42 });
  const frontTexMat = new THREE.MeshLambertMaterial({ map: getTostitosBagTexture() });
  // Orden de materiales en BoxGeometry: [+X, -X, +Y, -Y, +Z (frente), -Z (reverso)]
  const bagMaterials = [
    sideFoilMat,
    sideFoilMat,
    new THREE.MeshLambertMaterial({ color: 0xd0d6da }),
    new THREE.MeshLambertMaterial({ color: 0xd0d6da }),
    frontTexMat,
    frontTexMat
  ];

  const bagMesh = new THREE.Mesh(bagGeo, bagMaterials);
  bagMesh.position.y = bagH * 0.49;
  bagMesh.rotation.x = -0.14;
  bagGroup.add(bagMesh);

  // Unos cuantos Tostitos triangulares dorados sobre una servilletita frente a la bolsa
  const chipMat = new THREE.MeshLambertMaterial({ color: 0xefb645 });
  const chipGeo = new THREE.ConeGeometry(0.045, 0.01, 3);
  [
    [-0.04, 0.012, 0.085, 0.2],
    [0.025, 0.016, 0.092, 1.1],
    [0.06, 0.011, 0.065, 2.2]
  ].forEach(([cx, cy, cz, ry]) => {
    const chip = new THREE.Mesh(chipGeo, chipMat);
    chip.position.set(cx, cy, cz);
    chip.rotation.set(0.18, ry, 0.12);
    bagGroup.add(chip);
  });

  bagGroup.scale.setScalar(scale);
  return bagGroup;
}

/**
 * Plato de Aguachile en 3D acompañado de su bolsa de Tostitos (Sala 02).
 */
export function createAguachileDish({ scale = 1 } = {}) {
  const rootGroup = new THREE.Group();
  const group = new THREE.Group();
  // Desplazar ligeramente el plato a la izquierda para centrar el conjunto (plato + bolsa de Tostitos)
  group.position.set(-0.11, 0, 0.03);
  rootGroup.add(group);

  const rimBlueMat = new THREE.MeshLambertMaterial({ color: 0x1d4e7a });
  const plateCreamMat = new THREE.MeshLambertMaterial({ color: 0xf4eee1 });
  const sauceMat = new THREE.MeshLambertMaterial({
    color: 0x7ba828,
    transparent: true,
    opacity: 0.9
  });
  const shrimpMat = new THREE.MeshLambertMaterial({ color: 0xf48468 });
  const cucumberSkinMat = new THREE.MeshLambertMaterial({ color: 0x2a6f2b });
  const cucumberFleshMat = new THREE.MeshLambertMaterial({ color: 0xbbe38d });
  const avocadoMat = new THREE.MeshLambertMaterial({ color: 0x8bc34a });
  const onionMat = new THREE.MeshLambertMaterial({ color: 0x8a1c52 });

  // Plato hondo artesanal
  const outerPlate = makeCyl(0.32, 0.23, 0.055, rimBlueMat, 18);
  outerPlate.position.y = 0.028;
  const innerWell = makeCyl(0.265, 0.21, 0.058, plateCreamMat, 18);
  innerWell.position.y = 0.032;
  const saucePool = makeCyl(0.245, 0.2, 0.02, sauceMat, 18);
  saucePool.position.y = 0.054;
  group.add(outerPlate, innerWell, saucePool);

  // Rodajas de pepino alrededor
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const cx = Math.cos(ang) * 0.18;
    const cz = Math.sin(ang) * 0.18;
    const cucOuter = makeCyl(0.05, 0.05, 0.012, cucumberSkinMat, 10);
    cucOuter.position.set(cx, 0.064, cz);
    cucOuter.rotation.z = Math.cos(ang) * 0.18;
    cucOuter.rotation.x = -Math.sin(ang) * 0.18;
    const cucInner = makeCyl(0.041, 0.041, 0.014, cucumberFleshMat, 10);
    cucInner.position.copy(cucOuter.position);
    cucInner.rotation.copy(cucOuter.rotation);
    group.add(cucOuter, cucInner);
  }

  // Camarones curvos rosados al centro
  const shrimpGeo = new THREE.TorusGeometry(0.045, 0.019, 7, 11, Math.PI * 1.28);
  for (let s = 0; s < 6; s++) {
    const ang = (s / 6) * Math.PI * 2 + 0.3;
    const r = s === 5 ? 0.02 : 0.092;
    const shrimp = new THREE.Mesh(shrimpGeo, shrimpMat);
    shrimp.rotation.x = Math.PI / 2 + 0.22;
    shrimp.rotation.z = ang;
    shrimp.position.set(Math.cos(ang) * r, 0.078 + (s % 2) * 0.01, Math.sin(ang) * r);
    group.add(shrimp);
  }

  // Gajos de aguacate verde brillante
  const avoGeo = new THREE.TorusGeometry(0.05, 0.016, 6, 9, Math.PI * 0.85);
  for (let a = 0; a < 4; a++) {
    const ang = (a / 4) * Math.PI * 2 + 0.7;
    const avo = new THREE.Mesh(avoGeo, avocadoMat);
    avo.rotation.x = Math.PI / 3;
    avo.rotation.z = ang;
    avo.position.set(Math.cos(ang) * 0.078, 0.098, Math.sin(ang) * 0.078);
    group.add(avo);
  }

  // Tiritas de cebolla morada
  const onionGeo = new THREE.TorusGeometry(0.044, 0.006, 5, 9, Math.PI * 0.9);
  for (let o = 0; o < 5; o++) {
    const ang = (o / 5) * Math.PI * 2;
    const onion = new THREE.Mesh(onionGeo, onionMat);
    onion.rotation.x = Math.PI / 2.3;
    onion.rotation.z = ang * 1.3;
    onion.position.set(Math.cos(ang) * 0.086, 0.105, Math.sin(ang) * 0.086);
    group.add(onion);
  }

  // Medio limon al costado
  const lime = new THREE.Mesh(
    new THREE.SphereGeometry(0.04, 8, 7, 0, Math.PI * 2, 0, Math.PI * 0.55),
    cucumberSkinMat
  );
  lime.rotation.x = Math.PI;
  lime.position.set(-0.31, 0.04, 0.16);
  group.add(lime);

  // Bolsa de Tostitos inflada justo al lado del plato de aguachile
  const tostitosBag = createTostitosBag({ scale: 1.05 });
  tostitosBag.position.set(0.31, 0, -0.04);
  tostitosBag.rotation.y = -0.28;
  rootGroup.add(tostitosBag);

  rootGroup.scale.setScalar(scale);
  return rootGroup;
}

/**
 * Ramo de Peonias (esponjosas rosadas/blancas) y Rosas (rojas/carmesi) envuelto con liston (Sala 03).
 */
export function createPeonyRoseBouquet({ scale = 1 } = {}) {
  const group = new THREE.Group();

  const wrapOuterMat = new THREE.MeshLambertMaterial({
    color: 0xf3e1d3,
    side: THREE.DoubleSide
  });
  const wrapInnerMat = new THREE.MeshLambertMaterial({
    color: 0xfbeff2,
    side: THREE.DoubleSide
  });
  const ribbonMat = new THREE.MeshLambertMaterial({ color: 0xa61c38 });
  const vaseMat = new THREE.MeshLambertMaterial({
    color: 0xdceef2,
    transparent: true,
    opacity: 0.65
  });

  // Florero cristalino bajo + papel de ramo envolvente
  const vase = makeCyl(0.14, 0.11, 0.28, vaseMat, 12);
  vase.position.y = 0.14;
  group.add(vase);

  const wrapCone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.11, 0.36, 12, 1, true),
    wrapOuterMat
  );
  wrapCone.position.y = 0.31;
  const wrapCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.13, 0.32, 10, 1, true),
    wrapInnerMat
  );
  wrapCollar.position.y = 0.35;
  wrapCollar.rotation.y = 0.35;
  group.add(wrapCone, wrapCollar);

  // Liston carmesi y mono
  const ribbonBand = makeCyl(0.135, 0.13, 0.045, ribbonMat, 12);
  ribbonBand.position.y = 0.21;
  const bowL = makeBox(0.09, 0.045, 0.03, ribbonMat);
  bowL.position.set(-0.045, 0.21, 0.135);
  bowL.rotation.z = 0.28;
  const bowR = bowL.clone();
  bowR.position.x = 0.045;
  bowR.rotation.z = -0.28;
  group.add(ribbonBand, bowL, bowR);

  // Hojas verdes alrededor del ramo
  for (let l = 0; l < 10; l++) {
    const ang = (l / 10) * Math.PI * 2;
    const leaf = new THREE.Mesh(sharedPlane, leafMaterials[l % leafMaterials.length]);
    leaf.scale.set(0.15, 0.22, 1);
    leaf.position.set(Math.cos(ang) * 0.26, 0.45, Math.sin(ang) * 0.26);
    leaf.rotation.order = 'YXZ';
    leaf.rotation.y = -ang + Math.PI / 2;
    leaf.rotation.x = 0.75;
    group.add(leaf);
  }

  // Funcion auxiliar para Peonia (grande, redonda, multicapa de petalos suaves)
  const peonyColors = [0xf7a8be, 0xfff0f5, 0xf27d9c];
  function buildPeony(colorHex) {
    const p = new THREE.Group();
    const outerMat = new THREE.MeshLambertMaterial({ color: colorHex });
    const innerMat = new THREE.MeshLambertMaterial({ color: 0xffdce6 });
    const core = new THREE.Mesh(sharedSphereLow, outerMat);
    core.scale.set(0.095, 0.078, 0.095);
    p.add(core);

    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const petal = new THREE.Mesh(sharedSphereLow, i % 2 === 0 ? outerMat : innerMat);
      petal.scale.set(0.062, 0.055, 0.038);
      petal.position.set(Math.cos(a) * 0.058, 0.01, Math.sin(a) * 0.058);
      petal.rotation.y = -a;
      p.add(petal);
    }
    const ruffle = new THREE.Mesh(sharedSphereLow, innerMat);
    ruffle.scale.set(0.065, 0.062, 0.065);
    ruffle.position.y = 0.028;
    p.add(ruffle);
    return p;
  }

  // Funcion auxiliar para Rosa (copa carmesi aterciopelada con espiral central)
  const roseColors = [0xb8142c, 0xd62839];
  function buildRose(colorHex) {
    const r = new THREE.Group();
    const petalMat = new THREE.MeshLambertMaterial({ color: colorHex });
    const deepMat = new THREE.MeshLambertMaterial({ color: 0x7a0b1b });

    const cup = makeCyl(0.068, 0.042, 0.078, petalMat, 9);
    r.add(cup);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const outerP = new THREE.Mesh(sharedSphereLow, petalMat);
      outerP.scale.set(0.052, 0.048, 0.025);
      outerP.position.set(Math.cos(a) * 0.048, 0.012, Math.sin(a) * 0.048);
      outerP.rotation.y = -a;
      r.add(outerP);
    }
    const bud = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.055, 7), deepMat);
    bud.rotation.x = Math.PI;
    bud.position.y = 0.026;
    r.add(bud);
    return r;
  }

  // Colocar Peonias y Rosas intercaladas formando un ramo frondoso
  const placements = [
    { type: 'peony', x: 0, y: 0.56, z: 0.02, c: 0 },
    { type: 'rose', x: -0.14, y: 0.52, z: 0.11, c: 0 },
    { type: 'peony', x: 0.15, y: 0.52, z: 0.1, c: 1 },
    { type: 'rose', x: 0.02, y: 0.49, z: 0.19, c: 1 },
    { type: 'peony', x: -0.17, y: 0.51, z: -0.08, c: 2 },
    { type: 'rose', x: 0.17, y: 0.51, z: -0.09, c: 0 },
    { type: 'peony', x: -0.04, y: 0.53, z: -0.16, c: 1 },
    { type: 'rose', x: 0.09, y: 0.54, z: -0.15, c: 1 },
    { type: 'rose', x: -0.22, y: 0.46, z: 0.04, c: 0 },
    { type: 'peony', x: 0.22, y: 0.46, z: 0.02, c: 0 }
  ];

  placements.forEach((p) => {
    const bloom =
      p.type === 'peony'
        ? buildPeony(peonyColors[p.c % peonyColors.length])
        : buildRose(roseColors[p.c % roseColors.length]);
    bloom.position.set(p.x, p.y, p.z);
    bloom.lookAt(p.x * 2.1, p.y + 0.55, p.z * 2.1);
    group.add(bloom);
  });

  group.scale.setScalar(scale);
  return group;
}

/**
 * Cartita delicada y realista (papel fino curvo + sobre con solapa triangular en V + sello de lacre con corazon
 * apoyada en un porta-tarjetas dorado de floreria, sin cubos toscos).
 */
export function createLoveLetterProp({ scale = 1 } = {}) {
  const group = new THREE.Group();

  const brassMat = new THREE.MeshBasicMaterial({ color: 0xd9ad5b });
  const envFrontMat = new THREE.MeshBasicMaterial({
    map: getRomanticEnvelopeTexture(),
    side: THREE.DoubleSide
  });
  const envBackMat = new THREE.MeshLambertMaterial({
    color: 0xf6e8d3,
    side: THREE.DoubleSide
  });
  const flapPaperMat = new THREE.MeshLambertMaterial({
    color: 0xfff5e6,
    side: THREE.DoubleSide
  });
  const letterSheetMat = new THREE.MeshBasicMaterial({
    map: getRomanticLetterSheetTexture(),
    side: THREE.DoubleSide
  });
  const waxOuterMat = new THREE.MeshLambertMaterial({ color: 0x9e1425 });
  const waxInnerMat = new THREE.MeshLambertMaterial({ color: 0xc11f35 });
  const heartReliefMat = new THREE.MeshBasicMaterial({ color: 0xffd6de });

  // 1. Atril / porta-tarjetas fino de alambre dorado sobre la mesa (y = 0)
  [-0.042, 0.042].forEach((sx) => {
    const baseWire = makeCyl(0.0022, 0.0022, 0.075, brassMat, 6);
    baseWire.rotation.x = Math.PI / 2;
    baseWire.position.set(sx, 0.0025, -0.012);

    const lip = makeCyl(0.0024, 0.0024, 0.014, brassMat, 6);
    lip.position.set(sx, 0.008, 0.024);

    const backWire = makeCyl(0.0022, 0.0022, 0.095, brassMat, 6);
    backWire.rotation.x = -0.34;
    backWire.position.set(sx, 0.046, 0.006);

    const strut = makeCyl(0.002, 0.002, 0.068, brassMat, 6);
    strut.rotation.x = 0.52;
    strut.position.set(sx, 0.031, -0.024);

    group.add(baseWire, lip, backWire, strut);
  });

  // 2. Grupo inclinado suavemente hacia atras para verse de frente con claridad
  const cardPivot = new THREE.Group();
  cardPivot.position.set(0, 0.005, 0.021);
  cardPivot.rotation.x = -0.32;

  const envW = 0.132;
  const envH = 0.09;

  // Respaldo ultra delgado del sobre + cara frontal con pliegues
  const envBack = new THREE.Mesh(sharedPlane, envBackMat);
  envBack.scale.set(envW, envH, 1);
  envBack.position.set(0, envH * 0.5, -0.0012);

  const envFront = new THREE.Mesh(sharedPlane, envFrontMat);
  envFront.scale.set(envW, envH, 1);
  envFront.position.set(0, envH * 0.5, 0.0012);
  cardPivot.add(envBack, envFront);

  // Solapa triangular real en 3D (ShapeGeometry) con ligero relieve hacia afuera
  const flapShape = new THREE.Shape();
  flapShape.moveTo(-envW * 0.495, envH);
  flapShape.lineTo(envW * 0.495, envH);
  flapShape.lineTo(0, envH * 0.41);
  flapShape.closePath();
  const flapGeo = new THREE.ShapeGeometry(flapShape);
  const flapMesh = new THREE.Mesh(flapGeo, flapPaperMat);
  flapMesh.position.set(0, 0, 0.0022);
  cardPivot.add(flapMesh);

  // Sello de cera roja en 3D con mini corazon en relieve en la punta de la solapa
  const sealY = envH * 0.43;
  const waxOuter = makeCyl(0.0135, 0.015, 0.0032, waxOuterMat, 16);
  waxOuter.rotation.x = Math.PI / 2;
  waxOuter.position.set(0, sealY, 0.0034);

  const waxInner = makeCyl(0.0105, 0.0105, 0.0042, waxInnerMat, 14);
  waxInner.rotation.x = Math.PI / 2;
  waxInner.position.set(0, sealY, 0.0038);
  cardPivot.add(waxOuter, waxInner);

  [-0.0028, 0.0028].forEach((hx) => {
    const lobe = new THREE.Mesh(sharedSphereLow, heartReliefMat);
    lobe.scale.set(0.0036, 0.0036, 0.002);
    lobe.position.set(hx, sealY + 0.0018, 0.006);
    cardPivot.add(lobe);
  });
  const heartTip = new THREE.Mesh(new THREE.ConeGeometry(0.0052, 0.006, 4), heartReliefMat);
  heartTip.rotation.z = Math.PI;
  heartTip.scale.z = 0.35;
  heartTip.position.set(0, sealY - 0.0018, 0.006);
  cardPivot.add(heartTip);

  // 3. Hoja de carta manuscrita de papel fino con curvatura organica asomandose detras del sobre
  const sheetW = 0.112;
  const sheetH = 0.148;
  const curvedSheetGeo = new THREE.PlaneGeometry(sheetW, sheetH, 1, 10);
  const posAttr = curvedSheetGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const py = posAttr.getY(i);
    const normY = (py + sheetH * 0.5) / sheetH;
    const curveZ = Math.sin(normY * Math.PI * 1.15) * 0.0085 - normY * 0.004;
    posAttr.setZ(i, curveZ);
  }
  curvedSheetGeo.computeVertexNormals();

  const curvedSheet = new THREE.Mesh(curvedSheetGeo, letterSheetMat);
  curvedSheet.position.set(0.014, envH * 0.86, -0.0035);
  curvedSheet.rotation.z = -0.09;
  cardPivot.add(curvedSheet);

  group.add(cardPivot);
  group.scale.setScalar(scale);
  return group;
}

/**
 * Botellita de Bacardi Carta Blanca con etiqueta clasica y dos vasitos a un lado (Sala 05).
 */
export function createBacardiBottle({ scale = 1 } = {}) {
  const group = new THREE.Group();

  const glassMat = new THREE.MeshLambertMaterial({
    color: 0xdff2e8,
    transparent: true,
    opacity: 0.82
  });
  const rumLiquidMat = new THREE.MeshLambertMaterial({
    color: 0xf7faf8,
    transparent: true,
    opacity: 0.55
  });
  const redCapMat = new THREE.MeshLambertMaterial({ color: 0xb01c2e });
  const goldNeckMat = new THREE.MeshBasicMaterial({ color: 0xd9ad5b });
  const labelMat = new THREE.MeshBasicMaterial({ map: getBacardiLabelTexture() });

  // Cuerpo cilindrico de la botella
  const body = makeCyl(0.068, 0.068, 0.25, glassMat, 14);
  body.position.y = 0.125;
  const liquid = makeCyl(0.061, 0.061, 0.21, rumLiquidMat, 12);
  liquid.position.y = 0.11;
  const shoulder = makeCyl(0.026, 0.068, 0.065, glassMat, 14);
  shoulder.position.y = 0.282;
  const neck = makeCyl(0.023, 0.026, 0.095, glassMat, 12);
  neck.position.y = 0.36;
  const collar = makeCyl(0.025, 0.025, 0.022, goldNeckMat, 12);
  collar.position.y = 0.38;
  const cap = makeCyl(0.025, 0.025, 0.036, redCapMat, 12);
  cap.position.y = 0.415;
  group.add(body, liquid, shoulder, neck, collar, cap);

  // Etiqueta frontal curva de Bacardi
  const labelGeo = new THREE.CylinderGeometry(0.0695, 0.0695, 0.135, 14, 1, true, -0.95, 1.9);
  const labelMesh = new THREE.Mesh(labelGeo, labelMat);
  labelMesh.position.y = 0.13;
  group.add(labelMesh);

  // Dos vasitos cortos junto a la botella
  [-0.14, 0.15].forEach((gx, idx) => {
    const gz = idx === 0 ? 0.08 : 0.06;
    const tumbler = makeCyl(0.042, 0.036, 0.095, glassMat, 10);
    tumbler.position.set(gx, 0.048, gz);
    const drink = makeCyl(0.037, 0.033, 0.055, new THREE.MeshLambertMaterial({ color: 0x5c2614 }), 10);
    drink.position.set(gx, 0.034, gz);
    const ice = makeBox(0.024, 0.024, 0.024, rumLiquidMat);
    ice.position.set(gx, 0.062, gz);
    ice.rotation.set(0.3, 0.5, 0.2);
    group.add(tumbler, drink, ice);
  });

  group.scale.setScalar(scale);
  return group;
}

/**
 * Conjunto de Lenceria (encaje rojo carmesi y negro con petalos) sobre la cama (Sala 06).
 */
export function createLingerieSet({ scale = 1 } = {}) {
  const group = new THREE.Group();

  const satinRedMat = new THREE.MeshLambertMaterial({ color: 0xb80d2d, side: THREE.DoubleSide });
  const laceBlackMat = new THREE.MeshLambertMaterial({ color: 0x161115, side: THREE.DoubleSide });
  const ribbonPinkMat = new THREE.MeshLambertMaterial({ color: 0xff4d6d });
  const satinPadMat = new THREE.MeshLambertMaterial({ color: 0xfbf0e6 });

  // Base suave color crema satinado para que resalte nitidamente sobre el edredon
  const silkCloth = makeBox(0.86, 0.022, 0.78, satinPadMat);
  silkCloth.position.y = 0.011;
  silkCloth.rotation.y = 0.08;
  group.add(silkCloth);

  // Top / Bralette de encaje: banda inferior + copas triangulares estilizadas + tirantes + monito
  const underBand = makeBox(0.46, 0.022, 0.055, laceBlackMat);
  underBand.position.set(0, 0.028, -0.06);
  group.add(underBand);

  const cupGeo = new THREE.ConeGeometry(0.115, 0.19, 3);
  [-1, 1].forEach((side) => {
    const cup = new THREE.Mesh(cupGeo, satinRedMat);
    cup.scale.set(1.0, 1.0, 0.28);
    cup.rotation.x = -Math.PI / 2 + 0.16;
    cup.rotation.z = -side * 0.12;
    cup.position.set(side * 0.115, 0.044, -0.14);
    group.add(cup);

    // Orilla de encaje negro en el escote
    const laceTrim = makeBox(0.17, 0.024, 0.024, laceBlackMat);
    laceTrim.position.set(side * 0.085, 0.048, -0.14);
    laceTrim.rotation.y = side * 0.62;
    group.add(laceTrim);

    // Tirantes finos hacia arriba
    const strap = makeBox(0.022, 0.018, 0.18, laceBlackMat);
    strap.position.set(side * 0.17, 0.032, -0.29);
    strap.rotation.y = -side * 0.08;
    group.add(strap);
  });

  const centerBow = new THREE.Mesh(sharedSphereLow, ribbonPinkMat);
  centerBow.scale.set(0.034, 0.022, 0.024);
  centerBow.position.set(0, 0.045, -0.07);
  group.add(centerBow);

  // Prenda inferior de encaje haciendo juego
  const waistBand = makeBox(0.4, 0.02, 0.036, laceBlackMat);
  waistBand.position.set(0, 0.028, 0.12);
  group.add(waistBand);

  const lowerFront = new THREE.Mesh(new THREE.ConeGeometry(0.135, 0.19, 3), satinRedMat);
  lowerFront.scale.set(1.15, 1.0, 0.24);
  lowerFront.rotation.x = Math.PI / 2 - 0.12;
  lowerFront.position.set(0, 0.038, 0.21);
  group.add(lowerFront);

  const lowerBow = centerBow.clone();
  lowerBow.position.set(0, 0.045, 0.125);
  group.add(lowerBow);

  // Petalos de rosa esparcidos alrededor
  const petalCoords = [
    [-0.32, -0.22],
    [0.31, -0.18],
    [-0.28, 0.24],
    [0.33, 0.22],
    [0.05, 0.33],
    [-0.08, -0.31]
  ];
  petalCoords.forEach(([px, pz], idx) => {
    const petal = new THREE.Mesh(sharedSphereLow, satinRedMat);
    petal.scale.set(0.036, 0.008, 0.026);
    petal.position.set(px, 0.026, pz);
    petal.rotation.y = idx * 0.9;
    group.add(petal);
  });

  group.scale.setScalar(scale);
  return group;
}

/**
 * Tarro de cerveza fria con espuma blanca para la Terraza (Sala 07).
 */
export function createBeerGlass({ scale = 1 } = {}) {
  const group = new THREE.Group();

  const coasterMat = new THREE.MeshLambertMaterial({ color: 0xb5835a });
  const glassMat = new THREE.MeshLambertMaterial({
    color: 0xf4f9fb,
    transparent: true,
    opacity: 0.55
  });
  const beerMat = new THREE.MeshLambertMaterial({ color: 0xe08e16 });
  const foamMat = new THREE.MeshBasicMaterial({ color: 0xfffaf0 });

  const coaster = makeCyl(0.095, 0.095, 0.012, coasterMat, 12);
  coaster.position.y = 0.006;
  group.add(coaster);

  const mugOuter = makeCyl(0.076, 0.068, 0.22, glassMat, 12);
  mugOuter.position.y = 0.12;
  const beerLiquid = makeCyl(0.067, 0.061, 0.165, beerMat, 12);
  beerLiquid.position.y = 0.102;
  group.add(mugOuter, beerLiquid);

  // Asa del tarro de cerveza
  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.052, 0.012, 6, 10, Math.PI),
    glassMat
  );
  handle.rotation.z = -Math.PI / 2;
  handle.position.set(0.074, 0.12, 0);
  group.add(handle);

  // Espuma cremosa arriba
  const foamCap = makeCyl(0.078, 0.072, 0.045, foamMat, 12);
  foamCap.position.y = 0.215;
  group.add(foamCap);

  [
    [0, 0.242, 0, 0.052],
    [-0.032, 0.236, 0.025, 0.038],
    [0.035, 0.238, -0.02, 0.04]
  ].forEach(([fx, fy, fz, fr]) => {
    const bubble = new THREE.Mesh(sharedSphereLow, foamMat);
    bubble.scale.set(fr, fr * 0.72, fr);
    bubble.position.set(fx, fy, fz);
    group.add(bubble);
  });

  group.scale.setScalar(scale);
  return group;
}

/**
 * Papel tipo nota sobre la mesita de la Terraza (Sala 07).
 */
export function createPaperNoteProp({ scale = 1 } = {}) {
  const group = new THREE.Group();

  const noteMat = new THREE.MeshBasicMaterial({ map: getPaperNoteSurfaceTexture(false) });
  const backingMat = new THREE.MeshLambertMaterial({ color: 0xead8be });
  const penMat = new THREE.MeshLambertMaterial({ color: 0x2b1914 });
  const clipMat = new THREE.MeshBasicMaterial({ color: 0xd9a84e });

  const backing = makeBox(0.24, 0.01, 0.3, backingMat);
  backing.position.y = 0.005;
  group.add(backing);

  const sheet = new THREE.Mesh(sharedPlane, noteMat);
  sheet.rotation.x = -Math.PI / 2;
  sheet.scale.set(0.22, 0.28, 1);
  sheet.position.set(0, 0.012, 0);
  group.add(sheet);

  // Pluma estilografica descansando junto a la nota
  const pen = makeCyl(0.008, 0.007, 0.22, penMat, 8);
  pen.rotation.z = Math.PI / 2;
  pen.rotation.y = 0.25;
  pen.position.set(0.05, 0.016, 0.12);
  const penTip = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.028, 6), clipMat);
  penTip.rotation.z = -Math.PI / 2;
  penTip.rotation.y = 0.25;
  penTip.position.set(0.16, 0.016, 0.092);
  group.add(pen, penTip);

  group.scale.setScalar(scale);
  return group;
}

export function createPottedPlant({
  variant = 'bushy',
  potColor = 0x222630,
  scale = 1,
  withFlowers = false
} = {}) {
  const group = new THREE.Group();

  const potMat = new THREE.MeshLambertMaterial({ color: potColor });
  const pot = new THREE.Mesh(sharedPotGeo, potMat);
  pot.position.y = 0.17;
  group.add(pot);

  const soilMat = new THREE.MeshLambertMaterial({ color: 0x2b1d14 });
  const soil = makeCyl(0.2, 0.2, 0.03, soilMat, 8);
  soil.position.y = 0.33;
  group.add(soil);

  const leafCount = variant === 'tall' ? 11 : variant === 'snake' ? 7 : 9;
  for (let i = 0; i < leafCount; i++) {
    const angle = (i / leafCount) * Math.PI * 2 + (i % 2) * 0.3;
    const tier = i % 3;
    const mat = leafMaterials[tier];

    if (variant === 'snake') {
      const blade = makeBox(0.07, 0.55 + (i % 3) * 0.14, 0.02, mat);
      blade.position.set(Math.cos(angle) * 0.07, 0.55, Math.sin(angle) * 0.07);
      blade.rotation.y = -angle;
      blade.rotation.z = 0.08;
      group.add(blade);
    } else {
      const stemH = variant === 'tall' ? 0.45 + tier * 0.26 : 0.22 + tier * 0.11;
      const leaf = new THREE.Mesh(sharedPlane, mat);
      const lw = variant === 'monstera' ? 0.34 : 0.24;
      const lh = variant === 'monstera' ? 0.38 : 0.32;
      leaf.scale.set(lw, lh, 1);

      const spread = 0.15 + tier * 0.09;
      leaf.position.set(Math.cos(angle) * spread, 0.36 + stemH, Math.sin(angle) * spread);
      leaf.rotation.order = 'YXZ';
      leaf.rotation.y = -angle + Math.PI / 2;
      leaf.rotation.x = 0.5 + tier * 0.22;
      group.add(leaf);
    }
  }

  if (withFlowers) {
    const flowerColors = [0xd62839, 0xfff3e2, 0xf4978e];
    for (let f = 0; f < 5; f++) {
      const ang = (f / 5) * Math.PI * 2;
      const blossom = new THREE.Mesh(
        sharedSphereLow,
        new THREE.MeshLambertMaterial({ color: flowerColors[f % flowerColors.length] })
      );
      blossom.scale.setScalar(0.065);
      blossom.position.set(Math.cos(ang) * 0.2, 0.72 + (f % 2) * 0.08, Math.sin(ang) * 0.2);
      group.add(blossom);
    }
  }

  group.scale.setScalar(scale);
  return group;
}

export function createHangingVine({ length = 1.6, horizontal = false } = {}) {
  const group = new THREE.Group();
  const count = Math.max(5, Math.floor(length * 6));
  for (let i = 0; i < count; i++) {
    const t = i / count;
    const leaf = new THREE.Mesh(sharedPlane, leafMaterials[i % leafMaterials.length]);
    leaf.scale.set(0.16, 0.19, 1);
    if (horizontal) {
      leaf.position.set(t * length, Math.sin(t * Math.PI * 3) * 0.07 - 0.04, (i % 2) * 0.04);
      leaf.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.5;
    } else {
      leaf.position.set(Math.sin(i * 1.4) * 0.07, -t * length, Math.cos(i * 1.2) * 0.05);
      leaf.rotation.y = i * 0.9;
      leaf.rotation.x = 0.35;
    }
    group.add(leaf);
  }
  return group;
}

export function createFairyLightStrand(points, colorHex = 0xffd166, bulbsPerSegment = 7) {
  const group = new THREE.Group();
  const positions = [];

  for (let s = 0; s < points.length - 1; s++) {
    const a = points[s];
    const b = points[s + 1];
    for (let i = 0; i <= bulbsPerSegment; i++) {
      if (s > 0 && i === 0) continue;
      const t = i / bulbsPerSegment;
      const sag = Math.sin(t * Math.PI) * 0.09;
      positions.push(
        new THREE.Vector3(
          THREE.MathUtils.lerp(a.x, b.x, t),
          THREE.MathUtils.lerp(a.y, b.y, t) - sag,
          THREE.MathUtils.lerp(a.z, b.z, t)
        )
      );
    }
  }

  const bulbMat = new THREE.MeshBasicMaterial({ color: colorHex });
  const inst = new THREE.InstancedMesh(sharedBulbGeo, bulbMat, positions.length);
  const dummy = new THREE.Object3D();
  positions.forEach((pos, idx) => {
    dummy.position.copy(pos);
    dummy.updateMatrix();
    inst.setMatrixAt(idx, dummy.matrix);
  });
  inst.instanceMatrix.needsUpdate = true;
  group.add(inst);

  const lineGeo = new THREE.BufferGeometry().setFromPoints(positions);
  const lineMat = new THREE.LineBasicMaterial({ color: 0xcab89e, transparent: true, opacity: 0.45 });
  group.add(new THREE.Line(lineGeo, lineMat));

  group.userData = { bulbMat };
  return group;
}
