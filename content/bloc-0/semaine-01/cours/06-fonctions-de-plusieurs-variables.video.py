"""Vidéo d'introduction : fonctions de plusieurs variables (bloc 0, semaine 1, cours 6)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403

U = 0.75  # une unité du plan à l'écran
CENTRE = np.array([-2.2, -0.2, 0])


def p(x, y):
    return CENTRE + np.array([x, y, 0]) * U


def paysage() -> VGroup:
    """Lignes de niveau de f(x, y) = x² + y² : des cercles, du creux (sombre) vers les hauteurs."""
    niveaux = VGroup()
    for k, r in enumerate([4.6, 4, 3.4, 2.8, 2.2, 1.6, 1.0, 0.5]):
        couleur = interpolate_color(ManimColor(ORANGE), ManimColor(ACCENT), k / 7)
        niveaux.add(Circle(radius=r * U, stroke_color=couleur, stroke_width=2.5, fill_color=couleur,
                           fill_opacity=0.08).move_to(CENTRE))
    return niveaux


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 0 · Semaine 1 · Cours 6", "Fonctions de plusieurs variables",
            "Ce cours vous fait passer aux fonctions de plusieurs variables : c'est là que se trouve le vrai mécanisme d'apprentissage.",
        )

        # 1. Un paysage
        niveaux = paysage()
        formule = MathTex(r"f(x, y) = x^2 + y^2", color=ENCRE).move_to([4, 2.6, 0])
        legende = VGroup(
            VGroup(Line(LEFT * 0.3, RIGHT * 0.3, color=ORANGE, stroke_width=4), texte("haut", 22)).arrange(RIGHT),
            VGroup(Line(LEFT * 0.3, RIGHT * 0.3, color=ACCENT, stroke_width=4), texte("bas", 22)).arrange(RIGHT),
        ).arrange(DOWN, aligned_edge=LEFT).next_to(formule, DOWN, buff=0.5).align_to(formule, LEFT)
        with self.dire(
            "L'erreur d'un modèle dépend de tous ses paramètres à la fois. Avec seulement deux variables, "
            "imaginez un paysage : pour chaque position sur la carte, la fonction donne une altitude."
        ):
            self.play(LaggedStart(*[Create(c) for c in niveaux], lag_ratio=0.15), FadeIn(formule), run_time=3)
            self.play(FadeIn(legende), run_time=0.8)
        with self.dire("Chaque cercle relie les points de même altitude. Notre but : trouver le fond de la vallée, au centre."):
            self.play(Indicate(niveaux[-1], color=ACCENT, scale_factor=1.3), run_time=1.5)

        # 2. Dérivées partielles et gradient
        depart = (2.4, 1.6)
        point_p = Dot(p(*depart), color=ENCRE, radius=0.09)
        dx = Arrow(p(*depart), p(depart[0] + 1.6, depart[1]), color=VERT, buff=0, stroke_width=5)
        dy = Arrow(p(*depart), p(depart[0], depart[1] + 1.07), color=ORANGE, buff=0, stroke_width=5)
        partielles = VGroup(
            MathTex(r"\frac{\partial f}{\partial x} = 2x", color=VERT),
            MathTex(r"\frac{\partial f}{\partial y} = 2y", color=ORANGE),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.3).next_to(legende, DOWN, buff=0.6).align_to(formule, LEFT)
        with self.dire(
            "Pour savoir où aller, on bouge dans une seule direction à la fois, l'autre restant fixe. "
            "Ce sont les dérivées partielles : une selon x, une selon y."
        ):
            self.play(FadeIn(point_p), run_time=0.5)
            self.play(GrowArrow(dx), Write(partielles[0]), run_time=1.5)
            self.play(GrowArrow(dy), Write(partielles[1]), run_time=1.5)
        gradient = Arrow(p(*depart), p(depart[0] + 1.6, depart[1] + 1.07), color=ROUGE, buff=0, stroke_width=6)
        nom_gradient = encadre(texte("gradient : vers la montée", 24, ROUGE), marge=0.08).next_to(gradient.get_end(), UP, buff=0.12)
        with self.dire(
            "Rangées dans un vecteur, elles forment le gradient. C'est une boussole : il pointe toujours vers la montée la plus raide."
        ):
            self.play(GrowArrow(gradient), FadeIn(nom_gradient), run_time=1.8)

        # 3. La descente de gradient
        with self.dire(
            "Pour descendre, il suffit d'aller dans le sens opposé. On fait un petit pas, on recalcule, on refait un pas…"
        ):
            self.play(FadeOut(dx), FadeOut(dy), FadeOut(nom_gradient), FadeOut(gradient), run_time=0.5)
            x, y = depart
            for _ in range(7):
                nx, ny = x - 0.18 * 2 * x, y - 0.18 * 2 * y
                pas = VGroup(Line(p(x, y), p(nx, ny), color=VERT, stroke_width=4), Dot(p(nx, ny), radius=0.05, color=VERT))
                self.play(Create(pas), point_p.animate.move_to(p(nx, ny)), run_time=0.55)
                x, y = nx, ny
        nom_descente = texte("descente de gradient", 30, VERT).move_to([4, -2.9, 0])
        with self.dire("jusqu'au fond de la vallée. C'est la descente de gradient : un modèle apprend exactement comme ça."):
            self.play(FadeIn(nom_descente), Indicate(point_p, color=VERT, scale_factor=2), run_time=1.5)

        self.conclure(
            ["Dérivée partielle : une variable bouge, l'autre est fixe.",
             "Le gradient pointe vers la montée.",
             "Descendre : petits pas à l'opposé du gradient."],
            "À retenir : le gradient montre la montée, et un modèle apprend en faisant des petits pas dans le sens opposé. "
            "Place au cours ! Bonne découverte.",
        )
