import { useEffect, useState } from 'react'
import type { Seat } from '../engine/game'
import type { Said } from './said'

const SPEECH_TIME = 5_000

/** What a seat has just said. It stays a few seconds, even if play goes on. */
export function useSpeech(said: Said[], seat: Seat): string | null {
  const [speech, setSpeech] = useState<{ text: string } | null>(null)

  useEffect(() => {
    const phrases = said.filter((one) => one.seat === seat).map(({ phrase }) => phrase)
    if (phrases.length > 0) setSpeech({ text: phrases.join(' ') })
  }, [said])

  useEffect(() => {
    if (!speech) return
    const timer = window.setTimeout(() => setSpeech(null), SPEECH_TIME)
    return () => window.clearTimeout(timer)
  }, [speech])

  return speech?.text ?? null
}
