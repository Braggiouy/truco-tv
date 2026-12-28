import { CODE_LENGTH, CODE_LETTERS } from '../protocol'
import { random } from '../random'
import type { Room } from './room'

export { Room } from './room'

export interface Env {
  ROOMS: DurableObjectNamespace<Room>
  NEW_ROOM_LIMIT: RateLimit
}

// Any code gets a socket, so the room itself can answer that it doesn't exist.
const roomPath = /^\/api\/rooms\/([^/]+)$/

const randomCode = () =>
  Array.from({ length: CODE_LENGTH }, () => CODE_LETTERS[Math.floor(random() * CODE_LETTERS.length)]).join('')

async function createRoom(request: Request, env: Env): Promise<Response> {
  const address = request.headers.get('CF-Connecting-IP') ?? 'local'
  const { success } = await env.NEW_ROOM_LIMIT.limit({ key: address })
  if (!success) return new Response('Too many rooms', { status: 429 })

  for (;;) {
    const code = randomCode()
    if (await env.ROOMS.getByName(code).create()) return Response.json({ code })
  }
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url)
    if (pathname === '/api/rooms' && request.method === 'POST') return createRoom(request, env)

    const code = roomPath.exec(pathname)?.[1]
    if (code && request.headers.get('Upgrade') === 'websocket') return env.ROOMS.getByName(code).fetch(request)

    return new Response('Not found', { status: 404 })
  },
} satisfies ExportedHandler<Env>
