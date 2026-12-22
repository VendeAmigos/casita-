import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ROOMS } from './mansion/roomRegistry.js';
import { COLLECTIBLES, getCollectibleById } from './mansion/interactiveData.js';
import {
  cutawayElements,
  inspectableSceneItems,
  interactiveTargets
} from './mansion/props.js';
import { buildMansionStructure } from './mansion/structure.js';
import { buildGardenArea } from './mansion/rooms/gardenArea.js';
import { buildCrimsonDining } from './mansion/rooms/crimsonDining.js';
import { buildOniGallery } from './mansion/rooms/oniGallery.js';
import { buildLivingRoom } from './mansion/rooms/livingRoom.js';
import { buildVinylStudio, vinylTurntableRefs } from './mansion/rooms/vinylStudio.js';
import {
  bedroomRedMoodRefs,
  buildAtticLounge,
  setBedroomPassionRedMode
} from './mansion/rooms/atticLounge.js';
import { buildAstralTerrace } from './mansion/rooms/astralTerrace.js';
import { animateAllKitties, updateKittiesVisibility } from './mansion/kittyCouple.js';

// Desactivar el menu contextual de clic derecho del navegador
window.addEventListener('contextmenu', (event) => {
  event.preventDefault();
});

// Fallback para <dialog closedby="any">
if (typeof HTMLDialogElement !== 'undefined' && !('closedBy' in HTMLDialogElement.prototype)) {
  for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) dialog.close();
    });
  }
}

// Deteccion de dispositivo de gama baja
const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
const lowCores = (navigator.hardwareConcurrency || 4) <= 4;
const defaultQuality = isCoarsePointer && lowCores ? 'low' : 'balanced';

const stage = document.getElementById('canvas-stage');
const renderer = new THREE.WebGLRenderer({
  antialias: defaultQuality !== 'low',
  powerPreference: 'high-performance',
  stencil: false
});
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.shadowMap.enabled = false;
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x150c17);
scene.fog = new THREE.FogExp2(0x150c17, 0.018);

const BASE_DESKTOP_FOV = 58;
function getResponsiveInteriorFov() {
  const aspect = window.innerWidth / Math.max(1, window.innerHeight);
  if (aspect >= 1.15) return BASE_DESKTOP_FOV;
  // En pantallas verticales (celular portrait), abrir suavemente el FOV vertical para no recortar los lados
  return THREE.MathUtils.clamp(BASE_DESKTOP_FOV + (1.15 - aspect) * 25, 58, 76);
}

const camera = new THREE.PerspectiveCamera(
  getResponsiveInteriorFov(),
  window.innerWidth / Math.max(1, window.innerHeight),
  0.12,
  155
);

// Luz frontal suave dedicada cuando un objeto 3D se acerca a la camara
const inspectLight = new THREE.PointLight(0xffe9cf, 5.5, 4.2, 1.2);
inspectLight.visible = false;
scene.add(inspectLight);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;

function configureInteriorControls() {
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.rotateSpeed = -0.52;
  controls.minDistance = 0.08;
  controls.maxDistance = 0.08;
  controls.minAzimuthAngle = -Infinity;
  controls.maxAzimuthAngle = Infinity;
  controls.minPolarAngle = Math.PI * 0.2;
  controls.maxPolarAngle = Math.PI * 0.8;
  controls.mouseButtons = {
    LEFT: THREE.MOUSE.ROTATE,
    MIDDLE: THREE.MOUSE.ROTATE,
    RIGHT: THREE.MOUSE.ROTATE
  };
}
configureInteriorControls();

let isExteriorHouseView = false;
let targetFov = getResponsiveInteriorFov();
let activeCloseUp = null;

renderer.domElement.addEventListener(
  'wheel',
  (e) => {
    if (isExteriorHouseView || activeCloseUp) return;
    e.preventDefault();
    targetFov = THREE.MathUtils.clamp(targetFov + e.deltaY * 0.025, 36, 80);
  },
  { passive: false }
);

// Pinch-to-zoom con dos dedos dentro de las salas en celulares/tablets
let pinchStartDist = 0;
let pinchStartFov = targetFov;

renderer.domElement.addEventListener(
  'touchstart',
  (e) => {
    if (e.touches.length === 2 && !isExteriorHouseView && !activeCloseUp) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchStartDist = Math.hypot(dx, dy);
      pinchStartFov = targetFov;
      controls.enabled = false;
    }
  },
  { passive: true }
);

renderer.domElement.addEventListener(
  'touchmove',
  (e) => {
    if (
      e.touches.length === 2 &&
      pinchStartDist > 10 &&
      !isExteriorHouseView &&
      !activeCloseUp
    ) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.max(12, Math.hypot(dx, dy));
      const scale = pinchStartDist / dist;
      targetFov = THREE.MathUtils.clamp(pinchStartFov * scale, 40, 82);
    }
  },
  { passive: true }
);

renderer.domElement.addEventListener(
  'touchend',
  (e) => {
    if (pinchStartDist > 0 && e.touches.length < 2) {
      pinchStartDist = 0;
      if (!activeCloseUp) {
        controls.enabled = true;
      }
    }
  },
  { passive: true }
);

// Iluminacion calibrada a Three.js r170
const hemiLight = new THREE.HemisphereLight(0xffd7ba, 0x351c2e, 2.25);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xffcfa8, 1.35);
dirLight.position.set(7, 15, 17);
scene.add(dirLight);

const roomLights = {
  garden: new THREE.PointLight(0xffa95e, 16.0, 12.0, 1.35),
  dining: new THREE.PointLight(0xff2e4c, 16.5, 11.5, 1.35),
  gallery: new THREE.PointLight(0xffa057, 15.0, 11.0, 1.35),
  living: new THREE.PointLight(0xff893b, 18.0, 11.5, 1.35),
  vinyl: new THREE.PointLight(0xff9248, 16.5, 11.5, 1.35),
  bedroom: new THREE.PointLight(0xffa76c, 16.5, 11.5, 1.35),
  terrace: new THREE.PointLight(0xffb478, 15.5, 12.0, 1.35)
};
roomLights.garden.position.set(14.3, 2.8, 0.2);
roomLights.dining.position.set(6.8, 3.2, -0.4);
roomLights.gallery.position.set(0.1, 3.1, -0.4);
roomLights.living.position.set(-6.6, 3.0, -0.5);
roomLights.vinyl.position.set(-6.3, 7.3, -0.8);
roomLights.bedroom.position.set(0.75, 7.3, -0.6);
roomLights.terrace.position.set(7.6, 7.1, -0.4);
Object.values(roomLights).forEach((l) => scene.add(l));

// Construccion de estructura y salas
buildMansionStructure(scene);

const roomsRoot = new THREE.Group();
roomsRoot.add(
  buildGardenArea(), // Sala 01
  buildCrimsonDining(), // Sala 02
  buildOniGallery(), // Sala 03
  buildLivingRoom(), // Sala 04
  buildVinylStudio(), // Sala 05
  buildAtticLounge(), // Sala 06
  buildAstralTerrace() // Sala 07 (Terraza Final)
);
scene.add(roomsRoot);

function resolveOwnerRoomId(hitMesh) {
  const d = hitMesh.userData;
  if (d.ownerRoomId) return d.ownerRoomId;
  if (d.interactType === 'door') {
    const destIdx = ROOMS.findIndex((r) => r.id === d.targetRoomId);
    return destIdx > 0 ? ROOMS[destIdx - 1].id : 'sala-01';
  }
  if (d.interactType === 'collectible') {
    const c = getCollectibleById(d.itemId);
    return c ? `sala-${c.roomNumber}` : null;
  }
  if (d.interactType === 'couple' || d.interactType === 'exterior-view') {
    return 'sala-07';
  }
  return null;
}

interactiveTargets.forEach((hit) => {
  hit.userData.ownerRoomId = resolveOwnerRoomId(hit);
});

// Estrellas visibles en el cielo nocturno
const starCount = 160;
const starPositions = new Float32Array(starCount * 3);
for (let i = 0; i < starCount; i++) {
  starPositions[i * 3] = (Math.random() - 0.35) * 62;
  starPositions[i * 3 + 1] = 3 + Math.random() * 21;
  starPositions[i * 3 + 2] = (Math.random() - 0.5) * 42;
}
const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
const starMat = new THREE.PointsMaterial({
  color: 0xffd7ad,
  size: 0.15,
  transparent: true,
  opacity: 0.78
});
const starField = new THREE.Points(starGeo, starMat);
scene.add(starField);

// --- Audio: Neil Young - Harvest Moon (salta los 8s de intro del video y se puede pausar cuando quiera) ---
const SONG_START_OFFSET = 8;
const harvestAudio = new Audio('/media/harvest-moon.mp3');
harvestAudio.loop = false;
harvestAudio.preload = 'auto';
harvestAudio.volume = 0.82;
let isHarvestPlaying = false;
let userPausedMusic = false;
let waitingForInitialGesture = false;
let initialOffsetApplied = false;

function ensureAudioStartOffset() {
  if (initialOffsetApplied) return;
  if (harvestAudio.readyState >= 1) {
    try {
      if (harvestAudio.currentTime < SONG_START_OFFSET) {
        harvestAudio.currentTime = SONG_START_OFFSET;
      }
      initialOffsetApplied = true;
    } catch {
      // Esperar a que carguen los metadatos
    }
  }
}

harvestAudio.addEventListener('loadedmetadata', ensureAudioStartOffset);
harvestAudio.addEventListener('canplay', ensureAudioStartOffset);
harvestAudio.addEventListener('ended', () => {
  try {
    harvestAudio.currentTime = SONG_START_OFFSET;
  } catch {
    // Ignorar
  }
  if (!userPausedMusic) {
    harvestAudio.play().catch(() => {});
  }
});

const btnMusic = document.getElementById('btn-music');
const musicLabel = document.getElementById('music-label');

function refreshMusicUI() {
  isHarvestPlaying = !harvestAudio.paused;
  btnMusic.hidden = false;
  btnMusic.setAttribute('aria-pressed', String(isHarvestPlaying));
  musicLabel.textContent = isHarvestPlaying ? '♪ Pausar música' : '♪ Reproducir música';
  if (vinylTurntableRefs.ledMat) {
    vinylTurntableRefs.ledMat.color.setHex(isHarvestPlaying ? 0x38ef7d : 0xff9f43);
  }
}

harvestAudio.addEventListener('play', () => {
  ensureAudioStartOffset();
  refreshMusicUI();
});
harvestAudio.addEventListener('pause', refreshMusicUI);

function removeInitialGestureListeners() {
  if (!waitingForInitialGesture) return;
  waitingForInitialGesture = false;
  window.removeEventListener('pointerdown', handleFirstUserGesture, true);
  window.removeEventListener('touchstart', handleFirstUserGesture, true);
  window.removeEventListener('keydown', handleFirstUserGesture, true);
}

function handleFirstUserGesture(e) {
  if (userPausedMusic) {
    removeInitialGestureListeners();
    return;
  }
  if (btnMusic && e && e.target && btnMusic.contains(e.target)) {
    removeInitialGestureListeners();
    return;
  }
  ensureAudioStartOffset();
  harvestAudio
    .play()
    .then(() => {
      ensureAudioStartOffset();
      removeInitialGestureListeners();
      refreshMusicUI();
    })
    .catch(() => {
      // Seguir esperando un gesto valido si el navegador aun no lo permitio
    });
}

function startMusicOnPageLoad() {
  ensureAudioStartOffset();
  harvestAudio
    .play()
    .then(() => {
      ensureAudioStartOffset();
      refreshMusicUI();
    })
    .catch(() => {
      refreshMusicUI();
      waitingForInitialGesture = true;
      window.addEventListener('pointerdown', handleFirstUserGesture, true);
      window.addEventListener('touchstart', handleFirstUserGesture, true);
      window.addEventListener('keydown', handleFirstUserGesture, true);
    });
}

function playHarvestMoon() {
  userPausedMusic = false;
  removeInitialGestureListeners();
  ensureAudioStartOffset();
  if (!harvestAudio.paused) {
    refreshMusicUI();
    return;
  }
  harvestAudio
    .play()
    .then(() => {
      ensureAudioStartOffset();
      refreshMusicUI();
    })
    .catch(() => {
      refreshMusicUI();
    });
}

function toggleHarvestMoon() {
  removeInitialGestureListeners();
  if (harvestAudio.paused) {
    playHarvestMoon();
  } else {
    userPausedMusic = true;
    harvestAudio.pause();
    refreshMusicUI();
  }
}

btnMusic.addEventListener('click', () => {
  toggleHarvestMoon();
});

startMusicOnPageLoad();

// --- Lucecitas rojas de la Sala 06 ---
function activatePassionRedLights() {
  setBedroomPassionRedMode(true);
  roomLights.bedroom.color.setHex(0xff1038);
  roomLights.bedroom.intensity = 22.5;
}

// --- Referencias UI principales ---
const roomStrip = document.getElementById('room-strip');
const roomCard = document.getElementById('room-card');
const roomProgressStamp = document.getElementById('room-progress-stamp');
const activeRoomHeading = document.getElementById('active-room-heading');
const activeRoomLabel = document.getElementById('active-room-label');
const roomCardFloor = document.getElementById('room-card-floor');
const roomCardTitle = document.getElementById('room-card-title');
const roomCardDesc = document.getElementById('room-card-desc');
const btnPrevRoom = document.getElementById('btn-prev-room');
const btnNextRoom = document.getElementById('btn-next-room');
const btnToggleRoomCard = document.getElementById('btn-toggle-room-card');
const btnHouseView = document.getElementById('btn-house-view');
const houseViewLabel = document.getElementById('house-view-label');
const roomTransition = document.getElementById('room-transition');
const hoverHint = document.getElementById('hover-hint');

// Panel de Acercamiento 3D + Notita Extra
const closeupPanel = document.getElementById('closeup-panel');
const closeupSheet = document.getElementById('closeup-sheet');
const closeupTag = document.getElementById('closeup-tag');
const closeupSpinHint = document.getElementById('closeup-spin-hint');
const closeupLetterBadge = document.getElementById('closeup-letter-badge');
const closeupTitle = document.getElementById('closeup-title');
const closeupCaption = document.getElementById('closeup-caption');
const closeupActions = document.getElementById('closeup-actions');
const closeupExtraWrap = document.getElementById('closeup-extra-wrap');
const closeupExtraText = document.getElementById('closeup-extra-text');
const btnCloseCloseup = document.getElementById('btn-close-closeup');

let currentRoomIndex = 0;
let maxUnlockedIndex = 0;
let isTransitioning = false;
const roomButtons = [];

if (btnToggleRoomCard) {
  btnToggleRoomCard.addEventListener('click', () => {
    const collapsed = roomCard.classList.toggle('is-collapsed');
    btnToggleRoomCard.setAttribute('aria-expanded', String(!collapsed));
    btnToggleRoomCard.textContent = collapsed ? '+' : '−';
  });
}

ROOMS.forEach((room, idx) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'pill-btn room-btn';
  btn.addEventListener('click', () => {
    if (idx <= maxUnlockedIndex) {
      enterRoomByIndex(idx);
    }
  });
  roomStrip.appendChild(btn);
  roomButtons.push(btn);
});

function refreshActiveLights() {
  if (isExteriorHouseView) {
    Object.values(roomLights).forEach((light) => {
      light.visible = true;
    });
    return;
  }

  const activeLightMap = {
    0: ['garden', 'dining'],
    1: ['dining', 'garden', 'gallery'],
    2: ['gallery', 'dining', 'living'],
    3: ['living', 'gallery'],
    4: ['vinyl', 'bedroom'],
    5: ['bedroom', 'vinyl', 'terrace'],
    6: ['terrace', 'bedroom']
  };
  const keepOn = new Set(
    currentQuality === 'low'
      ? [activeLightMap[currentRoomIndex][0]]
      : activeLightMap[currentRoomIndex]
  );
  Object.entries(roomLights).forEach(([key, light]) => {
    light.visible = keepOn.has(key);
  });
}

function refreshRoomStripUI() {
  updateKittiesVisibility(currentRoomIndex, isExteriorHouseView);
  const terraceUnlocked = maxUnlockedIndex >= ROOMS.length - 1;
  btnHouseView.hidden = !terraceUnlocked;
  houseViewLabel.textContent = isExteriorHouseView
    ? '[Volver a la Terraza]'
    : '[Ver Casa Completa]';

  if (btnToggleRoomCard) {
  btnToggleRoomCard.addEventListener('click', () => {
    const collapsed = roomCard.classList.toggle('is-collapsed');
    btnToggleRoomCard.setAttribute('aria-expanded', String(!collapsed));
    btnToggleRoomCard.textContent = collapsed ? '+' : '−';
  });
}

ROOMS.forEach((room, idx) => {
    const btn = roomButtons[idx];
    const unlocked = idx <= maxUnlockedIndex;
    const active = !isExteriorHouseView && idx === currentRoomIndex;
    btn.disabled = !unlocked;
    btn.classList.toggle('is-selected', active);
    btn.textContent = unlocked ? `[${room.num}] ${room.name}` : `[${room.num}] BLOQUEADA`;
    if (active) {
      btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  });

  if (isExteriorHouseView) {
    roomProgressStamp.textContent = 'CASA';
    activeRoomHeading.textContent = 'Vista Exterior Completa';
    activeRoomLabel.textContent =
      'Arrastra para orbitar // Rueda para acercar // Clic izquierdo en objetos o salas';
    roomCardFloor.textContent = 'VISTA DESDE AFUERA // SIN PARED';
    roomCardTitle.textContent = 'Nuestra Casa Completa';
    roomCardDesc.textContent =
      'Todas las salas iluminadas al mismo tiempo. Puedes girar la vista, acercarte o tocar cualquier sala abajo para volver a entrar.';
    btnPrevRoom.disabled = false;
    btnPrevRoom.textContent = '<- Volver a la Terraza';
    btnNextRoom.disabled = false;
    btnNextRoom.textContent = 'Ir al Jardín (01)';
    refreshActiveLights();
    return;
  }

  btnPrevRoom.textContent = '<- Anterior';
  activeRoomLabel.textContent = isCoarsePointer
    ? 'Desliza para girar 360 // Toca los detalles especiales'
    : 'Arrastra para voltear 360 // Clic izquierdo para interactuar';

  const room = ROOMS[currentRoomIndex];
  roomProgressStamp.textContent = `${room.num}/07`;
  activeRoomHeading.textContent = room.name;
  roomCardFloor.textContent = room.floor;
  roomCardTitle.textContent = `${room.num}. ${room.name}`;
  roomCardDesc.textContent = room.desc;

  btnPrevRoom.disabled = currentRoomIndex === 0;
  if (currentRoomIndex >= ROOMS.length - 1) {
    btnNextRoom.disabled = false;
    btnNextRoom.textContent = 'Ver casa desde afuera ->';
  } else {
    btnNextRoom.disabled = false;
    const nextRoom = ROOMS[currentRoomIndex + 1];
    btnNextRoom.textContent = `Ir a ${nextRoom.name} ->`;
  }

  refreshActiveLights();
}

function setCutawayWallsHidden(hidden) {
  cutawayElements.forEach((el) => {
    el.visible = !hidden;
  });
}

// --- Sistema de Acercamiento a la Camara (3D Close-Up) + Notita Extra ---
const _camRight = new THREE.Vector3();
const _camUp = new THREE.Vector3();
const _camBack = new THREE.Vector3();
const _camForward = new THREE.Vector3();
const _targetPos = new THREE.Vector3();
const _targetQuat = new THREE.Quaternion();
const _localRotQuat = new THREE.Quaternion();
const _targetScale = new THREE.Vector3();
const _homeWorldPos = new THREE.Vector3();
const _homeWorldQuat = new THREE.Quaternion();
const _homeWorldScale = new THREE.Vector3();

function finishCloseUpImmediate() {
  if (!activeCloseUp) return;

  if (activeCloseUp.mode === 'float-prop') {
    const { propGroup, homeParent, homeLocalPos, homeLocalQuat, homeLocalScale } = activeCloseUp;
    homeParent.add(propGroup);
    propGroup.position.copy(homeLocalPos);
    propGroup.quaternion.copy(homeLocalQuat);
    propGroup.scale.copy(homeLocalScale);
  } else if (activeCloseUp.mode === 'camera-zoom') {
    camera.position.copy(activeCloseUp.savedCamPos);
    controls.target.copy(activeCloseUp.savedControlsTarget);
    camera.fov = activeCloseUp.savedFov;
    targetFov = activeCloseUp.savedFov;
    camera.updateProjectionMatrix();
  }

  inspectLight.visible = false;
  activeCloseUp = null;
  controls.enabled = true;
  closeupPanel.hidden = true;
  roomCard.hidden = false;
}

function closeCloseUpInspector(instant = false) {
  if (!activeCloseUp) {
    closeupPanel.hidden = true;
    roomCard.hidden = false;
    return;
  }
  if (instant || activeCloseUp.mode === 'card-only') {
    finishCloseUpImmediate();
    return;
  }

  closeupPanel.hidden = true;
  roomCard.hidden = false;
  activeCloseUp.closing = true;
}

btnCloseCloseup.addEventListener('click', () => {
  closeCloseUpInspector(false);
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !closeupPanel.hidden) {
    closeCloseUpInspector(false);
  }
});

function positionCameraInsideRoom(room) {
  finishCloseUpImmediate();
  isExteriorHouseView = false;
  setCutawayWallsHidden(false);
  scene.fog.density = 0.018;
  configureInteriorControls();

  const eye = new THREE.Vector3(room.eyePos.x, room.eyePos.y, room.eyePos.z);
  const look = new THREE.Vector3(room.initialLook.x, room.initialLook.y, room.initialLook.z);
  const dir = look.clone().sub(eye).normalize();

  const baseFov = getResponsiveInteriorFov();
  controls.target.copy(eye);
  camera.position.copy(eye).addScaledVector(dir, -0.08);
  targetFov = baseFov;
  camera.fov = baseFov;
  camera.updateProjectionMatrix();
  controls.update();
}

function computeExteriorCameraFraming() {
  const aspect = window.innerWidth / Math.max(1, window.innerHeight);
  const extFov = aspect < 1 ? 58 : 50;
  const halfVertRad = THREE.MathUtils.degToRad(extFov * 0.5);
  const tanHalfVert = Math.tan(halfVertRad);

  // Ancho total de la casa + jardin (~29.5m) y alto (~12m) para que quepa completa en celular vertical u horizontal
  const houseSpanW = 30.2;
  const houseSpanH = 13.5;
  const distForWidth = (houseSpanW * 0.5) / Math.max(0.18, tanHalfVert * aspect);
  const distForHeight = (houseSpanH * 0.5) / tanHalfVert;
  const dist = THREE.MathUtils.clamp(Math.max(22.8, distForWidth, distForHeight), 22.8, 62);

  // En celular vertical elevamos ligeramente el punto de enfoque para que la tarjeta inferior no tape la planta baja
  const targetY = aspect < 0.85 ? 3.45 : 4.15;
  return { extFov, dist, targetY };
}

function applyExteriorHouseCamera() {
  finishCloseUpImmediate();
  isExteriorHouseView = true;
  setCutawayWallsHidden(true);

  const { extFov, dist, targetY } = computeExteriorCameraFraming();
  scene.fog.density = dist > 32 ? 0.0032 : 0.0055;

  targetFov = extFov;
  camera.fov = extFov;
  camera.updateProjectionMatrix();

  controls.enableZoom = true;
  controls.enablePan = true;
  controls.rotateSpeed = 0.65;
  controls.zoomSpeed = 0.95;
  controls.minDistance = 8.5;
  controls.maxDistance = Math.max(36, dist + 14);
  controls.minAzimuthAngle = -Math.PI * 0.43;
  controls.maxAzimuthAngle = Math.PI * 0.43;
  controls.minPolarAngle = Math.PI * 0.23;
  controls.maxPolarAngle = Math.PI * 0.56;
  controls.mouseButtons = {
    LEFT: THREE.MOUSE.ROTATE,
    MIDDLE: THREE.MOUSE.DOLLY,
    RIGHT: THREE.MOUSE.PAN
  };

  controls.target.set(3.55, targetY, -0.45);
  camera.position.set(3.55, targetY + 1.5, dist);
  controls.update();
}

function enterExteriorHouseView() {
  if (isTransitioning || maxUnlockedIndex < ROOMS.length - 1) return;
  if (isExteriorHouseView) return;

  finishCloseUpImmediate();
  hoverHint.hidden = true;
  isTransitioning = true;
  roomTransition.classList.add('is-fading');
  window.setTimeout(() => {
    applyExteriorHouseCamera();
    refreshRoomStripUI();
    roomTransition.classList.remove('is-fading');
    window.setTimeout(() => {
      isTransitioning = false;
    }, 220);
  }, 220);
}

function enterRoomByIndex(nextIdx, instant = false) {
  if (nextIdx < 0 || nextIdx >= ROOMS.length || isTransitioning) return;
  if (nextIdx > maxUnlockedIndex + 1) return;

  if (nextIdx > maxUnlockedIndex) {
    maxUnlockedIndex = nextIdx;
  }

  finishCloseUpImmediate();
  hoverHint.hidden = true;

  if (instant) {
    currentRoomIndex = nextIdx;
    positionCameraInsideRoom(ROOMS[currentRoomIndex]);
    refreshRoomStripUI();
    return;
  }

  isTransitioning = true;
  roomTransition.classList.add('is-fading');
  window.setTimeout(() => {
    currentRoomIndex = nextIdx;
    positionCameraInsideRoom(ROOMS[currentRoomIndex]);
    refreshRoomStripUI();
    roomTransition.classList.remove('is-fading');
    window.setTimeout(() => {
      isTransitioning = false;
    }, 220);
  }, 220);
}

btnPrevRoom.addEventListener('click', () => {
  if (isExteriorHouseView) {
    enterRoomByIndex(ROOMS.length - 1);
    return;
  }
  if (currentRoomIndex > 0) {
    enterRoomByIndex(currentRoomIndex - 1);
  }
});

btnNextRoom.addEventListener('click', () => {
  if (isExteriorHouseView) {
    enterRoomByIndex(0);
    return;
  }
  if (currentRoomIndex < ROOMS.length - 1) {
    enterRoomByIndex(currentRoomIndex + 1);
  } else {
    enterExteriorHouseView();
  }
});

btnHouseView.addEventListener('click', () => {
  if (isExteriorHouseView) {
    enterRoomByIndex(ROOMS.length - 1);
  } else {
    enterExteriorHouseView();
  }
});

// --- Coleccionables, Acercamiento 3D y Notita Extra ---
const archiveDialog = document.getElementById('archive-dialog');
const archiveGrid = document.getElementById('archive-grid');
const btnCollectibles = document.getElementById('btn-collectibles');
const collectiblesCounter = document.getElementById('collectibles-counter');

const STORAGE_KEY_COLLECTIBLES = 'nuestra_casa_collectibles_v3';
const unlockedCollectibles = new Set();
try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY_COLLECTIBLES) || '[]');
  if (Array.isArray(saved)) {
    saved.forEach((id) => {
      if (getCollectibleById(id)) unlockedCollectibles.add(id);
    });
  }
} catch {
  // Sin storage
}

function updateCollectiblesUI() {
  collectiblesCounter.textContent = `Cupones y Notas: ${unlockedCollectibles.size}/${COLLECTIBLES.length}`;
}
updateCollectiblesUI();

function start3DCloseUpForCollectible(col) {
  finishCloseUpImmediate();

  const cfg = inspectableSceneItems.get(col.id);
  const inMatchingRoom = !isExteriorHouseView && ROOMS[currentRoomIndex].num === col.roomNumber;

  if (cfg && cfg.mode === 'float-prop' && (inMatchingRoom || isExteriorHouseView)) {
    const { propGroup } = cfg;
    const homeParent = propGroup.parent;
    const homeLocalPos = propGroup.position.clone();
    const homeLocalQuat = propGroup.quaternion.clone();
    const homeLocalScale = propGroup.scale.clone();

    propGroup.updateWorldMatrix(true, false);
    const startWorldPos = new THREE.Vector3();
    const startWorldQuat = new THREE.Quaternion();
    const startWorldScale = new THREE.Vector3();
    propGroup.matrixWorld.decompose(startWorldPos, startWorldQuat, startWorldScale);

    // Si estamos dentro de la sala, girar suavemente la camara primero hacia el objeto para encuadrar bonito
    if (inMatchingRoom) {
      const eye = controls.target.clone();
      const lookDir = startWorldPos.clone().sub(eye);
      lookDir.y *= 0.45;
      if (lookDir.lengthSq() > 0.001) {
        lookDir.normalize();
        camera.position.copy(eye).addScaledVector(lookDir, -0.08);
        controls.update();
      }
    }

    scene.add(propGroup);
    propGroup.position.copy(startWorldPos);
    propGroup.quaternion.copy(startWorldQuat);
    propGroup.scale.copy(startWorldScale);

    controls.enabled = false;
    inspectLight.visible = true;

    activeCloseUp = {
      id: col.id,
      mode: 'float-prop',
      cfg,
      propGroup,
      homeParent,
      homeLocalPos,
      homeLocalQuat,
      homeLocalScale,
      baseWorldScale: startWorldScale.clone(),
      spinY: 0,
      spinX: 0,
      closing: false
    };
    return;
  }

  if (cfg && cfg.mode === 'camera-zoom' && inMatchingRoom) {
    const savedCamPos = camera.position.clone();
    const savedControlsTarget = controls.target.clone();
    const forward = new THREE.Vector3();
    camera.getWorldDirection(forward);
    const savedLookPoint = savedCamPos.clone().addScaledVector(forward, 2.5);

    controls.enabled = false;
    activeCloseUp = {
      id: col.id,
      mode: 'camera-zoom',
      cfg,
      savedCamPos,
      savedControlsTarget,
      savedLookPoint,
      currentLookPoint: savedLookPoint.clone(),
      savedFov: camera.fov,
      closing: false
    };
    return;
  }

  activeCloseUp = {
    id: col.id,
    mode: 'card-only',
    closing: false
  };
}

function openCollectibleInspector(collectibleId, { fromSceneClick = false } = {}) {
  const col = getCollectibleById(collectibleId);
  if (!col) return;

  if (!unlockedCollectibles.has(col.id)) {
    unlockedCollectibles.add(col.id);
    updateCollectiblesUI();
    try {
      localStorage.setItem(STORAGE_KEY_COLLECTIBLES, JSON.stringify([...unlockedCollectibles]));
    } catch {
      // Sin storage
    }
  }

  if (col.triggersRedLights) {
    activatePassionRedLights();
  }
  if (col.hasAudioControls && fromSceneClick) {
    playHarvestMoon();
  }

  start3DCloseUpForCollectible(col);

  // Poblar la tarjeta principal + la notita extra pegada debajo
  closeupSheet.classList.toggle('paper-sheet--passion', Boolean(col.triggersRedLights));
  closeupTag.textContent = `${col.code} // SALA ${col.roomNumber}`;
  closeupTitle.textContent = col.title;
  closeupSpinHint.textContent = isCoarsePointer
    ? 'Desliza el objeto arriba para girarlo'
    : 'Arrastra para girar de cerca';
  closeupSpinHint.hidden = !(activeCloseUp && activeCloseUp.mode === 'float-prop');

  if (col.isLetterSheet) {
    closeupLetterBadge.hidden = !col.letterBadge;
    closeupLetterBadge.textContent = col.letterBadge || '';
    closeupCaption.classList.add('paper-caption--letter');
  } else {
    closeupLetterBadge.hidden = true;
    closeupCaption.classList.remove('paper-caption--letter');
  }
  closeupCaption.textContent = col.caption;

  if (col.extraNote) {
    closeupExtraWrap.hidden = false;
    closeupExtraWrap.classList.toggle(
      'extra-note-slip--rose',
      Boolean(col.triggersRedLights || col.id === 'carta-flores')
    );
    closeupExtraText.textContent = col.extraNote;
  } else {
    closeupExtraWrap.hidden = true;
  }

  closeupActions.innerHTML = '';
  if (col.hasAudioControls) {
    const audioBtn = document.createElement('button');
    audioBtn.type = 'button';
    audioBtn.className = 'paper-nav-btn paper-nav-btn--primary';
    const syncText = () => {
      audioBtn.textContent = harvestAudio.paused
        ? 'Reproducir Neil Young - Harvest Moon'
        : 'Pausar canción';
    };
    syncText();
    audioBtn.addEventListener('click', () => {
      toggleHarvestMoon();
      setTimeout(syncText, 60);
    });
    closeupActions.appendChild(audioBtn);
    closeupActions.hidden = false;
  } else if (col.id === 'nota-terraza' && maxUnlockedIndex >= ROOMS.length - 1) {
    const viewBtn = document.createElement('button');
    viewBtn.type = 'button';
    viewBtn.className = 'paper-nav-btn paper-nav-btn--primary';
    viewBtn.textContent = 'Ver toda la casa desde afuera ->';
    viewBtn.addEventListener('click', () => {
      closeCloseUpInspector(true);
      enterExteriorHouseView();
    });
    closeupActions.appendChild(viewBtn);
    closeupActions.hidden = false;
  } else {
    closeupActions.hidden = true;
  }

  hoverHint.hidden = true;
  roomCard.hidden = true;
  closeupPanel.hidden = false;
}

function renderArchiveGrid() {
  archiveGrid.innerHTML = '';
  COLLECTIBLES.forEach((col) => {
    const found = unlockedCollectibles.has(col.id);
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `archive-item${found ? '' : ' is-locked'}`;
    card.disabled = !found;
    card.innerHTML = `
      <span class="archive-item__code">${col.code} // SALA ${col.roomNumber}</span>
      <span class="archive-item__name">${found ? col.title : 'Aún por descubrir'}</span>
      <span>${found ? 'Clic izquierdo para ver con su notita.' : `Disponible en la Sala ${col.roomNumber}.`}</span>
    `;
    if (found) {
      card.addEventListener('click', () => {
        archiveDialog.close();
        openCollectibleInspector(col.id, { fromSceneClick: false });
      });
    }
    archiveGrid.appendChild(card);
  });
}

btnCollectibles.addEventListener('click', () => {
  renderArchiveGrid();
  archiveDialog.showModal();
});

// --- Alternar ambiente general de luz ---
const btnLights = document.getElementById('btn-lights');
const lightsLabel = document.getElementById('lights-label');
let isNightMood = true;

btnLights.addEventListener('click', () => {
  isNightMood = !isNightMood;
  btnLights.setAttribute('aria-pressed', String(isNightMood));
  if (isNightMood) {
    lightsLabel.textContent = 'Luz: Noche';
    scene.background.setHex(0x150c17);
    scene.fog.color.setHex(0x150c17);
    hemiLight.color.setHex(0xffd7ba);
    hemiLight.intensity = currentQuality === 'low' ? 2.75 : 2.25;
    dirLight.color.setHex(0xffcfa8);
    dirLight.intensity = 1.35;
    starField.visible = currentQuality !== 'low';
  } else {
    lightsLabel.textContent = 'Luz: Atardecer';
    scene.background.setHex(0x3a1c2e);
    scene.fog.color.setHex(0x3a1c2e);
    hemiLight.color.setHex(0xffe6eb);
    hemiLight.intensity = 3.1;
    dirLight.color.setHex(0xffb5c5);
    dirLight.intensity = 2.35;
    starField.visible = false;
  }
  if (bedroomRedMoodRefs.isRedActive) {
    roomLights.bedroom.color.setHex(0xff1038);
    roomLights.bedroom.intensity = 22.5;
  }
});

// --- Raycasting + Giro de objeto cercano (UNICAMENTE CLIC IZQUIERDO) ---
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();
let downPos = null;
let dragInspectPointer = null;

function getInteractableTargets() {
  if (isExteriorHouseView) {
    return interactiveTargets.filter((t) => t.userData.interactType === 'collectible');
  }
  const activeId = ROOMS[currentRoomIndex].id;
  return interactiveTargets.filter((t) => t.userData.ownerRoomId === activeId);
}

function updatePointerNDC(clientX, clientY) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
}

renderer.domElement.addEventListener('pointermove', (e) => {
  // Si hay un objeto 3D flotando frente a la camara, arrastrar con clic izquierdo lo gira suavemente
  if (
    dragInspectPointer &&
    activeCloseUp &&
    activeCloseUp.mode === 'float-prop' &&
    !activeCloseUp.closing
  ) {
    const dx = e.clientX - dragInspectPointer.lastX;
    const dy = e.clientY - dragInspectPointer.lastY;
    dragInspectPointer.lastX = e.clientX;
    dragInspectPointer.lastY = e.clientY;
    activeCloseUp.spinY += dx * 0.011;
    activeCloseUp.spinX = THREE.MathUtils.clamp(activeCloseUp.spinX + dy * 0.007, -0.45, 0.45);
    return;
  }

  if (isCoarsePointer) return;
  if (activeCloseUp && !activeCloseUp.closing) {
    renderer.domElement.style.cursor =
      activeCloseUp.mode === 'float-prop' ? 'grab' : 'pointer';
    hoverHint.hidden = true;
    return;
  }

  updatePointerNDC(e.clientX, e.clientY);
  raycaster.setFromCamera(pointerNDC, camera);
  const hits = raycaster.intersectObjects(getInteractableTargets(), false);
  if (hits.length > 0) {
    const info = hits[0].object.userData;
    renderer.domElement.style.cursor = 'pointer';
    hoverHint.textContent = info.label || 'Interactuar';
    hoverHint.style.left = `${e.clientX}px`;
    hoverHint.style.top = `${e.clientY}px`;
    hoverHint.hidden = false;
  } else {
    renderer.domElement.style.cursor = 'grab';
    hoverHint.hidden = true;
  }
});

renderer.domElement.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' && e.button !== 0) {
    downPos = null;
    dragInspectPointer = null;
    return;
  }
  downPos = {
    x: e.clientX,
    y: e.clientY,
    time: performance.now(),
    button: e.button
  };
  if (activeCloseUp && activeCloseUp.mode === 'float-prop' && !activeCloseUp.closing) {
    dragInspectPointer = { lastX: e.clientX, lastY: e.clientY };
  }
});

renderer.domElement.addEventListener('pointerup', (e) => {
  dragInspectPointer = null;
  if (!downPos) return;
  if (e.pointerType === 'mouse' && (e.button !== 0 || downPos.button !== 0)) {
    downPos = null;
    return;
  }

  const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
  const elapsed = performance.now() - downPos.time;
  const maxTapDist = e.pointerType === 'touch' ? 22 : 12;
  downPos = null;

  if (dist > maxTapDist || elapsed > 800) return;

  // Si estamos en vista cercana y el usuario hace clic izquierdo rapido en el fondo, regresar el objeto a su sitio
  if (activeCloseUp && !activeCloseUp.closing) {
    closeCloseUpInspector(false);
    return;
  }

  updatePointerNDC(e.clientX, e.clientY);
  raycaster.setFromCamera(pointerNDC, camera);

  const hits = raycaster.intersectObjects(getInteractableTargets(), false);
  if (hits.length === 0) return;

  const data = hits[0].object.userData;
  if (data.interactType === 'collectible') {
    openCollectibleInspector(data.itemId, { fromSceneClick: true });
    return;
  }
  if (data.interactType === 'door') {
    const destIdx = ROOMS.findIndex((r) => r.id === data.targetRoomId);
    if (destIdx !== -1) enterRoomByIndex(destIdx);
    return;
  }
  if (data.interactType === 'exterior-view') {
    enterExteriorHouseView();
  }
});

// --- Perfiles de Calidad y Auto-Optimizacion ---
let currentQuality = defaultQuality;
let manualQualityChosen = false;
const perfLabel = document.getElementById('perf-current-label');
const perfDetails = document.getElementById('perf-details');
const fpsReadout = document.getElementById('fps-readout');
const qualityBtns = document.querySelectorAll('.perf-opt');

function applyQuality(mode, isAuto = false) {
  currentQuality = mode;
  const dpr = window.devicePixelRatio || 1;

  if (mode === 'low') {
    renderer.setPixelRatio(Math.min(dpr, 0.85));
    hemiLight.intensity = isNightMood ? 2.75 : 3.2;
    starField.visible = false;
    perfLabel.textContent = isAuto ? 'Calidad: Ligero (Auto)' : 'Calidad: Ultra Ligero';
  } else if (mode === 'balanced') {
    renderer.setPixelRatio(Math.min(dpr, 1.35));
    hemiLight.intensity = isNightMood ? 2.25 : 3.1;
    starField.visible = isNightMood;
    perfLabel.textContent = isAuto ? 'Calidad: Optimizado' : 'Calidad: Equilibrado';
  } else {
    renderer.setPixelRatio(Math.min(dpr, 2.0));
    hemiLight.intensity = isNightMood ? 2.25 : 3.1;
    starField.visible = isNightMood;
    perfLabel.textContent = 'Calidad: Alta';
  }

  renderer.setSize(window.innerWidth, window.innerHeight);
  qualityBtns.forEach((b) => {
    b.classList.toggle('is-active', b.dataset.quality === mode);
  });
  refreshRoomStripUI();
}

qualityBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    manualQualityChosen = true;
    applyQuality(btn.dataset.quality, false);
    perfDetails.open = false;
  });
});

document.addEventListener('pointerdown', (e) => {
  if (perfDetails.open && !perfDetails.contains(e.target)) {
    perfDetails.open = false;
  }
});

function handleResize() {
  camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
  if (isExteriorHouseView) {
    const { extFov, dist, targetY } = computeExteriorCameraFraming();
    camera.fov = extFov;
    targetFov = extFov;
    controls.maxDistance = Math.max(36, dist + 14);
    scene.fog.density = dist > 32 ? 0.0032 : 0.0055;
    controls.target.y = targetY;
  } else if (!activeCloseUp) {
    targetFov = getResponsiveInteriorFov();
    camera.fov = targetFov;
  }
  camera.updateProjectionMatrix();
  applyQuality(currentQuality, !manualQualityChosen);
}
window.addEventListener('resize', handleResize);
window.addEventListener('orientationchange', () => {
  setTimeout(handleResize, 120);
});
if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', handleResize);
}

enterRoomByIndex(0, true);
applyQuality(defaultQuality, true);

// --- Actualizacion por fotograma del objeto acercado a la camara ---
function updateActiveCloseUp(now, dt) {
  if (!activeCloseUp) return;

  const smooth = 1 - Math.exp(-9.5 * dt);

  if (activeCloseUp.mode === 'float-prop') {
    const { cfg, propGroup, homeParent, homeLocalPos, homeLocalQuat, homeLocalScale } =
      activeCloseUp;

    camera.updateMatrixWorld();
    camera.matrixWorld.extractBasis(_camRight, _camUp, _camBack);
    _camForward.copy(_camBack).negate();

    // Luz suave justo al frente del objeto acercado
    inspectLight.position
      .copy(camera.position)
      .addScaledVector(_camForward, 0.35)
      .addScaledVector(_camUp, 0.35);

    if (activeCloseUp.closing) {
      homeParent.updateWorldMatrix(true, false);
      _homeWorldPos.copy(homeLocalPos).applyMatrix4(homeParent.matrixWorld);
      homeParent.getWorldQuaternion(_homeWorldQuat);
      _homeWorldQuat.multiply(homeLocalQuat);
      homeParent.getWorldScale(_homeWorldScale);
      _homeWorldScale.multiply(homeLocalScale);

      propGroup.position.lerp(_homeWorldPos, smooth);
      propGroup.quaternion.slerp(_homeWorldQuat, smooth);
      propGroup.scale.lerp(_homeWorldScale, smooth);

      if (propGroup.position.distanceToSquared(_homeWorldPos) < 0.0004) {
        finishCloseUpImmediate();
      }
      return;
    }

    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    const isNarrow = window.innerWidth <= 760 && window.innerHeight > 520;
    const portraitDistFactor =
      aspect < 0.85 ? THREE.MathUtils.clamp(0.84 / Math.max(0.42, aspect), 1.05, 1.56) : 1.0;
    const effectiveDist = (cfg.distance || 1.0) * portraitDistFactor;

    const sideShift = isNarrow ? 0 : -0.25;
    const vertShift = isNarrow
      ? (cfg.offsetY || 0) * 0.85 + 0.24 * portraitDistFactor
      : (cfg.offsetY || 0) + 0.02;
    const bob = Math.sin(now * 0.0024) * 0.011;

    _targetPos
      .copy(camera.position)
      .addScaledVector(_camForward, effectiveDist)
      .addScaledVector(_camRight, sideShift)
      .addScaledVector(_camUp, vertShift + bob);

    // Rotacion suave automatica muy sutil + giro del usuario con el mouse
    const gentleYaw = Math.sin(now * 0.0011) * 0.08;
    _localRotQuat.setFromEuler(
      new THREE.Euler(
        (cfg.tiltX || 0.3) + activeCloseUp.spinX,
        activeCloseUp.spinY + gentleYaw,
        0,
        'XYZ'
      )
    );
    _targetQuat.copy(camera.quaternion).multiply(_localRotQuat);

    _targetScale
      .copy(activeCloseUp.baseWorldScale)
      .multiplyScalar(cfg.scaleBoost || 1.05);

    propGroup.position.lerp(_targetPos, smooth);
    propGroup.quaternion.slerp(_targetQuat, smooth);
    propGroup.scale.lerp(_targetScale, smooth);
    return;
  }

  if (activeCloseUp.mode === 'camera-zoom') {
    const { cfg } = activeCloseUp;
    const isNarrow = window.innerWidth <= 760;

    if (activeCloseUp.closing) {
      camera.position.lerp(activeCloseUp.savedCamPos, smooth);
      activeCloseUp.currentLookPoint.lerp(activeCloseUp.savedLookPoint, smooth);
      camera.lookAt(activeCloseUp.currentLookPoint);
      camera.fov = THREE.MathUtils.lerp(camera.fov, activeCloseUp.savedFov, smooth);
      camera.updateProjectionMatrix();

      if (camera.position.distanceToSquared(activeCloseUp.savedCamPos) < 0.001) {
        finishCloseUpImmediate();
      }
      return;
    }

    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    const isPortraitMobile = window.innerWidth <= 760 && window.innerHeight > 520;
    const basePos = isPortraitMobile ? cfg.mobilePos : cfg.desktopPos;
    const baseLook = isPortraitMobile ? cfg.mobileLook : cfg.desktopLook;

    // En celular vertical alejar un poco mas y bajar la mirada para que la TV o el tocadiscos queden arriba del panel inferior sin cortarse a los lados
    const dirX = basePos.x - baseLook.x;
    const dirY = basePos.y - baseLook.y;
    const dirZ = basePos.z - baseLook.z;
    const extraBack = isPortraitMobile && aspect < 0.7 ? 1.55 : isPortraitMobile ? 1.25 : 1.0;

    _targetPos.set(
      baseLook.x + dirX * extraBack,
      baseLook.y + dirY * extraBack,
      baseLook.z + dirZ * extraBack
    );
    camera.position.lerp(_targetPos, smooth);

    _homeWorldPos.set(
      baseLook.x,
      isPortraitMobile ? baseLook.y - 0.36 : baseLook.y,
      baseLook.z
    );
    activeCloseUp.currentLookPoint.lerp(_homeWorldPos, smooth);
    camera.lookAt(activeCloseUp.currentLookPoint);

    const goalFov = isPortraitMobile ? Math.max(cfg.fov || 50, 62) : cfg.fov || 50;
    camera.fov = THREE.MathUtils.lerp(camera.fov, goalFov, smooth);
    camera.updateProjectionMatrix();
  }
}

// --- Bucle de animacion ---
let lastTime = performance.now();
let frames = 0;
let fpsAccum = 0;

function animate(now) {
  requestAnimationFrame(animate);

  const dt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;

  if (!isExteriorHouseView && !activeCloseUp && Math.abs(camera.fov - targetFov) > 0.05) {
    camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, 1 - Math.exp(-10 * dt));
    camera.updateProjectionMatrix();
  }

  if (isHarvestPlaying && vinylTurntableRefs.discGroup) {
    vinylTurntableRefs.discGroup.rotation.y -= dt * 1.9;
  }

  animateAllKitties(now);

  if (controls.enabled) {
    controls.update();
  }
  updateActiveCloseUp(now, dt);

  renderer.render(scene, camera);

  frames++;
  fpsAccum += dt;
  if (fpsAccum >= 1.5) {
    const fps = Math.round(frames / fpsAccum);
    fpsReadout.textContent = `FPS: ${fps}`;
    if (!manualQualityChosen && currentQuality !== 'low' && fps < 34) {
      applyQuality('low', true);
    }
    frames = 0;
    fpsAccum = 0;
  }
}

requestAnimationFrame(animate);
