/**
 * Recorrido secuencial:
 * 01 (Jardín) -> 02 (Comedor) -> 03 (Tercera Sala) -> 04 (Sala TV) -> 05 (Tocadiscos) -> 06 (Habitación) -> 07 (Terraza)
 */
export const ROOMS = [
  {
    id: 'sala-01',
    index: 0,
    num: '01',
    name: 'nuestro jardincito',
    floor: 'EXTERIOR // INICIO',
    desc: 'nosostros comiendo fresas con crema en la noshe por que nos gusta la noshe.',
    eyePos: { x: 15.1, y: 1.68, z: 1.45 },
    initialLook: { x: 13.75, y: 1.15, z: -0.55 }
  },
  {
    id: 'sala-02',
    index: 1,
    num: '02',
    name: 'nuestra cocina',
    floor: 'PLANTA BAJA',
    desc: 'nosostros cenando aguachile en nuestra casita.',
    eyePos: { x: 6.9, y: 1.72, z: 1.85 },
    initialLook: { x: 6.7, y: 1.15, z: -0.35 }
  },
  {
    id: 'sala-03',
    index: 2,
    num: '03',
    name: 'nuestra sala',
    floor: 'PLANTA BAJA',
    desc: 'espero siempre poder tenerte flores las cuales poner ahi.',
    eyePos: { x: 0.1, y: 1.72, z: 1.95 },
    initialLook: { x: 0.05, y: 1.05, z: -0.55 }
  },
  {
    id: 'sala-04',
    index: 3,
    num: '04',
    name: 'sala de tele',
    floor: 'PLANTA BAJA',
    desc: 'nuestro espacio para descubrir cosas que nos gustan que nos facinan y que queremso comprartir, un lugar seguro para solamente existir',
    eyePos: { x: -6.5, y: 1.72, z: 1.85 },
    initialLook: { x: -8.35, y: 1.55, z: -1.65 }
  },
  {
    id: 'sala-05',
    index: 4,
    num: '05',
    name: 'sala de musiquita',
    floor: 'PLANTA ALTA',
    desc: 'Un tocadiscos listo para sonar Neil Young con una botellita de Bacardí a un lado, sisi como lo escucho neil young y alcohol',
    eyePos: { x: -6.3, y: 6.15, z: 1.8 },
    initialLook: { x: -6.05, y: 5.85, z: -2.9 }
  },
  {
    id: 'sala-06',
    index: 5,
    num: '06',
    name: 'nuestra habitación',
    floor: 'PENÚLTIMA SALA',
    desc: 'nuestro santuario de descanso para echar pata y dormir abrazaditos, quien fuera frijol para embarrarse en ese tlacoyo',
    eyePos: { x: 0.75, y: 6.18, z: 1.95 },
    initialLook: { x: 0.75, y: 5.25, z: -1.65 }
  },
  {
    id: 'sala-07',
    index: 6,
    num: '07',
    name: 'nuestra terraza',
    floor: 'ÚLTIMA SALA // FINAL',
    desc: 'nosotros disfrutando de la noche acommpañados uno del otro sonriendo mucho',
    eyePos: { x: 7.6, y: 6.02, z: 2.05 },
    initialLook: { x: 7.6, y: 5.38, z: -0.95 }
  }
];
