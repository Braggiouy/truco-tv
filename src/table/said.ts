import { madeCall } from '../client/texts'
import type { Seat } from '../engine/game'
import type { TableView } from '../engine/view'
import { areBetter, ENVIDO_FIRST, GOOD, iHave, PHRASES } from './phrases'

export interface Said {
  seat: Seat
  phrase: string
}

const anyOf = (phrases: string[]) => phrases[Math.floor(Math.random() * phrases.length)]

/** What has just been said, in order. */
export function whatWasSaid({ config, events, hand }: TableView): Said[] {
  let best: number | null = null
  return events.flatMap((event): Said[] => {
    if (event.type === 'action' && event.action.type !== 'card') {
      const { seat, action } = event
      const isFirst = action.type === 'envido' && hand.truco !== null && hand.envido?.calls.length === 1
      return [{ seat, phrase: isFirst ? ENVIDO_FIRST : anyOf(PHRASES[config.variant][madeCall(action, hand)]) }]
    }
    if (event.type !== 'declare') return []
    const { seat, value } = event
    if (value === null) return [{ seat, phrase: GOOD }]
    const isBetter = best !== null && value > best
    best = value
    return [{ seat, phrase: isBetter ? areBetter(value) : iHave(value) }]
  })
}
