import { existsSync } from 'node:fs'
import { expect, test } from 'vitest'
import { clipName, RECORDED } from './phrases'

test('every phrase has its recording', () => {
  const isMissing = (phrase: string) => !existsSync(new URL(`voices/${clipName(phrase)}.mp3`, import.meta.url))
  expect(RECORDED.filter(isMissing)).toEqual([])
})
