import qrcode from 'qrcode-generator'
import { useMemo } from 'react'
import type { TableView } from '../engine/view'
import type { ClientMessage, RoomView } from '../protocol'
import { Footer } from '../client/Footer'
import { RulesPicker } from '../table/RulesPicker'
import { Scene } from '../table/Scene'
import type { Music } from '../table/useMusic'
import type { Voice } from '../table/useVoice'
import { FocusButton, remoteKit } from './remoteKit'

declare const __LAN_ORIGIN__: string | null

const joinOrigin = location.hostname === 'localhost' ? (__LAN_ORIGIN__ ?? location.origin) : location.origin

interface Props {
  code: string
  room: RoomView<TableView>
  send: (message: ClientMessage) => void
  music: Music
  voice: Voice
}

export function Lobby({ code, room, send, music, voice }: Props) {
  const { config, players } = room
  const missing = players.filter((player) => player === null).length

  return (
    <main className="lobby">
      <Scene variant={config.variant} dimmed />
      <section>
        <h1>Truco</h1>
        <RulesPicker
          config={config}
          onChange={(config) => send({ type: 'configure', config })}
          music={music}
          voice={voice}
          kit={remoteKit}
          withPlayers
        />
        <div className="start">
          <FocusButton autoFocus disabled={missing > 0} onPress={() => send({ type: 'start' })}>
            {missing === 0 ? 'Empezar' : missing === 1 ? 'Falta un jugador' : `Faltan ${missing} jugadores`}
          </FocusButton>
        </div>
      </section>
      <section className="invite">
        <p>Escaneá con el teléfono para sentarte</p>
        <JoinQr url={`${joinOrigin}/?sala=${code}`} />
        <p className="room-code">{code}</p>
        {config.players === 4 && <p>Cada columna es un equipo</p>}
        <ul>
          {players.map((player, seat) => (
            <li key={seat} className={player?.connected ? 'seated' : ''}>
              {player?.name ?? 'Lugar libre'}
            </li>
          ))}
        </ul>
      </section>
      <Footer />
    </main>
  )
}

function JoinQr({ url }: { url: string }) {
  const { size, path } = useMemo(() => {
    const qr = qrcode(0, 'M')
    qr.addData(url)
    qr.make()
    const size = qr.getModuleCount()
    const cells = Array.from({ length: size * size }, (_, i) => [i % size, Math.floor(i / size)])
    const path = cells.filter(([x, y]) => qr.isDark(y, x)).map(([x, y]) => `M${x} ${y}h1v1h-1z`)
    return { size, path: path.join('') }
  }, [url])
  const margin = 3
  return (
    <a href={url} target="_blank" rel="noreferrer" tabIndex={-1} aria-label="Sentarme a la mesa">
      <svg viewBox={`${-margin} ${-margin} ${size + margin * 2} ${size + margin * 2}`} shapeRendering="crispEdges">
        <path d={path} />
      </svg>
    </a>
  )
}
