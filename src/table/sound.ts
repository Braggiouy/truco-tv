import { clipName } from './phrases'
import type { Said } from './said'
import type { VoiceName } from './useVoice'

let context: AudioContext | null = null

interface Noise {
  seconds: number
  /** Which part of the noise is heard, in Hz. */
  frequency: number
  volume: number
}

/** A burst that fades out. */
function playNoise(context: AudioContext, { seconds, frequency, volume }: Noise) {
  const length = Math.round(context.sampleRate * seconds)
  const buffer = context.createBuffer(1, length, context.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let i = 0; i < length; i++) samples[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 4
  const source = new AudioBufferSourceNode(context, { buffer })
  const filter = new BiquadFilterNode(context, { type: 'bandpass', frequency, Q: 0.7 })
  const gain = new GainNode(context, { gain: volume })
  source.connect(filter).connect(gain).connect(context.destination)
  source.start()
}

function playThud(context: AudioContext) {
  const now = context.currentTime
  const oscillator = new OscillatorNode(context, { frequency: 160 })
  const gain = new GainNode(context, { gain: 0.6 })
  oscillator.frequency.exponentialRampToValueAtTime(55, now + 0.09)
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13)
  oscillator.connect(gain).connect(context.destination)
  oscillator.start()
  oscillator.stop(now + 0.14)
}

/** Browsers keep the sound off until the first tap or key press; after that, resuming works. */
function ready(): AudioContext {
  context = context ?? new AudioContext()
  void context.resume()
  return context
}

/** A card landing on the table. */
export function playThrow() {
  const context = ready()
  playNoise(context, { seconds: 0.12, frequency: 1_300, volume: 1.4 })
  playThud(context)
}

const CLIPS = import.meta.glob<string>('./voices/*/*.mp3', { eager: true, query: '?url', import: 'default' })

/** The chosen voice, higher or lower for each seat so you can tell the players apart. */
const PITCHES = [1, 0.86, 1.1, 0.93]
const PAUSE = 0.12

/** When whoever is talking will be done, so nobody talks over them. */
let silentAt = 0
let loading = Promise.resolve()

/** Says it out loud, after whatever is still being said. */
export function speak({ phrase, seat }: Said, voice: VoiceName) {
  const context = ready()
  loading = loading
    .then(async () => {
      const file = await (await fetch(CLIPS[`./voices/${voice}/${clipName(phrase)}.mp3`])).arrayBuffer()
      const buffer = await context.decodeAudioData(file)
      if (context.state !== 'running') return
      const playbackRate = PITCHES[seat]
      const start = Math.max(context.currentTime, silentAt)
      const source = new AudioBufferSourceNode(context, { buffer, playbackRate })
      source.connect(context.destination)
      source.start(start)
      silentAt = start + buffer.duration / playbackRate + PAUSE
    })
    .catch((error) => console.warn('Could not say', phrase, error))
}
