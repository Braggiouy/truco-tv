import type { Card } from '../engine/cards'
import type { Action } from '../engine/game'
import type { EnvidoCall, FlorBid } from '../engine/rules'
import type { TableView } from '../engine/view'

type PublicHand = TableView['hand']

const FIGURES: Partial<Record<number, string>> = { 10: 'Sota', 11: 'Caballo', 12: 'Rey' }
const TRUCO_CALLS = ['Truco', 'Retruco', 'Vale cuatro'] as const

const CALLS = {
  envido: 'Envido',
  'real-envido': 'Real envido',
  'falta-envido': 'Falta envido',
  'con-flor-envido': 'Con flor envido',
  'contraflor-al-resto': 'Contraflor al resto',
  flor: 'Flor',
  quiero: 'Quiero',
  'no-quiero': 'No quiero',
  mazo: 'Me voy al mazo',
} as const satisfies Record<EnvidoCall | FlorBid | 'flor' | 'quiero' | 'no-quiero' | 'mazo', string>

export type CallName = (typeof TRUCO_CALLS)[number] | (typeof CALLS)[keyof typeof CALLS]

export const cardName = ({ rank, suit }: Card) => `${FIGURES[rank] ?? rank} de ${suit}`

/** The name of the call that puts the hand at that stake. */
const trucoCall = (stake: number) => TRUCO_CALLS[stake - 2]

function actionName(action: Action, trucoStake: number): string {
  switch (action.type) {
    case 'card':
      return cardName(action.card)
    case 'truco':
      return trucoCall(trucoStake)
    case 'envido':
      return CALLS[action.call]
    case 'flor-bid':
      return CALLS[action.bid]
    default:
      return CALLS[action.type]
  }
}

/** For a button: what the player would be saying. */
export function offerName(action: Action, hand: PublicHand): string {
  if (action.type === 'quiero' && hand.flor?.bids.length === 0) return 'La mía flor'
  return actionName(action, hand.stake + (hand.truco ? 2 : 1))
}

/** For the table: the call the player has just made. */
export const madeCall = (action: Action, hand: PublicHand) => actionName(action, hand.stake + 1) as CallName

/** Array.at is missing from older TVs. */
const last = <T>(items: T[]): T | undefined => items[items.length - 1]

/** The call waiting for an answer, if any. */
export function pendingCall({ flor, envido, truco, stake }: PublicHand): string | null {
  if (flor) return CALLS[last(flor.bids) ?? 'flor']
  if (envido) return CALLS[last(envido.calls)!]
  return truco && trucoCall(stake + 1)
}
