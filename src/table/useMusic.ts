import { useEffect, useState } from 'react'
import type { Variant } from '../engine/rules'
import candombe44 from './music/candombe-44.mp3'
import candombe51 from './music/candombe-51.mp3'
import candombe53 from './music/candombe-53.mp3'
import elMarne from './music/el-marne.mp3'
import nuncaTuvoNovio from './music/nunca-tuvo-novio.mp3'
import ojosNegros from './music/ojos-negros.mp3'

const TRACKS: Record<Variant, string[]> = {
  uruguayo: [candombe44, candombe51, candombe53],
  argentino: [elMarne, ojosNegros, nuncaTuvoNovio],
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
