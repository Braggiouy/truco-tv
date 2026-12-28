import { useCallback, useEffect, useRef, useState } from 'react'
import type { ClientMessage, Rejection, RoomView, ServerMessage } from '../protocol'

const RETRY_DELAY = 1_000

/** Keeps a live view of a room, saying hello again after every reconnection. */
export function useRoom<Match>(code: string, hello: ClientMessage) {
  const [room, setRoom] = useState<RoomView<Match> | null>(null)
  const [online, setOnline] = useState(false)
  const [rejection, setRejection] = useState<Rejection | null>(null)
  const socketRef = useRef<WebSocket | null>(null)
  const helloRef = useRef(hello)

  useEffect(() => {
    let retry: number | undefined

    function connect() {
      window.clearTimeout(retry)
      if (socketRef.current) {
        socketRef.current.onclose = null
        socketRef.current.close()
      }
      const socket = new WebSocket(`${location.origin.replace('http', 'ws')}/api/rooms/${encodeURIComponent(code)}`)
      socketRef.current = socket
      socket.onopen = () => {
        setOnline(true)
        socket.send(JSON.stringify(helloRef.current))
      }
      socket.onmessage = ({ data }) => {
        const message = JSON.parse(data) as ServerMessage<Match>
        if (message.type === 'room') return setRoom(message.room)
        socket.onclose = null
        setRejection(message.reason)
      }
      socket.onclose = () => {
        setOnline(false)
        retry = window.setTimeout(connect, RETRY_DELAY)
      }
    }

    // A phone that was locked can hold a dead socket that still looks open.
    const reconnectWhenVisible = () => document.visibilityState === 'visible' && connect()

    connect()
    document.addEventListener('visibilitychange', reconnectWhenVisible)
    return () => {
      document.removeEventListener('visibilitychange', reconnectWhenVisible)
      window.clearTimeout(retry)
      if (socketRef.current) socketRef.current.onclose = null
      socketRef.current?.close()
    }
  }, [code])

  const send = useCallback((message: ClientMessage) => {
    if (socketRef.current?.readyState === WebSocket.OPEN) socketRef.current.send(JSON.stringify(message))
  }, [])

  return { room, online, rejection, send }
}
