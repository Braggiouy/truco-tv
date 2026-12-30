import { useState } from 'react'

export const VOICES = ['hombre', 'mujer'] as const
export type VoiceName = (typeof VOICES)[number]

export interface Voice {
  name: VoiceName
  setName: (name: VoiceName) => void
}

const STORAGE_KEY = 'truco-voice'

/** Who says the calls out loud. The screen remembers it. */
export function useVoice(): Voice {
  const [name, setName] = useState(() => (localStorage.getItem(STORAGE_KEY) as VoiceName | null) ?? VOICES[0])
  return {
    name,
    setName: (name) => {
      localStorage.setItem(STORAGE_KEY, name)
      setName(name)
    },
  }
}
