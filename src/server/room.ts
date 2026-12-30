import { DurableObject } from 'cloudflare:workers'
import { BOT_NAME, BOT_THINKING_TIME, playAsBot } from '../engine/bot'
import { applyAction, createMatch, legalActions, nextHand, type MatchState, type Seat } from '../engine/game'
import { assertValidConfig, type MatchConfig } from '../engine/rules'
import { playerView, tableView } from '../engine/view'
import { NAME_MAX_LENGTH, type ClientMessage, type RoomView, type ServerMessage } from '../protocol'
import { random } from '../random'
import type { Env } from './worker'

interface Player {
  token: string
  name: string
  isBot?: boolean
  /** They gave up the seat during a match; whoever joins next takes over. */
  hasLeft?: boolean
}

interface RoomState {
  version: number
  config: MatchConfig
  players: (Player | null)[]
  match: MatchState | null
}

/** What a socket turned out to be; null until it says. */
type Client = { role: 'tv' } | { role: 'player'; token: string } | null

/** Keeps everyone where they are; when seats are removed, whoever sat down first gets the ones that stay. */
function resizeSeats(players: RoomState['players'], count: number): RoomState['players'] {
  const staying = count >= players.length ? players : players.filter((player) => player !== null).slice(0, count)
  return [...staying, ...Array<null>(count - staying.length).fill(null)]
}

function seatsFor({ players, bot }: MatchConfig, current: RoomState['players']): RoomState['players'] {
  const people = current.filter((player) => !player?.isBot)
  if (!bot) return resizeSeats(people, players)
  // Nobody ever receives this token, so nobody can sit down as the bot and see its cards.
  return [...resizeSeats(people, 1), { token: crypto.randomUUID(), name: BOT_NAME, isBot: true }]
}

const NEXT_HAND_DELAY = 7_000
const IDLE_ROOM_LIFETIME = 12 * 60 * 60 * 1000

const clientOf = (socket: WebSocket) => socket.deserializeAttachment() as Client
const seatOf = ({ players }: RoomState, token: string): Seat => players.findIndex((player) => player?.token === token)
/** The bot's seat when it has something to answer or play, else -1. */
const botToMove = ({ players, match }: RoomState): Seat =>
  players.findIndex((player, seat) => player?.isBot && match && legalActions(match, seat).length > 0)
const isFree = (player: Player | null) => player === null || player.hasLeft === true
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
      config: { variant: 'uruguayo', players: 2, target: 30 },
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

  /** Deals the next hand after a pause, plays for the bot, or forgets a room nobody has used for hours. */
  async alarm() {
    if (this.room?.match && isPlaying(this.room) && this.room.match.hand.over) {
      return this.update({ match: nextHand(this.room.match, random) })
    }
    const botSeat = this.room ? botToMove(this.room) : -1
    if (botSeat >= 0) return this.update({ match: playAsBot(this.room!.match!, botSeat, random) })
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
    if (client?.role === 'player') {
      const seat = seatOf(room, client.token)
      if (message.type === 'leave') return this.leave(socket, room, seat)
      if (message.type === 'sit' && !room.match) return this.swapSeats(room, seat, message.seat)
      if (message.type !== 'action') return
      if (message.version !== room.version || !room.match) return this.sendRoom(socket, room)
      return this.update({ match: applyAction(room.match, seat, message.action) })
    }
    if (client?.role !== 'tv' || isPlaying(room)) return

    switch (message.type) {
      case 'configure': {
        const { variant, players, target, flor, bot } = message.config
        const config = { variant, players, target, flor, bot }
        assertValidConfig(config)
        return this.update({ config, players: seatsFor(config, room.players) })
      }
      case 'start':
        if (!room.players.some(isFree)) return this.update({ match: createMatch(room.config, random) })
      // falls through: a rematch without someone who left goes back to wait for another player
      case 'lobby':
        return this.update({ match: null, players: room.players.map((player) => (isFree(player) ? null : player)) })
    }
  }

  private async join(socket: WebSocket, room: RoomState, { token, name }: Player) {
    const seat = this.seatFor(room, token)
    if (seat < 0) return this.send(socket, { type: 'rejected', reason: 'full' })
    socket.serializeAttachment({ role: 'player', token } satisfies Client)
    const player = { token, name: name.trim().slice(0, NAME_MAX_LENGTH) || `Jugador ${seat + 1}` }
    await this.update({ players: room.players.with(seat, player) })
  }

  private async leave(socket: WebSocket, room: RoomState, seat: Seat) {
    if (seat < 0) return
    socket.serializeAttachment(null)
    // A new token, so the phone that left has to join again like anybody else.
    const player = room.match && { token: crypto.randomUUID(), name: room.players[seat]!.name, hasLeft: true }
    await this.update({ players: room.players.with(seat, player) })
  }

  /** Their own seat if they are coming back, else a free one, else one left empty before a match. */
  private seatFor(room: RoomState, token: string): Seat {
    const own = seatOf(room, token)
    if (own >= 0) return own
    const free = room.players.findIndex(isFree)
    if (free >= 0 || isPlaying(room)) return free
    return room.players.findIndex((player) => !this.isConnected(player))
  }

  private async swapSeats(room: RoomState, from: Seat, to: Seat) {
    if (from < 0 || !(to in room.players)) return
    const { [from]: moving, [to]: other } = room.players
    await this.update({ players: room.players.with(from, other).with(to, moving) })
  }

  private isConnected(player: Player | null): boolean {
    if (player?.isBot) return true
    return this.ctx.getWebSockets().some((socket) => {
      const client = clientOf(socket)
      return socket.readyState === WebSocket.OPEN && client?.role === 'player' && client.token === player?.token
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
    const delay = isBetweenHands ? NEXT_HAND_DELAY : botToMove(room) >= 0 ? BOT_THINKING_TIME : IDLE_ROOM_LIFETIME
    await this.ctx.storage.setAlarm(Date.now() + delay)
  }

  private broadcast() {
    if (!this.room) return
    for (const socket of this.ctx.getWebSockets()) this.sendRoom(socket, this.room)
  }

  private sendRoom(socket: WebSocket, room: RoomState) {
    const client = clientOf(socket)
    if (!client) return
    if (client.role === 'player' && seatOf(room, client.token) < 0) {
      return this.send(socket, { type: 'rejected', reason: 'full' })
    }
    this.send(socket, { type: 'room', room: this.viewFor(client, room) })
  }

  private viewFor(client: NonNullable<Client>, room: RoomState): RoomView {
    const { version, config, players, match } = room
    const seat = client.role === 'tv' ? null : seatOf(room, client.token)
    return {
      version,
      config,
      seat,
      players: players.map((player) => player && { name: player.name, connected: this.isConnected(player) }),
      match: match && (seat === null ? tableView(match) : playerView(match, seat)),
    }
  }

  private send(socket: WebSocket, message: ServerMessage) {
    if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(message))
  }
}
