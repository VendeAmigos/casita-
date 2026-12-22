import * as THREE from 'three';
import {
  addContactShadow,
  createAguachileDish,
  createFairyLightStrand,
  createGlowHalo,
  createPottedPlant,
  makeBox,
  makeCyl,
  registerCollectibleHitbox,
  registerInspectableTarget
} from '../props.js';
import { placeKittyInRoom } from '../kittyCouple.js';
import { getWindowViewTexture } from '../textures.js';

export function buildCrimsonDining() {
  const room = new THREE.Group();
  room.name = 'Sala_02_Dining';

  const oakTopMat = new THREE.MeshLambertMaterial({ color: 0xb97a52 });
  const tableLegMat = new THREE.MeshLambertMaterial({ color: 0xded7cf });
  const blackMetalMat = new THREE.MeshLambertMaterial({ color: 0x17161a });
  const crimsonCurtainMat = new THREE.MeshLambertMaterial({ color: 0x680b1b });
  const windowTrimMat = new THREE.MeshLambertMaterial({ color: 0xf0e7e0 });
  const windowGlassMat = new THREE.MeshBasicMaterial({ map: getWindowViewTexture('crimson') });

  // Ventanales con cortinas vino (decorativos)
  buildCurtainedWindow(room, 5.35, 2.15, -3.52, 0, windowTrimMat, windowGlassMat, crimsonCurtainMat);
  buildCurtainedWindow(room, 8.45, 2.15, -3.52, 0, windowTrimMat, windowGlassMat, crimsonCurtainMat);

  // Tira de luces LED rojas alrededor del techo de toda la Sala 02
  const redCeilingLights = createFairyLightStrand(
    [
      new THREE.Vector3(3.6, 4.08, -3.42),
      new THREE.Vector3(10.2, 4.08, -3.42),
      new THREE.Vector3(10.2, 4.08, 3.05),
      new THREE.Vector3(3.6, 4.08, 3.05)
    ],
    0xff1e3c,
    7
  );
  room.add(redCeilingLights);

  [5.2, 8.5].forEach((hx) => {
    const redGlow = createGlowHalo(0xff1738, 2.9, 0.45);
    redGlow.position.set(hx, 3.88, -3.1);
    room.add(redGlow);
  });

  // Estante metalico lleno de plantas (decorativo)
  const rack = new THREE.Group();
  rack.position.set(8.45, 0, -2.92);
  addContactShadow(room, 8.45, 0, -2.92, 2.1, 0.9, 0.72);

  [-0.86, 0.86].forEach((rx) => {
    [-0.26, 0.26].forEach((rz) => {
      const post = makeBox(0.045, 2.95, 0.045, blackMetalMat);
      post.position.set(rx, 1.48, rz);
      rack.add(post);
    });
  });

  [0.82, 1.72, 2.92].forEach((sy, idx) => {
    const bar = makeBox(1.78, 0.04, idx === 2 ? 0.06 : 0.56, blackMetalMat);
    bar.position.y = sy;
    rack.add(bar);
  });

  const plantPlacements = [
    { x: -0.55, y: 0.84, variant: 'bushy', pot: 0xd9cfc1, s: 0.72 },
    { x: 0.0, y: 0.84, variant: 'monstera', pot: 0x2f3b32, s: 0.78 },
    { x: 0.55, y: 0.84, variant: 'bushy', pot: 0xb87449, s: 0.7 },
    { x: -0.45, y: 1.74, variant: 'monstera', pot: 0x1f242c, s: 0.74 },
    { x: 0.38, y: 1.74, variant: 'bushy', pot: 0xd8c3a8, s: 0.72 }
  ];
  plantPlacements.forEach((cfg) => {
    const p = createPottedPlant({ variant: cfg.variant, potColor: cfg.pot, scale: cfg.s });
    p.position.set(cfg.x, cfg.y, 0);
    rack.add(p);
  });
  room.add(rack);

  const fiddleTree = createPottedPlant({ variant: 'tall', potColor: 0x18181d, scale: 1.45 });
  fiddleTree.position.set(4.55, 0, -2.88);
  room.add(fiddleTree);
  addContactShadow(room, 4.55, 0, -2.88, 1.0, 1.0, 0.72);

  // Mesa de comedor con el PLATO DE AGUACHILE en 3D (Cupon 02 — unico objeto interactivo de la sala)
  const dining = new THREE.Group();
  dining.position.set(6.55, 0, -0.35);
  dining.rotation.y = -0.14;
  addContactShadow(room, 6.55, 0, -0.35, 2.5, 1.85, 0.8);

  const dTop = makeBox(1.95, 0.08, 1.22, oakTopMat);
  dTop.position.y = 1.02;
  const dApron = makeBox(1.82, 0.09, 1.1, tableLegMat);
  dApron.position.y = 0.94;
  dining.add(dTop, dApron);

  [-0.86, 0.86].forEach((lx) => {
    [-0.5, 0.5].forEach((lz) => {
      const leg = makeBox(0.08, 0.96, 0.08, tableLegMat);
      leg.position.set(lx, 0.48, lz);
      dining.add(leg);
    });
  });

  buildDiningChair(dining, -1.15, 0.04, Math.PI / 2 - 0.28, blackMetalMat);
  buildDiningChair(dining, 1.15, 0.04, -Math.PI / 2 + 0.28, blackMetalMat);

  // Cojincitos vino y los gatitos "Tú" y "Yo" cenando su aguachile con Tostitos
  const seatCushL = makeBox(0.46, 0.07, 0.44, crimsonCurtainMat);
  seatCushL.position.set(-1.15, 0.625, 0.04);
  seatCushL.rotation.y = -0.28;
  const seatCushR = seatCushL.clone();
  seatCushR.position.x = 1.15;
  seatCushR.rotation.y = 0.28;
  dining.add(seatCushL, seatCushR);

  placeKittyInRoom(dining, {
    who: 'tu',
    roomIndex: 1,
    x: -1.15,
    y: 0.66,
    z: 0.04,
    rotY: 0.75,
    targetHeight: 0.56
  });
  placeKittyInRoom(dining, {
    who: 'yo',
    roomIndex: 1,
    x: 1.15,
    y: 0.66,
    z: 0.04,
    rotY: -0.75,
    targetHeight: 0.58
  });

  const candBase = makeCyl(0.14, 0.18, 0.16, blackMetalMat, 10);
  candBase.position.set(-0.48, 1.14, -0.22);
  const taperL = makeCyl(0.02, 0.024, 0.52, blackMetalMat, 7);
  taperL.position.set(-0.6, 1.46, -0.22);
  const taperR = taperL.clone();
  taperR.position.x = -0.36;
  dining.add(candBase, taperL, taperR);

  const teaHolder = makeCyl(
    0.055,
    0.05,
    0.09,
    new THREE.MeshLambertMaterial({ color: 0x4c5838 }),
    8
  );
  teaHolder.position.set(-0.62, 1.1, 0.16);
  const flame = new THREE.Mesh(
    new THREE.SphereGeometry(0.032, 6, 6),
    new THREE.MeshBasicMaterial({ color: 0xffe28a })
  );
  flame.position.set(-0.62, 1.17, 0.16);
  const candleHalo = createGlowHalo(0xff9f43, 0.85, 0.72);
  candleHalo.position.copy(flame.position);
  dining.add(teaHolder, flame, candleHalo);

  // Plato representativo de Aguachile en 3D
  const aguachile = createAguachileDish({ scale: 1.18 });
  aguachile.position.set(0.18, 1.06, 0.12);
  dining.add(aguachile);

  registerInspectableTarget('cupon-aguachile', {
    mode: 'float-prop',
    propGroup: aguachile,
    distance: 1.04,
    tiltX: 0.36,
    offsetY: -0.11,
    scaleBoost: 1.06
  });

  const dishHalo = createGlowHalo(0xffc971, 1.25, 0.6);
  dishHalo.position.set(0.22, 1.25, 0.1);
  dining.add(dishHalo);

  registerCollectibleHitbox(dining, {
    collectibleId: 'cupon-aguachile',
    x: 0.22,
    y: 1.24,
    z: 0.08,
    w: 1.2,
    h: 0.72,
    d: 0.9
  });

  room.add(dining);
  return room;
}

function buildCurtainedWindow(parent, x, y, z, rotY, trimMat, glassMat, curtainMat) {
  const win = new THREE.Group();
  win.position.set(x, y, z);
  win.rotation.y = rotY;

  const frame = makeBox(1.88, 2.75, 0.08, trimMat);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.66, 2.52), glassMat);
  glass.position.z = 0.048;
  const mullionH = makeBox(1.7, 0.05, 0.1, trimMat);
  mullionH.position.y = 0.15;
  win.add(frame, glass, mullionH);

  const drapeL = makeBox(0.46, 3.45, 0.16, curtainMat);
  drapeL.position.set(-0.82, -0.22, 0.1);
  drapeL.rotation.z = 0.06;
  const drapeR = makeBox(0.46, 3.45, 0.16, curtainMat);
  drapeR.position.set(0.82, -0.22, 0.1);
  drapeR.rotation.z = -0.06;
  const valance = makeBox(2.15, 0.28, 0.18, curtainMat);
  valance.position.set(0, 1.42, 0.11);
  win.add(drapeL, drapeR, valance);

  parent.add(win);
}

function buildDiningChair(parent, x, z, rotY, mat) {
  const chair = new THREE.Group();
  chair.position.set(x, 0, z);
  chair.rotation.y = rotY;

  const seat = makeBox(0.54, 0.06, 0.52, new THREE.MeshLambertMaterial({ color: 0x262932 }));
  seat.position.y = 0.56;
  chair.add(seat);

  [-0.23, 0.23].forEach((cx) => {
    const frontLeg = makeBox(0.05, 0.56, 0.05, mat);
    frontLeg.position.set(cx, 0.28, 0.22);
    const backPost = makeBox(0.05, 1.24, 0.05, mat);
    backPost.position.set(cx, 0.62, -0.22);
    chair.add(frontLeg, backPost);
  });

  [0.82, 1.02, 1.2].forEach((ry) => {
    const slat = makeBox(0.46, 0.06, 0.04, mat);
    slat.position.set(0, ry, -0.22);
    chair.add(slat);
  });

  parent.add(chair);
}
