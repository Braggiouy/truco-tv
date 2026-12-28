import type { Action, Seat } from './engine/game'
import type { MatchConfig } from './engine/rules'
import type { PlayerView, TableView } from './engine/view'

/** Letters only, without vowels or lookalikes, so codes are easy to read across the room and never spell a word. */
export const CODE_LETTERS = 'BCDFGHJKMNPRTWXZ'
export const CODE_LENGTH = 4
export const NAME_MAX_LENGTH = 12

export type ClientMessage =
  | { type: 'watch' }
  | { type: 'join'; token: string; name: string }
  /** Gives up the seat. In a match it waits, with its cards, for them or somebody else to take it. */
  | { type: 'leave' }
  /** Swaps places with whoever is there, before the match. */
  | { type: 'sit'; seat: Seat }
  | { type: 'configure'; config: MatchConfig }
  | { type: 'start' }
  | { type: 'lobby' }
  /** version is the one the player was looking at, so a late double tap can't answer the next call. */
  | { type: 'action'; version: number; action: Action }

export type Rejection = 'missing' | 'full'

export type ServerMessage<Match = TableView | PlayerView> =
  | { type: 'room'; room: RoomView<Match> }
  | { type: 'rejected'; reason: Rejection }

export interface RoomView<Match = TableView | PlayerView> {
  version: number
  config: MatchConfig
  /** The seat of whoever receives this; null for the TV. */
  seat: Seat | null
  players: ({ name: string; connected: boolean } | null)[]
  match: Match | null
}
