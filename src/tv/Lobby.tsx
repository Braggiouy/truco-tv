import { setFocus } from '@noriginmedia/norigin-spatial-navigation'
import qrcode from 'qrcode-generator'
import { useEffect, useMemo } from 'react'
import { VARIANTS, type MatchConfig, type Variant } from '../engine/rules'
import type { TableView } from '../engine/view'
import type { ClientMessage, RoomView } from '../protocol'
import { FocusButton } from './FocusButton'

declare const __LAN_ORIGIN__: string | null

const START_KEY = 'start'
const VARIANT_NAMES: Record<Variant, string> = { uruguayo: 'Uruguayo', argentino: 'Argentino' }

const joinOrigin = location.hostname === 'localhost' ? (__LAN_ORIGIN__ ?? location.origin) : location.origin

interface Props {
  code: string
  room: RoomView<TableView>
  send: (message: ClientMessage) => void
}

export function Lobby({ code, room, send }: Props) {
  const { config, players } = room
  const missing = players.filter((player) => player === null).length
  const configure = (changes: Partial<MatchConfig>) =>
    send({ type: 'configure', config: { ...config, ...changes } })

  useEffect(() => void setFocus(START_KEY), [])

  return (
    <main className="lobby">
      <section>
        <h1>Truco</h1>
        <div className="options">
          <span>Se juega</span>
          <div>
            {(Object.keys(VARIANT_NAMES) as Variant[]).map((variant) => (
              <FocusButton
                key={variant}
                selected={config.variant === variant}
                onPress={() => configure({ variant, target: 30, flor: true })}
              >
                {VARIANT_NAMES[variant]}
              </FocusButton>
            ))}
          </div>
          <span>A</span>
          <div>
            {VARIANTS[config.variant].targets.map((target) => (
              <FocusButton key={target} selected={config.target === target} onPress={() => configure({ target })}>
                {target} puntos
              </FocusButton>
            ))}
          </div>
          {VARIANTS[config.variant].florIsOptional && (
            <>
              <span>Flor</span>
              <div>
                {[true, false].map((flor) => (
                  <FocusButton key={String(flor)} selected={config.flor === flor} onPress={() => configure({ flor })}>
                    {flor ? 'Con flor' : 'Sin flor'}
                  </FocusButton>
                ))}
              </div>
            </>
          )}
        </div>
        <div className="start">
          <FocusButton focusKey={START_KEY} disabled={missing > 0} onPress={() => send({ type: 'start' })}>
            {missing === 0 ? 'Empezar' : missing === 1 ? 'Falta un jugador' : `Faltan ${missing} jugadores`}
          </FocusButton>
        </div>
      </section>
      <section className="invite">
        <p>Escaneá con el teléfono para sentarte</p>
        <JoinQr url={`${joinOrigin}/?sala=${code}`} />
        <p className="room-code">{code}</p>
        <ul>
          {players.map((player, seat) => (
            <li key={seat} className={player?.connected ? 'seated' : ''}>
              {player?.name ?? 'Lugar libre'}
            </li>
          ))}
        </ul>
      </section>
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
