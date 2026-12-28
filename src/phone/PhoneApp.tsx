import { useState } from 'react'
import { JoinForm } from './JoinForm'
import { Seat } from './Seat'
import { loadPlayer, savePlayer, type Player } from './player'

export const ROOM_PARAM = 'sala'

export function PhoneApp() {
  const [player, setPlayer] = useState(loadPlayer)
  const [code, setCode] = useState(() => new URLSearchParams(location.search).get(ROOM_PARAM)?.toUpperCase() ?? '')
  // Reloading the page mid-match goes straight back to the seat.
  const [joined, setJoined] = useState(code !== '' && player.lastCode === code)
  const [problem, setProblem] = useState<string | null>(null)

  if (joined) {
    const leave = (reason: string | null) => {
      setProblem(reason)
      setJoined(false)
    }
    return (
      <Seat
        code={code}
        player={player}
        onRejected={leave}
        onLeave={() => {
          update({ ...player, lastCode: '' })
          leave(null)
        }}
      />
    )
  }

  function update(player: Player) {
    savePlayer(player)
    setPlayer(player)
  }

  function join(code: string, name: string) {
    update({ ...player, name, lastCode: code })
    setCode(code)
    history.replaceState(null, '', `?${ROOM_PARAM}=${code}`)
    setJoined(true)
  }
  return <JoinForm code={code} name={player.name} problem={problem} onJoin={join} />
}
