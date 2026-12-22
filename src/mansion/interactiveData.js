/**
 * Textos editables para la Carta de la Sala 03 (junto al ramo de peonias y rosas)
 * y la Nota en papel de la Terraza final (Sala 07).
 */
export const LETTER_SALA_03_TEXT =
  'Mi Lunna bella, elegante, magnifica, hay un sin finde palabras hermosas con las que te pudiese escribir y ninguna me alcanzaría ni para llegarte a los talones.Eres un suceso el cual no me esperaba en lo absoluto, es como si fuese un dia nublado en el cual no se ve el cielo, pero de repente ahi estas… una luna radiante, que no solo atrae el mundo, si no atrae mi escencia, mi amor, mi cariño, mi libido, mi mirada. Cuando te vi mi atracción fue tanta que no supe como reaccionar, no podía mirarte a los ojos por que sabia que me ahogaría en ellos. Y asi fue… Heme aqui voluntario a hacerte feliz una vida. Esos ojos tan hermosos, esas expresiones tan linda, ver tu sonrisa. Este mes has sido mi razon para no parar de sonreir. ';

export const NOTE_TERRAZA_TEXT =
  'Hoy te amo por quien eres por lo mucho que me haces sentir, mucha alegria, mucho amor, mucho cariño, me encantas de todo a todo corazon, se que eres con quien quiero estar por el resto de mi vida y buscar tener una familia por eso hice esta casita con jardin por que me veo felizmente siendo parte de tu vida, acompañandote y viendo como cumples tus metas gracias por todo lo que me has dado hasta ahorita.';

/**
 * Marcos decorativos con fotos en las paredes (no bloquean ni abren Lorem Ipsum).
 */
export const PHOTO_FRAMES = [
  {
    id: 'frame-01',
    roomNumber: '03',
    imageUrl: '/media/IMG_20261210_184141174.jpg'
  },
  {
    id: 'frame-02',
    roomNumber: '04',
    imageUrl: '/media/IMG-20261123-WA0016.jpg'
  },
  {
    id: 'frame-03',
    roomNumber: '04',
    imageUrl: '/media/IMG_20261213_010621390.jpg'
  },
  {
    id: 'frame-04',
    roomNumber: '05',
    imageUrl: '/media/IMG-20261220-WA0097.jpg'
  },
  {
    id: 'frame-05',
    roomNumber: '06',
    imageUrl: '/media/IMG_20261213_010610696.jpg'
  }
];

/**
 * Unicamente los objetos representativos, cupones, musica, carta y nota interactivos.
 */
export const COLLECTIBLES = [
  {
    id: 'cupon-fresas',
    code: 'CUPÓN 01',
    roomNumber: '01',
    hoverLabel: 'Cupón: Fresas con crema',
    title: 'Cupón por unas Fresas con Crema',
    generatedTheme: 'fresas',
    imageUrl: null,
    isLetterSheet: false,
    caption: 'Cupón válido por unas fresas con crema en sus vasitos de fresas ssisisis.',
    extraNote: 'Notita: Con musho amor paara disfrutarlas juntos '
  },
  {
    id: 'cupon-aguachile',
    code: 'CUPÓN 02',
    roomNumber: '02',
    hoverLabel: 'Cupón: Aguachile',
    title: 'Cupón para un Aguachile',
    generatedTheme: null,
    imageUrl: '/media/pexels-cesar-o-neill-26650613-39440899.jpg',
    isLetterSheet: false,
    caption: 'Cupón válido por un aguachile delicioso para cuando nos veamos.',
    extraNote: 'Notita: Bien picosito, con mucho limón y con unos Tostitos bien sabrosos.'
  },
  {
    id: 'carta-flores',
    code: 'CARTA // PEONÍAS Y ROSAS',
    roomNumber: '03',
    hoverLabel: 'Ver ramo y leer cartita',
    title: 'Una Carta para Ti',
    generatedTheme: null,
    imageUrl: null,
    isLetterSheet: true,
    letterBadge: 'JUNTO A TU RAMO DE PEONÍAS Y ROSAS',
    caption: LETTER_SALA_03_TEXT,
    extraNote: 'Notita: Te mereces el mundo, pero tengo algo mas bonito, mi amor unicamente para ti .'
  },
  {
    id: 'cupon-empiernados',
    code: 'CUPÓN 03 // TELEVISIÓN',
    roomNumber: '04',
    hoverLabel: 'Cupón: Cita empiernados',
    title: 'Cupón para una Cita Empiernados',
    generatedTheme: 'empiernados',
    imageUrl: null,
    isLetterSheet: false,
    caption: 'Cupón válido por una cita empiernados viendo la tele o sin ver la tele.',
    extraNote: 'Notita: Como adoro estar asi contigo amor, em encantas.'
  },
  {
    id: 'tocadiscos-neil-young',
    code: 'VINILO & BACARDÍ',
    roomNumber: '05',
    hoverLabel: 'Escuchar Neil Young & Bacardí',
    title: 'Neil Young — Harvest Moon & Bacardí',
    generatedTheme: 'neil-young',
    imageUrl: null,
    isLetterSheet: false,
    hasAudioControls: true,
    caption: 'Sonando "Harvest Moon" de Neil Young en el tocadiscos, con nuestra botellita de Bacardí a un lado.',
    extraNote: 'Notita: Para estar juntos y difrutarnos.'
  },
  {
    id: 'cupon-noche-pasion',
    code: 'CUPÓN 04 // LUCES ROJAS',
    roomNumber: '06',
    hoverLabel: 'Cupón: Noche de pasión',
    title: 'Cupón para una Noche de Pasión',
    generatedTheme: 'pasion',
    imageUrl: null,
    isLetterSheet: false,
    triggersRedLights: true,
    caption: 'Cupón válido para una noche de pasión bajo las lucecitas rojas.',
    extraNote: 'Notita: Sin fecha de vencimiento, canjeable todas las veces que quieras y donde quieras guapa.'
  },
  {
    id: 'nota-terraza',
    code: 'NOTA FINAL // TERRAZA',
    roomNumber: '07',
    hoverLabel: 'Leer nota',
    title: 'Nota en la Terraza',
    generatedTheme: null,
    imageUrl: null,
    isLetterSheet: true,
    letterBadge: 'CON DOS CERVEZAS BAJO LAS ESTRELLAS',
    caption: NOTE_TERRAZA_TEXT,
    extraNote: 'Notita: Salud con nuestras dos cervezas por todo lo bonito que nos espera.'
  }
];

export function getPhotoFrameById(id) {
  return PHOTO_FRAMES.find((f) => f.id === id) || null;
}

export function getCollectibleById(id) {
  return COLLECTIBLES.find((c) => c.id === id) || null;
}
