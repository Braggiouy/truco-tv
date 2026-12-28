import { useEffect, useState } from 'react'
import { useRoom } from '../client/useRoom'
import type { TableView } from '../engine/view'
import { Lobby } from './Lobby'
import { Table } from './Table'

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

  useEffect(() => {
    if (rejection) onMissing()
  }, [rejection])

  if (!room) return <Preparing />
  if (!room.match) return <Lobby code={code} room={room} send={send} />
  return <Table room={room} match={room.match} send={send} />
}
