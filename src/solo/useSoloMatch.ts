import { useEffect, useState } from 'react'
import { chooseAction } from '../engine/bot'
import { applyAction, createMatch, legalActions, nextHand, type Action, type MatchState } from '../engine/game'
import type { MatchConfig } from '../engine/rules'
import { playerView } from '../engine/view'
import { random } from '../random'

export const YOU = 0
export const BOT = 1

const BOT_THINKING_TIME = 1_300
const NEXT_HAND_DELAY = 5_000

/** A match against the bot, played entirely in this page. */
export function useSoloMatch() {
  const [{ match, version }, setState] = useState<{ match: MatchState | null; version: number }>({
    match: null,
    version: 0,
  })
  const update = (change: (match: MatchState | null) => MatchState | null) =>
    setState(({ match, version }) => ({ match: change(match), version: version + 1 }))

  useEffect(() => {
    if (!match || match.winner !== null) return
    const step = match.hand.over
      ? { delay: NEXT_HAND_DELAY, next: () => nextHand(match, random) }
      : legalActions(match, BOT).length > 0
        ? {
            delay: BOT_THINKING_TIME,
            next: () => applyAction(match, BOT, chooseAction(playerView(match, BOT), random)),
          }
        : null
    if (!step) return
    const timer = window.setTimeout(() => update(step.next), step.delay)
    return () => window.clearTimeout(timer)
  }, [match])

  return {
    match,
    version,
    start: (config: MatchConfig) => update(() => createMatch(config, random)),
    play: (action: Action) => update((match) => match && applyAction(match, YOU, action)),
    leave: () => update(() => null),
  }
}
