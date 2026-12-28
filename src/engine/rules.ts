export type Variant = 'argentino' | 'uruguayo'
export type EnvidoCall = 'envido' | 'real-envido' | 'falta-envido'
export type FlorBid = 'contraflor' | 'con-flor-envido' | 'contraflor-al-resto'

export interface MatchConfig {
  variant: Variant
  players: 2 | 4
  target: number
  flor: boolean
}

interface VariantRules {
  usesMuestra: boolean
  targets: number[]
  florIsOptional: boolean
  /** What the other team gets when a flor is not contested. */
  florRefused: number
  /** What comparing flores without raising is worth, or null when that isn't allowed. */
  florShowdown: number | null
  florRaise: { bid: FlorBid; points: number }
}

export const FLOR_POINTS = 3
export const ENVIDO_POINTS = { envido: 2, 'real-envido': 3 }
export const MAX_STAKE = 4

/** The numbers that change from table to table; docs/rules.md explains each one. */
export const VARIANTS: Record<Variant, VariantRules> = {
  argentino: {
    usesMuestra: false,
    targets: [15, 30],
    florIsOptional: true,
    florRefused: 4,
    florShowdown: null,
    florRaise: { bid: 'contraflor', points: 6 },
  },
  uruguayo: {
    usesMuestra: true,
    targets: [30, 40],
    florIsOptional: false,
    florRefused: 3,
    florShowdown: 3,
    florRaise: { bid: 'con-flor-envido', points: 5 },
  },
}

export function assertValidConfig({ variant, target, flor }: MatchConfig) {
  const rules = VARIANTS[variant]
  if (!rules.targets.includes(target)) throw new Error(`${variant} is not played to ${target}`)
  if (!flor && !rules.florIsOptional) throw new Error(`${variant} is always played with flor`)
}
