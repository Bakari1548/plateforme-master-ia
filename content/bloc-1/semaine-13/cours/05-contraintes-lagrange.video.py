"""Vidéo d'introduction : contraintes et multiplicateurs de Lagrange (bloc 1, semaine 13, cours 5)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 13 · Cours 5", "Contraintes et\nmultiplicateurs de Lagrange",
            "Dernier cours de la semaine : comment trouver le meilleur choix quand on doit respecter une contrainte ?",
        )

        # 1. Le problème
        u = 0.85
        origine = DOWN * 0.4 + LEFT * 1.5
        cercles = VGroup(*[Circle(radius=r * u, color=DISCRET, stroke_width=1.5).move_to(origine) for r in (0.8, 1.5, np.sqrt(5), 3.0)])
        droite = Line(origine + np.array([-1.5, 3.25, 0]) * u, origine + np.array([5, 0, 0]) * u, color=ORANGE, stroke_width=4)
        nom_d = texte("x + 2y = 5", 24, ORANGE).move_to(origine + np.array([4.5, -0.55, 0]) * u)
        question = texte("le point de la droite le plus proche de l'origine ?", 26, ENCRE).to_edge(UP, buff=0.4)
        with self.dire("Un exemple : quel est le point de cette droite le plus proche de l'origine ? Les cercles sont les lignes de niveau de la distance."):
            self.play(FadeIn(question), run_time=0.6)
            self.play(Create(cercles), Create(droite), FadeIn(nom_d), run_time=1.5)
        curseur = ValueTracker(-1.0)
        point = always_redraw(lambda: Dot(origine + np.array([curseur.get_value(), (5 - curseur.get_value()) / 2, 0]) * u, color=ROUGE, radius=0.09))
        with self.dire("On glisse le long de la droite vers des cercles de plus en plus petits, jusqu'au moment où la droite devient tangente à un cercle."):
            self.add(point)
            self.play(curseur.animate.set_value(3.5), run_time=1.5)
            self.play(curseur.animate.set_value(1.0), run_time=1.5)
            self.play(cercles[2].animate.set_color(ACCENT).set_stroke(width=4), run_time=0.6)
        p = origine + np.array([1, 2, 0]) * u
        gf = Arrow(p, p + np.array([0.6, 1.2, 0]) * 0.9, color=ACCENT, buff=0, stroke_width=5)
        gg = Arrow(p, p + np.array([0.3, 0.6, 0]) * 0.9, color=ORANGE, buff=0, stroke_width=5)
        noms = VGroup(MathTex(r"\nabla f", color=ACCENT, font_size=38).next_to(gf.get_end(), RIGHT, buff=0.1),
                      MathTex(r"\nabla g", color=ORANGE, font_size=38).next_to(gg.get_end(), RIGHT, buff=0.15).shift(DOWN * 0.2))
        regle = encadre(MathTex(r"\nabla f = \lambda\,\nabla g", color=ENCRE, font_size=46)).to_corner(DR, buff=0.6)
        with self.dire("En ce point, le gradient de la fonction et celui de la contrainte sont parallèles. Le coefficient qui les relie, lambda, s'appelle le multiplicateur de Lagrange."):
            self.play(GrowArrow(gf), GrowArrow(gg), FadeIn(noms), run_time=1.2)
            self.play(FadeIn(regle), run_time=0.8)
        self.nettoyer()

        # 2. Le rectangle
        rect = Rectangle(width=3.0, height=1.0, color=ACCENT, stroke_width=4).shift(UP * 1.2 + LEFT * 3)
        enonce = texte("périmètre 20 : quelle aire maximale ?", 28, ENCRE).to_edge(UP, buff=0.5)
        calcul = VGroup(
            MathTex(r"\nabla(xy) = (y, x) = \lambda\,(2, 2)", color=ENCRE, font_size=38),
            MathTex(r"x = y = 5, \quad \text{aire} = 25, \quad \lambda = 2{,}5", color=VERT, font_size=38),
        ).arrange(DOWN, buff=0.4, aligned_edge=LEFT).shift(RIGHT * 1.6 + UP * 0.6)
        with self.dire("Autre exemple : parmi les rectangles de périmètre vingt, lequel a la plus grande aire ?"):
            self.play(FadeIn(enonce), Create(rect), run_time=1)
            self.play(Transform(rect, Square(2.0, color=VERT, stroke_width=4).move_to(rect)), run_time=1.2)
        with self.dire("La condition de Lagrange impose x égale y : c'est un carré de côté cinq, d'aire vingt-cinq."):
            self.play(Write(calcul[0]), run_time=1.2)
            self.play(Write(calcul[1]), run_time=1.2)
        prix = texte("λ = 2,5 : avec un périmètre de 21, l'aire gagne environ 2,5", 26, ACCENT).shift(DOWN * 2.2)
        with self.dire("Et lambda a un sens : c'est le prix de la contrainte. Avec un périmètre de vingt et un, l'aire augmenterait d'environ deux virgule cinq."):
            self.play(FadeIn(prix), run_time=1)
        self.nettoyer()

        # 3. En IA
        usages = liste(["ridge = contrainte sur la taille des poids", "probabilités qui somment à 1 → softmax", "machines à vecteurs de support"], 28).shift(UP * 0.2)
        titre_u = texte("des contraintes partout en apprentissage", 28, ENCRE).to_edge(UP, buff=0.7)
        with self.dire("En apprentissage automatique, les contraintes sont partout. La régression ridge est une contrainte sur la taille des poids, les probabilités doivent sommer à un, et les machines à vecteurs de support reposent sur ces mêmes multiplicateurs."):
            self.play(FadeIn(titre_u), run_time=0.6)
            self.play(LaggedStart(*[FadeIn(x, shift=RIGHT * 0.2) for x in usages], lag_ratio=0.5), run_time=2.5)

        self.conclure(
            ["Au point optimal : ∇f = λ ∇g.",
             "Lagrangien : L = f − λ g.",
             "λ = prix de la contrainte.",
             "Ridge : une contrainte sur la norme des poids."],
            "À retenir : sous contrainte, l'optimum est là où la contrainte touche une ligne de niveau. Place au cours ! Bonne découverte.",
        )
