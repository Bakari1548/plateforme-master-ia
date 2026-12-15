"""Vidéo d'introduction : examen blanc corrigé (bloc 3, semaine 31, cours 3)."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def ouvrir(self, surtitre: str, intitule: str, phrase: str):
        """Titre trop long pour la largeur de l'écran : on le réduit au lieu de le couper."""
        with self.dire(phrase):
            haut = texte(surtitre, 24, DISCRET)
            grand = texte(intitule, 50)
            if grand.width > 12.4:
                grand.scale_to_fit_width(12.4)
            trait = Line(LEFT * 2.5, RIGHT * 2.5, color=ACCENT, stroke_width=4)
            ecran = VGroup(haut, grand, trait).arrange(DOWN, buff=0.35)
            self.play(FadeIn(haut, shift=UP * 0.2), Write(grand), run_time=1.6)
            self.play(FadeIn(trait), run_time=0.5)
        self.play(FadeOut(ecran), run_time=0.6)

    def construct(self):
        self.ouvrir(
            "Bloc 3 · Semaine 31 · Cours 3", "Examen blanc corrigé",
            "Trois heures, cinq problèmes, vingt points.",
        )

        # 1. Les problèmes
        problemes = tableau([["problème", "points"], ["rétropropagation", "5"], ["construire et entraîner", "4"],
                             ["convolution et transfert", "4"], ["séquences et attention", "4"], ["le mini-projet", "3"]],
                            taille=22, largeur=4.2, hauteur=0.55).shift(UP * 0.2)
        with self.dire("Cinq problèmes : une rétropropagation à la main, un réseau à construire et à entraîner, convolution et transfert, séquences et attention, et le mini-projet."):
            self.play(FadeIn(problemes), run_time=1.6)
        self.nettoyer()

        # 2. Mode d'emploi
        consignes = VGroup(
            texte("sans cours, sans Python", 28),
            texte("justifier chaque réponse", 28),
            texte("se noter avec le barème", 28),
            texte("viser au moins 12 sur 20", 28, VERT),
        ).arrange(DOWN, buff=0.45, aligned_edge=LEFT)
        with self.dire("Travaillez sans cours ni Python, justifiez chaque réponse, puis corrigez-vous problème par problème. Visez au moins douze sur vingt."):
            self.play(FadeIn(consignes, lag_ratio=0.3), run_time=1.8)

        self.conclure(
            ["Trois heures, vingt points.",
             "Calculs déroulés et justifiés.",
             "Correction avec le barème.",
             "Reprendre les semaines faibles."],
            "À retenir : l'examen blanc mesure où vous en êtes, pas ce que vous valez. Bon courage !",
        )
