import { useEffect, useState } from 'react'
import { Hand } from '../client/Hand'
import { useRoom } from '../client/useRoom'
import type { PlayerView } from '../engine/view'
import type { Rejection } from '../protocol'
import type { Player } from './player'
import { WaitingRoom } from './WaitingRoom'

const REJECTIONS: Record<Rejection, string> = {
  missing: 'No hay ninguna mesa con ese código. Fijate en la tele.',
  full: 'Esa mesa ya está completa.',
}

interface Props {
  code: string
  player: Player
  onRejected: (reason: string) => void
  onLeave: () => void
}

export function Seat({ code, player, onRejected, onLeave }: Props) {
  const { token, name } = player
  const { room, online, rejection, send } = useRoom<PlayerView>(code, { type: 'join', token, name })

  useEffect(() => {
    if (rejection) onRejected(REJECTIONS[rejection])
  }, [rejection])

  if (!room) return <p className="notice">Entrando a la mesa…</p>
  return (
    <main className="seat">
      {!online && (
        <p className="offline" role="status">
          Sin conexión. Reconectando…
        </p>
      )}
      {room.match ? (
        <Hand
          key={room.version}
          match={room.match}
          names={room.players.map((player) => player!.name)}
          onAction={(action) => send({ type: 'action', version: room.version, action })}
        />
      ) : (
        <WaitingRoom room={room} onSit={(seat) => send({ type: 'sit', seat })} />
      )}
      <LeaveButton
        key={`leave-${room.version}`}
        onLeave={() => {
          send({ type: 'leave' })
          onLeave()
        }}
      />
    </main>
  )
}

/** Needs a second tap, like everything that can't be taken back. */
function LeaveButton({ onLeave }: { onLeave: () => void }) {
  const [isSure, setIsSure] = useState(false)
  return (
    <button className="leave" onClick={isSure ? onLeave : () => setIsSure(true)}>
      {isSure ? 'Tocá de nuevo para salir' : 'Salir de la mesa'}
    </button>
  )
}
