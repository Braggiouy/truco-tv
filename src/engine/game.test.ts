import { describe, expect, it } from 'vitest'
import { applyAction, createMatch, envidoPoints, legalActions, nextHand, type Action, type MatchState } from './game'
import type { EnvidoCall, FlorBid, MatchConfig } from './rules'
import { card, matchWith, seededRandom } from './testing'
import { playerView, tableView } from './view'

const ENVIDO_CALLS = ['envido', 'real-envido', 'falta-envido']
const FLOR_BIDS = ['con-flor-envido', 'contraflor-al-resto']

function toAction(code: string): Action {
  if (/^\d/.test(code)) return { type: 'card', card: card(code) }
  if (ENVIDO_CALLS.includes(code)) return { type: 'envido', call: code as EnvidoCall }
  if (FLOR_BIDS.includes(code)) return { type: 'flor-bid', bid: code as FlorBid }
  return { type: code } as Action
}

/** Plays "seat:action" steps, e.g. "0:envido 1:quiero 0:3c". */
const play = (state: MatchState, steps: string) =>
  steps.split(' ').reduce((current, step) => {
    const [seat, code] = step.split(':')
    return applyAction(current, Number(seat), toAction(code))
  }, state)

const options = (state: MatchState, seat: number) =>
  legalActions(state, seat).map((action) =>
    action.type === 'envido' ? action.call : action.type === 'flor-bid' ? action.bid : action.type,
  )

const PLAIN = ['7e 6e 1b', '3c 3o 4b'] // envido 33 against 3

describe('tricks', () => {
  it('gives the hand to whoever wins two', () => {
    const end = play(matchWith(PLAIN), '0:7e 1:3c 0:1b')
    expect(end.hand.over).toBe(false)
    const over = play(end, '1:3o')
    expect(over.hand.over).toBe(true)
    expect(over.scores).toEqual([1, 0])
  })

  it('lets the second trick decide after a tied first, led by the mano', () => {
    const tied = play(matchWith(['3e 4e 1b', '3c 6o 4b']), '0:3e 1:3c')
    expect(tied.hand.turn).toBe(0)
    expect(play(tied, '0:4e 1:6o').scores).toEqual([0, 1])
  })

  it('gives a tied second or third trick to the winner of the first', () => {
    expect(play(matchWith(['7e 3e 4b', '6c 3o 4c']), '0:7e 1:6c 0:3e 1:3o').scores).toEqual([1, 0])
    const third = play(matchWith(['7e 4b 3e', '6c 7o 3o']), '0:7e 1:6c 0:4b 1:7o 1:3o 0:3e')
    expect(third.scores).toEqual([1, 0])
  })

  it('gives three ties to the mano', () => {
    const end = play(matchWith(['3e 6e 4b', '3c 6o 4c'], { mano: 1 }), '1:3c 0:3e 1:6o 0:6e 1:4c 0:4b')
    expect(end.scores).toEqual([0, 1])
  })

  it('does not tie when the best cards belong to partners', () => {
    const state = play(matchWith(['3e 6e 4b', '4c 5c 6o', '3c 7c 5b', '4o 5o 6b']), '0:3e 1:4c 2:3c 3:4o')
    expect(state.hand.tricks[0].winner).toBe(0)
  })
})

describe('truco', () => {
  it('raises up to vale cuatro, alternating teams', () => {
    const state = play(matchWith(PLAIN), '0:truco 1:quiero')
    expect(options(state, 0)).not.toContain('truco')
    const max = play(state, '0:7e 1:3c 0:1b 1:truco 0:truco')
    expect(options(max, 1)).toEqual(['quiero', 'no-quiero'])
    expect(play(max, '1:no-quiero').scores).toEqual([3, 0])
    expect(play(max, '1:quiero 1:3o').scores).toEqual([4, 0])
  })

  it('pays the previous stake when refused', () => {
    expect(play(matchWith(PLAIN), '0:truco 1:no-quiero').scores).toEqual([1, 0])
  })

  it('lets the envido go first', () => {
    const state = play(matchWith(PLAIN), '0:truco 1:envido 0:quiero')
    expect(state.scores).toEqual([2, 0])
    expect(options(state, 1)).toEqual(['quiero', 'no-quiero', 'truco'])
    expect(options(play(state, '1:quiero'), 0)).not.toContain('envido')
  })
})

describe('envido', () => {
  it.each([
    ['0:envido', 2, 1],
    ['0:real-envido', 3, 1],
    ['0:falta-envido', 30, 1],
    ['0:envido 1:envido', 4, 2],
    ['0:envido 1:real-envido', 5, 2],
    ['0:envido 1:envido 0:real-envido', 7, 4],
    ['0:envido 1:real-envido 0:falta-envido', 30, 5],
    ['0:envido 1:envido 0:real-envido 1:falta-envido', 30, 7],
  ])('%s is worth %i, or %i refused', (calls, accepted, refused) => {
    const state = play(matchWith(PLAIN, { scores: [0, 10] }), calls)
    const caller = calls.split(' ').length % 2 === 1 ? 0 : 1
    const won = (points: number, team: number) => (team === 0 ? [points, 10] : [0, 10 + points])
    expect(play(state, `${1 - caller}:quiero`).scores).toEqual(won(accepted, 0))
    expect(play(state, `${1 - caller}:no-quiero`).scores).toEqual(won(refused, caller))
  })

  it.each([
    ['argentino', 30, [14, 3], 30],
    ['argentino', 30, [15, 3], 15],
    ['argentino', 30, [22, 10], 8],
    ['argentino', 15, [4, 2], 11],
    ['uruguayo', 40, [14, 3], 26],
  ] as const)('the falta in %s to %i with %j is worth %i', (variant, target, scores, points) => {
    const standing = { config: { variant, players: 2, target } as const, scores: [scores[0], scores[1]] as [number, number] }
    expect(envidoPoints(standing, ['falta-envido'])).toBe(points)
  })

  it('goes to the mano on a tie', () => {
    const state = play(matchWith(['7e 6e 1b', '7o 6o 1c'], { mano: 1 }), '1:envido 0:quiero')
    expect(state.scores).toEqual([0, 2])
    expect(state.events).toContainEqual({ type: 'declare', seat: 0, value: null })
  })

  it('lets a partner answer back when their team is beaten', () => {
    const hands = ['5e 4e 1b', '4c 5o 6b', '7b 6b 1c', '7o 1o 4b']
    const state = play(matchWith(hands), '0:envido 1:quiero')
    expect(state.events.filter(({ type }) => type === 'declare')).toEqual([
      { type: 'declare', seat: 0, value: 29 },
      { type: 'declare', seat: 1, value: null },
      { type: 'declare', seat: 3, value: null },
    ])
    const beaten = play(matchWith(['5e 2e 1b', ...hands.slice(1)]), '0:envido 1:quiero')
    expect(beaten.events.filter(({ type }) => type === 'declare')).toEqual([
      { type: 'declare', seat: 0, value: 27 },
      { type: 'declare', seat: 1, value: null },
      { type: 'declare', seat: 3, value: 28 },
      { type: 'declare', seat: 2, value: 33 },
    ])
    expect(beaten.scores).toEqual([2, 0])
  })

  it('closes for a player who has played a card', () => {
    const state = play(matchWith(PLAIN), '0:7e 1:truco')
    expect(options(state, 0)).toEqual(['quiero', 'no-quiero', 'truco'])
  })
})

describe('flor', () => {
  const withFlor = (hands: string[]) => matchWith(hands, { variant: 'uruguayo', muestra: '7b' })
  const ONE_FLOR = ['7e 6e 5e', '3c 3o 4b']
  const TWO_FLORES = ['7e 6e 5e', '3c 4c 5c'] // 38 against 32

  it('must be sung before playing, for 3 points, and closes the envido', () => {
    const state = withFlor(ONE_FLOR)
    expect(options(state, 0)).toEqual(['flor'])
    const sung = play(state, '0:flor')
    expect(sung.scores).toEqual([3, 0])
    expect(options(sung, 0)).not.toContain('envido')
  })

  it('cancels an envido, then goes back to a pending truco', () => {
    const state = play(withFlor([...ONE_FLOR].reverse()), '0:truco')
    expect(options(state, 1)).toEqual(['flor'])
    expect(options(play(state, '1:flor'), 1)).toEqual(['quiero', 'no-quiero', 'truco'])
    const envido = play(withFlor([...ONE_FLOR].reverse()), '0:envido 1:flor')
    expect(envido.scores).toEqual([0, 3])
    expect(options(envido, 0)).toContain('card')
  })

  it('still counts for the rival of a player who goes to the mazo', () => {
    expect(play(withFlor([...ONE_FLOR].reverse()), '0:mazo').scores).toEqual([0, 4])
  })

  it.each([
    ['1:no-quiero', [3, 0]],
    ['1:quiero', [3, 0]],
    ['1:con-flor-envido 0:quiero', [5, 0]],
    ['1:con-flor-envido 0:no-quiero', [0, 3]],
    ['1:con-flor-envido 0:contraflor-al-resto 1:no-quiero', [5, 0]],
    ['1:contraflor-al-resto 0:quiero', [30, 0]],
  ])('flor against flor: %s', (steps, scores) => {
    const state = play(withFlor(TWO_FLORES), '0:flor')
    expect(play(state, steps).scores).toEqual(scores)
  })

  it('counts a flor for each partner', () => {
    const state = play(withFlor(['7e 6e 5e', '3c 3o 4b', '1c 4c 5c', '1b 6o 7o']), '0:flor')
    expect(state.scores).toEqual([6, 0])
  })

  it.each([
    ['the Argentinian version', {}],
    ['an Argentinian table that asks for it', { flor: true }],
    ['a Uruguayan table that plays without it', { variant: 'uruguayo', muestra: '7b', flor: false }],
  ] as const)('is not part of %s', (_, setup) => {
    const state = matchWith(ONE_FLOR, setup)
    expect(options(state, 0)).toContain('card')
    expect(options(state, 0)).not.toContain('flor')
  })
})

it('ends the match as soon as a team reaches the target', () => {
  const state = play(matchWith(PLAIN, { scores: [29, 29] }), '0:truco 1:envido 0:quiero')
  expect(state.winner).toBe(0)
  expect(state.scores).toEqual([30, 29])
  expect(options(state, 1)).toEqual([])
})

it('rejects moves out of turn and cards not held', () => {
  expect(() => play(matchWith(PLAIN), '1:3c')).toThrow()
  expect(() => play(matchWith(PLAIN), '0:3c')).toThrow()
})

describe('random matches', () => {
  const configs: MatchConfig[] = ([2, 4] as const).flatMap((players) => [
    { variant: 'argentino', players, target: 15 },
    { variant: 'uruguayo', players, target: 40 },
    { variant: 'uruguayo', players, target: 30, flor: false },
  ])

  it.each(configs)('$variant, $players players: always finish and never leak a card', (config) => {
    for (let seed = 0; seed < 150; seed++) {
      const random = seededRandom(seed)
      let state = createMatch(config, random)
      while (state.winner === null) {
        if (state.hand.over) {
          state = nextHand(state, random)
          continue
        }
        const { waitingFor } = tableView(state)
        expect(waitingFor.length, `seed ${seed} is stuck`).toBeGreaterThan(0)
        expectNoLeaks(state)
        const seat = waitingFor[Math.floor(random() * waitingFor.length)]
        const legal = legalActions(state, seat)
        state = applyAction(state, seat, legal[Math.floor(random() * legal.length)])
      }
      expect(Math.max(...state.scores)).toBe(config.target)
      expect(Math.min(...state.scores)).toBeLessThan(config.target)
    }
  })
})

function expectNoLeaks(state: MatchState) {
  const { held } = state.hand
  const shows = (view: object, cards: object[]) => cards.some((held) => JSON.stringify(view).includes(JSON.stringify(held)))
  expect(shows(tableView(state), held.flat())).toBe(false)
  held.forEach((_, seat) => {
    const others = held.filter((_, other) => other !== seat).flat()
    expect(shows(playerView(state, seat), others)).toBe(false)
  })
}
