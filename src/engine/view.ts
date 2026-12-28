import { envidoValue, type Card } from './cards'
import { legalActions, type Action, type Hand, type MatchState, type Seat } from './game'

type PublicHand = Omit<Hand, 'dealt' | 'held' | 'unsungFlores'> & { cardsLeft: number[] }

/** What the TV shows: nothing here may reveal a card that hasn't been played. */
export interface TableView extends Omit<MatchState, 'hand'> {
  hand: PublicHand
  waitingFor: Seat[]
}

export interface PlayerView extends TableView {
  seat: Seat
  cards: Card[]
  envido: number
  actions: Action[]
}

export function tableView(state: MatchState): TableView {
  const { dealt: _dealt, held, unsungFlores: _unsungFlores, ...hand } = state.hand
  return {
    ...state,
    hand: { ...hand, cardsLeft: held.map((cards) => cards.length) },
    waitingFor: held.map((_, seat) => seat).filter((seat) => legalActions(state, seat).length > 0),
  }
}

export function playerView(state: MatchState, seat: Seat): PlayerView {
  return {
    ...tableView(state),
    seat,
    cards: state.hand.held[seat],
    envido: envidoValue(state.hand.dealt[seat], state.hand.muestra),
    actions: legalActions(state, seat),
  }
}
