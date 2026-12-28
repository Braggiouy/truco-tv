import { setFocus } from '@noriginmedia/norigin-spatial-navigation'
import { useEffect } from 'react'
import { CardFace } from '../client/CardFace'
import { pendingCall } from '../client/texts'
import { teamOf, type GameEvent, type Seat, type Team } from '../engine/game'
import type { TableView } from '../engine/view'
import type { ClientMessage, RoomView } from '../protocol'
import { FocusButton } from './FocusButton'
import { Matchsticks } from './Matchsticks'
import { useSpeech } from './useSpeech'

const REMATCH_KEY = 'rematch'
const TRICKS = [0, 1, 2]

interface Props {
  room: RoomView<TableView>
  match: TableView
  send: (message: ClientMessage) => void
}

export function Table({ room, match, send }: Props) {
  const { hand, config, scores, winner } = match
  const players = room.players.map((player) => player!)
  const names = players.map(({ name }) => name)

  return (
    <main className="table">
      <aside>
        {([0, 1] as const).map((team) => (
          <section key={team} aria-label={`${names[team]}: ${scores[team]} puntos`}>
            <h2>{names[team]}</h2>
            <Matchsticks points={scores[team]} target={config.target} />
            <p className="points">{scores[team]}</p>
          </section>
        ))}
      </aside>

      <div className="felt">
        {players.map((player, seat) => (
          <PlayerRow key={seat} seat={seat} {...player} match={match} version={room.version} />
        ))}
        <p className="status" role="status">
          {statusLine(match, names)}
        </p>
      </div>

      <div className="deck">
        {hand.muestra && <CardFace card={hand.muestra} />}
        {hand.muestra && <p>Muestra</p>}
        {hand.stake > 1 && <p className="stake">La mano vale {hand.stake}</p>}
      </div>

      {winner !== null && <MatchEnd winner={names[winner]} send={send} />}
    </main>
  )
}

interface PlayerRowProps {
  seat: Seat
  name: string
  connected: boolean
  match: TableView
  version: number
}

function PlayerRow({ seat, name, connected, match, version }: PlayerRowProps) {
  const { hand, waitingFor } = match
  const speech = useSpeech(match, version, seat)
  return (
    <section className={waitingFor.includes(seat) ? 'player active' : 'player'}>
      <header>
        <h2>{name}</h2>
        {!connected && <p>Sin conexión</p>}
        {hand.mano === seat && connected && <p>Es mano</p>}
      </header>
      <div className="played">
        {TRICKS.map((index) => {
          const trick = hand.tricks[index]
          const play = trick?.plays.find((play) => play.seat === seat)
          const lost = trick && trick.winner !== null && trick.winner !== seat
          return (
            <div key={index} className={lost ? 'slot lost' : 'slot'}>
              {play && <CardFace card={play.card} />}
            </div>
          )
        })}
      </div>
      {speech && (
        <p key={speech} className="speech">
          {speech}
        </p>
      )}
    </section>
  )
}

function MatchEnd({ winner, send }: { winner: string; send: Props['send'] }) {
  useEffect(() => void setFocus(REMATCH_KEY), [])
  return (
    <div className="match-end" role="dialog" aria-label="Fin de la partida">
      <h1>¡Ganó {winner}!</h1>
      <div>
        <FocusButton focusKey={REMATCH_KEY} onPress={() => send({ type: 'start' })}>
          Revancha
        </FocusButton>
        <FocusButton onPress={() => send({ type: 'lobby' })}>Cambiar reglas</FocusButton>
      </div>
    </div>
  )
}

function statusLine({ hand, events, waitingFor }: TableView, names: string[]): string {
  const points = events.filter((event) => event.type === 'points').map((event) => pointsLine(event, names))
  if (points.length > 0) return points.join('. ')
  const waiting = waitingFor.map((seat) => names[seat]).join(' y ')
  return pendingCall(hand) ? `Contesta ${waiting}` : `Juega ${waiting}`
}

function pointsLine({ team, points, reason }: Extract<GameEvent, { type: 'points' }>, names: string[]): string {
  const amount = points === 1 ? '1 punto' : `${points} puntos`
  return `${teamName(team, names)} suma ${amount}${reason === 'truco' ? '' : ` de ${reason}`}`
}

const teamName = (team: Team, names: string[]) => names.filter((_, seat) => teamOf(seat) === team).join(' y ')
