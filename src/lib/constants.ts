import type { KahootOptionMeta, QuestionWithAnswer } from './types';

export const QUESTION_DURATION_MS = 20_000;
export const GET_READY_DURATION_MS = 4_500;
export const PLAYER_SESSION_KEY = 'trivia_navidena_player_v1';
export const HOST_PIN_STORAGE_KEY = 'trivia_navidena_host_pin_v1';

export const SUGGESTED_NAMES = [
  'Emimi',
  'Papá',
  'Mamá',
  'Tío Dani',
  'Tía Adri',
  'Abuela Olga',
  'Giu',
  'Noah',
  'Juan',
  'Sofi',
  'Wilson',
  'Matías',
] as const;

export const CHRISTMAS_AVATARS = [
  '🎅',
  '🤶',
  '🦌',
  '⛄',
  '🎄',
  '🎁',
  '⭐',
  '🧝',
  '🍪',
  '🔔',
  '🧣',
  '🐧',
] as const;

export const KAHOOT_OPTIONS: readonly KahootOptionMeta[] = [
  {
    index: 1,
    label: 'Triángulo Rojo',
    color: '#E21B3C',
    hoverColor: '#C81634',
    shape: 'triangle',
  },
  {
    index: 2,
    label: 'Rombo Azul',
    color: '#1368CE',
    hoverColor: '#0F57B0',
    shape: 'diamond',
  },
  {
    index: 3,
    label: 'Círculo Amarillo',
    color: '#FFA602',
    hoverColor: '#E59400',
    shape: 'circle',
  },
  {
    index: 4,
    label: 'Cuadrado Verde',
    color: '#26890C',
    hoverColor: '#1F7309',
    shape: 'square',
  },
] as const;

export const PODIUM_PRIZES = {
  first: {
    medal: '🥇',
    place: '1.er Lugar',
    title: 'El Sabio Supremo de la Navidad',
    prize: 'Caja de Ferrero Rocher + corona de ganador absoluto de la familia.',
  },
  second: {
    medal: '🥈',
    place: '2.º Lugar',
    title: 'Duende Astuto',
    prize:
      'Reparte todos los regalos de la familia y, cuando ya se hayan entregado todos, elige cuál se abre primero y cuál no (el orden en que se van abriendo).',
  },
  third: {
    medal: '🥉',
    place: '3.er Lugar',
    title: 'Estrella del Pesebre',
    prize: 'Mención de honor en el podio oficial de la TV.',
  },
} as const;

export const QUESTIONS_BACKUP: readonly QuestionWithAnswer[] = [
  {
    id: 1,
    persona: 'Emimi (Hermana)',
    pregunta: '¿Cuál es el hobby de Emimi?',
    opciones: ['Gimnasia', 'Fútbol', 'Básquet', 'Cocinar'],
    correcta: 4,
  },
  {
    id: 2,
    persona: 'Emimi (Hermana)',
    pregunta: '¿Cuál es el sueño o futuro trabajo de Emimi?',
    opciones: ['Bióloga marina', 'Artista profesional', 'Malabarista', 'Astrónoma'],
    correcta: 1,
  },
  {
    id: 3,
    persona: 'Catalina (Mamá)',
    pregunta: '¿Cuál es el lugar favorito de Colombia de Catalina (Mamá)?',
    opciones: ['Medellín', 'Cartagena', 'San Andrés', 'Providencia'],
    correcta: 4,
  },
  {
    id: 4,
    persona: 'Catalina (Mamá)',
    pregunta: '¿Cuál es el santo favorito de Catalina (Mamá)?',
    opciones: ['San Francisco de Asís', 'San Antonio de Padua', 'San Matías', 'Sancocho'],
    correcta: 1,
  },
  {
    id: 5,
    persona: 'Abuela Olga',
    pregunta: '¿Cuál es la película favorita de la Abuela Olga?',
    opciones: ['Coco (Disney)', 'Encanto', 'El Rey León', 'Moana'],
    correcta: 1,
  },
  {
    id: 6,
    persona: 'Abuela Olga',
    pregunta: '¿Cuál es el libro favorito de la Abuela Olga?',
    opciones: [
      'Cien años de soledad',
      'El coronel no tiene quien le escriba',
      'El amor en los tiempos del cólera',
      'Crónica de una muerte anunciada',
    ],
    correcta: 2,
  },
  {
    id: 7,
    persona: 'Geovanny (Papá)',
    pregunta: '¿Cuál fue el primer país al que viajó Geovanny (Papá) cuando vivía en Londres?',
    opciones: ['Francia', 'España', 'Alemania', 'Bélgica'],
    correcta: 4,
  },
  {
    id: 8,
    persona: 'Geovanny (Papá)',
    pregunta: '¿A qué enfermedad le compusieron una canción Geovanny (Papá) y su mamá?',
    opciones: ['La gripa', 'La amigdalitis', 'La diabetes', 'La conjuntivitis'],
    correcta: 2,
  },
  {
    id: 9,
    persona: 'Matías (Yo)',
    pregunta: '¿Qué hizo Mati en su primer "Build Day" (competencia de crear algo rápido)?',
    opciones: [
      'Construyó un asistente/proyecto llamado Autono y ganó 1er lugar',
      'Se quedó sin batería y se fue',
      'Hizo una calculadora de amor',
      'Un juego de Snake con efectos de gato',
    ],
    correcta: 1,
  },
  {
    id: 10,
    persona: 'Matías (Yo)',
    pregunta: '¿En qué país estaba el primer cliente que le compró un producto a Mati?',
    opciones: ['India', 'Japón', 'Estados Unidos', 'Brasil'],
    correcta: 1,
  },
  {
    id: 11,
    persona: 'Tío Dani',
    pregunta: '¿A cuántos países ha viajado el Tío Dani?',
    opciones: ['27', '17', '37', '148 mil'],
    correcta: 1,
  },
  {
    id: 12,
    persona: 'Tío Dani',
    pregunta: '¿Cuál es la fruta favorita del Tío Dani?',
    opciones: ['Sandía', 'Tomate de árbol', 'Melón', 'Fruta dragón'],
    correcta: 1,
  },
  {
    id: 13,
    persona: 'Tía Adri',
    pregunta: '¿Cuánto mide la Tía Adri?',
    opciones: ['1,60', '1,58', '1,66', '1,86'],
    correcta: 2,
  },
  {
    id: 14,
    persona: 'Tía Adri',
    pregunta: '¿Cuál es el color favorito de la Tía Adri?',
    opciones: ['azul', 'rojo', 'naranja', 'negro'],
    correcta: 2,
  },
  {
    id: 15,
    persona: 'Giu',
    pregunta: '¿Qué solía hacer Giu cuando era pequeña?',
    opciones: ['voleibol', 'básquetbol', 'escalada de montaña', 'gimnasia'],
    correcta: 4,
  },
  {
    id: 16,
    persona: 'Giu',
    pregunta: '¿Cuál es el país más lejano al que ha viajado Giu?',
    opciones: ['Brasil', 'India', 'China', 'Papúa Nueva Guinea'],
    correcta: 2,
  },
  {
    id: 17,
    persona: 'Noah',
    pregunta: '¿Cuál fue la primera palabra que dijo Noah?',
    opciones: ['mamá', 'agua', 'papá', 'huevo de codorniz'],
    correcta: 2,
  },
  {
    id: 18,
    persona: 'Noah',
    pregunta: '¿Cuál es la palabra que más dice Noah?',
    opciones: ['papá', 'popo', 'agua', 'dragón de Komodo'],
    correcta: 2,
  },
  {
    id: 19,
    persona: 'Juan',
    pregunta: '¿Qué se quiere comprar Juan cuando tenga suficiente plata?',
    opciones: ['PS4', 'headset VR', 'Xbox', 'Nintendo Wii U'],
    correcta: 2,
  },
  {
    id: 20,
    persona: 'Juan',
    pregunta: '¿Cuál es el videojuego favorito de Juan?',
    opciones: ['GTA 5', 'Minecraft', 'Roblox', 'Honkai Star Rail'],
    correcta: 1,
  },
  {
    id: 21,
    persona: 'Sofi',
    pregunta: '¿Cuál es el cantante favorito de Sofi?',
    opciones: ['Mon Laferte', 'Mitski', 'Marina', 'Sabrina Carpenter'],
    correcta: 2,
  },
  {
    id: 22,
    persona: 'Sofi',
    pregunta: '¿Cuál es el perro soñado de Sofi?',
    opciones: ['pastor alemán', 'pitbull', 'chihuahua', 'pomerania'],
    correcta: 1,
  },
  {
    id: 23,
    persona: 'Wilson',
    pregunta: '¿Qué le gustaba hacer más a Wilson de pequeño?',
    opciones: ['Tocar piano', 'Comer hamburguesa', 'Deportes extremos', 'Bailar salsa'],
    correcta: 3,
  },
  {
    id: 24,
    persona: 'Wilson',
    pregunta: '¿Cuál era el equipo favorito de fútbol colombiano de Wilson cuando era pequeño?',
    opciones: ['Millonarios', 'Santa Fe', 'América de Cali', 'Bucaramanga'],
    correcta: 3,
  },
] as const;
