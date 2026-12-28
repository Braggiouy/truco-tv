import { describe, expect, it } from 'vitest'
import { chooseAction } from './bot'
import { applyAction, createMatch, legalActions, nextHand, type Action, type MatchState } from './game'
import type { MatchConfig } from './rules'
import { card, matchWith, seededRandom } from './testing'
import { playerView } from './view'

type Player = (state: MatchState, seat: number, random: () => number) => Action

const bot: Player = (state, seat, random) => chooseAction(playerView(state, seat), random)
const careless: Player = (state, seat, random) => {
  const actions = legalActions(state, seat).filter(({ type }) => type !== 'mazo')
  return actions[Math.floor(random() * actions.length)]
}
/** Never calls anything and accepts everything: only good cards and good calls beat it. */
const quiet: Player = (state, seat) => {
  const actions = legalActions(state, seat)
  return actions.find(({ type }) => type === 'quiero' || type === 'flor') ?? actions[0]
}

function playMatch(config: MatchConfig, players: Player[], seed: number) {
  const random = seededRandom(seed)
  let state = createMatch(config, random)
  while (state.winner === null) {
    if (state.hand.over) state = nextHand(state, random)
    const seat = [0, 1].find((seat) => legalActions(state, seat).length > 0)!
    state = applyAction(state, seat, players[seat](state, seat, random))
  }
  return state.winner
}

const CONFIGS: MatchConfig[] = [
  { variant: 'argentino', players: 2, target: 15, flor: false },
  { variant: 'argentino', players: 2, target: 15, flor: true },
  { variant: 'uruguayo', players: 2, target: 30, flor: true },
]

const MATCHES = 12

describe('bot', () => {
  // applyAction throws on an illegal move, so finishing also proves every move was legal.
  it.each(CONFIGS)('beats weaker players: $variant, flor $flor', { timeout: 30_000 }, (config) => {
    for (const rival of [careless, quiet]) {
      const won = Array.from({ length: MATCHES }, (_, seed) => playMatch(config, [bot, rival], seed) === 0)
      expect(won.filter(Boolean).length).toBeGreaterThan(MATCHES / 2)
    }
  })

  const decide = (state: MatchState, seat: number) => bot(state, seat, seededRandom(1))

  it('accepts a truco with the best cards and refuses it with the worst', () => {
    const called = (hand: string) => applyAction(matchWith(['3c 2o 5b', hand]), 0, { type: 'truco' })
    expect(decide(called('1e 1b 4c'), 1).type).not.toBe('no-quiero')
    expect(decide(called('4c 4o 5e'), 1).type).toBe('no-quiero')
  })

  it('refuses an envido with 4 and wants it with 33', () => {
    const called = (hand: string) => applyAction(matchWith(['3c 2o 5b', hand]), 0, { type: 'envido', call: 'envido' })
    expect(decide(called('4c 11o 12e'), 1).type).toBe('no-quiero')
    expect(decide(called('7e 6e 4o'), 1).type).not.toBe('no-quiero')
  })

  it('never refuses when that would lose the match', () => {
    const state = applyAction(matchWith(['3c 2o 5b', '4c 4o 5e'], { scores: [29, 10] }), 0, { type: 'truco' })
    expect(decide(state, 1).type).not.toBe('no-quiero')
  })

  it('takes the trick with the cheapest card that wins it', () => {
    const state = applyAction(matchWith(['6c 2o 5b', '7e 3o 4b']), 0, { type: 'card', card: card('6c') })
    const played = applyAction({ ...state, hand: { ...state.hand, envidoClosed: true, stake: 4 } }, 1, {
      type: 'card',
      card: card('3o'),
    })
    expect(played.hand.tricks[0].winner).toBe(1)
    expect(decide({ ...state, hand: { ...state.hand, envidoClosed: true, stake: 4 } }, 1)).toEqual({
      type: 'card',
      card: card('3o'),
    })
  })
})
