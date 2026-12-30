import { existsSync } from 'node:fs'
import { expect, test } from 'vitest'
import { clipName, RECORDED } from './phrases'
import { VOICES } from './useVoice'

test.each(VOICES)('every phrase has its recording: %s', (voice) => {
  const isMissing = (phrase: string) => !existsSync(new URL(`voices/${voice}/${clipName(phrase)}.mp3`, import.meta.url))
  expect(RECORDED.filter(isMissing)).toEqual([])
})
