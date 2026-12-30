"""
Records every phrase of the table into src/table/voices/<voice>, talking like the person in a reference recording.

    npm run voices -- <hombre|mujer> <reference.wav> [phrase…]

Phrases that already have a recording are skipped, unless they are named. The references are from
https://www.openslr.org/61/: arm_08784_00465536463 (hombre) and arf_04766_01727635251 (mujer).
Needs ffmpeg and `pip install chatterbox-tts faster-whisper "setuptools<81"`. Not every take is clear,
so it does several of each phrase and keeps the one a transcriber understands best.
"""
import difflib
import io
import json
import os
import re
import subprocess
import sys
import unicodedata
from itertools import pairwise

import librosa
import soundfile
import torch
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
from faster_whisper import WhisperModel

LIST_PHRASES = (
    "import { RECORDED, clipName } from './src/table/phrases.ts';"
    'console.log(JSON.stringify(RECORDED.map((phrase) => [phrase, clipName(phrase)])))'
)
CONTEXT = 'Partida de truco: envido, retruco, vale cuatro, flor, mazo.'
TAKES = 5
CLEAR = 0.95
PAUSE = 0.25
TRIM = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03'
FILTERS = f'{TRIM},areverse,{TRIM},areverse,acompressor=threshold=-20dB:ratio=3:attack=5,loudnorm=I=-14:TP=-1.5'

UNITS = 'cero uno dos tres cuatro cinco seis siete ocho nueve'.split()
TWENTIES = 'veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve'.split()


def in_words(match):
    number = int(match[0])
    if number < 10:
        return UNITS[number]
    if 20 <= number < 30:
        return TWENTIES[number - 20]
    tens = {3: 'treinta', 4: 'cuarenta'}.get(number // 10)
    if not tens:
        return match[0]
    return f'{tens} y {UNITS[number % 10]}' if number % 10 else tens


def spoken(text):
    return re.sub(r'\d+', in_words, text)


def sounds(text):
    """Letters only, so that "22" and "veintidós" are the same."""
    plain = unicodedata.normalize('NFD', spoken(text).lower())
    return re.sub('[^a-z]', '', plain)


def wav(samples, rate):
    file = io.BytesIO()
    soundfile.write(file, samples, rate, format='WAV')
    file.seek(0)
    return file


def listen(phrase, samples, rate):
    """How close to the phrase a take sounds, from 0 to 1, and what is heard in it."""
    segments, _ = transcriber.transcribe(wav(samples, rate), language='es', initial_prompt=CONTEXT)
    heard = ' '.join(segment.text.strip() for segment in segments)
    return difflib.SequenceMatcher(None, sounds(phrase), sounds(heard), autojunk=False).ratio(), heard


def without_babble(phrase, samples, rate):
    """The model may add breaths or babble after the words: stop at the first pause with the whole phrase said."""
    for (_, end), (start, _) in pairwise(librosa.effects.split(samples, top_db=35)):
        if (start - end) / rate > PAUSE and listen(phrase, samples[:end], rate)[0] >= CLEAR:
            return samples[:end]
    return samples


def record(phrase, file):
    best = (-1, '', None)
    for _ in range(TAKES):
        samples = model.generate(spoken(phrase), language_id='es', exaggeration=0.7, cfg_weight=0.4).squeeze(0).cpu().numpy()
        best = max(best, (*listen(phrase, samples, model.sr), samples), key=lambda one: one[0])
        if best[0] >= CLEAR:
            break
    clarity, heard, samples = best
    take = wav(without_babble(phrase, samples, model.sr), model.sr).getvalue()
    command = ['ffmpeg', '-y', '-loglevel', 'error', '-i', '-', '-af', FILTERS, '-ar', '24000', '-b:a', '64k', '-f', 'mp3']
    subprocess.run([*command, f'{file}.part'], input=take, check=True)
    os.replace(f'{file}.part', file)
    print(f'{clarity:.2f}  {phrase}  →  {heard}', flush=True)


voice, reference, *wanted = sys.argv[1:]
model = ChatterboxMultilingualTTS.from_pretrained('mps' if torch.backends.mps.is_available() else 'cpu')
model.prepare_conditionals(reference, exaggeration=0.7)
transcriber = WhisperModel('small', compute_type='int8')
for phrase, name in json.loads(subprocess.check_output(['node', '--input-type=module', '-e', LIST_PHRASES])):
    file = f'src/table/voices/{voice}/{name}.mp3'
    if phrase in wanted or (not wanted and not os.path.exists(file)):
        record(phrase, file)
