import * as THREE from 'three';
import {
  addContactShadow,
  createFairyLightStrand,
  createGlowHalo,
  createHangingVine,
  createInspectablePhotoFrame,
  createPaperLantern,
  createPottedPlant,
  makeBox,
  makeCyl,
  registerCollectibleHitbox,
  registerInspectableTarget
} from '../props.js';
import { placeKittyInRoom } from '../kittyCouple.js';
import {
  getCheckerboardRugTexture,
  getCorduroyTexture,
  getCouponTvTexture
} from '../textures.js';

export function buildLivingRoom() {
  const room = new THREE.Group();
  room.name = 'Sala_04_Living';

  const walnutMat = new THREE.MeshLambertMaterial({ color: 0x3b2114 });
  const sofaMat = new THREE.MeshLambertMaterial({ map: getCorduroyTexture() });
  const blanketMat = new THREE.MeshLambertMaterial({ color: 0xc8551d });
  const puffMat = new THREE.MeshLambertMaterial({ color: 0xe69f8c });
  const chromeMat = new THREE.MeshLambertMaterial({ color: 0xd9dee6 });
  const curtainMat = new THREE.MeshLambertMaterial({
    color: 0xf7e7cf,
    transparent: true,
    opacity: 0.72
  });

  const rugMat = new THREE.MeshLambertMaterial({ map: getCheckerboardRugTexture() });
  const rug = makeBox(4.5, 0.025, 3.25, rugMat);
  rug.position.set(-6.75, 0.014, -0.15);
  room.add(rug);

  // Sofa verde corduroy con manta naranja (decorativo)
  const sofa = new THREE.Group();
  sofa.position.set(-6.45, 0, -2.82);
  addContactShadow(room, -6.45, 0, -2.82, 3.4, 1.35, 0.8);

  const sofaBase = makeBox(3.05, 0.42, 1.02, sofaMat);
  sofaBase.position.y = 0.21;
  const sofaBack = makeBox(3.05, 0.56, 0.24, sofaMat);
  sofaBack.position.set(0, 0.65, -0.39);
  const armL = makeBox(0.24, 0.62, 1.02, sofaMat);
  armL.position.set(-1.42, 0.34, 0);
  const armR = armL.clone();
  armR.position.x = 1.42;
  sofa.add(sofaBase, sofaBack, armL, armR);

  const throwTop = makeBox(1.36, 0.48, 1.06, blanketMat);
  throwTop.position.set(-0.06, 0.24, 0.02);
  const throwBack = makeBox(1.32, 0.58, 0.27, blanketMat);
  throwBack.position.set(-0.06, 0.66, -0.38);
  sofa.add(throwTop, throwBack);

  // "Tú" y "Yo" juntitos en el sofa viendo la tele de la cita empiernados
  placeKittyInRoom(sofa, {
    who: 'tu',
    roomIndex: 3,
    x: -0.38,
    y: 0.48,
    z: 0.08,
    rotY: -0.26,
    targetHeight: 0.54
  });
  placeKittyInRoom(sofa, {
    who: 'yo',
    roomIndex: 3,
    x: 0.3,
    y: 0.48,
    z: 0.08,
    rotY: -0.34,
    targetHeight: 0.56
  });

  const cushPeach = makeBox(0.52, 0.42, 0.18, new THREE.MeshLambertMaterial({ color: 0xf4a973 }));
  cushPeach.position.set(-0.98, 0.62, -0.18);
  cushPeach.rotation.z = 0.12;
  const cushSpotted = makeBox(0.56, 0.32, 0.18, new THREE.MeshLambertMaterial({ color: 0x4d2c1e }));
  cushSpotted.position.set(-0.78, 0.56, -0.02);
  const cushPattern = makeBox(0.48, 0.42, 0.18, new THREE.MeshLambertMaterial({ color: 0xe88d4f }));
  cushPattern.position.set(0.96, 0.62, -0.16);
  cushPattern.rotation.z = -0.14;
  sofa.add(cushPeach, cushSpotted, cushPattern);
  room.add(sofa);

  // Mesa de centro (decorativa, sin Champi)
  const coffee = new THREE.Group();
  coffee.position.set(-6.5, 0, -1.05);
  addContactShadow(room, -6.5, 0, -1.05, 1.75, 1.05, 0.7);

  const tableTop = makeBox(1.48, 0.08, 0.78, walnutMat);
  tableTop.position.y = 0.42;
  const tableShelf = makeBox(1.36, 0.05, 0.68, walnutMat);
  tableShelf.position.y = 0.14;
  coffee.add(tableTop, tableShelf);

  [-0.66, 0.66].forEach((lx) => {
    [-0.32, 0.32].forEach((lz) => {
      const leg = makeBox(0.06, 0.42, 0.06, walnutMat);
      leg.position.set(lx, 0.21, lz);
      coffee.add(leg);
    });
  });

  const book1 = makeBox(0.34, 0.05, 0.26, new THREE.MeshLambertMaterial({ color: 0xe9dac6 }));
  book1.position.set(-0.44, 0.485, 0.05);
  const miniLampBase = makeCyl(0.05, 0.05, 0.12, walnutMat, 8);
  miniLampBase.position.set(-0.44, 0.57, 0.05);
  const miniLampShade = makeCyl(
    0.08,
    0.08,
    0.14,
    new THREE.MeshBasicMaterial({ color: 0xfff0c9 }),
    10
  );
  miniLampShade.position.set(-0.44, 0.69, 0.05);
  const miniHalo = createGlowHalo(0xffb86b, 0.85, 0.65);
  miniHalo.position.set(-0.44, 0.69, 0.05);
  coffee.add(book1, miniLampBase, miniLampShade, miniHalo);

  const tablePlant = createPottedPlant({ variant: 'bushy', potColor: 0x1c1b20, scale: 0.55 });
  tablePlant.position.set(0.48, 0.46, -0.06);
  coffee.add(tablePlant);
  room.add(coffee);

  // Pared izquierda: Comoda + TELEVISION que dice "CUPON PARA UNA CITA EMPIERNADOS" (unico objeto interactivo de Sala 04)
  const dresser = makeBox(0.62, 0.92, 1.95, walnutMat);
  dresser.position.set(-10.06, 0.46, -0.68);
  room.add(dresser);
  addContactShadow(room, -10.02, 0, -0.68, 0.9, 2.15, 0.75);

  const redOrb = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0xff6b35 })
  );
  redOrb.position.set(-10.08, 0.56, 0.56);
  const redOrbHalo = createGlowHalo(0xff3d1f, 1.4, 0.62);
  redOrbHalo.position.copy(redOrb.position);
  room.add(redOrb, redOrbHalo);

  const tvFrame = makeBox(0.1, 1.18, 1.92, new THREE.MeshLambertMaterial({ color: 0x141318 }));
  tvFrame.position.set(-10.36, 2.02, -0.75);
  const tvScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.8, 1.06),
    new THREE.MeshBasicMaterial({ map: getCouponTvTexture() })
  );
  tvScreen.rotation.y = Math.PI / 2;
  tvScreen.position.set(-10.3, 2.02, -0.75);
  const tvGlow = createGlowHalo(0xffb566, 2.15, 0.48);
  tvGlow.position.set(-10.12, 2.02, -0.75);
  room.add(tvFrame, tvScreen, tvGlow);

  registerCollectibleHitbox(room, {
    collectibleId: 'cupon-empiernados',
    x: -10.22,
    y: 2.02,
    z: -0.75,
    w: 0.55,
    h: 1.35,
    d: 2.05
  });

  registerInspectableTarget('cupon-empiernados', {
    mode: 'camera-zoom',
    desktopPos: { x: -8.25, y: 2.02, z: -0.98 },
    desktopLook: { x: -10.3, y: 2.0, z: -1.24 },
    mobilePos: { x: -8.15, y: 1.9, z: -0.75 },
    mobileLook: { x: -10.3, y: 1.85, z: -0.75 },
    fov: 50
  });

  // Cuadros decorativos en pared
  const frame03 = createInspectablePhotoFrame({
    frameId: 'frame-03',
    w: 0.95,
    h: 1.25,
    frameColor: 0x2b1710
  });
  frame03.rotation.y = Math.PI / 2;
  frame03.position.set(-10.37, 2.1, 1.18);
  room.add(frame03);

  const frame02 = createInspectablePhotoFrame({
    frameId: 'frame-02',
    w: 1.18,
    h: 1.52,
    frameColor: 0x2b1710
  });
  frame02.position.set(-6.45, 2.22, -3.52);
  room.add(frame02);

  [-8.0, -4.9].forEach((sx) => {
    const miniShelf = makeBox(0.72, 0.06, 0.26, new THREE.MeshLambertMaterial({ color: 0xc89a6c }));
    miniShelf.position.set(sx, 2.15, -3.43);
    const sp = createPottedPlant({ variant: 'bushy', potColor: 0x8f4426, scale: 0.56 });
    sp.position.set(sx, 2.18, -3.42);
    room.add(miniShelf, sp);
  });

  const ceilingVine = createHangingVine({ length: 4.8, horizontal: true });
  ceilingVine.position.set(-9.6, 3.92, -3.5);
  room.add(ceilingVine);

  const dropVine = createHangingVine({ length: 1.9, horizontal: false });
  dropVine.position.set(-8.65, 3.9, -3.46);
  room.add(dropVine);

  const purifier = makeBox(0.46, 0.88, 0.38, new THREE.MeshLambertMaterial({ color: 0xedd6c4 }));
  purifier.position.set(-8.85, 0.44, -3.12);
  const purifierTop = makeBox(0.44, 0.09, 0.36, new THREE.MeshLambertMaterial({ color: 0x19191e }));
  purifierTop.position.set(-8.85, 0.9, -3.12);
  room.add(purifier, purifierTop);

  // Puff rosado (decorativo)
  const puff = new THREE.Mesh(new THREE.SphereGeometry(0.68, 12, 10), puffMat);
  puff.scale.set(1.15, 0.68, 1.08);
  puff.position.set(-9.05, 0.42, 1.65);
  room.add(puff);
  addContactShadow(room, -9.05, 0, 1.65, 1.65, 1.55, 0.72);

  const sideBase = makeCyl(0.18, 0.22, 0.08, chromeMat, 10);
  sideBase.position.set(-8.05, 0.04, 1.65);
  const sideStem = makeCyl(0.025, 0.025, 0.62, chromeMat, 8);
  sideStem.position.set(-8.05, 0.35, 1.65);
  const sideTop = makeCyl(0.32, 0.32, 0.03, chromeMat, 12);
  sideTop.position.set(-8.05, 0.67, 1.65);
  const sidePlant = createPottedPlant({ variant: 'bushy', potColor: 0x2d2522, scale: 0.68 });
  sidePlant.position.set(-8.05, 0.68, 1.65);
  room.add(sideBase, sideStem, sideTop, sidePlant);

  const curtain = makeBox(0.08, 3.85, 1.15, curtainMat);
  curtain.position.set(-10.36, 1.95, 2.42);
  room.add(curtain);

  const fairy = createFairyLightStrand(
    [
      new THREE.Vector3(-10.3, 3.9, 2.88),
      new THREE.Vector3(-10.3, 2.6, 2.85),
      new THREE.Vector3(-10.3, 1.3, 2.88),
      new THREE.Vector3(-10.3, 0.2, 2.82)
    ],
    0xffe07d,
    6
  );
  room.add(fairy);

  const lantern = createPaperLantern({
    x: -6.55,
    y: 3.18,
    z: -0.45,
    radius: 0.46,
    cordLength: 0.72,
    glowColor: 0xff934f
  });
  room.add(lantern);

  return room;
}
