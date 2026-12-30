import { usesFlor, VARIANTS, type MatchConfig, type Variant } from '../engine/rules'
import type { MenuKit } from './button'
import type { Music } from './useMusic'
import { VOICES, type Voice, type VoiceName } from './useVoice'

const VARIANT_NAMES: Record<Variant, string> = { uruguayo: 'Uruguayo', argentino: 'Argentino' }

const VOICE_NAMES: Record<VoiceName, string> = { hombre: 'Hombre', mujer: 'Mujer' }

const FORMATS = {
  '1v1': { name: '1 contra 1', players: 2, bot: false },
  '2v2': { name: '2 contra 2', players: 4, bot: false },
  bot: { name: 'Contra la máquina', players: 2, bot: true },
} as const
type Format = keyof typeof FORMATS

const WITH_FLOR = 'Con flor'
const WITHOUT_FLOR = 'Sin flor'

interface Props {
  config: MatchConfig
  onChange: (config: MatchConfig) => void
  music: Music
  voice: Voice
  kit: MenuKit
  /** Lets them choose between 1v1, 2v2 and the machine. */
  withPlayers?: boolean
}

export function RulesPicker({ config, onChange, music, voice, kit, withPlayers = false }: Props) {
  const { variant, players, target, bot } = config
  const { targets, allowsFlor } = VARIANTS[variant]
  const format: Format = bot ? 'bot' : players === 2 ? '1v1' : '2v2'
  return (
    <div className="options">
      <Choice
        label="Se juega"
        options={Object.keys(VARIANT_NAMES) as Variant[]}
        selected={variant}
        nameOf={(option) => VARIANT_NAMES[option]}
        onSelect={(variant) => onChange({ ...config, variant, target: 30 })}
        kit={kit}
        autoFocus
      />
      {withPlayers && (
        <Choice
          label="Juegan"
          options={Object.keys(FORMATS) as Format[]}
          selected={format}
          nameOf={(option) => FORMATS[option].name}
          onSelect={(option) => {
            const { players, bot } = FORMATS[option]
            onChange({ ...config, players, bot })
          }}
          kit={kit}
        />
      )}
      <Choice
        label="A"
        options={targets}
        selected={target}
        nameOf={(option) => `${option} puntos`}
        onSelect={(target) => onChange({ ...config, target })}
        kit={kit}
      />
      {allowsFlor && (
        <Choice
          label="Flor"
          options={[WITH_FLOR, WITHOUT_FLOR]}
          selected={usesFlor(config) ? WITH_FLOR : WITHOUT_FLOR}
          nameOf={(option) => option}
          onSelect={(option) => onChange({ ...config, flor: option === WITH_FLOR })}
          kit={kit}
        />
      )}
      <Choice
        label="Música"
        options={[true, false]}
        selected={music.isOn}
        nameOf={(option) => (option ? 'Sí' : 'No')}
        onSelect={music.setIsOn}
        kit={kit}
      />
      <Choice
        label="Voces"
        options={VOICES}
        selected={voice.name}
        nameOf={(option) => VOICE_NAMES[option]}
        onSelect={voice.setName}
        kit={kit}
      />
    </div>
  )
}

interface ChoiceProps<Option> {
  label: string
  options: readonly Option[]
  selected: Option
  nameOf: (option: Option) => string
  onSelect: (option: Option) => void
  kit: MenuKit
  autoFocus?: boolean
}

function Choice<Option>({ label, options, selected, nameOf, onSelect, kit, autoFocus }: ChoiceProps<Option>) {
  const { Button, Row } = kit
  const idOf = (option: Option) => `option-${option}`
  return (
    <>
      <span>{label}</span>
      <Row selectedId={idOf(selected)}>
        {options.map((option) => (
          <Button
            key={idOf(option)}
            id={idOf(option)}
            selected={option === selected}
            autoFocus={autoFocus && option === selected}
            onPress={() => onSelect(option)}
          >
            {nameOf(option)}
          </Button>
        ))}
      </Row>
    </>
  )
}
