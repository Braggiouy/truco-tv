import { DECK, envidoValue, florValue, hasFlor, sameCard, shuffled, trickStrength, type Card } from './cards'
import {
  assertValidConfig,
  ENVIDO_POINTS,
  FLOR_POINTS,
  MAX_STAKE,
  VARIANTS,
  type EnvidoCall,
  type FlorBid,
  type MatchConfig,
} from './rules'

/** Seats go around the table in playing order, so partners sit at the same parity. */
export type Seat = number
export type Team = 0 | 1

export type Action =
  | { type: 'card'; card: Card }
  | { type: 'truco' }
  | { type: 'envido'; call: EnvidoCall }
  | { type: 'flor' }
  | { type: 'flor-bid'; bid: FlorBid }
  | { type: 'quiero' }
  | { type: 'no-quiero' }
  | { type: 'mazo' }

/** Public things that happened in the last action, in order, for the TV to show. */
export type GameEvent =
  | { type: 'action'; seat: Seat; action: Action }
  /** value is null for "son buenas". */
  | { type: 'declare'; seat: Seat; value: number | null }
  | { type: 'trick'; winner: Seat | null }
  | { type: 'points'; team: Team; points: number; reason: 'truco' | 'envido' | 'flor' }

export interface Trick {
  plays: { seat: Seat; card: Card }[]
  /** null while in play and when tied (parda). */
  winner: Seat | null
}

export interface Hand {
  mano: Seat
  muestra: Card | null
  dealt: Card[][]
  held: Card[][]
  tricks: Trick[]
  turn: Seat
  stake: number
  /** The only team that may raise next; null before the first truco. */
  stakeOwner: Team | null
  truco: { by: Team } | null
  envido: { by: Team; calls: EnvidoCall[] } | null
  envidoClosed: boolean
  flor: { by: Team; bids: FlorBid[] } | null
  unsungFlores: Seat[]
  over: boolean
}

export interface MatchState {
  config: MatchConfig
  scores: [number, number]
  hand: Hand
  winner: Team | null
  events: GameEvent[]
}

/** The part of a match that says how close each team is to winning. */
type Standing = Pick<MatchState, 'config' | 'scores'>

export const teamOf = (seat: Seat) => (seat % 2) as Team
export const rivalOf = (team: Team) => (1 - team) as Team

export function createMatch(config: MatchConfig, random: () => number): MatchState {
  assertValidConfig(config)
  const mano = Math.floor(random() * config.players)
  return { config, scores: [0, 0], hand: dealHand(config, mano, random), winner: null, events: [] }
}

export function nextHand(state: MatchState, random: () => number): MatchState {
  if (!state.hand.over || state.winner !== null) throw new Error('There is no next hand to deal')
  const mano = (state.hand.mano + 1) % state.config.players
  return { ...state, hand: dealHand(state.config, mano, random), events: [] }
}

function dealHand(config: MatchConfig, mano: Seat, random: () => number): Hand {
  const deck = shuffled(DECK, random)
  const dealt = Array.from({ length: config.players }, () => deck.splice(0, 3))
  return createHand(config, mano, dealt, VARIANTS[config.variant].usesMuestra ? deck[0] : null)
}

export function createHand(config: MatchConfig, mano: Seat, dealt: Card[][], muestra: Card | null): Hand {
  const seats = dealt.map((_, seat) => seat)
  return {
    mano,
    muestra,
    dealt,
    held: dealt.map((cards) => [...cards]),
    tricks: [{ plays: [], winner: null }],
    turn: mano,
    stake: 1,
    stakeOwner: null,
    truco: null,
    envido: null,
    envidoClosed: false,
    flor: null,
    unsungFlores: config.flor ? seats.filter((seat) => hasFlor(dealt[seat], muestra)) : [],
    over: false,
  }
}

export function legalActions({ config, hand, winner }: MatchState, seat: Seat): Action[] {
  if (hand.over || winner !== null) return []
  const team = teamOf(seat)

  if (hand.flor) {
    const canAnswer = team !== hand.flor.by && hasFlor(hand.dealt[seat], hand.muestra)
    return canAnswer ? florAnswers(config, hand.flor.bids) : []
  }
  // A flor cancels the envido and is settled before the truco, so it is sung before anyone answers.
  if ((hand.envido || hand.truco) && hand.unsungFlores.length > 0) {
    return hand.unsungFlores.includes(seat) ? [{ type: 'flor' }] : []
  }
  if (hand.envido) {
    return team === hand.envido.by ? [] : [...answers(), ...envidoRaises(hand.envido.calls)]
  }
  if (hand.truco) {
    if (team === hand.truco.by) return []
    const canRaise = hand.stake + 1 < MAX_STAKE
    return [...answers(), ...(canRaise ? [{ type: 'truco' } as const] : []), ...envidoOpenings(hand, seat)]
  }
  if (hand.turn !== seat) return []
  if (hand.unsungFlores.includes(seat)) return [{ type: 'flor' }]

  const canCallTruco = hand.stake < MAX_STAKE && (hand.stakeOwner === null || hand.stakeOwner === team)
  return [
    ...hand.held[seat].map((card): Action => ({ type: 'card', card })),
    ...(canCallTruco ? [{ type: 'truco' } as const] : []),
    ...envidoOpenings(hand, seat),
    { type: 'mazo' },
  ]
}

const answers = (): Action[] => [{ type: 'quiero' }, { type: 'no-quiero' }]

function envidoOpenings(hand: Hand, seat: Seat): Action[] {
  const hasPlayed = hand.held[seat].length < 3
  return hand.envidoClosed || hasPlayed || hand.stake > 1 ? [] : envidoRaises([])
}

function envidoRaises(calls: EnvidoCall[]): Action[] {
  const raises: EnvidoCall[] = []
  if (!calls.includes('falta-envido')) {
    raises.push('falta-envido')
    if (!calls.includes('real-envido')) {
      raises.unshift('real-envido')
      if (calls.length < 2) raises.unshift('envido')
    }
  }
  return raises.map((call) => ({ type: 'envido', call }))
}

function florAnswers(config: MatchConfig, bids: FlorBid[]): Action[] {
  const { florShowdown, florRaise } = VARIANTS[config.variant]
  const canAccept = bids.length > 0 || florShowdown !== null
  const raises: FlorBid[] = bids.includes('contraflor-al-resto')
    ? []
    : bids.length > 0
      ? ['contraflor-al-resto']
      : [florRaise.bid, 'contraflor-al-resto']
  return [
    ...answers().filter(({ type }) => type !== 'quiero' || canAccept),
    ...raises.map((bid): Action => ({ type: 'flor-bid', bid })),
  ]
}

function isSameAction(a: Action, b: Action): boolean {
  if (a.type === 'card' && b.type === 'card') return sameCard(a.card, b.card)
  if (a.type === 'envido' && b.type === 'envido') return a.call === b.call
  if (a.type === 'flor-bid' && b.type === 'flor-bid') return a.bid === b.bid
  return a.type === b.type
}

/** Returns the state after the action, or throws if that seat can't do it now. */
export function applyAction(previous: MatchState, seat: Seat, requested: Action): MatchState {
  // Use our own copy of the action: the requested one comes from a phone and may carry anything else.
  const action = legalActions(previous, seat).find((legal) => isSameAction(legal, requested))
  if (!action) throw new Error(`Seat ${seat} can't do ${requested.type} now`)

  const state = structuredClone(previous)
  const { hand } = state
  const team = teamOf(seat)
  state.events = [{ type: 'action', seat, action }]

  switch (action.type) {
    case 'card':
      playCard(state, seat, action.card)
      break
    case 'truco':
      if (hand.truco) hand.stake++
      hand.truco = { by: team }
      break
    case 'envido':
      hand.envido = { by: team, calls: [...(hand.envido?.calls ?? []), action.call] }
      break
    case 'flor':
      singFlor(state, team)
      break
    case 'flor-bid':
      hand.flor = { by: team, bids: [...hand.flor!.bids, action.bid] }
      break
    case 'quiero':
      accept(state, team)
      break
    case 'no-quiero':
      refuse(state)
      break
    case 'mazo':
      goToMazo(state, team)
      break
  }
  return state
}

function award(state: MatchState, team: Team, points: number, reason: 'truco' | 'envido' | 'flor') {
  if (state.winner !== null) return
  const { target } = state.config
  state.scores[team] = Math.min(target, state.scores[team] + points)
  state.events.push({ type: 'points', team, points, reason })
  if (state.scores[team] === target) {
    state.winner = team
    state.hand.over = true
  }
}

function endHand(state: MatchState, winner: Team) {
  award(state, winner, state.hand.stake, 'truco')
  state.hand.over = true
}

function goToMazo(state: MatchState, team: Team) {
  const rival = rivalOf(team)
  const rivalFlores = state.hand.unsungFlores.filter((seat) => teamOf(seat) === rival)
  if (rivalFlores.length > 0) award(state, rival, rivalFlores.length * FLOR_POINTS, 'flor')
  endHand(state, rival)
}

function playCard(state: MatchState, seat: Seat, card: Card) {
  const { hand, config } = state
  const trick = hand.tricks[hand.tricks.length - 1]
  hand.held[seat] = hand.held[seat].filter((held) => !sameCard(held, card))
  trick.plays.push({ seat, card })
  if (trick.plays.length < config.players) {
    hand.turn = (seat + 1) % config.players
    return
  }

  trick.winner = trickWinner(trick, hand.muestra)
  state.events.push({ type: 'trick', winner: trick.winner })
  const winner = handWinner(hand)
  if (winner !== null) return endHand(state, winner)
  // The hand only goes on after a tie when every trick so far was tied, and those are led by the mano.
  hand.turn = trick.winner ?? hand.mano
  hand.tricks.push({ plays: [], winner: null })
}

function trickWinner({ plays }: Trick, muestra: Card | null): Seat | null {
  const strengths = plays.map(({ card }) => trickStrength(card, muestra))
  const best = plays.filter((_, i) => strengths[i] === Math.max(...strengths))
  return best.every(({ seat }) => teamOf(seat) === teamOf(best[0].seat)) ? best[0].seat : null
}

function handWinner({ tricks, mano }: Hand): Team | null {
  const winners = tricks.map(({ winner }) => (winner === null ? null : teamOf(winner)))
  const decided = winners.filter((team) => team !== null)
  for (const team of [0, 1] as const) {
    if (decided.filter((winner) => winner === team).length === 2) return team
  }
  const hasTie = decided.length < winners.length
  if (hasTie && decided.length > 0) return decided[0]
  return tricks.length === 3 ? teamOf(mano) : null
}

function singFlor(state: MatchState, team: Team) {
  const { hand } = state
  const flores = florSeats(hand)
  hand.envido = null
  hand.envidoClosed = true
  hand.unsungFlores = []
  if (flores.some((seat) => teamOf(seat) !== team)) hand.flor = { by: team, bids: [] }
  else award(state, team, flores.length * FLOR_POINTS, 'flor')
}

const florSeats = (hand: Hand) =>
  hand.dealt.map((_, seat) => seat).filter((seat) => hasFlor(hand.dealt[seat], hand.muestra))

function accept(state: MatchState, team: Team) {
  const { hand } = state
  if (hand.flor) {
    const seats = florSeats(hand)
    const extraFlores = seats.length - 2
    const points = florBidPoints(state, hand.flor.bids) + extraFlores * FLOR_POINTS
    hand.flor = null
    award(state, showdown(state, seats, florValue), points, 'flor')
  } else if (hand.envido) {
    const points = envidoPoints(state, hand.envido.calls)
    hand.envido = null
    hand.envidoClosed = true
    const seats = hand.dealt.map((_, seat) => seat)
    award(state, showdown(state, seats, envidoValue), points, 'envido')
  } else {
    hand.truco = null
    hand.stake++
    hand.stakeOwner = team
  }
}

function refuse(state: MatchState) {
  const { hand } = state
  if (hand.flor) {
    const { by, bids } = hand.flor
    const extraFlores = florSeats(hand).filter((seat) => teamOf(seat) === by).length - 1
    const refused = bids.length > 1 ? florBidPoints(state, bids.slice(0, -1)) : VARIANTS[state.config.variant].florRefused
    hand.flor = null
    award(state, by, refused + extraFlores * FLOR_POINTS, 'flor')
  } else if (hand.envido) {
    const { by, calls } = hand.envido
    hand.envido = null
    hand.envidoClosed = true
    award(state, by, Math.max(1, envidoPoints(state, calls.slice(0, -1))), 'envido')
  } else {
    endHand(state, hand.truco!.by)
  }
}

/** What the leading team still needs to win the match. */
const faltaPoints = ({ config, scores }: Standing) => config.target - Math.max(...scores)

export function envidoPoints(state: Standing, calls: EnvidoCall[]): number {
  return calls.reduce(
    (points, call) => (call === 'falta-envido' ? faltaPoints(state) : points + ENVIDO_POINTS[call]),
    0,
  )
}

function florBidPoints(state: MatchState, bids: FlorBid[]): number {
  const { florShowdown, florRaise } = VARIANTS[state.config.variant]
  if (bids.includes('contraflor-al-resto')) return faltaPoints(state)
  return bids.length > 0 ? florRaise.points : florShowdown!
}

/** Players declare from the mano on, and only when they beat what is on the table. Ties go to whoever is closer to the mano. */
function showdown(state: MatchState, seats: Seat[], valueOf: typeof envidoValue): Team {
  const { hand, config, events } = state
  const distance = (seat: Seat) => (seat - hand.mano + config.players) % config.players
  const pending = seats
    .map((seat) => ({ seat, value: valueOf(hand.dealt[seat], hand.muestra) }))
    .sort((a, b) => distance(a.seat) - distance(b.seat))

  let best = pending.shift()!
  events.push({ type: 'declare', ...best })
  for (;;) {
    const next = pending.findIndex(({ seat }) => teamOf(seat) !== teamOf(best.seat))
    if (next < 0) return teamOf(best.seat)
    const [rival] = pending.splice(next, 1)
    const isCloser = distance(rival.seat) < distance(best.seat)
    const beats = rival.value > best.value || (rival.value === best.value && isCloser)
    events.push({ type: 'declare', seat: rival.seat, value: beats ? rival.value : null })
    if (beats) best = rival
  }
}
