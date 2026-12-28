import { useEffect } from 'react'

interface LunaBridge {
  onservicecallback: (response: string) => void
  call: (uri: string, parameters: string) => void
}

declare global {
  interface Window {
    tizen?: { application: { getCurrentApplication: () => { exit: () => void } } }
    PalmServiceBridge?: new () => LunaBridge
  }
}

/** Samsung and LG. The Android app sends LG's. */
const BACK_KEYS = [10009, 461]

export function useBackKey(onBack: () => void) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!BACK_KEYS.includes(event.keyCode)) return
      event.preventDefault()
      onBack()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onBack])
}

/** Closes the TV app. A browser tab stays open. */
export function exitApp() {
  if (window.tizen) window.tizen.application.getCurrentApplication().exit()
  else window.close()
}

/**
 * LG asks before showing its screensaver, and we say no: nobody touches the remote during a match.
 * LG doesn't document this service. Samsung and Android turn theirs off in the packaged app.
 */
export function keepScreenOnLG() {
  const { PalmServiceBridge } = window
  if (!PalmServiceBridge) return
  const POWER = 'luna://com.webos.service.tvpower/power'
  // Registrations outlive the page, so a reload needs a new name.
  const clientName = `truco-${Date.now()}`
  const requests = new PalmServiceBridge()
  const answers = new PalmServiceBridge()
  requests.onservicecallback = (response) => {
    const { state, timestamp } = JSON.parse(response)
    if (state !== 'Active' || document.hidden) return
    answers.call(`${POWER}/responseScreenSaverRequest`, JSON.stringify({ clientName, ack: false, timestamp }))
  }
  requests.call(`${POWER}/registerScreenSaverRequest`, JSON.stringify({ subscribe: true, clientName }))
}
