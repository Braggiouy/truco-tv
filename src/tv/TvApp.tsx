import { useCallback, useEffect, useState } from 'react'
import { useRoom } from '../client/useRoom'
import type { TableView } from '../engine/view'
import { Lobby } from './Lobby'
import { exitApp, useBackKey } from './platform'
import { FocusButton, remoteKit } from './remoteKit'
import { MatchEnd } from '../table/MatchEnd'
import { Scene } from '../table/Scene'
import { Table } from '../table/Table'
import { musicSwitchName, useMusic, type Music } from '../table/useMusic'
import { useVoice } from '../table/useVoice'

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
  const isReady = room !== null
  const music = useMusic(room?.config.variant)
  const voice = useVoice()

  useBackKey(useCallback(() => (isReady ? setIsLeaving((isLeaving) => !isLeaving) : exitApp()), [isReady]))

  useEffect(() => {
    if (rejection) onMissing()
  }, [rejection])

  if (!room) return <Preparing />
  const { config, match } = room
  const isPlaying = match?.winner === null
  // Takes the place of the other buttons, so the remote can't reach them behind it.
  const exitDialog = isLeaving && <ExitDialog isPlaying={isPlaying} music={music} onStay={() => setIsLeaving(false)} />

  if (!match) {
    if (!exitDialog) return <Lobby code={code} room={room} send={send} music={music} voice={voice} />
    return (
      <main>
        <Scene variant={config.variant} dimmed />
        {exitDialog}
      </main>
    )
  }
  const players = room.players.map((player) => player!)
  return (
    <main>
      <Table players={players} match={match} voice={voice.name}>
        {exitDialog}
        {!exitDialog && match.winner !== null && (
          <MatchEnd
            winner={players[match.winner].name}
            onRematch={() => send({ type: 'start' })}
            onChangeRules={() => send({ type: 'lobby' })}
            kit={remoteKit}
          />
        )}
      </Table>
    </main>
  )
}

interface ExitDialogProps {
  isPlaying: boolean
  music: Music
  onStay: () => void
}

function ExitDialog({ isPlaying, music, onStay }: ExitDialogProps) {
  return (
    <div className="match-end" role="dialog" aria-label="Salir del juego">
      <h1>{isPlaying ? '¿Dejan la partida?' : '¿Salir del juego?'}</h1>
      <div>
        <FocusButton autoFocus onPress={onStay}>
          {isPlaying ? 'Seguir jugando' : 'Volver'}
        </FocusButton>
        {isPlaying && (
          <FocusButton onPress={() => music.setIsOn(!music.isOn)}>{musicSwitchName(music)}</FocusButton>
        )}
        <FocusButton onPress={exitApp}>Salir</FocusButton>
      </div>
    </div>
  )
}
