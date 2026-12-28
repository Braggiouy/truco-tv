import { useEffect, useState } from 'react'
import { spokenName } from '../client/texts'
import type { GameEvent, Seat } from '../engine/game'
import type { TableView } from '../engine/view'

const SPEECH_TIME = 5_000

function wordsOf(event: GameEvent, seat: Seat, match: TableView): string | null {
  if (event.type === 'action' && event.seat === seat && event.action.type !== 'card') {
    return spokenName(event.action, match.hand)
  }
  if (event.type === 'declare' && event.seat === seat) return event.value === null ? 'Son buenas' : String(event.value)
  return null
}

/** What each seat has just said. It stays a few seconds, even if play goes on. */
export function useSpeech(match: TableView, version: number, seat: Seat): string | null {
  const [speech, setSpeech] = useState<{ text: string } | null>(null)

  useEffect(() => {
    const words = match.events.map((event) => wordsOf(event, seat, match)).filter((text) => text !== null)
    if (words.length > 0) setSpeech({ text: words.join(' ') })
  }, [version])

  useEffect(() => {
    if (!speech) return
    const timer = window.setTimeout(() => setSpeech(null), SPEECH_TIME)
    return () => window.clearTimeout(timer)
  }, [speech])

  return speech?.text ?? null
}
