import type { Seat } from '../engine/game'
import type { RoomView } from '../protocol'

/** Before the match. In a 2v2, tapping another seat swaps places, so everyone can choose a partner. */
export function WaitingRoom({ room, onSit }: { room: RoomView; onSit: (seat: Seat) => void }) {
  const { players, seat: ownSeat, config } = room
  return (
    <div className="notice">
      <p>Ya estás en la mesa, {players[ownSeat!]!.name}. La partida se empieza desde la tele.</p>
      {config.players === 4 && (
        <>
          <p>Cada columna es un equipo. Tocá un lugar para cambiarte.</p>
          <div className="seats">
            {players.map((player, seat) => (
              <button
                key={seat}
                className={seat === ownSeat ? 'action primary' : 'action'}
                disabled={seat === ownSeat}
                onClick={() => onSit(seat)}
              >
                {player?.name ?? 'Lugar libre'}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
