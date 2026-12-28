import { DECK, envidoValue, florValue, hasFlor, sameCard, shuffled, trickStrength, type Card } from './cards'
import { applyAction, envidoPoints, rivalOf, teamOf, type Action, type MatchState, type Seat } from './game'
import type { EnvidoCall } from './rules'
import { playerView, type PlayerView } from './view'

type Random = () => number

export const BOT_NAME = 'Tito'
export const BOT_THINKING_TIME = 1_300

const WORLDS = 40
const FLOR_WORLDS = 1500
/** Players who call tend to have something, so the weakest hands they could hold are left out. */
const UNLIKELY_CALLERS = 0.4

/**
 * Chooses a move in a 1v1 from what that player can see, never from the rival's cards.
 * It imagines many hands the rival could hold and plays them out to estimate its chances.
 */
export function chooseAction(view: PlayerView, random: Random): Action {
  const { actions, hand } = view
  if (actions.length === 1) return actions[0]
  if (hand.flor) return answerFlor(view, random)
  if (hand.envido) return answerEnvido(view, hand.envido.calls, random)
  if (hand.truco) return answerTruco(view, random)
  return takeTurn(view, random)
}

/** The match after the bot, sitting there, makes its move. */
export const playAsBot = (match: MatchState, seat: Seat, random: Random): MatchState =>
  applyAction(match, seat, chooseAction(playerView(match, seat), random))

function takeTurn(view: PlayerView, random: Random): Action {
  const { card, chance } = bestCard(view, random)
  const bluffs = random() < 0.07

  const envido = raiseEnvido(view, bluffs ? 0.7 : envidoChance(view, random, false))
  if (envido) return envido

  const wantsTruco = chance > 0.65 ? random() < 0.75 : bluffs
  return (wantsTruco && find(view, 'truco')) || { type: 'card', card }
}

function answerTruco(view: PlayerView, random: Random): Action {
  const envido = raiseEnvido(view, envidoChance(view, random, false))
  if (envido) return envido

  const { stake } = view.hand
  const chance = handChance(view, random) - 0.1
  if (chance > 0.7) return find(view, 'truco') ?? { type: 'quiero' }
  return acceptIfWorthIt(view, chance, stake + 1, stake)
}

function answerEnvido(view: PlayerView, calls: EnvidoCall[], random: Random): Action {
  const chance = envidoChance(view, random, true)
  const refused = Math.max(1, envidoPoints(view, calls.slice(0, -1)))
  return raiseEnvido(view, chance - 0.1) ?? acceptIfWorthIt(view, chance, envidoPoints(view, calls), refused)
}

function answerFlor(view: PlayerView, random: Random): Action {
  const chance = florChance(view, random)
  const raise = view.actions.find(({ type }) => type === 'flor-bid')
  const isAllIn = view.hand.flor!.bids.includes('contraflor-al-resto')
  if (raise && chance > 0.6) return raise
  return (chance > (isAllIn ? 0.6 : 0.35) && find(view, 'quiero')) || { type: 'no-quiero' }
}

/** Accepting is worth it when the expected loss is smaller than what refusing gives away. */
function acceptIfWorthIt(view: PlayerView, chance: number, accepted: number, refused: number): Action {
  const rivalScore = view.scores[rivalOf(teamOf(view.seat))]
  const refusingLosesMatch = rivalScore + refused >= view.config.target
  const isWorthIt = chance > (accepted - refused) / (2 * accepted)
  return { type: refusingLosesMatch || isWorthIt ? 'quiero' : 'no-quiero' }
}

const find = ({ actions }: PlayerView, type: Action['type']) => actions.find((action) => action.type === type)

/** The strongest envido call this chance deserves, if it can be made now. */
function raiseEnvido({ actions }: PlayerView, chance: number): Action | undefined {
  const deserved: EnvidoCall[] = []
  if (chance > 0.95) deserved.push('falta-envido')
  if (chance > 0.82) deserved.push('real-envido')
  if (chance > 0.6) deserved.push('envido')
  return deserved
    .reverse()
    .map((call) => actions.find((action) => action.type === 'envido' && action.call === call))
    .find((action) => action !== undefined)
}

const playedBy = ({ hand }: PlayerView, seat: Seat) =>
  hand.tricks.flatMap(({ plays }) => plays).filter((play) => play.seat === seat).map(({ card }) => card)

const rivalSeat = ({ seat }: PlayerView): Seat => 1 - seat

/** All three cards the rival could have been dealt, given everything on show. */
function imagineRival(view: PlayerView, count: number, random: Random): Card[][] {
  const played = playedBy(view, rivalSeat(view))
  const seen = [...played, ...playedBy(view, view.seat), ...view.cards]
  if (view.hand.muestra) seen.push(view.hand.muestra)
  const unseen = DECK.filter((card) => !seen.some((other) => sameCard(card, other)))
  return Array.from({ length: count }, () => [...played, ...shuffled(unseen, random).slice(0, 3 - played.length)])
}

/** Share of these rival values that ours beats; ties go to the mano. */
function shareBeaten(view: PlayerView, own: number, rivals: number[]): number {
  const isMano = view.hand.mano === view.seat
  return rivals.filter((rival) => own > rival || (own === rival && isMano)).length / rivals.length
}

const ownDealt = (view: PlayerView) => [...playedBy(view, view.seat), ...view.cards]

function envidoChance(view: PlayerView, random: Random, rivalCalled: boolean): number {
  const { muestra } = view.hand
  const rivals = imagineRival(view, 200, random)
    .map((cards) => envidoValue(cards, muestra))
    .sort((a, b) => a - b)
  const likely = rivalCalled ? rivals.slice(rivals.length * UNLIKELY_CALLERS) : rivals
  return shareBeaten(view, envidoValue(ownDealt(view), muestra), likely)
}

function florChance(view: PlayerView, random: Random): number {
  const { muestra } = view.hand
  const rivals = imagineRival(view, FLOR_WORLDS, random)
    .filter((cards) => hasFlor(cards, muestra))
    .map((cards) => florValue(cards, muestra))
  return rivals.length > 0 ? shareBeaten(view, florValue(ownDealt(view), muestra), rivals) : 0.5
}

/** Our card with the best chance of winning the hand; between equals, the weakest. */
function bestCard(view: PlayerView, random: Random): { card: Card; chance: number } {
  const worlds = imagineWorlds(view, random)
  const weakestFirst = [...view.cards].sort(byStrength(view.hand.muestra))
  const options = weakestFirst.map((card) => ({
    card,
    chance: share(worlds, (world) => wins(applyAction(world, view.seat, { type: 'card', card }), view.seat)),
  }))
  return options.reduce((best, option) => (option.chance > best.chance ? option : best))
}

const handChance = (view: PlayerView, random: Random) =>
  share(imagineWorlds(view, random), (world) => wins(world, view.seat))

const share = <T>(items: T[], test: (item: T) => boolean) => items.filter(test).length / items.length

/** Complete matches that fit what we see, with only the cards left to play. */
function imagineWorlds(view: PlayerView, random: Random): MatchState[] {
  const rival = rivalSeat(view)
  const { cardsLeft, ...hand } = view.hand
  return imagineRival(view, WORLDS, random).map((rivalCards) => {
    const held: Card[][] = []
    held[view.seat] = view.cards
    held[rival] = rivalCards.slice(3 - cardsLeft[rival])
    return {
      config: view.config,
      scores: [0, 0],
      winner: null,
      events: [],
      hand: { ...hand, held, dealt: held, truco: null, envido: null, flor: null, envidoClosed: true, unsungFlores: [] },
    }
  })
}

/** Plays the cards that are left, sensibly on both sides, and says whether that seat wins the hand. */
function wins(state: MatchState, seat: Seat): boolean {
  while (!state.hand.over) {
    const { hand } = state
    state = applyAction(state, hand.turn, { type: 'card', card: sensibleCard(hand) })
  }
  return state.scores[teamOf(seat)] > 0
}

/** Beats the card on the table as cheaply as possible, or throws the weakest. Leads with the strongest. */
function sensibleCard({ held, turn, tricks, muestra }: MatchState['hand']): Card {
  const cards = [...held[turn]].sort(byStrength(muestra))
  const toBeat = tricks[tricks.length - 1].plays[0]?.card
  if (!toBeat) return cards[cards.length - 1]
  return cards.find((card) => trickStrength(card, muestra) > trickStrength(toBeat, muestra)) ?? cards[0]
}

const byStrength = (muestra: Card | null) => (a: Card, b: Card) =>
  trickStrength(a, muestra) - trickStrength(b, muestra)
