import type { ReactNode } from 'react'
import { CardBack } from '../client/CardBack'
import { CardFace } from '../client/CardFace'
import { pendingCall } from '../client/texts'
import { teamOf, type GameEvent, type Seat, type Team } from '../engine/game'
import type { TableView } from '../engine/view'
import type { RoomView } from '../protocol'
import { Matchsticks } from './Matchsticks'
import { Scene } from './Scene'
import './table.css'
import { Treats } from './Treats'
import { useSpeech } from './useSpeech'

/** Where each seat is, in playing order: to the right, so partners face each other. */
const SIDES = { 2: ['south', 'north'], 4: ['south', 'east', 'north', 'west'] }

interface Props {
  players: NonNullable<RoomView['players'][number]>[]
  version: number
  match: TableView
  /** Shown over the table. */
  children?: ReactNode
}

export function Table({ players, version, match, children }: Props) {
  const { hand, config, scores } = match
  const names = players.map(({ name }) => name)

  return (
    <section className="table">
      <Scene variant={config.variant} />
      <aside>
        <div className="scores">
          {([0, 1] as const).map((team) => (
            <section key={team} aria-label={`${teamName(team, names)}: ${scores[team]} puntos`}>
              <h2>{teamName(team, names)}</h2>
              <Matchsticks points={scores[team]} target={config.target} />
              <p className="points">{scores[team]}</p>
            </section>
          ))}
        </div>
        <div className="news">
          <p className="status" role="status">
            {statusLine(match, names)}
          </p>
          {hand.stake > 1 && <p className="stake">La mano vale {hand.stake}</p>}
        </div>
      </aside>

      <div className={`round ${config.variant} players-${config.players}`}>
        <Treats variant={config.variant} />
        <div className="deck">
          {hand.muestra && (
            <div className="muestra-card">
              <CardFace card={hand.muestra} />
            </div>
          )}
          <CardBack />
        </div>
        {players.map((player, seat) => (
          <Place
            key={seat}
            seat={seat}
            side={SIDES[config.players][seat]}
            {...player}
            match={match}
            version={version}
          />
        ))}
      </div>

      {children}
    </section>
  )
}

interface PlaceProps {
  seat: Seat
  side: string
  name: string
  connected: boolean
  match: TableView
  version: number
}

/** A player's side of the table: their name, what they say and the cards they have thrown. */
function Place({ seat, side, name, connected, match, version }: PlaceProps) {
  const { hand, waitingFor } = match
  const speech = useSpeech(match, version, seat)
  return (
    <section className={`place ${side}`} aria-label={name}>
      <div className="played">
        {hand.tricks.map(({ plays, winner }, trick) => {
          const play = plays.find((play) => play.seat === seat)
          const lost = winner !== null && winner !== seat
          return (
            play && (
              <div key={trick} className={`throw throw-${trick}${lost ? ' lost' : ''}`}>
                <CardFace card={play.card} />
              </div>
            )
          )
        })}
      </div>
      <p className={waitingFor.includes(seat) ? 'name active' : 'name'}>
        {name}
        {!connected && <span>sin conexión</span>}
        {connected && hand.mano === seat && <span>mano</span>}
      </p>
      {speech && (
        <p key={speech} className="speech">
          <strong>{name}</strong>
          <span>{speech}</span>
        </p>
      )}
    </section>
  )
}

function statusLine({ hand, events, waitingFor }: TableView, names: string[]): string {
  const points = events.filter((event) => event.type === 'points').map((event) => pointsLine(event, names))
  if (points.length > 0) return points.join('. ')
  const waiting = waitingFor.map((seat) => names[seat]).join(' o ')
  return pendingCall(hand) ? `Contesta ${waiting}` : `Juega ${waiting}`
}

function pointsLine({ team, points, reason }: Extract<GameEvent, { type: 'points' }>, names: string[]): string {
  const amount = points === 1 ? '1 punto' : `${points} puntos`
  const verb = names.length > 2 ? 'suman' : 'suma'
  return `${teamName(team, names)} ${verb} ${amount}${reason === 'truco' ? '' : ` de ${reason}`}`
}

export const teamName = (team: Team, names: string[]) =>
  names.filter((_, seat) => teamOf(seat) === team).join(' y ')
