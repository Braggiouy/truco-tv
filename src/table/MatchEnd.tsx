import type { MenuKit } from './button'

interface Props {
  winner: string
  onRematch: () => void
  onChangeRules: () => void
  kit: MenuKit
}

export function MatchEnd({ winner, onRematch, onChangeRules, kit: { Button } }: Props) {
  return (
    <div className="match-end" role="dialog" aria-label="Fin de la partida">
      <h1>¡Ganó {winner}!</h1>
      <div>
        <Button autoFocus onPress={onRematch}>
          Revancha
        </Button>
        <Button onPress={onChangeRules}>Cambiar reglas</Button>
      </div>
    </div>
  )
}
