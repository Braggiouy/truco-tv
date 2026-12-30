export type Variant = 'argentino' | 'uruguayo'
export type EnvidoCall = 'envido' | 'real-envido' | 'falta-envido'
export type FlorBid = 'con-flor-envido' | 'contraflor-al-resto'

export const PLAYER_COUNTS = [2, 4] as const

export interface MatchConfig {
  variant: Variant
  players: (typeof PLAYER_COUNTS)[number]
  target: number
  /** Whether a table that may play flor does; it does unless told not to. */
  flor?: boolean
  /** One of the two players is the machine. */
  bot?: boolean
}

interface VariantRules {
  usesMuestra: boolean
  targets: number[]
  allowsFlor: boolean
  /** With nobody in the buenas yet, the falta is worth the whole match. */
  faltaFromMalasWins: boolean
}

/** Matches to 15 are played straight through; longer ones are split into malas and buenas. */
export const halvesOf = (target: number) => (target > 15 ? [target / 2, target / 2] : [target])

export const FLOR_POINTS = 3
export const CON_FLOR_ENVIDO_POINTS = 5
export const ENVIDO_POINTS = { envido: 2, 'real-envido': 3 }
export const MAX_STAKE = 4

/** The numbers that change from table to table; docs/rules.md explains each one. */
export const VARIANTS: Record<Variant, VariantRules> = {
  argentino: {
    usesMuestra: false,
    targets: [15, 30],
    allowsFlor: false,
    faltaFromMalasWins: true,
  },
  uruguayo: {
    usesMuestra: true,
    targets: [30, 40],
    allowsFlor: true,
    faltaFromMalasWins: false,
  },
}

export const usesFlor = ({ variant, flor = true }: MatchConfig) => VARIANTS[variant].allowsFlor && flor

export function assertValidConfig({ variant, players, target, bot }: MatchConfig) {
  if (!PLAYER_COUNTS.includes(players)) throw new Error(`Truco is not played by ${players}`)
  if (bot && players !== 2) throw new Error('The bot only plays 1v1')
  if (!VARIANTS[variant].targets.includes(target)) throw new Error(`${variant} is not played to ${target}`)
}
