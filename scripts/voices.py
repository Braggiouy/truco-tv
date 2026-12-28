"""
Records every phrase of the table with an open Argentinian voice, into src/table/voices.

    npm run voices -- <path to es_AR-daniela-high.onnx> [phrase…]

Needs ffmpeg and `pip install piper-tts faster-whisper`. The voice doesn't say everything clearly every time,
so it does several takes of each phrase and keeps the one a transcriber understands best.
"""
import difflib
import io
import json
import subprocess
import sys
import wave
from concurrent.futures import ThreadPoolExecutor

import numpy as np
from faster_whisper import WhisperModel
from piper import PiperVoice, SynthesisConfig

FOLDER = 'src/table/voices'
LIST_PHRASES = (
    "import { RECORDED, clipName } from './src/table/phrases.ts';"
    'console.log(JSON.stringify(RECORDED.map((phrase) => [phrase, clipName(phrase)])))'
)
CONTEXT = 'Partida de truco: envido, retruco, vale cuatro, flor, mazo.'
# Length and variation of each take.
TAKES = [(length, noise) for noise in (0.5, 0.667, 0.3) for length in (1.05, 1.2, 1.35)]
TRIM = 'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.03'
FILTERS = f'{TRIM},areverse,{TRIM},areverse,acompressor=threshold=-20dB:ratio=3:attack=5,loudnorm=I=-14:TP=-1.5'

voice = PiperVoice.load(sys.argv[1])
transcriber = WhisperModel('small', compute_type='int8', cpu_threads=2, num_workers=4)


def sounds(text):
    """Phonemes, so that "22" and "veintidós" are the same."""
    return [phoneme for sentence in voice.phonemize(text) for phoneme in sentence if phoneme.isalpha()]


def ffmpeg(data, *arguments):
    return subprocess.run(
        ['ffmpeg', '-y', '-loglevel', 'error', '-i', '-', *arguments], input=data, capture_output=True, check=True
    ).stdout


def do_take(phrase, length, noise):
    take = io.BytesIO()
    with wave.open(take, 'wb') as file:
        voice.synthesize_wav(phrase, file, syn_config=SynthesisConfig(length_scale=length, noise_scale=noise))
    samples = ffmpeg(take.getvalue(), '-af', 'apad=pad_dur=0.5', '-ar', '16000', '-ac', '1', '-f', 'f32le', '-')
    segments, _ = transcriber.transcribe(np.frombuffer(samples, np.float32), language='es', initial_prompt=CONTEXT)
    heard = ' '.join(segment.text.strip() for segment in segments)
    clarity = difflib.SequenceMatcher(None, sounds(phrase), sounds(heard), autojunk=False).ratio()
    return clarity, heard, take.getvalue()


def record(phrase, name):
    best = (-1, '', b'')
    for length, noise in TAKES:
        best = max(best, do_take(phrase, length, noise), key=lambda take: take[0])
        if best[0] == 1:
            break
    clarity, heard, take = best
    ffmpeg(take, '-af', FILTERS, '-ar', '24000', '-b:a', '48k', f'{FOLDER}/{name}.mp3')
    print(f'{clarity:.2f}  {phrase}  →  {heard}', flush=True)


phrases = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', LIST_PHRASES]))
wanted = sys.argv[2:]
with ThreadPoolExecutor(4) as studio:
    list(studio.map(lambda one: record(*one), [one for one in phrases if not wanted or one[0] in wanted]))
