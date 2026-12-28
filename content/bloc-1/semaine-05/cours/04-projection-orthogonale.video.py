"""Vidéo d'introduction : projection orthogonale (bloc 1, semaine 5, cours 4)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403

U = 1.15
A = np.array([2.0, 1.0])
B = np.array([1.0, 3.0])
P = (A @ B) / (A @ A) * A


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 5 · Cours 4", "Projection orthogonale",
            "Bienvenue dans ce cours sur la projection orthogonale, une idée géométrique cachée derrière plusieurs méthodes d'IA.",
        )

        # 1. L'ombre à midi
        fond, plan = plans(U)
        groupe = VGroup(fond, plan).shift(DOWN * 1.2 + LEFT * 1)
        o = plan.get_center()

        def q(x, y):
            return o + point(x, y, U)

        droite = Line(q(*(-1.2 * A)), q(*(2.6 * A)), color=DISCRET, stroke_width=3)
        fleche_b = Arrow(o, q(*B), buff=0, color=ORANGE, stroke_width=6)
        nom_b = encadre(MathTex(r"\vec b = (1, 3)", color=ORANGE), marge=0.06).next_to(fleche_b.get_end(), UP, buff=0.1)
        soleil = VGroup(Circle(radius=0.3, color=ORANGE, fill_opacity=0.9),
                        *[Line(UP * 0.4, UP * 0.6, color=ORANGE).rotate(k * PI / 4, about_point=ORIGIN) for k in range(8)])
        soleil.move_to([4.8, 3, 0])
        with self.dire("Imaginez le soleil exactement au-dessus d'une route droite. L'ombre d'un bâton tombe à la verticale sur la route : c'est sa projection."):
            self.play(FadeIn(groupe), Create(droite), FadeIn(soleil), run_time=1.5)
            self.play(GrowArrow(fleche_b), FadeIn(nom_b), run_time=1)
        chute = DashedLine(q(*B), q(*P), color=ROUGE)
        ombre = Arrow(o, q(*P), buff=0, color=ACCENT, stroke_width=7)
        u = A / np.linalg.norm(A)
        v = (B - P) / np.linalg.norm(B - P)
        c = 0.22 / U
        angle_droit = VMobject(color=VERT, stroke_width=3).set_points_as_corners([q(*(P - c * u)), q(*(P - c * u + c * v)), q(*(P + c * v))])
        formule = encadre(MathTex(r"\text{proj}_{\vec a}(\vec b) = \frac{\vec a \cdot \vec b}{\vec a \cdot \vec a}\,\vec a = (2, 1)",
                                  color=ENCRE, font_size=40)).to_corner(UL, buff=0.4)
        with self.dire("Le cours donne la formule pour la calculer. Ici, le vecteur un, trois se projette en deux, un. Et ce qui reste fait un angle droit avec la route."):
            self.play(Create(chute), run_time=1)
            self.play(GrowArrow(ombre), Create(angle_droit), run_time=1.2)
            self.play(FadeIn(formule), run_time=1)

        # 2. Le point le plus proche
        t = ValueTracker(2.2)
        curseur = always_redraw(lambda: Dot(q(*(t.get_value() * A / 2)), color=ENCRE, radius=0.09))
        lien = always_redraw(lambda: Line(q(*B), q(*(t.get_value() * A / 2)), color=ENCRE, stroke_width=3))

        def mesure():
            d = np.linalg.norm(B - t.get_value() * A / 2)
            return encadre(texte(f"distance : {d:.2f}".replace(".", ","), 28, ENCRE)).to_corner(DR, buff=0.4)

        lecture = always_redraw(mesure)
        with self.dire("L'idée essentielle : parmi tous les points de la droite, la projection est le plus proche."):
            self.play(FadeIn(curseur), FadeIn(lien), FadeIn(lecture), run_time=0.8)
            self.play(t.animate.set_value(0.4), run_time=2)
            self.play(t.animate.set_value(2), run_time=1.6)
        with self.dire("La distance d'un point à une droite, c'est donc la longueur du reste : racine de cinq."):
            self.play(Indicate(chute, color=ROUGE), run_time=1.2)
        for m in (curseur, lien, lecture):
            m.clear_updaters()
        self.nettoyer()

        # 3. Projeter deux fois, et projeter sur un sous-espace
        proprietes = VGroup(
            VGroup(MathTex("P^2 = P", color=ENCRE, font_size=52), texte("l'ombre de l'ombre, c'est l'ombre", 26, DISCRET)).arrange(DOWN, buff=0.15),
            VGroup(MathTex(r"A^TA\,\hat x = A^T\vec b", color=ACCENT, font_size=56),
                   texte("projeter sur l'image de A : les équations normales", 26, DISCRET)).arrange(DOWN, buff=0.15),
        ).arrange(DOWN, buff=1)
        suite = texte("la clé du prochain cours : la régression linéaire", 26, VERT).next_to(proprietes, DOWN, buff=0.6)
        with self.dire("La projection a une matrice, avec une propriété amusante : projeter deux fois ne change rien."):
            self.play(FadeIn(proprietes[0], shift=UP * 0.2), run_time=1.2)
        with self.dire(
            "Et pour projeter sur un plan, ou un sous-espace, on demande que le reste soit perpendiculaire à tous ses vecteurs. "
            "On obtient les équations normales, la clé du prochain cours."
        ):
            self.play(FadeIn(proprietes[1], shift=UP * 0.2), run_time=1.5)
            self.play(FadeIn(suite), run_time=1)

        self.conclure(
            ["proj = (a · b / a · a) a ; le reste est perpendiculaire.",
             "La projection est le point le plus proche.",
             "P² = P ; sur un sous-espace : AᵀA x̂ = Aᵀb."],
            "À retenir : projeter, c'est trouver le point le plus proche, et l'erreur restante est perpendiculaire. "
            "Place au cours ! Bonne découverte.",
        )
