import type { CallName } from '../client/texts'

/** What people say at the table for each call. Changing one needs its recording: npm run voices. */
export const PHRASES: Record<CallName, string[]> = {
  Truco: ['¡Truco!', '¡Che, truco!', '¡Te canto truco!'],
  Retruco: ['¡Quiero retruco!', '¡Quiero, y retruco!'],
  'Vale cuatro': ['¡Quiero vale cuatro!', '¡Quiero, y vale cuatro!'],
  Envido: ['¡Envido!', '¡Te canto envido!'],
  'Real envido': ['¡Real envido!', '¡Che, real envido!', '¡Te canto real envido!'],
  'Falta envido': ['¡Falta envido!', '¡Falta envido, y que sea lo que Dios quiera!'],
  Flor: ['¡Tengo flor!', '¡Acá hay flor!'],
  'Con flor envido': ['¡Con flor envido!'],
  'Contraflor al resto': ['¡Contraflor al resto!'],
  Quiero: ['¡Quiero!', '¡Dale, quiero!', '¡Quiero, cómo no!'],
  'No quiero': ['No quiero.', 'No, no quiero.'],
  'Me voy al mazo': ['Me voy al mazo.', 'Bueno, me voy al mazo.'],
}

/** The envido goes before a truco nobody has answered yet. */
export const ENVIDO_FIRST = '¡El envido está primero!'
export const GOOD = 'Son buenas.'
export const iHave = (value: number) => `Tengo ${value}.`
export const areBetter = (value: number) => `¡${value} son mejores!`

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i)

/** What an envido or a flor can be worth. */
const VALUES = [...range(0, 7), ...range(20, 47)]

/** Everything that has a recording. */
export const RECORDED = [
  ...Object.values(PHRASES).flat(),
  ENVIDO_FIRST,
  GOOD,
  ...VALUES.flatMap((value) => [iHave(value), areBetter(value)]),
]

/** The file name of a phrase's recording. */
export const clipName = (phrase: string) =>
  phrase
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/ /g, '-')
