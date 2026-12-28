import { DurableObject } from 'cloudflare:workers'
import { applyAction, createMatch, nextHand, type MatchState, type Seat } from '../engine/game'
import { assertValidConfig, type MatchConfig } from '../engine/rules'
import { playerView, tableView } from '../engine/view'
import { NAME_MAX_LENGTH, type ClientMessage, type RoomView, type ServerMessage } from '../protocol'
import { random } from '../random'
import type { Env } from './worker'

interface RoomState {
  version: number
  config: MatchConfig
  players: ({ token: string; name: string } | null)[]
  match: MatchState | null
}

/** What a socket turned out to be; null until it says. */
type Client = { role: 'tv' } | { role: 'player'; seat: Seat } | null

const NEXT_HAND_DELAY = 7_000
const IDLE_ROOM_LIFETIME = 12 * 60 * 60 * 1000

const clientOf = (socket: WebSocket) => socket.deserializeAttachment() as Client
const isPlaying = ({ match }: RoomState) => match !== null && match.winner === null

export class Room extends DurableObject<Env> {
  private room: RoomState | null = null

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env)
    ctx.blockConcurrencyWhile(async () => {
      this.room = (await ctx.storage.get<RoomState>('room')) ?? null
    })
  }

  /** Returns false when the code is already in use. */
  async create(): Promise<boolean> {
    if (this.room) return false
    await this.save({
      version: 0,
      config: { variant: 'uruguayo', players: 2, target: 30, flor: true },
      players: [null, null],
      match: null,
    })
    return true
  }

  async fetch(): Promise<Response> {
    const { 0: client, 1: server } = new WebSocketPair()
    this.ctx.acceptWebSocket(server)
    return new Response(null, { status: 101, webSocket: client })
  }

  async webSocketMessage(socket: WebSocket, data: string | ArrayBuffer) {
    if (!this.room) return this.send(socket, { type: 'rejected', reason: 'missing' })
    try {
      await this.handle(socket, this.room, JSON.parse(String(data)) as ClientMessage)
    } catch (error) {
      // A malformed or illegal message changes nothing; the sender gets the current state back.
      console.warn('Ignored message', error)
      this.sendRoom(socket, this.room)
    }
  }

  webSocketClose() {
    this.broadcast()
  }

  /** Deals the next hand after a pause, or forgets a room nobody has used for hours. */
  async alarm() {
    if (this.room?.match && isPlaying(this.room) && this.room.match.hand.over) {
      return this.update({ match: nextHand(this.room.match, random) })
    }
    this.room = null
    await this.ctx.storage.deleteAll()
    this.ctx.getWebSockets().forEach((socket) => socket.close(1000))
  }

  private async handle(socket: WebSocket, room: RoomState, message: ClientMessage) {
    if (message.type === 'watch') {
      socket.serializeAttachment({ role: 'tv' } satisfies Client)
      return this.sendRoom(socket, room)
    }
    if (message.type === 'join') return this.join(socket, room, message)

    const client = clientOf(socket)
    if (client?.role === 'player' && message.type === 'action') {
      if (message.version !== room.version || !room.match) return this.sendRoom(socket, room)
      return this.update({ match: applyAction(room.match, client.seat, message.action) })
    }
    if (client?.role !== 'tv' || isPlaying(room)) return

    switch (message.type) {
      case 'configure': {
        const { variant, target, flor } = message.config
        const config = { variant, target, flor, players: room.config.players }
        assertValidConfig(config)
        return this.update({ config })
      }
      case 'start':
        if (room.players.includes(null)) return
        return this.update({ match: createMatch(room.config, random) })
      case 'lobby':
        return this.update({ match: null })
    }
  }

  private async join(socket: WebSocket, room: RoomState, { token, name }: { token: string; name: string }) {
    const seat = this.seatFor(room, token)
    if (seat < 0) return this.send(socket, { type: 'rejected', reason: 'full' })
    socket.serializeAttachment({ role: 'player', seat } satisfies Client)
    const player = { token, name: name.trim().slice(0, NAME_MAX_LENGTH) || `Jugador ${seat + 1}` }
    await this.update({ players: room.players.with(seat, player) })
  }

  /** Their own seat if they are coming back, else a free one, else one left empty before a match. */
  private seatFor(room: RoomState, token: string): Seat {
    const own = room.players.findIndex((player) => player?.token === token)
    if (own >= 0) return own
    const free = room.players.indexOf(null)
    if (free >= 0 || isPlaying(room)) return free
    return room.players.findIndex((_, seat) => !this.isConnected(seat))
  }

  private isConnected(seat: Seat): boolean {
    return this.ctx.getWebSockets().some((socket) => {
      const client = clientOf(socket)
      return socket.readyState === WebSocket.OPEN && client?.role === 'player' && client.seat === seat
    })
  }

  private async update(changes: Partial<RoomState>) {
    await this.save({ ...this.room!, ...changes, version: this.room!.version + 1 })
    this.broadcast()
  }

  private async save(room: RoomState) {
    this.room = room
    await this.ctx.storage.put('room', room)
    const isBetweenHands = isPlaying(room) && room.match!.hand.over
    await this.ctx.storage.setAlarm(Date.now() + (isBetweenHands ? NEXT_HAND_DELAY : IDLE_ROOM_LIFETIME))
  }

  private broadcast() {
    if (!this.room) return
    for (const socket of this.ctx.getWebSockets()) this.sendRoom(socket, this.room)
  }

  private sendRoom(socket: WebSocket, room: RoomState) {
    const client = clientOf(socket)
    if (client) this.send(socket, { type: 'room', room: this.viewFor(client, room) })
  }

  private viewFor(client: NonNullable<Client>, { version, config, players, match }: RoomState): RoomView {
    return {
      version,
      config,
      players: players.map((player, seat) => player && { name: player.name, connected: this.isConnected(seat) }),
      match: match && (client.role === 'tv' ? tableView(match) : playerView(match, client.seat)),
    }
  }

  private send(socket: WebSocket, message: ServerMessage) {
    if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(message))
  }
}
