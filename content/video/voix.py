"""Voix Kokoro (française, ff_siwis) branchée sur manim-voiceover.

Dans une scène :
    from voix import voix_kokoro
    self.set_speech_service(voix_kokoro())
    with self.voiceover(text="…") as suivi:
        self.play(..., run_time=suivi.duration)

Mêmes réglages que les audios des cours (content/audio/generer_audio.py).
Avec VIDEO_VOIX_FACTICE=1, la voix est remplacée par un silence de durée réaliste
(environ 165 mots par minute) : utile pour vérifier les animations sans le modèle.
"""

from __future__ import annotations

import os
import wave
from pathlib import Path

from manim_voiceover.helper import remove_bookmarks
from manim_voiceover.services.base import SpeechService, initialize_speech_service

VOIX = "ff_siwis"
VITESSE = 0.9
FREQUENCE = 24000
MOTS_PAR_SECONDE = 2.75  # pour la voix factice


class KokoroService(SpeechService):
    def __init__(self, **kwargs: object) -> None:
        initialize_speech_service(self, kwargs)
        self._pipeline = None
        self.factice = os.environ.get("VIDEO_VOIX_FACTICE") == "1"

    def _synthese(self, texte: str):
        import numpy as np

        if self.factice:
            duree = max(1.0, len(texte.split()) / MOTS_PAR_SECONDE)
            return np.zeros(int(FREQUENCE * duree), dtype=np.float32)
        if self._pipeline is None:
            from kokoro import KPipeline

            self._pipeline = KPipeline(lang_code="f")
        morceaux = [
            audio.numpy() if hasattr(audio, "numpy") else np.asarray(audio)
            for _, _, audio in self._pipeline(texte, voice=VOIX, speed=VITESSE)
        ]
        # une courte respiration après chaque phrase prononcée
        morceaux.append(np.zeros(int(FREQUENCE * 0.25), dtype=np.float32))
        return np.concatenate(morceaux)

    def generate_from_text(self, text, cache_dir=None, path=None, **kwargs):
        import numpy as np

        if cache_dir is None:
            cache_dir = self.cache_dir
        texte = remove_bookmarks(text)
        donnees = {"input_text": texte, "service": "kokoro", "voix": VOIX, "vitesse": VITESSE,
                   "factice": self.factice}
        en_cache = self.get_cached_result(donnees, cache_dir)
        if en_cache is not None:
            return en_cache

        nom = path or (self.get_audio_basename(donnees) + ".wav")
        signal = self._synthese(texte)
        pcm = (np.clip(signal, -1, 1) * 32767).astype("<i2")
        with wave.open(str(Path(cache_dir) / nom), "wb") as sortie:
            sortie.setnchannels(1)
            sortie.setsampwidth(2)
            sortie.setframerate(FREQUENCE)
            sortie.writeframes(pcm.tobytes())
        return {"input_text": text, "input_data": donnees, "original_audio": str(nom)}


def voix_kokoro() -> KokoroService:
    return KokoroService()
