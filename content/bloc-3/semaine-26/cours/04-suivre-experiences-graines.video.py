"""Vidéo d'introduction : suivre ses expériences et fixer les graines (bloc 3, semaine 26, cours 4)."""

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
            "Bloc 3 · Semaine 26 · Cours 4", "Suivre ses expériences et fixer les graines",
            "L'apprentissage profond est une science expérimentale.",
        )

        # 1. Les sources de hasard
        sources = VGroup(*[texte(t, 26, c) for t, c in [
            ("initialisation des poids", ENCRE), ("ordre des lots", ENCRE), ("dropout, augmentation", ENCRE),
            ("découpage des données", ENCRE), ("calculs sur GPU", ENCRE), ("même graine : mêmes nombres", VERT)]]
        ).arrange(DOWN, buff=0.3)
        with self.dire("Initialisation, ordre des lots, dropout, découpage, calculs sur GPU : autant de sources de hasard. Avec les mêmes graines, sur processeur, on retrouve exactement les mêmes nombres."):
            self.play(FadeIn(sources, lag_ratio=0.2), run_time=1.8)
        self.nettoyer()

        # 2. La variabilité
        var = VGroup(
            texte("même réseau, 10 graines", 28, ENCRE),
            texte("de 97,8 % à 98,7 %", 32, ORANGE),
            texte("moyenne 98,35 % · écart-type 0,31 point", 26, DISCRET),
        ).arrange(DOWN, buff=0.45)
        with self.dire("Mais reproductible ne veut pas dire représentatif. Le même réseau, avec dix graines, varie de quatre-vingt-dix-sept virgule huit à quatre-vingt-dix-huit virgule sept pour cent. Un écart plus petit ne se lit pas sur une seule exécution."):
            self.play(FadeIn(var, lag_ratio=0.3), run_time=1.6)
        self.nettoyer()

        # 3. La méthode
        methode = VGroup(*[texte(t, 26, c) for t, c in [
            ("journaliser chaque expérience", ACCENT), ("une variable à la fois", ENCRE), ("plusieurs graines, différences appariées", ENCRE),
            ("la validation pour choisir, le test une fois", ORANGE)]]).arrange(DOWN, buff=0.35)
        with self.dire("La méthode : journaliser chaque expérience, changer une variable à la fois, comparer sur plusieurs graines avec des différences appariées, choisir sur la validation, et mesurer le test une seule fois."):
            self.play(FadeIn(methode, lag_ratio=0.25), run_time=1.8)

        self.conclure(
            ["Fixer toutes les graines.",
             "Moyenne et écart-type sur plusieurs graines.",
             "Journal : config, commit, résultats.",
             "D'abord, surapprendre un petit lot."],
            "À retenir : distinguer un vrai progrès d'une fluctuation. Place au cours ! Bonne découverte.",
        )
