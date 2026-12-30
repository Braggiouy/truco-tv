import { useState } from 'react'
import { Footer } from '../client/Footer'
import { Hand } from '../client/Hand'
import { BOT_NAME } from '../engine/bot'
import type { MatchConfig } from '../engine/rules'
import { playerView, tableView } from '../engine/view'
import { loadPlayer, savePlayer } from '../phone/player'
import { NAME_MAX_LENGTH } from '../protocol'
import { MatchEnd } from '../table/MatchEnd'
import { RulesPicker } from '../table/RulesPicker'
import { Scene } from '../table/Scene'
import { Table } from '../table/Table'
import { musicSwitchName, useMusic } from '../table/useMusic'
import { useVoice } from '../table/useVoice'
import { browserKit } from './browserKit'
import { useSoloMatch, YOU } from './useSoloMatch'

export function SoloApp() {
  const [player, setPlayer] = useState(loadPlayer)
  const [config, setConfig] = useState<MatchConfig>({ variant: 'uruguayo', players: 2, target: 30 })
  const { match, version, start, play, leave } = useSoloMatch()
  const music = useMusic(config.variant)
  const voice = useVoice()

  if (!match) {
    return (
      <main className="setup">
        <Scene variant={config.variant} dimmed />
        <form
          onSubmit={(event) => {
            event.preventDefault()
            savePlayer(player)
            start(config)
          }}
        >
          <h1>Truco</h1>
          <p>Jugás contra {BOT_NAME}, la máquina. No ve tus cartas.</p>
          <label>
            Tu nombre
            <input
              value={player.name}
              onChange={(event) => setPlayer({ ...player, name: event.target.value })}
              maxLength={NAME_MAX_LENGTH}
              autoComplete="given-name"
              required
            />
          </label>
          <RulesPicker config={config} onChange={setConfig} music={music} voice={voice} kit={browserKit} />
          <button className="big-button start">Empezar</button>
        </form>
        <Footer />
      </main>
    )
  }

  const players = [player.name, BOT_NAME].map((name) => ({ name, connected: true }))
  return (
    <main className="solo">
      <Table players={players} match={tableView(match)} voice={voice.name}>
        {match.winner !== null && (
          <MatchEnd
            winner={players[match.winner].name}
            onRematch={() => start(config)}
            onChangeRules={leave}
            kit={browserKit}
          />
        )}
      </Table>
      <button className="music-switch" onClick={() => music.setIsOn(!music.isOn)}>
        {musicSwitchName(music)}
      </button>
      <Hand
        key={version}
        match={playerView(match, YOU)}
        names={players.map(({ name }) => name)}
        onAction={play}
      />
    </main>
  )
}
