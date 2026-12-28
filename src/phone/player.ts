export interface Player {
  /** Proves this phone owns its seat when it reconnects. */
  token: string
  name: string
  lastCode: string
}

const STORAGE_KEY = 'truco-player'

// crypto.randomUUID needs HTTPS, and at home the page is served over plain HTTP.
const newToken = () => Array.from(crypto.getRandomValues(new Uint32Array(4)), (part) => part.toString(36)).join('')

export function loadPlayer(): Player {
  const saved = localStorage.getItem(STORAGE_KEY)
  return saved ? (JSON.parse(saved) as Player) : { token: newToken(), name: '', lastCode: '' }
}

export const savePlayer = (player: Player) => localStorage.setItem(STORAGE_KEY, JSON.stringify(player))
