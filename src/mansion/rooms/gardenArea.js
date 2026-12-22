import * as THREE from 'three';
import {
  addContactShadow,
  createFairyLightStrand,
  createGlowHalo,
  createHangingVine,
  createPaperLantern,
  createPottedPlant,
  createStrawberryCup,
  cutawayElements,
  makeBox,
  makeCyl,
  registerCollectibleHitbox,
  registerInspectableTarget
} from '../props.js';
import { placeKittyInRoom } from '../kittyCouple.js';

export function buildGardenArea() {
  const garden = new THREE.Group();
  garden.name = 'Sala_01_Garden';

  const fenceMat = new THREE.MeshLambertMaterial({ color: 0xf2e3d5 });
  const woodMat = new THREE.MeshLambertMaterial({ color: 0x7c4527 });
  const clothMat = new THREE.MeshLambertMaterial({ color: 0xf7ebd9 });
  const stoneMat = new THREE.MeshLambertMaterial({ color: 0x9e958d });
  const trunkMat = new THREE.MeshLambertMaterial({ color: 0x52301e });
  const foliageMat1 = new THREE.MeshLambertMaterial({ color: 0x2b5c34 });
  const foliageMat2 = new THREE.MeshLambertMaterial({ color: 0x397241 });

  // Cerco perimetral: el tramo frontal (Z = +3.25) se oculta en la vista exterior completa
  buildGardenFence(garden, 10.8, 17.85, -3.45, 'x', fenceMat);
  buildGardenFence(garden, -3.45, 3.25, 17.85, 'z', fenceMat);

  const frontGardenFence = new THREE.Group();
  buildGardenFence(frontGardenFence, 10.8, 17.85, 3.25, 'x', fenceMat);
  garden.add(frontGardenFence);
  cutawayElements.push(frontGardenFence);

  const fenceVine = createHangingVine({ length: 6.4, horizontal: true });
  fenceVine.position.set(11.0, 1.08, -3.35);
  garden.add(fenceVine);

  const roseColors = [0xd62839, 0xfff5e4, 0xf28482];
  for (let i = 0; i < 14; i++) {
    const flower = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 7, 6),
      new THREE.MeshLambertMaterial({ color: roseColors[i % roseColors.length] })
    );
    flower.position.set(11.1 + i * 0.47, 0.95 + (i % 3) * 0.14, -3.32);
    garden.add(flower);
  }

  // Sendero de lajas hacia la puerta de Sala 02
  const stones = [
    [11.35, -0.1, 0.42],
    [12.25, -0.05, 0.38],
    [13.15, 0.05, 0.44],
    [14.15, 0.75, 0.4],
    [15.05, 1.35, 0.42]
  ];
  stones.forEach(([sx, sz, sr]) => {
    const st = makeCyl(sr, sr * 1.05, 0.045, stoneMat, 8);
    st.position.set(sx, 0.04, sz);
    garden.add(st);
  });

  // Arbol ornamental con farol colgante (decorativo)
  const tree = new THREE.Group();
  tree.position.set(16.55, 0, -2.15);
  addContactShadow(garden, 16.55, 0, -2.15, 2.2, 2.2, 0.72);

  const trunk = makeCyl(0.18, 0.26, 2.35, trunkMat, 9);
  trunk.position.y = 1.17;
  tree.add(trunk);

  const canopyCoords = [
    [0, 2.65, 0, 1.05, foliageMat1],
    [-0.65, 2.35, 0.35, 0.78, foliageMat2],
    [0.62, 2.42, -0.25, 0.82, foliageMat2],
    [0.15, 2.95, 0.42, 0.74, foliageMat1]
  ];
  canopyCoords.forEach(([cx, cy, cz, cr, mat]) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(cr, 10, 8), mat);
    puff.scale.y = 0.82;
    puff.position.set(cx, cy, cz);
    tree.add(puff);
  });

  for (let b = 0; b < 8; b++) {
    const ang = (b / 8) * Math.PI * 2;
    const bloom = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 6, 6),
      new THREE.MeshLambertMaterial({ color: roseColors[b % roseColors.length] })
    );
    bloom.position.set(Math.cos(ang) * 0.85, 2.45 + (b % 2) * 0.25, Math.sin(ang) * 0.85);
    tree.add(bloom);
  }
  garden.add(tree);

  const treeLantern = createPaperLantern({
    x: 15.75,
    y: 1.92,
    z: -1.75,
    radius: 0.32,
    cordLength: 0.42,
    glowColor: 0xff9f59
  });
  garden.add(treeLantern);

  const lightPost = makeBox(0.14, 3.25, 0.14, woodMat);
  lightPost.position.set(17.35, 1.62, 2.55);
  garden.add(lightPost);

  const gardenLights1 = createFairyLightStrand(
    [
      new THREE.Vector3(10.6, 3.55, -2.4),
      new THREE.Vector3(13.9, 3.1, -0.1),
      new THREE.Vector3(17.35, 3.18, 2.55)
    ],
    0xffe082,
    8
  );
  const gardenLights2 = createFairyLightStrand(
    [
      new THREE.Vector3(10.6, 3.55, 2.2),
      new THREE.Vector3(13.7, 3.15, 0.6),
      new THREE.Vector3(16.2, 2.65, -1.9)
    ],
    0xffe082,
    7
  );
  garden.add(gardenLights1, gardenLights2);

  // Mesa de jardin con FRESAS CON CREMA (Cupon 01 — unico objeto interactivo del jardin)
  const tableGroup = new THREE.Group();
  tableGroup.position.set(13.75, 0, -0.55);
  tableGroup.rotation.y = 0.22;
  addContactShadow(garden, 13.75, 0, -0.55, 2.35, 1.85, 0.78);

  const gTop = makeBox(1.78, 0.08, 1.08, woodMat);
  gTop.position.y = 0.84;
  const runnerCloth = makeBox(0.92, 0.086, 1.1, clothMat);
  runnerCloth.position.y = 0.842;
  tableGroup.add(gTop, runnerCloth);

  [-0.74, 0.74].forEach((lx) => {
    [-0.42, 0.42].forEach((lz) => {
      const leg = makeBox(0.08, 0.84, 0.08, woodMat);
      leg.position.set(lx, 0.42, lz);
      tableGroup.add(leg);
    });
  });

  [-0.86, 0.86].forEach((bz) => {
    const bench = makeBox(1.62, 0.07, 0.38, woodMat);
    bench.position.set(0, 0.46, bz);
    const bLegL = makeBox(0.07, 0.46, 0.32, woodMat);
    bLegL.position.set(-0.66, 0.23, bz);
    const bLegR = bLegL.clone();
    bLegR.position.x = 0.66;
    tableGroup.add(bench, bLegL, bLegR);
  });

  const fresasGroup = new THREE.Group();
  fresasGroup.position.set(0.08, 0.88, 0.04);

  const trayBoard = makeCyl(0.42, 0.39, 0.024, woodMat, 16);
  trayBoard.position.y = 0.012;
  const trayDoily = makeCyl(0.35, 0.35, 0.027, clothMat, 16);
  trayDoily.position.y = 0.013;
  fresasGroup.add(trayBoard, trayDoily);

  const gCup1 = createStrawberryCup({ scale: 1.16 });
  gCup1.position.set(-0.2, 0.026, 0.08);
  const gCup2 = createStrawberryCup({ scale: 1.16 });
  gCup2.position.set(0.04, 0.026, -0.1);
  fresasGroup.add(gCup1, gCup2);

  const berryBowl = makeCyl(0.18, 0.13, 0.09, clothMat, 12);
  berryBowl.position.set(0.22, 0.07, 0.08);
  fresasGroup.add(berryBowl);
  for (let s = 0; s < 6; s++) {
    const ang = (s / 6) * Math.PI * 2;
    const sb = new THREE.Mesh(
      new THREE.SphereGeometry(0.048, 7, 6),
      new THREE.MeshLambertMaterial({ color: 0xd92338 })
    );
    sb.position.set(0.22 + Math.cos(ang) * 0.075, 0.125, 0.08 + Math.sin(ang) * 0.075);
    fresasGroup.add(sb);
  }

  tableGroup.add(fresasGroup);

  // Gatitos "Tú" y "Yo" sentados juntos en la banca de enfrente del jardin
  placeKittyInRoom(tableGroup, {
    who: 'tu',
    roomIndex: 0,
    x: -0.42,
    y: 0.495,
    z: 0.86,
    rotY: 0.42,
    targetHeight: 0.54
  });
  placeKittyInRoom(tableGroup, {
    who: 'yo',
    roomIndex: 0,
    x: 0.42,
    y: 0.495,
    z: 0.86,
    rotY: 0.18,
    targetHeight: 0.56
  });

  registerInspectableTarget('cupon-fresas', {
    mode: 'float-prop',
    propGroup: fresasGroup,
    distance: 1.02,
    tiltX: 0.32,
    offsetY: -0.14,
    scaleBoost: 1.08
  });

  const gardenGlow = createGlowHalo(0xff9eb5, 1.35, 0.65);
  gardenGlow.position.set(0.05, 1.14, 0.04);
  tableGroup.add(gardenGlow);

  registerCollectibleHitbox(tableGroup, {
    collectibleId: 'cupon-fresas',
    x: 0.08,
    y: 1.05,
    z: 0.04,
    w: 1.25,
    h: 0.68,
    d: 0.85
  });

  garden.add(tableGroup);

  const bush1 = createPottedPlant({
    variant: 'bushy',
    potColor: 0xa45a38,
    scale: 1.15,
    withFlowers: true
  });
  bush1.position.set(11.65, 0, -2.65);
  const bush2 = createPottedPlant({
    variant: 'monstera',
    potColor: 0x8f492c,
    scale: 1.05,
    withFlowers: true
  });
  bush2.position.set(16.95, 0, 2.35);
  const bush3 = createPottedPlant({
    variant: 'bushy',
    potColor: 0xc88d6c,
    scale: 0.95,
    withFlowers: true
  });
  bush3.position.set(11.65, 0, 2.45);
  garden.add(bush1, bush2, bush3);

  return garden;
}

function buildGardenFence(parent, start, end, fixed, axis, mat) {
  const len = Math.abs(end - start);
  const mid = (start + end) / 2;

  [0.35, 0.85].forEach((ry) => {
    const rail = axis === 'x' ? makeBox(len, 0.07, 0.06, mat) : makeBox(0.06, 0.07, len, mat);
    if (axis === 'x') rail.position.set(mid, ry, fixed);
    else rail.position.set(fixed, ry, mid);
    parent.add(rail);
  });

  const pickets = Math.max(5, Math.floor(len / 0.38));
  for (let i = 0; i <= pickets; i++) {
    const p = THREE.MathUtils.lerp(start, end, i / pickets);
    const slat = makeBox(0.08, 1.12, 0.05, mat);
    if (axis === 'x') {
      slat.position.set(p, 0.56, fixed);
    } else {
      slat.rotation.y = Math.PI / 2;
      slat.position.set(fixed, 0.56, p);
    }
    parent.add(slat);
  }
}
