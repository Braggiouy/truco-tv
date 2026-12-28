export const SUITS = ['espada', 'basto', 'oro', 'copa'] as const
export const RANKS = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12] as const

export type Suit = (typeof SUITS)[number]
export type Rank = (typeof RANKS)[number]
export interface Card {
  rank: Rank
  suit: Suit
}

/** Envido value of each pieza (a card of the muestra's suit), strongest first. */
const PIEZAS: [Rank, number][] = [
  [2, 30],
  [4, 29],
  [5, 28],
  [11, 27],
  [10, 27],
]
const MATAS = ['1-espada', '1-basto', '7-espada', '7-oro']
const COMMON_RANKS: Rank[] = [3, 2, 1, 12, 11, 10, 7, 6, 5, 4]

export const sameCard = (a: Card, b: Card) => a.rank === b.rank && a.suit === b.suit

export const DECK: Card[] = SUITS.flatMap((suit) => RANKS.map((rank) => ({ rank, suit })))

export function shuffled(cards: Card[], random: () => number): Card[] {
  const result = [...cards]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

/** Position among the piezas (0 is the strongest), or -1. When the muestra is a pieza, its 12 stands in for it. */
function piezaIndex(card: Card, muestra: Card | null): number {
  if (!muestra || card.suit !== muestra.suit) return -1
  const rank = card.rank === 12 ? muestra.rank : card.rank
  return PIEZAS.findIndex(([pieza]) => pieza === rank)
}

/** Higher wins the trick; equal strengths tie. */
export function trickStrength(card: Card, muestra: Card | null): number {
  const pieza = piezaIndex(card, muestra)
  if (pieza >= 0) return 200 - pieza
  const mata = MATAS.indexOf(`${card.rank}-${card.suit}`)
  if (mata >= 0) return 100 - mata
  return COMMON_RANKS.length - COMMON_RANKS.indexOf(card.rank)
}

const plainValue = (card: Card) => (card.rank >= 10 ? 0 : card.rank)
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)

function splitPiezas(hand: Card[], muestra: Card | null) {
  const piezas = hand
    .map((card) => piezaIndex(card, muestra))
    .filter((index) => index >= 0)
    .map((index) => PIEZAS[index][1])
    .sort((a, b) => b - a)
  const others = hand.filter((card) => piezaIndex(card, muestra) < 0)
  return { piezas, others }
}

export function hasFlor(hand: Card[], muestra: Card | null): boolean {
  const { piezas, others } = splitPiezas(hand, muestra)
  return piezas.length >= 2 || others.every((card) => card.suit === others[0].suit)
}

export function florValue(hand: Card[], muestra: Card | null): number {
  const { piezas, others } = splitPiezas(hand, muestra)
  const plain = sum(others.map(plainValue))
  if (piezas.length === 0) return plain + 20
  const [highest, ...rest] = piezas
  return highest + sum(rest.map((value) => value % 10)) + plain
}

export function envidoValue(hand: Card[], muestra: Card | null): number {
  const { piezas, others } = splitPiezas(hand, muestra)
  if (piezas.length > 0) return piezas[0] + Math.max(...others.map(plainValue))
  const pairs = hand.flatMap((a, i) => hand.slice(i + 1).map((b) => [a, b]))
  return Math.max(
    ...hand.map(plainValue),
    ...pairs.filter(([a, b]) => a.suit === b.suit).map(([a, b]) => plainValue(a) + plainValue(b) + 20),
  )
}
