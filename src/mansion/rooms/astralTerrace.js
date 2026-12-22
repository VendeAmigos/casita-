import * as THREE from 'three';
import {
  addContactShadow,
  createBeerGlass,
  createFairyLightStrand,
  createGlowHalo,
  createPaperNoteProp,
  createPottedPlant,
  cutawayElements,
  interactiveTargets,
  invisibleHitMat,
  makeBox,
  makeCyl,
  registerCollectibleHitbox,
  registerInspectableTarget
} from '../props.js';
import { placeKittyInRoom } from '../kittyCouple.js';

export function buildAstralTerrace() {
  const room = new THREE.Group();
  room.name = 'Sala_07_Terrace';
  const Y = 4.45;

  const railMat = new THREE.MeshLambertMaterial({ color: 0xf6e6db });
  const pergolaMat = new THREE.MeshLambertMaterial({ color: 0x5c301d });
  const chairWoodMat = new THREE.MeshLambertMaterial({ color: 0x8d4e2a });
  const cushionMat = new THREE.MeshLambertMaterial({ color: 0xe69775 });

  // Barandal perimetral: el tramo de Z = +3.12 se oculta al ver la casa desde afuera
  buildRailingSpan(room, 4.65, 10.45, -3.52, 'x', Y, railMat);
  buildRailingSpan(room, -3.52, 3.12, 10.45, 'z', Y, railMat);

  const frontRailingGroup = new THREE.Group();
  buildRailingSpan(frontRailingGroup, 4.65, 10.45, 3.12, 'x', Y, railMat);
  room.add(frontRailingGroup);
  cutawayElements.push(frontRailingGroup);

  const postCoords = [
    [5.05, -3.2],
    [10.15, -3.2],
    [5.05, 2.75],
    [10.15, 2.75]
  ];
  postCoords.forEach(([px, pz]) => {
    const post = makeBox(0.16, 3.35, 0.16, pergolaMat);
    post.position.set(px, Y + 1.68, pz);
    room.add(post);
  });

  [-3.2, 2.75].forEach((bz) => {
    const beam = makeBox(5.4, 0.16, 0.16, pergolaMat);
    beam.position.set(7.6, Y + 3.38, bz);
    room.add(beam);
  });

  for (let i = 0; i < 6; i++) {
    const rx = 5.1 + i * 1.0;
    const rafter = makeBox(0.1, 0.12, 6.25, pergolaMat);
    rafter.position.set(rx, Y + 3.48, -0.22);
    room.add(rafter);
  }

  const strand1 = createFairyLightStrand(
    [
      new THREE.Vector3(5.1, Y + 3.32, -3.0),
      new THREE.Vector3(7.6, Y + 3.18, -0.2),
      new THREE.Vector3(10.1, Y + 3.32, 2.6)
    ],
    0xffe082,
    8
  );
  const strand2 = createFairyLightStrand(
    [
      new THREE.Vector3(10.1, Y + 3.32, -3.0),
      new THREE.Vector3(7.6, Y + 3.18, -0.2),
      new THREE.Vector3(5.1, Y + 3.32, 2.6)
    ],
    0xffe082,
    8
  );
  room.add(strand1, strand2);

  // Las dos sillas de la terraza con "Tú" y "Yo" sentados juntos
  const chairLeft = buildLoungeChair(room, 6.42, Y, -1.08, 0.24, chairWoodMat, cushionMat);
  const chairRight = buildLoungeChair(room, 8.78, Y, -1.08, -0.24, chairWoodMat, cushionMat);

  placeKittyInRoom(chairLeft, {
    who: 'tu',
    roomIndex: 6,
    x: 0,
    y: 0.468,
    z: 0.05,
    rotY: 0.06,
    targetHeight: 0.58
  });

  placeKittyInRoom(chairRight, {
    who: 'yo',
    roomIndex: 6,
    x: 0,
    y: 0.468,
    z: 0.04,
    rotY: -0.06,
    targetHeight: 0.6
  });

  // Mesita central con las DOS CERVEZAS y el PAPEL TIPO NOTA
  const bistroTop = makeCyl(0.56, 0.53, 0.06, chairWoodMat, 18);
  bistroTop.position.set(7.6, Y + 0.56, -0.72);
  const bistroPedestal = makeCyl(0.12, 0.28, 0.54, chairWoodMat, 12);
  bistroPedestal.position.set(7.6, Y + 0.27, -0.72);
  addContactShadow(room, 7.6, Y, -0.72, 1.25, 1.25, 0.75);
  room.add(bistroTop, bistroPedestal);

  const lanternGlass = makeCyl(
    0.09,
    0.078,
    0.2,
    new THREE.MeshBasicMaterial({ color: 0xffe4a3 }),
    8
  );
  lanternGlass.position.set(7.6, Y + 0.69, -1.02);
  const lanternHalo = createGlowHalo(0xffa95c, 1.5, 0.72);
  lanternHalo.position.copy(lanternGlass.position);
  room.add(lanternGlass, lanternHalo);

  // DOS CERVEZAS frias con espuma
  const beerHer = createBeerGlass({ scale: 1.06 });
  beerHer.position.set(7.28, Y + 0.59, -0.72);
  beerHer.rotation.y = Math.PI * 0.85;

  const beerHim = createBeerGlass({ scale: 1.06 });
  beerHim.position.set(7.92, Y + 0.59, -0.72);
  beerHim.rotation.y = 0.15;
  room.add(beerHer, beerHim);

  // PAPEL TIPO NOTA sobre la mesa entre las dos cervezas
  const paperNote = createPaperNoteProp({ scale: 1.04 });
  paperNote.position.set(7.6, Y + 0.592, -0.52);
  paperNote.rotation.y = -0.1;
  room.add(paperNote);

  registerInspectableTarget('nota-terraza', {
    mode: 'float-prop',
    propGroup: paperNote,
    distance: 0.72,
    tiltX: 1.1,
    offsetY: -0.01,
    scaleBoost: 1.38
  });

  const noteHalo = createGlowHalo(0xffe099, 0.95, 0.68);
  noteHalo.position.set(7.6, Y + 0.74, -0.52);
  room.add(noteHalo);

  registerCollectibleHitbox(room, {
    collectibleId: 'nota-terraza',
    x: 7.6,
    y: Y + 0.72,
    z: -0.62,
    w: 1.02,
    h: 0.55,
    d: 0.82
  });

  // Telescopio / Mirador interactivo en la terraza para darle clic y ver toda la casa desde afuera
  const mirador = buildTerraceMirador();
  mirador.position.set(9.72, Y, -0.15);
  mirador.rotation.y = -0.55;
  room.add(mirador);

  const palm1 = createPottedPlant({
    variant: 'tall',
    potColor: 0x9e5131,
    scale: 1.15,
    withFlowers: true
  });
  palm1.position.set(9.85, Y, -2.75);
  const palm2 = createPottedPlant({
    variant: 'monstera',
    potColor: 0x2a332d,
    scale: 1.0,
    withFlowers: true
  });
  palm2.position.set(5.3, Y, 2.35);
  room.add(palm1, palm2);

  return room;
}

/**
 * Telescopio / Mirador de bronce en la esquina de la terraza para hacer clic y ver toda la casa desde afuera.
 */
function buildTerraceMirador() {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshLambertMaterial({ color: 0x4b2a19 });
  const brassMat = new THREE.MeshBasicMaterial({ color: 0xe6b85c });

  [-0.18, 0.18].forEach((tx, idx) => {
    const leg = makeCyl(0.018, 0.014, 1.08, woodMat, 7);
    leg.position.set(tx * 0.7, 0.52, idx === 0 ? 0.12 : -0.12);
    leg.rotation.z = -tx * 0.35;
    group.add(leg);
  });
  const leg3 = makeCyl(0.018, 0.014, 1.08, woodMat, 7);
  leg3.position.set(0, 0.52, 0.18);
  leg3.rotation.x = -0.18;
  group.add(leg3);

  const mount = makeCyl(0.04, 0.045, 0.1, brassMat, 8);
  mount.position.y = 1.05;
  const tube = makeCyl(0.055, 0.036, 0.56, brassMat, 12);
  tube.rotation.z = Math.PI / 2 - 0.18;
  tube.position.set(0.04, 1.14, 0);
  group.add(mount, tube);

  const glow = createGlowHalo(0xffd166, 1.15, 0.65);
  glow.position.set(0.04, 1.14, 0);
  group.add(glow);

  const hit = makeBox(0.85, 1.45, 0.85, invisibleHitMat);
  hit.position.set(0, 0.75, 0);
  hit.userData = {
    interactType: 'exterior-view',
    ownerRoomId: 'sala-07',
    label: 'Ver toda la casa desde afuera'
  };
  group.add(hit);
  interactiveTargets.push(hit);

  return group;
}

function buildRailingSpan(parent, start, end, fixedCoord, axis, baseY, mat) {
  const len = Math.abs(end - start);
  const mid = (start + end) / 2;
  const railH = 0.98;

  const topRail =
    axis === 'x' ? makeBox(len, 0.08, 0.1, mat) : makeBox(0.1, 0.08, len, mat);
  if (axis === 'x') {
    topRail.position.set(mid, baseY + railH, fixedCoord);
  } else {
    topRail.position.set(fixedCoord, baseY + railH, mid);
  }
  parent.add(topRail);

  const count = Math.max(4, Math.floor(len / 0.52));
  for (let i = 0; i <= count; i++) {
    const pos = THREE.MathUtils.lerp(start, end, i / count);
    const baluster = makeBox(0.06, railH, 0.06, mat);
    if (axis === 'x') {
      baluster.position.set(pos, baseY + railH / 2, fixedCoord);
    } else {
      baluster.position.set(fixedCoord, baseY + railH / 2, pos);
    }
    parent.add(baluster);
  }
}

function buildLoungeChair(parent, x, y, z, rotY, woodMat, cushMat) {
  const chair = new THREE.Group();
  chair.position.set(x, y, z);
  chair.rotation.y = rotY;
  addContactShadow(parent, x, y, z, 1.35, 1.35, 0.72);

  const frame = makeBox(0.95, 0.28, 1.02, woodMat);
  frame.position.y = 0.22;
  const seat = makeBox(0.86, 0.14, 0.92, cushMat);
  seat.position.y = 0.4;
  const back = makeBox(0.86, 0.58, 0.16, cushMat);
  back.position.set(0, 0.7, -0.38);
  back.rotation.x = -0.16;

  [-0.44, 0.44].forEach((ax) => {
    const arm = makeBox(0.08, 0.06, 0.88, woodMat);
    arm.position.set(ax, 0.56, -0.02);
    const armPost = makeBox(0.07, 0.26, 0.07, woodMat);
    armPost.position.set(ax, 0.42, 0.36);
    chair.add(arm, armPost);
  });

  chair.add(frame, seat, back);
  parent.add(chair);
  return chair;
}
