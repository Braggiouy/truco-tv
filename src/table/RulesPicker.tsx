import { VARIANTS, type MatchConfig, type Variant } from '../engine/rules'
import type { MenuKit } from './button'

const VARIANT_NAMES: Record<Variant, string> = { uruguayo: 'Uruguayo', argentino: 'Argentino' }

interface Props {
  config: MatchConfig
  onChange: (config: MatchConfig) => void
  kit: MenuKit
}

export function RulesPicker({ config, onChange, kit }: Props) {
  const { variant, target, flor } = config
  const { targets, florIsOptional } = VARIANTS[variant]
  return (
    <div className="options">
      <Choice
        label="Se juega"
        options={Object.keys(VARIANT_NAMES) as Variant[]}
        selected={variant}
        nameOf={(option) => VARIANT_NAMES[option]}
        onSelect={(variant) =>
          onChange({ ...config, variant, target: 30, flor: !VARIANTS[variant].florIsOptional })
        }
        kit={kit}
        autoFocus
      />
      <Choice
        label="A"
        options={targets}
        selected={target}
        nameOf={(option) => `${option} puntos`}
        onSelect={(target) => onChange({ ...config, target })}
        kit={kit}
      />
      {florIsOptional && (
        <Choice
          label="Flor"
          options={[false, true]}
          selected={flor}
          nameOf={(option) => (option ? 'Con flor' : 'Sin flor')}
          onSelect={(flor) => onChange({ ...config, flor })}
          kit={kit}
        />
      )}
    </div>
  )
}

interface ChoiceProps<Option> {
  label: string
  options: Option[]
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
