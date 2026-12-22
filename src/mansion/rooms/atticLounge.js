import * as THREE from 'three';
import {
  addContactShadow,
  createFairyLightStrand,
  createGlowHalo,
  createInspectablePhotoFrame,
  createLingerieSet,
  createPaperLantern,
  createPottedPlant,
  makeBox,
  makeCyl,
  registerCollectibleHitbox,
  registerInspectableTarget
} from '../props.js';
import { placeKittyInRoom } from '../kittyCouple.js';
import { getWindowViewTexture } from '../textures.js';

export const bedroomRedMoodRefs = {
  isRedActive: false,
  warmLightsGroup: null,
  redLightsGroup: null,
  lampShadeMats: [],
  lampHalos: [],
  lantern: null,
  lingerieHalo: null
};

export function setBedroomPassionRedMode(active) {
  bedroomRedMoodRefs.isRedActive = active;
  if (bedroomRedMoodRefs.warmLightsGroup) {
    bedroomRedMoodRefs.warmLightsGroup.visible = !active;
  }
  if (bedroomRedMoodRefs.redLightsGroup) {
    bedroomRedMoodRefs.redLightsGroup.visible = active;
  }
  bedroomRedMoodRefs.lampShadeMats.forEach((m) => {
    m.color.setHex(active ? 0xff2a4b : 0xffe2b5);
  });
  bedroomRedMoodRefs.lampHalos.forEach((h) => {
    h.material.color.setHex(active ? 0xff0f35 : 0xffa458);
    h.material.opacity = active ? 0.82 : 0.62;
  });
  if (bedroomRedMoodRefs.lantern && bedroomRedMoodRefs.lantern.userData.halo) {
    bedroomRedMoodRefs.lantern.userData.halo.material.color.setHex(active ? 0xff1038 : 0xff9b6a);
    bedroomRedMoodRefs.lantern.userData.globeMat.color.setHex(active ? 0xff5c77 : 0xffe6cc);
  }
  if (bedroomRedMoodRefs.lingerieHalo) {
    bedroomRedMoodRefs.lingerieHalo.material.color.setHex(active ? 0xff0a30 : 0xff5c7a);
    bedroomRedMoodRefs.lingerieHalo.material.opacity = active ? 0.85 : 0.65;
  }
}

export function buildAtticLounge() {
  const room = new THREE.Group();
  room.name = 'Sala_06_Bedroom';
  const Y = 4.45;

  bedroomRedMoodRefs.lampShadeMats.length = 0;
  bedroomRedMoodRefs.lampHalos.length = 0;

  const walnutMat = new THREE.MeshLambertMaterial({ color: 0x452617 });
  const sheetCreamMat = new THREE.MeshLambertMaterial({ color: 0xf6ecdc });
  const duvetBerryMat = new THREE.MeshLambertMaterial({ color: 0x7c2232 });
  const throwAmberMat = new THREE.MeshLambertMaterial({ color: 0xb84a39 });
  const pillowRoseMat = new THREE.MeshLambertMaterial({ color: 0xe2989b });
  const rugMat = new THREE.MeshLambertMaterial({ color: 0xd9b38c });
  const rugBorderMat = new THREE.MeshLambertMaterial({ color: 0x7d3938 });

  const rugBorder = makeBox(3.8, 0.022, 3.1, rugBorderMat);
  rugBorder.position.set(0.75, Y + 0.012, -0.85);
  const rugInner = makeBox(3.45, 0.026, 2.75, rugMat);
  rugInner.position.set(0.75, Y + 0.015, -0.85);
  room.add(rugBorder, rugInner);

  // CAMA MATRIMONIAL con LENCERIA ("Cupon para una noche de pasion" + enciende lucecitas rojas)
  const bed = new THREE.Group();
  bed.position.set(0.75, Y, -1.95);
  addContactShadow(room, 0.75, Y, -1.95, 2.85, 3.05, 0.82);

  const bedFrame = makeBox(2.42, 0.34, 2.65, walnutMat);
  bedFrame.position.y = 0.22;
  const headboard = makeBox(2.52, 1.38, 0.14, walnutMat);
  headboard.position.set(0, 0.74, -1.32);
  bed.add(bedFrame, headboard);

  [-1.12, 1.12].forEach((lx) => {
    [-1.22, 1.22].forEach((lz) => {
      const leg = makeBox(0.1, 0.2, 0.1, walnutMat);
      leg.position.set(lx, 0.1, lz);
      bed.add(leg);
    });
  });

  const mattress = makeBox(2.26, 0.32, 2.48, sheetCreamMat);
  mattress.position.set(0, 0.52, 0.02);
  const duvet = makeBox(2.3, 0.3, 1.82, duvetBerryMat);
  duvet.position.set(0, 0.56, 0.36);
  const footThrow = makeBox(2.34, 0.32, 0.55, throwAmberMat);
  footThrow.position.set(0, 0.57, 0.96);
  bed.add(mattress, duvet, footThrow);

  [-0.56, 0.56].forEach((px) => {
    const backPillow = makeBox(0.88, 0.24, 0.44, sheetCreamMat);
    backPillow.position.set(px, 0.76, -0.95);
    backPillow.rotation.x = 0.24;

    const frontPillow = makeBox(0.72, 0.22, 0.38, pillowRoseMat);
    frontPillow.position.set(px, 0.75, -0.64);
    frontPillow.rotation.x = 0.18;
    bed.add(backPillow, frontPillow);
  });

  // Conjunto de Lenceria en el centro de la cama (unico objeto interactivo de Sala 06)
  const lingerie = createLingerieSet({ scale: 1.14 });
  lingerie.position.set(0, 0.72, 0.26);
  bed.add(lingerie);

  registerInspectableTarget('cupon-noche-pasion', {
    mode: 'float-prop',
    propGroup: lingerie,
    distance: 1.02,
    tiltX: 0.94,
    offsetY: -0.02,
    scaleBoost: 1.06
  });

  const lingerieHalo = createGlowHalo(0xff5c7a, 1.35, 0.65);
  lingerieHalo.position.set(0, 0.92, 0.26);
  bed.add(lingerieHalo);
  bedroomRedMoodRefs.lingerieHalo = lingerieHalo;

  registerCollectibleHitbox(bed, {
    collectibleId: 'cupon-noche-pasion',
    x: 0,
    y: 0.88,
    z: 0.26,
    w: 1.18,
    h: 0.55,
    d: 1.08
  });

  // "Tú" y "Yo" juntos sobre la cama frente a las almohadas
  placeKittyInRoom(bed, {
    who: 'tu',
    roomIndex: 5,
    x: -0.56,
    y: 0.71,
    z: -0.32,
    rotY: 0.16,
    targetHeight: 0.53
  });
  placeKittyInRoom(bed, {
    who: 'yo',
    roomIndex: 5,
    x: 0.56,
    y: 0.71,
    z: -0.32,
    rotY: -0.16,
    targetHeight: 0.55
  });

  room.add(bed);

  // Dos buros con lamparas que cambian a rojo intenso al activar el cupon
  [-0.92, 2.42].forEach((nx) => {
    const stand = makeBox(0.66, 0.62, 0.56, walnutMat);
    stand.position.set(nx, Y + 0.31, -2.92);
    addContactShadow(room, nx, Y, -2.92, 0.85, 0.75, 0.72);

    const lampBase = makeCyl(0.06, 0.09, 0.2, sheetCreamMat, 8);
    lampBase.position.set(nx, Y + 0.72, -2.92);
    const shadeMat = new THREE.MeshBasicMaterial({ color: 0xffe2b5 });
    const lampShade = makeCyl(0.13, 0.17, 0.22, shadeMat, 10);
    lampShade.position.set(nx, Y + 0.92, -2.92);
    const halo = createGlowHalo(0xffa458, 1.25, 0.62);
    halo.position.set(nx, Y + 0.92, -2.92);

    bedroomRedMoodRefs.lampShadeMats.push(shadeMat);
    bedroomRedMoodRefs.lampHalos.push(halo);

    room.add(stand, lampBase, lampShade, halo);
  });

  // Cuadro decorativo sobre la cabecera
  const frame05 = createInspectablePhotoFrame({
    frameId: 'frame-05',
    w: 1.08,
    h: 1.38,
    frameColor: 0x361d12
  });
  frame05.position.set(0.75, Y + 2.38, -3.51);
  room.add(frame05);

  const winGroup = new THREE.Group();
  winGroup.position.set(-1.95, Y + 2.2, -3.52);
  const winFrame = makeBox(1.22, 1.65, 0.08, sheetCreamMat);
  const winGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(1.04, 1.46),
    new THREE.MeshBasicMaterial({ map: getWindowViewTexture('twilight') })
  );
  winGlass.position.z = 0.048;
  winGroup.add(winFrame, winGlass);
  room.add(winGroup);

  const cornerPlant = createPottedPlant({
    variant: 'tall',
    potColor: 0xc88d6c,
    scale: 1.08,
    withFlowers: true
  });
  cornerPlant.position.set(-2.25, Y, -2.75);
  room.add(cornerPlant);

  // Guirnalda calida inicial
  const warmLightsGroup = new THREE.Group();
  warmLightsGroup.add(
    createFairyLightStrand(
      [
        new THREE.Vector3(-2.7, Y + 3.68, -3.35),
        new THREE.Vector3(0.75, Y + 3.45, -3.35),
        new THREE.Vector3(4.2, Y + 3.68, -3.35)
      ],
      0xffd97d,
      8
    )
  );
  room.add(warmLightsGroup);
  bedroomRedMoodRefs.warmLightsGroup = warmLightsGroup;

  // LUCECITAS ROJAS ("se ponga con lucecitas rojas") alrededor del techo, paredes y cabecera
  const redLightsGroup = new THREE.Group();
  redLightsGroup.visible = false;

  const redPerimeter = createFairyLightStrand(
    [
      new THREE.Vector3(-2.75, Y + 3.78, -3.38),
      new THREE.Vector3(0.75, Y + 3.55, -3.38),
      new THREE.Vector3(4.25, Y + 3.78, -3.38),
      new THREE.Vector3(4.25, Y + 3.75, 2.95),
      new THREE.Vector3(-2.75, Y + 3.75, 2.95),
      new THREE.Vector3(-2.75, Y + 3.78, -3.38)
    ],
    0xff1036,
    9
  );
  const redHeadboardStrand = createFairyLightStrand(
    [
      new THREE.Vector3(-0.52, Y + 1.44, -3.22),
      new THREE.Vector3(0.75, Y + 1.56, -3.22),
      new THREE.Vector3(2.02, Y + 1.44, -3.22)
    ],
    0xff1a40,
    10
  );
  const redCanopyCross1 = createFairyLightStrand(
    [
      new THREE.Vector3(-2.6, Y + 3.7, -3.2),
      new THREE.Vector3(0.75, Y + 3.38, -0.6),
      new THREE.Vector3(4.1, Y + 3.7, 2.7)
    ],
    0xff173c,
    8
  );
  const redCanopyCross2 = createFairyLightStrand(
    [
      new THREE.Vector3(4.1, Y + 3.7, -3.2),
      new THREE.Vector3(0.75, Y + 3.38, -0.6),
      new THREE.Vector3(-2.6, Y + 3.7, 2.7)
    ],
    0xff173c,
    8
  );
  redLightsGroup.add(redPerimeter, redHeadboardStrand, redCanopyCross1, redCanopyCross2);

  [-1.2, 0.75, 2.7].forEach((rx) => {
    const redGlow = createGlowHalo(0xff0a33, 2.8, 0.52);
    redGlow.position.set(rx, Y + 3.35, -2.4);
    redLightsGroup.add(redGlow);
  });

  room.add(redLightsGroup);
  bedroomRedMoodRefs.redLightsGroup = redLightsGroup;

  const lantern = createPaperLantern({
    x: 0.75,
    y: Y + 3.16,
    z: -0.35,
    radius: 0.4,
    cordLength: 0.52,
    glowColor: 0xff9b6a
  });
  room.add(lantern);
  bedroomRedMoodRefs.lantern = lantern;

  return room;
}
