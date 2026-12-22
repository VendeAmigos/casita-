import * as THREE from 'three';
import { createDoorPortal, cutawayElements, makeBox } from './props.js';
import { getGrassLawnTexture, getWindowViewTexture, getWoodFloorTexture } from './textures.js';

export function buildMansionStructure(scene) {
  const structure = new THREE.Group();
  structure.name = 'MansionStructure';

  const extPinkMat = new THREE.MeshLambertMaterial({ color: 0x9b5a6e });
  const extTrimMat = new THREE.MeshLambertMaterial({ color: 0xf2e3d6 });
  const roofBerryMat = new THREE.MeshLambertMaterial({ color: 0x451a2e });
  const basePlinthMat = new THREE.MeshLambertMaterial({ color: 0x1e131a });

  const wallWarmMat = new THREE.MeshLambertMaterial({ color: 0xdfba92 });
  const wallBohemianMat = new THREE.MeshLambertMaterial({ color: 0xd9cbb8 });
  const wallDiningMat = new THREE.MeshLambertMaterial({ color: 0xc9b3a9 });
  const ceilingMat = new THREE.MeshLambertMaterial({ color: 0xb88e6c });

  const floorGroundMat = new THREE.MeshLambertMaterial({ map: getWoodFloorTexture(6, 2) });
  const floorUpperMat = new THREE.MeshLambertMaterial({ map: getWoodFloorTexture(4, 2) });
  const terraceDeckMat = new THREE.MeshLambertMaterial({ color: 0x6e3b23 });
  const grassMat = new THREE.MeshLambertMaterial({ map: getGrassLawnTexture() });
  const nightWindowMat = new THREE.MeshBasicMaterial({ map: getWindowViewTexture('twilight') });

  // Grupo de paredes que desaparecen al activar la vista completa de la casa desde afuera
  const cutawayWallGroup = new THREE.Group();
  cutawayWallGroup.name = 'CutawayOuterWalls';
  structure.add(cutawayWallGroup);
  cutawayElements.push(cutawayWallGroup);

  // 1. Base y terreno
  const plinth = makeBox(30.4, 0.55, 8.6, basePlinthMat);
  plinth.position.set(3.5, -0.32, -0.1);
  structure.add(plinth);

  const gardenLawn = makeBox(7.5, 0.14, 7.2, grassMat);
  gardenLawn.position.set(14.35, -0.04, -0.15);
  structure.add(gardenLawn);

  // 2. Piso Planta Baja (Y = 0)
  const groundFloor = makeBox(21.2, 0.12, 6.9, floorGroundMat);
  groundFloor.position.set(0, -0.06, -0.2);
  structure.add(groundFloor);

  // Paredes traseras Planta Baja (Z = -3.65)
  const backWallLeft = makeBox(7.25, 4.25, 0.16, wallWarmMat);
  backWallLeft.position.set(-6.88, 2.12, -3.65);
  const backWallCenter = makeBox(6.62, 4.25, 0.16, wallBohemianMat);
  backWallCenter.position.set(0, 2.12, -3.65);
  const backWallRight = makeBox(7.25, 4.25, 0.16, wallDiningMat);
  backWallRight.position.set(6.88, 2.12, -3.65);
  structure.add(backWallLeft, backWallCenter, backWallRight);

  // Paredes cerradas Z = +3.25 (desaparecen en el modo "Ver toda la casa desde afuera")
  const frontWallLeft = makeBox(7.25, 4.25, 0.18, wallWarmMat);
  frontWallLeft.position.set(-6.88, 2.12, 3.25);
  const frontWallCenter = makeBox(6.62, 4.25, 0.18, wallBohemianMat);
  frontWallCenter.position.set(0, 2.12, 3.25);
  const frontWallRight = makeBox(7.25, 4.25, 0.18, wallDiningMat);
  frontWallRight.position.set(6.88, 2.12, 3.25);
  cutawayWallGroup.add(frontWallLeft, frontWallCenter, frontWallRight);

  addInteriorWindow(cutawayWallGroup, -6.8, 2.2, 3.14, Math.PI, extTrimMat, nightWindowMat);
  addInteriorWindow(cutawayWallGroup, 0.0, 2.2, 3.14, Math.PI, extTrimMat, nightWindowMat);
  addInteriorWindow(cutawayWallGroup, 6.8, 2.2, 3.14, Math.PI, extTrimMat, nightWindowMat);

  // Pared exterior izquierda Planta Baja
  const leftExtGround = makeBox(0.18, 4.25, 6.9, wallWarmMat);
  leftExtGround.position.set(-10.51, 2.12, -0.2);
  structure.add(leftExtGround);

  // Divisiones Planta Baja con puertas interactivas
  buildClosedPartitionWithDoor(structure, 10.51, 0, 4.25, extPinkMat, extTrimMat);
  createDoorPortal({
    parent: structure,
    x: 10.51,
    y: 0,
    z: -0.1,
    rotY: -Math.PI / 2,
    targetRoomId: 'sala-02',
    label: 'Entrar al Comedor ->'
  });

  buildClosedPartitionWithDoor(structure, 3.3, 0, 4.2, wallDiningMat, extTrimMat);
  createDoorPortal({
    parent: structure,
    x: 3.3,
    y: 0,
    z: -0.1,
    rotY: -Math.PI / 2,
    targetRoomId: 'sala-03',
    label: 'Avanzar a Sala 03 ->'
  });

  buildClosedPartitionWithDoor(structure, -3.3, 0, 4.2, wallBohemianMat, extTrimMat);
  createDoorPortal({
    parent: structure,
    x: -3.3,
    y: 0,
    z: -0.1,
    rotY: -Math.PI / 2,
    targetRoomId: 'sala-04',
    label: 'Avanzar a Sala 04 ->'
  });

  createDoorPortal({
    parent: structure,
    x: -3.42,
    y: 0,
    z: 1.95,
    rotY: -Math.PI / 2,
    targetRoomId: 'sala-05',
    label: 'Subir a Sala 05 ->'
  });

  // 3. Entrepiso / Techo Planta Baja y Piso Planta Alta
  const midCeiling = makeBox(21.2, 0.12, 7.0, ceilingMat);
  midCeiling.position.set(0, 4.22, -0.2);
  structure.add(midCeiling);

  const upperFloorWood = makeBox(15.1, 0.14, 6.9, floorUpperMat);
  upperFloorWood.position.set(-2.95, 4.38, -0.2);
  structure.add(upperFloorWood);

  const terraceFloor = makeBox(6.1, 0.14, 6.9, terraceDeckMat);
  terraceFloor.position.set(7.55, 4.38, -0.2);
  structure.add(terraceFloor);

  // Toldo superior del jardin (tambien se oculta en vista exterior para ver todo el jardin despejado)
  const gardenCanopyAwning = makeBox(7.6, 0.16, 7.2, roofBerryMat);
  gardenCanopyAwning.position.set(14.35, 4.35, -0.15);
  cutawayWallGroup.add(gardenCanopyAwning);

  // 4. Planta Alta (Y = 4.45 a Y = 8.45)
  const upperBackLeft = makeBox(7.55, 4.0, 0.16, wallWarmMat);
  upperBackLeft.position.set(-6.75, 6.45, -3.65);
  const upperBackRight = makeBox(7.55, 4.0, 0.16, wallBohemianMat);
  upperBackRight.position.set(0.75, 6.45, -3.65);
  structure.add(upperBackLeft, upperBackRight);

  const upperFrontLeft = makeBox(7.55, 4.0, 0.18, wallWarmMat);
  upperFrontLeft.position.set(-6.75, 6.45, 3.25);
  const upperFrontRight = makeBox(7.55, 4.0, 0.18, wallBohemianMat);
  upperFrontRight.position.set(0.75, 6.45, 3.25);
  cutawayWallGroup.add(upperFrontLeft, upperFrontRight);

  addInteriorWindow(cutawayWallGroup, -6.5, 6.55, 3.14, Math.PI, extTrimMat, nightWindowMat);
  addInteriorWindow(cutawayWallGroup, 0.75, 6.55, 3.14, Math.PI, extTrimMat, nightWindowMat);

  const leftExtUpper = makeBox(0.18, 4.0, 6.9, wallWarmMat);
  leftExtUpper.position.set(-10.51, 6.45, -0.2);
  structure.add(leftExtUpper);

  buildClosedPartitionWithDoor(structure, -3.0, 4.45, 4.0, wallWarmMat, extTrimMat);
  createDoorPortal({
    parent: structure,
    x: -3.0,
    y: 4.45,
    z: -0.1,
    rotY: Math.PI / 2,
    targetRoomId: 'sala-06',
    label: 'Entrar a Nuestra Habitación ->'
  });

  buildClosedPartitionWithDoor(structure, 4.5, 4.45, 4.0, wallBohemianMat, extTrimMat);
  createDoorPortal({
    parent: structure,
    x: 4.5,
    y: 4.45,
    z: -0.1,
    rotY: Math.PI / 2,
    targetRoomId: 'sala-07',
    label: 'Salir a la Terraza ->'
  });

  const upperCeiling = makeBox(15.2, 0.14, 7.0, ceilingMat);
  upperCeiling.position.set(-2.95, 8.48, -0.2);
  structure.add(upperCeiling);

  // Tejado decorativo con moldura para que la casa luzca preciosa vista desde afuera
  const roofCap = makeBox(15.7, 0.28, 7.35, roofBerryMat);
  roofCap.position.set(-2.95, 8.68, -0.2);
  const roofTrim = makeBox(15.85, 0.1, 7.45, extTrimMat);
  roofTrim.position.set(-2.95, 8.53, -0.2);
  structure.add(roofCap, roofTrim);

  scene.add(structure);
  return structure;
}

function buildClosedPartitionWithDoor(parent, x, baseY, height, wallMat, trimMat) {
  const backSeg = makeBox(0.18, height, 2.6, wallMat);
  backSeg.position.set(x, baseY + height / 2, -2.35);
  parent.add(backSeg);

  const frontSeg = makeBox(0.18, height, 2.4, wallMat);
  frontSeg.position.set(x, baseY + height / 2, 2.05);
  parent.add(frontSeg);

  const doorH = 2.65;
  const headerH = height - doorH;
  const header = makeBox(0.18, headerH, 1.9, wallMat);
  header.position.set(x, baseY + doorH + headerH / 2, -0.1);
  parent.add(header);

  const jambBack = makeBox(0.24, doorH, 0.1, trimMat);
  jambBack.position.set(x, baseY + doorH / 2, -1.02);
  const jambFront = jambBack.clone();
  jambFront.position.z = 0.82;
  const lintelTrim = makeBox(0.26, 0.14, 2.0, trimMat);
  lintelTrim.position.set(x, baseY + doorH + 0.05, -0.1);
  parent.add(jambBack, jambFront, lintelTrim);
}

function addInteriorWindow(parent, x, y, z, rotY, trimMat, glassMat) {
  const win = new THREE.Group();
  win.position.set(x, y, z);
  win.rotation.y = rotY;

  const frame = makeBox(1.85, 1.95, 0.08, trimMat);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 1.72), glassMat);
  glass.position.z = 0.05;
  const barV = makeBox(0.05, 1.74, 0.1, trimMat);
  const barH = makeBox(1.64, 0.05, 0.1, trimMat);
  const sill = makeBox(2.05, 0.08, 0.22, trimMat);
  sill.position.set(0, -0.98, 0.06);
  win.add(frame, glass, barV, barH, sill);

  parent.add(win);
}
