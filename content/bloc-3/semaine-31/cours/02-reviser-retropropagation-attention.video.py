"""Vidéo d'introduction : réviser la rétropropagation et l'attention (bloc 3, semaine 31, cours 2)."""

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
            "Bloc 3 · Semaine 31 · Cours 2", "Réviser la rétropropagation et l’attention",
            "Les deux idées qui traversent tout le bloc.",
        )

        # 1. Trois règles
        regles = VGroup(
            MathTex(r"\delta_W = H^\top \delta_Z, \quad \delta_H = \delta_Z W^\top", color=ACCENT),
            MathTex(r"\delta_Z = \delta_H \odot f'(Z)", color=ACCENT),
            MathTex(r"\delta_Z = (P - Y)/n", color=ACCENT),
        ).arrange(DOWN, buff=0.5).shift(UP * 0.3)
        with self.dire("Trois règles suffisent : la couche linéaire, l'activation, et la softmax avec l'entropie croisée. On les applique de la fin vers le début, en vérifiant les formes."):
            self.play(FadeIn(regles, lag_ratio=0.3), run_time=1.8)
        self.nettoyer()

        # 2. À travers l'attention
        formule = MathTex(r"\frac{\partial c}{\partial s_j} = \alpha_j\,(v_j - c)", color=ACCENT).scale(1.3).shift(UP * 0.8)
        cas = tableau([["scores", "gradient"], ["(1 ; 0)", "0,393"], ["(5 ; 0)", "0,013"]],
                      taille=24, largeur=3.0, hauteur=0.6).next_to(formule, DOWN, buff=0.6)
        with self.dire("À travers une attention, le gradient d'un score vaut son poids fois l'écart entre sa valeur et la sortie. Quand la softmax sature, il s'éteint : trente fois plus petit ici."):
            self.play(Write(formule), run_time=1.2)
            self.play(FadeIn(cas), run_time=1.0)
        self.nettoyer()

        # 3. La leçon du bloc
        lecon = VGroup(
            texte("une référence simple à chaque expérience", 28),
            texte("plusieurs graines", 28),
            texte("dire ce que l'expérience ne montre pas", 28, ORANGE),
        ).arrange(DOWN, buff=0.5, aligned_edge=LEFT)
        with self.dire("Le fil du bloc : une référence simple, plusieurs graines, et des conclusions qui disent ce que l'expérience ne montre pas."):
            self.play(FadeIn(lecon, lag_ratio=0.3), run_time=1.6)

        self.conclure(
            ["Trois règles de rétropropagation.",
             "Softmax saturée, gradient éteint.",
             "√d protège les scores.",
             "Toujours vérifier avec autograd."],
            "À retenir : savoir dérouler un gradient, c'est savoir déboguer. Place au cours ! Bonne révision.",
        )
