"""Vidéo d'introduction : le mécanisme d'attention (bloc 3, semaine 30, cours 1)."""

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
            "Bloc 3 · Semaine 30 · Cours 1", "Le mécanisme d’attention",
            "Et si le réseau pouvait regarder à nouveau la séquence ?",
        )

        # 1. Requête, clés, valeurs
        formule = MathTex(r"\alpha_t = \mathrm{softmax}_t\!\left(\frac{q \cdot k_t}{\sqrt{d}}\right), \qquad c = \sum_t \alpha_t v_t",
                          color=ACCENT).scale(1.0).shift(UP * 0.9)
        roles = VGroup(
            texte("requête q : ce que l'on cherche", 26),
            texte("clés k : une étiquette par position", 26),
            texte("valeurs v : l'information rangée", 26),
        ).arrange(DOWN, buff=0.3, aligned_edge=LEFT).next_to(formule, DOWN, buff=0.6)
        with self.dire("L'attention compare une requête à toutes les clés, transforme les scores en poids par une softmax, et rend une moyenne des valeurs pondérée par ces poids."):
            self.play(Write(formule), run_time=1.4)
            self.play(FadeIn(roles, lag_ratio=0.3), run_time=1.2)
        self.nettoyer()

        # 2. L'expérience
        resultats = tableau([["paires", "GRU seul", "GRU + attention"], ["5", "36,9 %", "100 %"],
                             ["10", "25,8 %", "100 %"], ["20", "20,6 %", "100 %"]],
                            taille=24, largeur=3.4, hauteur=0.62).shift(UP * 0.3)
        message = texte("retrouver le chiffre associé à une lettre", 24, DISCRET).to_edge(DOWN, buff=0.9)
        with self.dire("Sur une tâche de mémoire, retrouver le chiffre associé à une lettre, le réseau récurrent seul échoue de plus en plus quand la séquence s'allonge. Avec l'attention, il réussit à tous les coups."):
            self.play(FadeIn(resultats), run_time=1.4)
            self.play(FadeIn(message), run_time=0.6)
        self.nettoyer()

        # 3. Lire les poids
        idee = VGroup(
            texte("les poids disent où le réseau regarde", 28),
            texte("appris seuls, par rétropropagation", 28),
            texte("une carte d'attention n'est pas une explication", 28, ORANGE),
        ).arrange(DOWN, buff=0.5, aligned_edge=LEFT)
        with self.dire("On peut lire les poids : presque tout le poids tombe sur la bonne position, alors que personne ne l'a indiqué au réseau. Mais une carte d'attention n'explique pas tout."):
            self.play(FadeIn(idee, lag_ratio=0.3), run_time=1.6)

        self.conclure(
            ["Le dernier état est un goulot.",
             "Requête, clés, valeurs.",
             "Softmax, puis moyenne pondérée.",
             "Mémoire : 100 % avec l'attention."],
            "À retenir : l'attention, c'est une recherche douce et dérivable. Place au cours ! Bonne découverte.",
        )
