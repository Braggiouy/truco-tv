import { useState } from 'react'
import { CardFace } from './CardFace'
import { offerName, pendingCall } from './texts'
import { envidoValue, florValue, hasFlor, sameCard, type Card } from '../engine/cards'
import { teamOf, type Action } from '../engine/game'
import { VARIANTS } from '../engine/rules'
import type { PlayerView } from '../engine/view'
import './hand.css'

interface Props {
  match: PlayerView
  names: string[]
  onAction: (action: Action) => void
}

export function Hand({ match, names, onAction }: Props) {
  const { hand, cards, actions, config } = match
  // Cards and the mazo can't be taken back, so they need a second tap.
  const [chosen, setChosen] = useState<Action | null>(null)
  const confirm = (action: Action, isChosen: boolean) => (isChosen ? onAction(action) : setChosen(action))

  const calls = actions.filter(({ type }) => type !== 'card' && type !== 'mazo')
  const canFold = actions.some(({ type }) => type === 'mazo')
  const canPlay = actions.some(({ type }) => type === 'card')

  return (
    <section className="hand">
      <header>
        <h1>{headline(match, names)}</h1>
        {cards.length === 3 && <p>{tantos(cards, hand.muestra, VARIANTS[config.variant].usesFlor)}</p>}
      </header>

      {hand.muestra && (
        <figure className="muestra">
          <CardFace card={hand.muestra} />
          <figcaption>Muestra</figcaption>
        </figure>
      )}

      <div className="cards">
        {cards.map((card) => {
          const isChosen = chosen?.type === 'card' && sameCard(chosen.card, card)
          return (
            <button
              key={`${card.rank}-${card.suit}`}
              className="held"
              disabled={!canPlay}
              aria-pressed={isChosen}
              onClick={() => confirm({ type: 'card', card }, isChosen)}
            >
              <CardFace card={card} />
            </button>
          )
        })}
      </div>
      <p className="hint" role="status">
        {chosen?.type === 'card' && 'Tocala de nuevo para jugarla'}
      </p>

      <div className="calls">
        {calls.map((action) => {
          const name = offerName(action, hand)
          return (
            <button key={name} className={action.type === 'quiero' ? 'action primary' : 'action'} onClick={() => onAction(action)}>
              {name}
            </button>
          )
        })}
        {canFold && (
          <button className="action fold" onClick={() => confirm({ type: 'mazo' }, chosen?.type === 'mazo')}>
            {chosen?.type === 'mazo' ? 'Tocá de nuevo para irte' : 'Irme al mazo'}
          </button>
        )}
      </div>
    </section>
  )
}

function headline({ hand, seat, winner, actions, waitingFor }: PlayerView, names: string[]): string {
  if (winner !== null) return winner === teamOf(seat) ? '¡Ganaste!' : 'Perdiste'
  if (hand.over) return 'Se reparte de nuevo'
  if (actions.length === 0) return `Esperá a ${waitingFor.map((other) => names[other]).join(' y ')}`
  if (actions[0].type === 'flor') return 'Tenés flor'
  const call = pendingCall(hand)
  return call ? `Te cantaron ${call.toLowerCase()}` : 'Te toca'
}

const tantos = (cards: Card[], muestra: Card | null, withFlor: boolean) =>
  withFlor && hasFlor(cards, muestra)
    ? `Flor de ${florValue(cards, muestra)}`
    : `${envidoValue(cards, muestra)} de envido`
