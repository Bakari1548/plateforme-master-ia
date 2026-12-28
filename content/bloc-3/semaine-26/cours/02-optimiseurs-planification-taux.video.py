"""Vidéo d'introduction : optimiseurs et planification du taux d'apprentissage (bloc 3, semaine 26, cours 2)."""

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
            "Bloc 3 · Semaine 26 · Cours 2", "Optimiseurs et planification du taux d’apprentissage",
            "Le taux d'apprentissage est l'hyperparamètre le plus important.",
        )

        # 1. Le test de plage
        etapes = VGroup(
            texte("augmenter le taux à chaque pas : 10⁻⁴ → 10", 26, ENCRE),
            texte("minimum de la perte vers η ≈ 0,04", 26, ACCENT),
            texte("explosion au-delà de η ≈ 0,25", 26, ROUGE),
            texte("choix : η = 0,02", 28, VERT),
        ).arrange(DOWN, buff=0.4)
        with self.dire("Le test de plage augmente le taux à chaque pas, en moins d'une époque. On repère le minimum de la perte et la zone où elle explose, puis on choisit un taux un peu avant le minimum."):
            self.play(FadeIn(etapes, lag_ratio=0.3), run_time=1.8)
        self.nettoyer()

        # 2. Les planifications
        lignes = tableau([["planification", "test (5 graines)"], ["constant", "97,6 % ± 0,2"], ["paliers", "97,5 % ± 0,5"],
                          ["cosinus", "97,6 % ± 0,6"], ["échauffement + cosinus", "97,7 % ± 0,6"]],
                         taille=24, largeur=4.2, hauteur=0.62).shift(UP * 0.4)
        message = texte("ici, des écarts plus petits que le bruit des graines", 24, ORANGE).to_edge(DOWN, buff=0.9)
        with self.dire("Paliers, cosinus, échauffement : sur notre problème, comparées sur cinq graines, les planifications ne changent presque rien. Elles comptent pour les longs entraînements et les grands modèles."):
            self.play(FadeIn(lignes), run_time=1.4)
            self.play(FadeIn(message), run_time=0.8)
        self.nettoyer()

        # 3. Les optimiseurs
        opt = VGroup(
            texte("SGD + momentum : excellent s'il est réglé", 26, ENCRE),
            texte("Adam : un départ robuste", 26, ACCENT),
            texte("AdamW : le défaut des Transformers", 26, VERT),
        ).arrange(DOWN, buff=0.4)
        with self.dire("Côté optimiseurs : SGD avec momentum est excellent quand il est bien réglé, Adam est un départ robuste, et AdamW est le défaut des Transformers. Réglez toujours le taux de chacun avant de comparer."):
            self.play(FadeIn(opt, lag_ratio=0.3), run_time=1.5)

        self.conclure(
            ["Test de plage : un taux avant le minimum.",
             "planif.step() après optimiseur.step().",
             "Paliers, cosinus, échauffement.",
             "Comparer sur plusieurs graines."],
            "À retenir : réglez d'abord le taux d'apprentissage. Place au cours ! Bonne découverte.",
        )
