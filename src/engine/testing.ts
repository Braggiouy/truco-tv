import { SUITS, type Card, type Rank } from './cards'
import { createHand, type MatchState, type Seat } from './game'
import type { MatchConfig, Variant } from './rules'

/** "7e" is the 7 of espada. */
export function card(code: string): Card {
  return { rank: Number(code.slice(0, -1)) as Rank, suit: SUITS.find((suit) => suit[0] === code.slice(-1))! }
}

export const cards = (codes: string) => codes.split(' ').map(card)

interface Setup {
  variant?: Variant
  mano?: Seat
  muestra?: string
  flor?: boolean
  scores?: [number, number]
}

/** A match about to play the given hands, one per seat. */
export function matchWith(hands: string[], { variant = 'argentino', mano = 0, muestra, flor, scores = [0, 0] }: Setup = {}) {
  const config: MatchConfig = { variant, players: hands.length as 2 | 4, target: 30, flor }
  const hand = createHand(config, mano, hands.map(cards), muestra ? card(muestra) : null)
  return { config, scores, hand, winner: null, events: [] } satisfies MatchState as MatchState
}

/** Small seeded generator (mulberry32), so a failing random match can be repeated. */
export function seededRandom(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32
  }
}
