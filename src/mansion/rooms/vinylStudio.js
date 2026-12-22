import * as THREE from 'three';
import {
  addContactShadow,
  createBacardiBottle,
  createFairyLightStrand,
  createGlowHalo,
  createHangingVine,
  createInspectablePhotoFrame,
  createPaperLantern,
  createPottedPlant,
  createVinylWallSleeve,
  makeBox,
  makeCyl,
  registerCollectibleHitbox,
  registerInspectableTarget
} from '../props.js';
import { placeKittyInRoom } from '../kittyCouple.js';
import { getCheckerboardRugTexture, getHarvestMoonCoverTexture } from '../textures.js';

export const vinylTurntableRefs = {
  discGroup: null,
  ledMat: null
};

export function buildVinylStudio() {
  const room = new THREE.Group();
  room.name = 'Sala_05_Vinyl';
  const Y = 4.45;

  const darkStandMat = new THREE.MeshLambertMaterial({ color: 0x1e1817 });
  const speakerWoodMat = new THREE.MeshLambertMaterial({ color: 0x9c552b });
  const woodStandMat = new THREE.MeshLambertMaterial({ color: 0xd59b5a });
  const mirrorGlassMat = new THREE.MeshBasicMaterial({ color: 0xb6865e });
  const walnutMat = new THREE.MeshLambertMaterial({ color: 0x452616 });
  const silverMat = new THREE.MeshBasicMaterial({ color: 0xd8dce2 });
  const curtainMat = new THREE.MeshLambertMaterial({
    color: 0xf9e8cd,
    transparent: true,
    opacity: 0.74
  });

  const rug = makeBox(
    3.6,
    0.025,
    2.45,
    new THREE.MeshLambertMaterial({ map: getCheckerboardRugTexture() })
  );
  rug.position.set(-6.45, Y + 0.014, 0.25);
  rug.rotation.y = -0.14;
  room.add(rug);

  // Mueble de TOCADISCOS (Neil Young - Harvest Moon) + BOTELLITA DE BACARDI a un lado (unico interactivo de Sala 05)
  const consoleGroup = new THREE.Group();
  consoleGroup.position.set(-6.05, Y, -2.86);
  addContactShadow(room, -6.05, Y, -2.86, 1.95, 1.05, 0.8);

  const standBody = makeBox(1.68, 1.32, 0.62, darkStandMat);
  standBody.position.y = 0.68;
  const standTopWood = makeBox(1.74, 0.06, 0.66, walnutMat);
  standTopWood.position.y = 1.35;
  consoleGroup.add(standBody, standTopWood);

  // Tocadiscos a la izquierda/centro del mueble
  const turntableBase = makeBox(
    0.78,
    0.09,
    0.46,
    new THREE.MeshLambertMaterial({ color: 0x56321f })
  );
  turntableBase.position.set(-0.34, 1.425, 0.02);
  consoleGroup.add(turntableBase);

  const platter = makeCyl(0.2, 0.2, 0.018, silverMat, 16);
  platter.position.set(-0.4, 1.478, 0.02);
  consoleGroup.add(platter);

  const discGroup = new THREE.Group();
  discGroup.position.set(-0.4, 1.492, 0.02);
  const vinylDisc = makeCyl(
    0.19,
    0.19,
    0.014,
    new THREE.MeshLambertMaterial({ color: 0x101014 }),
    18
  );
  const labelDisc = makeCyl(
    0.065,
    0.065,
    0.018,
    new THREE.MeshBasicMaterial({ color: 0xe76f51 }),
    12
  );
  const labelDot = makeBox(0.09, 0.02, 0.016, new THREE.MeshBasicMaterial({ color: 0xfff1d0 }));
  const spindle = makeCyl(0.008, 0.008, 0.032, silverMat, 8);
  discGroup.add(vinylDisc, labelDisc, labelDot, spindle);
  consoleGroup.add(discGroup);
  vinylTurntableRefs.discGroup = discGroup;

  // Brazo fonocaptor sobre el disco
  const armPivot = makeCyl(0.028, 0.032, 0.045, silverMat, 10);
  armPivot.position.set(-0.14, 1.49, -0.12);
  const tonearm = makeCyl(0.007, 0.007, 0.26, silverMat, 8);
  tonearm.rotation.x = Math.PI / 2;
  tonearm.rotation.z = 0.42;
  tonearm.position.set(-0.19, 1.505, -0.01);
  consoleGroup.add(armPivot, tonearm);

  const ledMat = new THREE.MeshBasicMaterial({ color: 0xff9f43 });
  const powerLed = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 6), ledMat);
  powerLed.position.set(-0.06, 1.475, 0.2);
  consoleGroup.add(powerLed);
  vinylTurntableRefs.ledMat = ledMat;

  // Funda del vinilo "NEIL YOUNG - HARVEST MOON" apoyada junto al tocadiscos
  const hmCover = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.42),
    new THREE.MeshBasicMaterial({ map: getHarvestMoonCoverTexture() })
  );
  hmCover.position.set(-0.62, 1.61, -0.24);
  hmCover.rotation.x = -0.14;
  hmCover.rotation.y = 0.12;
  consoleGroup.add(hmCover);

  // BOTELLITA DE BACARDI con dos vasitos justo a un lado del tocadiscos
  const bacardi = createBacardiBottle({ scale: 1.08 });
  bacardi.position.set(0.44, 1.38, 0.02);
  consoleGroup.add(bacardi);

  const consoleGlow = createGlowHalo(0xffb86c, 1.55, 0.6);
  consoleGlow.position.set(0.02, 1.62, 0.05);
  consoleGroup.add(consoleGlow);

  // Coleccion de vinilos y bocinas debajo en el mueble
  for (let v = 0; v < 8; v++) {
    const rec = makeBox(
      0.025,
      0.42,
      0.42,
      new THREE.MeshLambertMaterial({ color: v % 2 === 0 ? 0xd8c3a5 : 0x5c3d2e })
    );
    rec.position.set(-0.36 + v * 0.08, 0.96, 0.05);
    rec.rotation.z = -0.14;
    consoleGroup.add(rec);
  }

  [-0.45, 0.45].forEach((sx) => {
    const spk = makeBox(0.32, 0.44, 0.34, speakerWoodMat);
    spk.position.set(sx, 0.3, 0.14);
    const woofer = makeCyl(0.1, 0.1, 0.03, darkStandMat, 10);
    woofer.rotation.x = Math.PI / 2;
    woofer.position.set(sx, 0.25, 0.31);
    const tweeter = makeCyl(0.05, 0.05, 0.03, darkStandMat, 8);
    tweeter.rotation.x = Math.PI / 2;
    tweeter.position.set(sx, 0.42, 0.31);
    consoleGroup.add(spk, woofer, tweeter);
  });

  registerCollectibleHitbox(consoleGroup, {
    collectibleId: 'tocadiscos-neil-young',
    x: 0.02,
    y: 1.55,
    z: 0.04,
    w: 1.75,
    h: 0.85,
    d: 0.85
  });

  registerInspectableTarget('tocadiscos-neil-young', {
    mode: 'camera-zoom',
    desktopPos: { x: -5.72, y: Y + 1.8, z: -1.52 },
    desktopLook: { x: -5.74, y: Y + 1.44, z: -2.86 },
    mobilePos: { x: -6.03, y: Y + 1.76, z: -1.48 },
    mobileLook: { x: -6.03, y: Y + 1.36, z: -2.86 },
    fov: 48
  });

  room.add(consoleGroup);

  // Cojines sobre la alfombra con "Tú" y "Yo" escuchando Harvest Moon de Neil Young
  const vPoufL = makeCyl(0.37, 0.39, 0.1, speakerWoodMat, 14);
  vPoufL.position.set(-6.68, Y + 0.06, -1.38);
  const vPoufR = makeCyl(0.37, 0.39, 0.1, woodStandMat, 14);
  vPoufR.position.set(-5.42, Y + 0.06, -1.38);
  room.add(vPoufL, vPoufR);

  placeKittyInRoom(room, {
    who: 'tu',
    roomIndex: 4,
    x: -6.68,
    y: Y + 0.11,
    z: -1.38,
    rotY: 0.24,
    targetHeight: 0.55
  });
  placeKittyInRoom(room, {
    who: 'yo',
    roomIndex: 4,
    x: -5.42,
    y: Y + 0.11,
    z: -1.38,
    rotY: -0.24,
    targetHeight: 0.57
  });

  const vinylCoords = [
    [-6.46, Y + 2.52, 0],
    [-5.64, Y + 2.52, 1],
    [-6.46, Y + 1.78, 2],
    [-5.64, Y + 1.78, 3]
  ];
  vinylCoords.forEach(([vx, vy, idx]) => {
    const album = createVinylWallSleeve({ size: 0.6, index: idx });
    album.position.set(vx, vy, -3.53);
    room.add(album);
  });

  // Cuadro decorativo
  const frame04 = createInspectablePhotoFrame({
    frameId: 'frame-04',
    w: 1.02,
    h: 1.32,
    frameColor: 0x261510
  });
  frame04.position.set(-7.68, Y + 2.25, -3.51);
  room.add(frame04);

  // Espejo de cuerpo entero (decorativo)
  const floorMirror = new THREE.Group();
  floorMirror.position.set(-9.15, Y, -2.72);
  floorMirror.rotation.y = 0.36;
  floorMirror.rotation.x = -0.06;

  const mFrame = makeBox(1.18, 2.72, 0.06, darkStandMat);
  mFrame.position.y = 1.36;
  const mGlass = makeBox(1.08, 2.62, 0.07, mirrorGlassMat);
  mGlass.position.y = 1.36;
  floorMirror.add(mFrame, mGlass);
  room.add(floorMirror);

  [-8.05, -7.45].forEach((px, idx) => {
    const standH = idx === 0 ? 0.82 : 0.68;
    [-0.14, 0.14].forEach((lx) => {
      const leg = makeBox(0.045, standH, 0.045, woodStandMat);
      leg.position.set(px + lx, Y + standH / 2, -2.78);
      room.add(leg);
    });
    const plant = createPottedPlant({
      variant: 'bushy',
      potColor: idx === 0 ? 0x3f473c : 0x7c3825,
      scale: 0.72
    });
    plant.position.set(px, Y + standH - 0.15, -2.78);
    room.add(plant);
  });

  const climbingVine = createHangingVine({ length: 2.35, horizontal: false });
  climbingVine.position.set(-8.32, Y + 3.15, -3.45);
  room.add(climbingVine);

  const sideChest = makeBox(0.62, 1.05, 1.35, walnutMat);
  sideChest.position.set(-10.05, Y + 0.52, -0.55);
  room.add(sideChest);

  const mushStem = makeCyl(
    0.04,
    0.07,
    0.24,
    new THREE.MeshLambertMaterial({ color: 0xe6d6c3 }),
    8
  );
  mushStem.position.set(-10.02, Y + 1.17, -0.85);
  const mushCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshBasicMaterial({ color: 0xffd7a8 })
  );
  mushCap.position.set(-10.02, Y + 1.24, -0.85);
  room.add(mushStem, mushCap);

  const sheerCurtain = makeBox(1.25, 3.65, 0.1, curtainMat);
  sheerCurtain.position.set(-4.15, Y + 1.85, -3.46);
  room.add(sheerCurtain);

  const verticalFairy = createFairyLightStrand(
    [
      new THREE.Vector3(-4.82, Y + 3.68, -3.4),
      new THREE.Vector3(-4.82, Y + 2.4, -3.38),
      new THREE.Vector3(-4.82, Y + 1.15, -3.4),
      new THREE.Vector3(-4.82, Y + 0.15, -3.36)
    ],
    0xffe066,
    6
  );
  const drapeFairy = createFairyLightStrand(
    [
      new THREE.Vector3(-4.82, Y + 3.68, -3.4),
      new THREE.Vector3(-3.65, Y + 3.12, -3.38)
    ],
    0xffe066,
    6
  );
  room.add(verticalFairy, drapeFairy);

  const dracaena = createPottedPlant({ variant: 'tall', potColor: 0x1b2434, scale: 1.05 });
  dracaena.position.set(-4.55, Y, -2.75);
  room.add(dracaena);
  addContactShadow(room, -4.55, Y, -2.75, 0.8, 0.8, 0.72);

  const lantern = createPaperLantern({
    x: -6.05,
    y: Y + 3.05,
    z: -1.65,
    radius: 0.44,
    cordLength: 0.55,
    glowColor: 0xff8c42
  });
  room.add(lantern);

  return room;
}
