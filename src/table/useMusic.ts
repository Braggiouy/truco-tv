import { useEffect, useState } from 'react'
import type { Variant } from '../engine/rules'
import donJuan from './music/don-juan.mp3'
import elCimarron from './music/el-cimarron.mp3'
import elEntrerriano from './music/el-entrerriano.mp3'
import laMorocha from './music/la-morocha.mp3'
import laSonambula from './music/la-sonambula.mp3'
import pericon from './music/pericon-nacional.mp3'

/** Recorded in Buenos Aires between 1907 and 1913. Uruguay gets the ones by Uruguayans. */
const TRACKS: Record<Variant, string[]> = {
  uruguayo: [pericon, laMorocha, elCimarron],
  argentino: [donJuan, elEntrerriano, laSonambula],
}

const STORAGE_KEY = 'truco-music'
/** Low enough to talk over. */
const VOLUME = 0.45

/** Plays the tracks one after the other until told to stop. */
function playInLoop(tracks: string[]): () => void {
  const audio = new Audio()
  audio.volume = VOLUME
  let track = Math.floor(Math.random() * tracks.length)
  let stopped = false

  // Browsers keep quiet until the first tap or key press, so each one tries again.
  const resume = () => {
    if (audio.src && audio.paused && !document.hidden) audio.play().catch(() => {})
  }
  const followScreen = () => (document.hidden ? audio.pause() : resume())

  async function playNext() {
    // Downloaded whole: Safari only streams from servers that send files in parts, and ours doesn't.
    const file = await (await fetch(tracks[track++ % tracks.length])).blob()
    if (stopped) return
    URL.revokeObjectURL(audio.src)
    audio.src = URL.createObjectURL(file)
    resume()
  }

  audio.onended = playNext
  document.addEventListener('keydown', resume)
  document.addEventListener('click', resume)
  document.addEventListener('visibilitychange', followScreen)
  void playNext()

  return () => {
    stopped = true
    audio.pause()
    URL.revokeObjectURL(audio.src)
    document.removeEventListener('keydown', resume)
    document.removeEventListener('click', resume)
    document.removeEventListener('visibilitychange', followScreen)
  }
}

export interface Music {
  isOn: boolean
  setIsOn: (isOn: boolean) => void
}

/** Music from the country whose rules are being played. The screen remembers if it was turned off. */
export function useMusic(variant: Variant | undefined): Music {
  const [isOn, setIsOn] = useState(() => localStorage.getItem(STORAGE_KEY) !== 'off')

  useEffect(() => {
    if (isOn && variant) return playInLoop(TRACKS[variant])
  }, [isOn, variant])

  return {
    isOn,
    setIsOn: (isOn) => {
      localStorage.setItem(STORAGE_KEY, isOn ? 'on' : 'off')
      setIsOn(isOn)
    },
  }
}

export const musicSwitchName = ({ isOn }: Music) => (isOn ? 'Apagar la música' : 'Poner música')
