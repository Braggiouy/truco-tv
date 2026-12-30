import type { CallName } from '../client/texts'
import type { Variant } from '../engine/rules'

/** The same for both countries. Only Uruguayans get to say the ones about the flor. */
const SHARED = {
  'Vale cuatro': ['¡Quiero vale cuatro!', '¡Quiero, y vale cuatro!'],
  'Real envido': ['¡Real envido!', '¡Te canto real envido!'],
  Flor: ['¡Acá hay flor!', '¡Flor, gurises!'],
  'Con flor envido': ['¡Con flor envido!'],
  'Contraflor al resto': ['¡Contraflor al resto!'],
}

/** What people say at the table for each call. Changing one needs its recording: npm run voices. */
export const PHRASES: Record<Variant, Record<CallName, string[]>> = {
  argentino: {
    ...SHARED,
    Truco: ['¡Truco, che!', '¡Truco, papá!'],
    Retruco: ['¡Mirá vos! ¡Quiero retruco!', '¡Quiero, y retruco!'],
    Envido: ['¡Envido, maestro!', '¡Te canto envido!'],
    'Falta envido': ['¡Falta envido!', '¡Falta envido, y que sea lo que Dios quiera!'],
    Quiero: ['¡Dale, quiero!', '¡Quiero, cómo no!'],
    'No quiero': ['No quiero.', 'No, che, no quiero.'],
    'Me voy al mazo': ['Me voy al mazo, nomás.'],
  },
  uruguayo: {
    ...SHARED,
    Truco: ['¡Truco, bo!', "¡Vamo' arriba, truco!"],
    Retruco: ['¡Ta, quiero! ¡Y retruco!', '¡Quiero, y retruco!'],
    Envido: ['¡Bo, envido!', '¡Te canto envido!'],
    'Falta envido': ['¡Falta envido!', '¡Falta envido, y a llorar al cuartito!'],
    Quiero: ['¡Ta, quiero!', '¡Quiero!'],
    'No quiero': ['No quiero.', 'No quiero, bo.'],
    'Me voy al mazo': ['Ta, me voy al mazo.'],
  },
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
  ...new Set(Object.values(PHRASES).flatMap((calls) => Object.values(calls).flat())),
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
