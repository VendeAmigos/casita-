import * as THREE from 'three';
import {
  addContactShadow,
  createGlowHalo,
  createHangingVine,
  createInspectablePhotoFrame,
  createLoveLetterProp,
  createPeonyRoseBouquet,
  createPottedPlant,
  makeBox,
  makeCyl,
  registerCollectibleHitbox,
  registerInspectableTarget
} from '../props.js';
import { placeKittyInRoom } from '../kittyCouple.js';
import { getPersianRugTexture } from '../textures.js';

export function buildOniGallery() {
  const room = new THREE.Group();
  room.name = 'Sala_03_Gallery';

  const whiteTrimMat = new THREE.MeshLambertMaterial({ color: 0xefe7dc });
  const darkWoodMat = new THREE.MeshLambertMaterial({ color: 0x2c1912 });
  const warmWoodMat = new THREE.MeshLambertMaterial({ color: 0x6b3e26 });
  const goldMat = new THREE.MeshLambertMaterial({ color: 0xd8a84e });
  const mirrorMat = new THREE.MeshBasicMaterial({ color: 0x8f6b5e });
  const graySofaMat = new THREE.MeshLambertMaterial({ color: 0x7b6e6a });
  const mustardMat = new THREE.MeshLambertMaterial({ color: 0xdba02e });

  const frontRug = makeBox(
    2.9,
    0.025,
    2.25,
    new THREE.MeshLambertMaterial({ map: getPersianRugTexture('navy') })
  );
  frontRug.position.set(-0.25, 0.014, 1.15);
  room.add(frontRug);

  const backRug = makeBox(
    3.1,
    0.022,
    2.0,
    new THREE.MeshLambertMaterial({ map: getPersianRugTexture('rose') })
  );
  backRug.position.set(0.2, 0.012, -1.35);
  room.add(backRug);

  // Marco arquitectonico blanco + cuadro decorativo en pared
  const portalL = makeBox(0.22, 3.2, 0.14, whiteTrimMat);
  portalL.position.set(-1.55, 1.6, -3.48);
  const portalR = portalL.clone();
  portalR.position.x = 1.55;
  const portalHeader = makeBox(3.48, 0.28, 0.18, whiteTrimMat);
  portalHeader.position.set(0, 3.26, -3.46);
  room.add(portalL, portalR, portalHeader);

  const frame01 = createInspectablePhotoFrame({
    frameId: 'frame-01',
    w: 1.12,
    h: 1.46,
    frameColor: 0x4b2e1d
  });
  frame01.position.set(0.08, 2.15, -3.48);
  room.add(frame01);

  const hangingPot = createPottedPlant({ variant: 'bushy', potColor: 0x1a1c1a, scale: 0.72 });
  hangingPot.position.set(-1.05, 2.55, -3.28);
  const cord = makeBox(0.02, 0.65, 0.02, new THREE.MeshBasicMaterial({ color: 0x241f1c }));
  cord.position.set(-1.05, 2.98, -3.28);
  const hangingVines = createHangingVine({ length: 1.15 });
  hangingVines.position.set(-1.05, 2.6, -3.22);
  room.add(hangingPot, cord, hangingVines);

  // Librero lateral blanco (decorativo)
  const shelfUnit = new THREE.Group();
  shelfUnit.position.set(-2.98, 0, -2.25);
  const shelfFrame = makeBox(0.42, 2.35, 1.85, whiteTrimMat);
  shelfFrame.position.y = 1.18;
  shelfUnit.add(shelfFrame);

  const spineColors = [0x222530, 0x8d2b2b, 0xd8c3a5, 0x3b4d43, 0x4b2e39];
  for (let row = 0; row < 3; row++) {
    for (let b = 0; b < 5; b++) {
      const spine = makeBox(
        0.34,
        0.52,
        0.24,
        new THREE.MeshLambertMaterial({ color: spineColors[(row + b) % spineColors.length] })
      );
      spine.position.set(0.06, 0.44 + row * 0.72, -0.68 + b * 0.34);
      shelfUnit.add(spine);
    }
  }
  room.add(shelfUnit);
  addContactShadow(room, -2.92, 0, -2.25, 0.75, 2.05, 0.72);

  // Espejo dorado arqueado + plantas (decorativo)
  const altarGroup = new THREE.Group();
  altarGroup.position.set(-1.82, 0, -1.55);
  altarGroup.rotation.y = 0.25;
  addContactShadow(room, -1.82, 0, -1.55, 1.55, 1.05, 0.78);

  const lowTable = makeBox(1.22, 0.56, 0.62, darkWoodMat);
  lowTable.position.y = 0.28;
  altarGroup.add(lowTable);

  const mirrorFrame = makeBox(0.84, 1.55, 0.06, goldMat);
  mirrorFrame.position.set(-0.1, 1.34, -0.18);
  const mirrorArch = makeCyl(0.42, 0.42, 0.06, goldMat, 12);
  mirrorArch.rotation.x = Math.PI / 2;
  mirrorArch.position.set(-0.1, 2.1, -0.18);
  const mirrorGlass = makeBox(0.74, 1.46, 0.07, mirrorMat);
  mirrorGlass.position.set(-0.1, 1.34, -0.175);
  altarGroup.add(mirrorFrame, mirrorArch, mirrorGlass);

  const monstera1 = createPottedPlant({ variant: 'monstera', potColor: 0x2c3a2e, scale: 0.92 });
  monstera1.position.set(0.28, 0.56, 0.04);
  const monstera2 = createPottedPlant({ variant: 'monstera', potColor: 0x4b3325, scale: 0.72 });
  monstera2.position.set(-0.28, 0.56, 0.12);
  altarGroup.add(monstera1, monstera2);
  room.add(altarGroup);

  // Sillon gris con manta mostaza (decorativo)
  const lounge = new THREE.Group();
  lounge.position.set(1.98, 0, -1.55);
  lounge.rotation.y = -Math.PI / 2;
  addContactShadow(room, 1.98, 0, -1.55, 1.3, 2.0, 0.75);

  const lBase = makeBox(1.75, 0.4, 0.96, graySofaMat);
  lBase.position.y = 0.2;
  const lBack = makeBox(1.75, 0.52, 0.22, graySofaMat);
  lBack.position.set(0, 0.62, -0.37);
  const mustardThrow = makeBox(0.75, 0.54, 0.26, mustardMat);
  mustardThrow.position.set(0.38, 0.64, -0.34);
  lounge.add(lBase, lBack, mustardThrow);
  room.add(lounge);

  // MESA CENTRAL CON RAMO DE PEONIAS Y ROSAS + CARTA LINDA (unico elemento interactivo de Sala 03)
  const bouquetTable = new THREE.Group();
  bouquetTable.position.set(0.08, 0, -0.62);
  addContactShadow(room, 0.08, 0, -0.62, 1.45, 1.25, 0.78);

  const pedTop = makeCyl(0.56, 0.53, 0.07, warmWoodMat, 18);
  pedTop.position.y = 0.78;
  const pedRim = makeCyl(0.58, 0.58, 0.03, goldMat, 18);
  pedRim.position.y = 0.77;
  const pedStem = makeCyl(0.1, 0.14, 0.72, darkWoodMat, 12);
  pedStem.position.y = 0.39;
  const pedBase = makeCyl(0.32, 0.36, 0.06, darkWoodMat, 14);
  pedBase.position.y = 0.03;
  bouquetTable.add(pedTop, pedRim, pedStem, pedBase);

  const bouquetAndLetterGroup = new THREE.Group();
  bouquetAndLetterGroup.position.set(0, 0.815, 0);

  const bouquet = createPeonyRoseBouquet({ scale: 1.15 });
  bouquet.position.set(-0.04, 0, -0.02);
  bouquetAndLetterGroup.add(bouquet);

  // Cartita chiquita en su porta-tarjetas dorado junto a la base del ramo de peonias y rosas
  const loveLetter = createLoveLetterProp({ scale: 0.95 });
  loveLetter.position.set(0.18, 0.001, 0.14);
  loveLetter.rotation.y = -0.22;
  bouquetAndLetterGroup.add(loveLetter);

  bouquetTable.add(bouquetAndLetterGroup);

  registerInspectableTarget('carta-flores', {
    mode: 'float-prop',
    propGroup: bouquetAndLetterGroup,
    distance: 1.06,
    tiltX: 0.24,
    offsetY: -0.28,
    scaleBoost: 1.06
  });

  const letterGlow = createGlowHalo(0xffb5c8, 1.35, 0.68);
  letterGlow.position.set(0.02, 1.15, 0.04);
  bouquetTable.add(letterGlow);

  registerCollectibleHitbox(bouquetTable, {
    collectibleId: 'carta-flores',
    x: 0.04,
    y: 1.08,
    z: 0.04,
    w: 1.18,
    h: 0.86,
    d: 1.02
  });

  room.add(bouquetTable);

  // Cojines redondos en la alfombra con "Tú" y "Yo" acompañando el ramo de peonias y rosas
  const poufMatL = new THREE.MeshLambertMaterial({ color: 0xc97b8e });
  const poufMatR = new THREE.MeshLambertMaterial({ color: 0xdba02e });
  const poufL = makeCyl(0.38, 0.4, 0.11, poufMatL, 14);
  poufL.position.set(-0.88, 0.065, -1.15);
  const poufR = makeCyl(0.38, 0.4, 0.11, poufMatR, 14);
  poufR.position.set(1.02, 0.065, -1.15);
  room.add(poufL, poufR);

  placeKittyInRoom(room, {
    who: 'tu',
    roomIndex: 2,
    x: -0.88,
    y: 0.12,
    z: -1.15,
    rotY: 0.28,
    targetHeight: 0.55
  });
  placeKittyInRoom(room, {
    who: 'yo',
    roomIndex: 2,
    x: 1.02,
    y: 0.12,
    z: -1.15,
    rotY: -0.28,
    targetHeight: 0.57
  });

  const warmBulb = createGlowHalo(0xffa45b, 1.8, 0.55);
  warmBulb.position.set(2.35, 1.45, -2.55);
  room.add(warmBulb);

  return room;
}
