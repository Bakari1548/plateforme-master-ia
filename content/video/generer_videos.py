"""Rend la vidéo d'introduction de chaque cours avec Manim et la dépose dans Cloudflare R2.

Lancé par GitHub Actions (.github/workflows/videos.yml) ; peut aussi tourner en local.

- Source : chaque fichier « cours/NN-nom.video.py », qui définit une scène Manim nommée Video.
  La voix est Kokoro (content/video/voix.py), synchronisée avec les animations.
- Une vidéo n'est rendue à nouveau que si sa scène, le style commun ou la voix ont changé :
  content/video/manifeste.json garde l'empreinte de chaque vidéo déjà traitée.
- Le MP4 est recompressé pour le téléphone (720p, H.264, son mono) ; les sous-titres produits
  par manim-voiceover sont convertis en WebVTT dans content/video/sous-titres/.

Variables d'environnement : R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET,
R2_PUBLIC_URL. Avec --sans-envoi, les fichiers sont seulement écrits dans /tmp/videos.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import subprocess
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[1]  # dossier content/
DOSSIER = RACINE / "video"
MANIFESTE = DOSSIER / "manifeste.json"
SOUS_TITRES = DOSSIER / "sous-titres"  # WebVTT, lus par content:bundle
COMMUNS = [DOSSIER / "style.py", DOSSIER / "voix.py"]
QUALITE = "-qm"  # 720p, 30 images par seconde


def identifiant(fichier: Path) -> str:
    relatif = fichier.relative_to(RACINE)
    return f"{relatif.parts[0]}/{relatif.parts[1]}/{fichier.name.removesuffix('.video.py')}"


def medias(fichier: Path) -> list[Path]:
    dossier = fichier.parent / "medias" / fichier.name.removesuffix(".video.py")
    return sorted(p for p in dossier.rglob("*") if p.is_file()) if dossier.is_dir() else []


def empreinte(fichier: Path) -> str:
    """Change dès que la scène, le style, la voix ou une image de la vidéo change."""
    h = hashlib.sha256()
    for source in [*COMMUNS, fichier, *medias(fichier)]:
        h.update(source.name.encode())
        h.update(source.read_bytes())
    return h.hexdigest()


def duree(fichier: Path) -> float:
    sortie = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(fichier)],
        check=True, capture_output=True, text=True,
    )
    return round(float(sortie.stdout), 1)


def rendre(fichier: Path, travail: Path) -> tuple[Path, Path]:
    subprocess.run(
        ["manim", QUALITE, "--disable_caching", "--media_dir", str(travail), str(fichier), "Video"],
        check=True, cwd=travail,
    )
    brut = next(travail.glob("videos/**/Video.mp4"))
    return brut, brut.with_suffix(".srt")


def compresser(brut: Path, sortie: Path):
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(brut), "-c:v", "libx264", "-preset", "veryfast",
         "-crf", "26", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "64k", "-ac", "1",
         "-movflags", "+faststart", str(sortie)],
        check=True,
    )


def srt_vers_vtt(srt: Path) -> str:
    """Convertit les sous-titres de manim-voiceover (SRT) au format WebVTT des navigateurs."""
    lignes = []
    for ligne in srt.read_text(encoding="utf-8").splitlines():
        lignes.append(ligne.replace(",", ".") if "-->" in ligne else ligne)
    return "WEBVTT\n\n" + "\n".join(lignes).strip() + "\n"


def envoyer(fichier: Path, cle: str, type_mime: str):
    env = os.environ
    subprocess.run(
        ["aws", "s3", "cp", str(fichier), f"s3://{env['R2_BUCKET']}/{cle}",
         "--endpoint-url", f"https://{env['R2_ACCOUNT_ID']}.r2.cloudflarestorage.com",
         "--content-type", type_mime, "--cache-control", "public, max-age=31536000, immutable",
         "--only-show-errors"],
        check=True,
        env={**env, "AWS_ACCESS_KEY_ID": env["R2_ACCESS_KEY_ID"],
             "AWS_SECRET_ACCESS_KEY": env["R2_SECRET_ACCESS_KEY"], "AWS_DEFAULT_REGION": "auto"},
    )


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--sans-envoi", action="store_true", help="écrire dans /tmp/videos sans envoyer")
    parser.add_argument("--tout", action="store_true", help="rendre même les vidéos à jour")
    args = parser.parse_args()

    manifeste = json.loads(MANIFESTE.read_text()) if MANIFESTE.exists() else {"baseUrl": "", "items": {}}
    if not args.sans_envoi:
        manifeste["baseUrl"] = os.environ["R2_PUBLIC_URL"].rstrip("/")
    a_faire = []
    for fichier in sorted(RACINE.glob("bloc-*/semaine-*/cours/*.video.py")):
        ident, somme = identifiant(fichier), empreinte(fichier)
        if args.tout or manifeste["items"].get(ident, {}).get("sha256") != somme:
            a_faire.append((fichier, ident, somme))
    print(f"{len(a_faire)} vidéo(s) à rendre")

    sortie = Path("/tmp/videos")
    sortie.mkdir(exist_ok=True)
    for fichier, ident, somme in a_faire:
        travail = Path("/tmp/manim") / ident.replace("/", "__")
        travail.mkdir(parents=True, exist_ok=True)
        brut, srt = rendre(fichier, travail)
        base = f"video/{ident}-{somme[:8]}"
        mp4 = sortie / f"{ident.replace('/', '__')}.mp4"
        compresser(brut, mp4)
        SOUS_TITRES.mkdir(exist_ok=True)
        vtt = SOUS_TITRES / f"{ident.replace('/', '__')}.vtt"
        vtt.write_text(srt_vers_vtt(srt), encoding="utf-8")
        if not args.sans_envoi:
            envoyer(mp4, f"{base}.mp4", "video/mp4")
        manifeste["items"][ident] = {"cle": f"{base}.mp4", "sha256": somme, "duree": duree(mp4),
                                     "taille": mp4.stat().st_size,
                                     "sousTitres": str(vtt.relative_to(DOSSIER))}
        print(f"  {ident} · {duree(mp4):.0f} s · {mp4.stat().st_size // 1024} Ko")

    manifeste["items"] = dict(sorted(manifeste["items"].items()))
    MANIFESTE.write_text(json.dumps(manifeste, ensure_ascii=False, indent=2) + "\n")


if __name__ == "__main__":
    sys.exit(main())
