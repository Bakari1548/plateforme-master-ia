"""Génère l'audio de résumé de chaque cours avec Kokoro et le dépose dans Cloudflare R2.

Lancé par GitHub Actions (.github/workflows/audios.yml) ; peut aussi tourner en local.

- Source : chaque fichier « cours/NN-nom.audio.txt » (texte écrit pour être écouté).
- Un audio n'est régénéré que si son texte, la voix ou la vitesse ont changé : le manifeste
  content/audio/manifeste.json garde l'empreinte de chaque texte déjà traité.
- Les fichiers sont nommés d'après cette empreinte (…-1a2b3c4d.mp3) : une nouvelle version a une
  nouvelle adresse, donc aucun problème de cache, et l'ancienne reste lisible pendant le déploiement.

Variables d'environnement : R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET,
R2_PUBLIC_URL. Sans elles (option --sans-envoi), les MP3 sont seulement écrits dans /tmp/audios.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path

RACINE = Path(__file__).resolve().parents[1]  # dossier content/
MANIFESTE = RACINE / "audio" / "manifeste.json"
VOIX = "ff_siwis"  # seule voix française de Kokoro (données SIWIS, CC BY 4.0)
VITESSE = 0.9
DEBIT_MP3 = "64k"  # voix seule : 64 kb/s en mono suffisent (≈ 0,5 Mo par minute)


def identifiant(fichier: Path) -> str:
    """bloc-1/semaine-04/01-matrice-transformation"""
    relatif = fichier.relative_to(RACINE)
    return f"{relatif.parts[0]}/{relatif.parts[1]}/{fichier.name.removesuffix('.audio.txt')}"


def vitesse_txt() -> str:
    """Vitesse telle qu'elle entre dans l'empreinte (et dans le manifeste, relu par content:bundle)."""
    return str(VITESSE)


def empreinte(texte: str) -> str:
    return hashlib.sha256(f"{VOIX}|{vitesse_txt()}|{texte}".encode()).hexdigest()


def charger_manifeste() -> dict:
    if MANIFESTE.exists():
        return json.loads(MANIFESTE.read_text())
    return {"baseUrl": "", "voix": VOIX, "items": {}}


def synthetiser(pipeline, texte: str, sortie_mp3: Path) -> float:
    """Synthétise le texte en MP3 ; renvoie la durée en secondes."""
    import numpy as np
    import soundfile as sf

    morceaux = []
    silence = np.zeros(int(24000 * 0.35), dtype=np.float32)  # courte pause entre les paragraphes
    for paragraphe in [p.strip() for p in texte.split("\n\n") if p.strip()]:
        for _, _, audio in pipeline(paragraphe, voice=VOIX, speed=VITESSE):
            morceaux.append(audio.numpy() if hasattr(audio, "numpy") else np.asarray(audio))
        morceaux.append(silence)
    signal = np.concatenate(morceaux)
    with tempfile.NamedTemporaryFile(suffix=".wav") as wav:
        sf.write(wav.name, signal, 24000)
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-i", wav.name, "-ac", "1", "-b:a", DEBIT_MP3,
             str(sortie_mp3)],
            check=True,
        )
    return round(len(signal) / 24000, 1)


def envoyer(fichier: Path, cle: str):
    env = os.environ
    subprocess.run(
        ["aws", "s3", "cp", str(fichier), f"s3://{env['R2_BUCKET']}/{cle}",
         "--endpoint-url", f"https://{env['R2_ACCOUNT_ID']}.r2.cloudflarestorage.com",
         "--content-type", "audio/mpeg", "--cache-control", "public, max-age=31536000, immutable",
         "--only-show-errors"],
        check=True,
        env={**env, "AWS_ACCESS_KEY_ID": env["R2_ACCESS_KEY_ID"],
             "AWS_SECRET_ACCESS_KEY": env["R2_SECRET_ACCESS_KEY"], "AWS_DEFAULT_REGION": "auto"},
    )


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--sans-envoi", action="store_true", help="écrire les MP3 dans /tmp/audios sans les envoyer")
    parser.add_argument("--tout", action="store_true", help="régénérer même les audios à jour")
    args = parser.parse_args()

    manifeste = charger_manifeste()
    if not args.sans_envoi:
        manifeste["baseUrl"] = os.environ["R2_PUBLIC_URL"].rstrip("/")
    a_faire = []
    for fichier in sorted(RACINE.glob("bloc-*/semaine-*/cours/*.audio.txt")):
        texte = fichier.read_text().strip()
        ident, somme = identifiant(fichier), empreinte(texte)
        if args.tout or manifeste["items"].get(ident, {}).get("sha256") != somme:
            a_faire.append((fichier, ident, texte, somme))
    print(f"{len(a_faire)} audio(s) à générer")
    if not a_faire:
        return

    from kokoro import KPipeline  # import tardif : lourd, inutile s'il n'y a rien à faire

    pipeline = KPipeline(lang_code="f")
    sortie = Path("/tmp/audios")
    sortie.mkdir(exist_ok=True)
    for fichier, ident, texte, somme in a_faire:
        cle = f"audio/{ident}-{somme[:8]}.mp3"
        mp3 = sortie / cle.replace("/", "__")
        duree = synthetiser(pipeline, texte, mp3)
        if not args.sans_envoi:
            envoyer(mp3, cle)
        manifeste["items"][ident] = {"cle": cle, "sha256": somme, "duree": duree}
        print(f"  {ident} · {duree:.0f} s · {mp3.stat().st_size // 1024} Ko")

    manifeste["voix"] = VOIX
    manifeste["vitesse"] = vitesse_txt()
    manifeste["items"] = dict(sorted(manifeste["items"].items()))
    MANIFESTE.write_text(json.dumps(manifeste, ensure_ascii=False, indent=2) + "\n")


if __name__ == "__main__":
    sys.exit(main())
