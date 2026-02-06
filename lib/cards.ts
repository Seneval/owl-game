export type CardType =
  | 'robo_buho'
  | 'toque_de_queda'
  | 'night_shift'
  | 'sabotaje'
  | 'escudo'
  | 'espejo'
  | 'insomnio'
  | 'copia'
  | 'doble_o_nada'
  | 'blackout'
  | 'lechuza'
  | 'trasnochador'
  | 'buho_fantasma'
  | 'luna_llena'
  | 'nido'
  | 'aullido'
  | 'cambiazo'
  | 'desvelo'
  | 'sonambulo'
  | 'eclipse'

export type CardKind = 'active' | 'hidden'

export interface CardDefinition {
  type: CardType
  name: string
  emoji: string
  kind: CardKind
  description: string
  needsTarget: boolean
}

export const CARD_DEFINITIONS: Record<CardType, CardDefinition> = {
  // --- Original 10 ---
  robo_buho: {
    type: 'robo_buho',
    name: 'Robo Buho',
    emoji: '🦉',
    kind: 'hidden',
    description: 'Quita 30 min al top owl al resolver la noche',
    needsTarget: false,
  },
  toque_de_queda: {
    type: 'toque_de_queda',
    name: 'Toque de Queda',
    emoji: '🚨',
    kind: 'active',
    description: 'Target no puede registrar owls de 11pm-2am',
    needsTarget: true,
  },
  night_shift: {
    type: 'night_shift',
    name: 'Night Shift',
    emoji: '🌙',
    kind: 'hidden',
    description: 'Suma 45 min a tu propio owl time',
    needsTarget: false,
  },
  sabotaje: {
    type: 'sabotaje',
    name: 'Sabotaje',
    emoji: '💣',
    kind: 'active',
    description: 'Resetea el owl de un jugador (debe presionar de nuevo)',
    needsTarget: true,
  },
  escudo: {
    type: 'escudo',
    name: 'Escudo',
    emoji: '🛡️',
    kind: 'hidden',
    description: 'Bloquea la proxima carta que te afecte',
    needsTarget: false,
  },
  espejo: {
    type: 'espejo',
    name: 'Espejo',
    emoji: '🪞',
    kind: 'hidden',
    description: 'Refleja una carta oculta de vuelta al que la puso',
    needsTarget: false,
  },
  insomnio: {
    type: 'insomnio',
    name: 'Insomnio',
    emoji: '😵',
    kind: 'active',
    description: 'Target debe hacer owl antes de 3am o pierde la noche',
    needsTarget: true,
  },
  copia: {
    type: 'copia',
    name: 'Copia',
    emoji: '📋',
    kind: 'active',
    description: 'Copia la ultima carta jugada por otro jugador',
    needsTarget: true,
  },
  doble_o_nada: {
    type: 'doble_o_nada',
    name: 'Doble o Nada',
    emoji: '🎲',
    kind: 'hidden',
    description: 'Si ganas = 2 pts. Si pierdes, el ganador gana +1 extra',
    needsTarget: false,
  },
  blackout: {
    type: 'blackout',
    name: 'Blackout',
    emoji: '🌑',
    kind: 'hidden',
    description: 'Tu owl time es invisible para los demas hasta resolver',
    needsTarget: false,
  },
  // --- New 10 ---
  lechuza: {
    type: 'lechuza',
    name: 'Lechuza',
    emoji: '🪶',
    kind: 'hidden',
    description: 'Si ganas la noche, ganas 1 punto extra',
    needsTarget: false,
  },
  trasnochador: {
    type: 'trasnochador',
    name: 'Trasnochador',
    emoji: '😴',
    kind: 'active',
    description: 'Empuja el owl de target 20 min mas lejos de 7AM',
    needsTarget: true,
  },
  buho_fantasma: {
    type: 'buho_fantasma',
    name: 'Buho Fantasma',
    emoji: '👻',
    kind: 'hidden',
    description: 'Si pierdes, robas 1 punto al ganador',
    needsTarget: false,
  },
  luna_llena: {
    type: 'luna_llena',
    name: 'Luna Llena',
    emoji: '🌕',
    kind: 'active',
    description: 'Revela y anula todas las cartas ocultas jugadas de target',
    needsTarget: true,
  },
  nido: {
    type: 'nido',
    name: 'Nido',
    emoji: '🪹',
    kind: 'hidden',
    description: 'Tu owl es inmune a Sabotaje y Robo Buho esta noche',
    needsTarget: false,
  },
  aullido: {
    type: 'aullido',
    name: 'Aullido',
    emoji: '🐺',
    kind: 'active',
    description: 'Revela y anula una carta oculta random de target',
    needsTarget: true,
  },
  cambiazo: {
    type: 'cambiazo',
    name: 'Cambiazo',
    emoji: '🔄',
    kind: 'active',
    description: 'Intercambia tu owl time con el de otro jugador',
    needsTarget: true,
  },
  desvelo: {
    type: 'desvelo',
    name: 'Desvelo',
    emoji: '☕',
    kind: 'hidden',
    description: 'Si tu owl es entre 4AM-6AM, ganas +25 min bonus',
    needsTarget: false,
  },
  sonambulo: {
    type: 'sonambulo',
    name: 'Sonambulo',
    emoji: '🚶',
    kind: 'active',
    description: 'Resetea el owl de target al tiempo actual',
    needsTarget: true,
  },
  eclipse: {
    type: 'eclipse',
    name: 'Eclipse',
    emoji: '🌒',
    kind: 'hidden',
    description: 'Anula todas las cartas ocultas de los otros jugadores',
    needsTarget: false,
  },
}

export const ALL_CARD_TYPES: CardType[] = Object.keys(CARD_DEFINITIONS) as CardType[]

export function getRandomCards(count: number = 3): CardType[] {
  const shuffled = [...ALL_CARD_TYPES].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count)
}

export function getCardDef(type: CardType): CardDefinition {
  return CARD_DEFINITIONS[type]
}
