export type Variant = 'argentino' | 'uruguayo'
export type EnvidoCall = 'envido' | 'real-envido' | 'falta-envido'
export type FlorBid = 'con-flor-envido' | 'contraflor-al-resto'

export const PLAYER_COUNTS = [2, 4] as const

export interface MatchConfig {
  variant: Variant
  players: (typeof PLAYER_COUNTS)[number]
  target: number
  /** One of the two players is the machine. */
  bot?: boolean
}

interface VariantRules {
  usesMuestra: boolean
  targets: number[]
  usesFlor: boolean
}

export const FLOR_POINTS = 3
export const CON_FLOR_ENVIDO_POINTS = 5
export const ENVIDO_POINTS = { envido: 2, 'real-envido': 3 }
export const MAX_STAKE = 4

/** The numbers that change from table to table; docs/rules.md explains each one. */
export const VARIANTS: Record<Variant, VariantRules> = {
  argentino: {
    usesMuestra: false,
    targets: [15, 30],
    usesFlor: false,
  },
  uruguayo: {
    usesMuestra: true,
    targets: [30, 40],
    usesFlor: true,
  },
}

export function assertValidConfig({ variant, players, target, bot }: MatchConfig) {
  if (!PLAYER_COUNTS.includes(players)) throw new Error(`Truco is not played by ${players}`)
  if (bot && players !== 2) throw new Error('The bot only plays 1v1')
  if (!VARIANTS[variant].targets.includes(target)) throw new Error(`${variant} is not played to ${target}`)
}
