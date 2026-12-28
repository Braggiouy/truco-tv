import { useCallback, useEffect, useState } from 'react'
import { useRoom } from '../client/useRoom'
import type { TableView } from '../engine/view'
import { Lobby } from './Lobby'
import { exitApp, useBackKey } from './platform'
import { FocusButton, remoteKit } from './remoteKit'
import { MatchEnd } from '../table/MatchEnd'
import { Table } from '../table/Table'

const STORAGE_KEY = 'truco-room'

const RETRY_DELAY = 5_000

/** Keeps trying, since a TV may open the game before it is online. */
async function createRoom(): Promise<string> {
  const response = await fetch('/api/rooms', { method: 'POST' }).catch(() => null)
  if (!response?.ok) {
    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY))
    return createRoom()
  }
  const { code } = (await response.json()) as { code: string }
  sessionStorage.setItem(STORAGE_KEY, code)
  return code
}

export function TvApp() {
  const [code, setCode] = useState(() => sessionStorage.getItem(STORAGE_KEY))

  useEffect(() => {
    if (!code) void createRoom().then(setCode)
  }, [code])

  return code ? <Room key={code} code={code} onMissing={() => setCode(null)} /> : <Preparing />
}

const Preparing = () => <p className="preparing">Preparando la mesa…</p>

function Room({ code, onMissing }: { code: string; onMissing: () => void }) {
  const { room, rejection, send } = useRoom<TableView>(code, { type: 'watch' })
  const [isLeaving, setIsLeaving] = useState(false)
  const isPlaying = room?.match?.winner === null

  // Leaving loses the table, so in the middle of a match it asks first.
  useBackKey(useCallback(() => (isPlaying ? setIsLeaving((isLeaving) => !isLeaving) : exitApp()), [isPlaying]))

  useEffect(() => {
    if (rejection) onMissing()
  }, [rejection])

  if (!room) return <Preparing />
  if (!room.match) return <Lobby code={code} room={room} send={send} />
  const { match, version } = room
  const players = room.players.map((player) => player!)
  return (
    <main>
      <Table players={players} version={version} match={match}>
        {match.winner !== null && (
          <MatchEnd
            winner={players[match.winner].name}
            onRematch={() => send({ type: 'start' })}
            onChangeRules={() => send({ type: 'lobby' })}
            kit={remoteKit}
          />
        )}
        {isPlaying && isLeaving && (
          <div className="match-end" role="dialog" aria-label="Salir del juego">
            <h1>¿Dejan la partida?</h1>
            <div>
              <FocusButton autoFocus onPress={() => setIsLeaving(false)}>
                Seguir jugando
              </FocusButton>
              <FocusButton onPress={exitApp}>Salir</FocusButton>
            </div>
          </div>
        )}
      </Table>
    </main>
  )
}
