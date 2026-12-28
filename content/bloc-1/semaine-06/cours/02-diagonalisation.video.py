"""Vidéo d'introduction : diagonalisation (bloc 1, semaine 6, cours 2)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403

M = np.array([[0.9, 0.2], [0.1, 0.8]])


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 6 · Cours 2", "Diagonalisation",
            "Ce cours montre comment une matrice devient très simple quand on la regarde dans la bonne base.",
        )

        # 1. A = P D P^-1
        formule = MathTex("A", "=", "P", "D", "P^{-1}", color=ENCRE, font_size=80).shift(UP * 1.4)
        formule[2].set_color(VERT)
        formule[3].set_color(ORANGE)
        formule[4].set_color(VERT)
        roles = VGroup(
            texte("3. revenir", 24, VERT).next_to(formule[2], DOWN, buff=0.6),
            texte("2. étirer chaque axe", 24, ORANGE).next_to(formule[3], DOWN, buff=1.3),
            texte("1. passer dans la base propre", 24, VERT).next_to(formule[4], DOWN, buff=0.6),
        )
        exemple = MathTex(r"\begin{pmatrix} 4 & 1 \\ 2 & 3 \end{pmatrix} = \begin{pmatrix} 1 & 1 \\ 1 & -2 \end{pmatrix}"
                          r"\begin{pmatrix} 5 & 0 \\ 0 & 2 \end{pmatrix}\begin{pmatrix} 1 & 1 \\ 1 & -2 \end{pmatrix}^{-1}",
                          color=ENCRE, font_size=40).to_edge(DOWN, buff=0.7)
        with self.dire(
            "Dans la base de ses vecteurs propres, une matrice ne fait plus qu'étirer chaque direction. Elle s'écrit P, D, P inverse."
        ):
            self.play(Write(formule), run_time=1.5)
        with self.dire("On passe dans la base des vecteurs propres, on étire chaque axe avec la matrice diagonale, puis on revient."):
            for r in reversed(roles):
                self.play(FadeIn(r, shift=UP * 0.2), run_time=0.8)
            self.play(Write(exemple), run_time=1.5)
        self.nettoyer()

        # 2. Les puissances : la plus grande valeur propre domine
        puissance = MathTex(r"A^k = P\,D^k\,P^{-1}, \qquad D^k = \begin{pmatrix} 5^k & 0 \\ 0 & 2^k \end{pmatrix}",
                            color=ENCRE, font_size=48)
        puissance = encadre(puissance).to_edge(UP, buff=0.5)
        fond, plan = plans(0.55)
        groupe = VGroup(fond, plan).shift(DOWN * 0.8)
        o = plan.get_center()
        direction = DashedLine(o + point(-5, -5, 0.55), o + point(5, 5, 0.55), color=VERT)
        A = np.array([[4.0, 1.0], [2.0, 3.0]])
        v = np.array([1.0, -0.6])
        fleche = Arrow(o, o + point(*(v / np.linalg.norm(v) * 3), 0.55), buff=0, color=ORANGE, stroke_width=6)
        with self.dire("Le grand avantage, ce sont les puissances : appliquer la matrice dix fois, c'est élever les valeurs propres à la puissance dix."):
            self.play(Write(puissance), FadeIn(groupe), run_time=1.5)
            self.play(GrowArrow(fleche), Create(direction), run_time=1)
        with self.dire("Et l'on voit ce qui se passe à long terme : la plus grande valeur propre écrase les autres, et tout vecteur s'aligne sur sa direction."):
            for _ in range(5):
                v = A @ v
                nouvelle = Arrow(o, o + point(*(v / np.linalg.norm(v) * 3), 0.55), buff=0, color=ORANGE, stroke_width=6)
                self.play(Transform(fleche, nouvelle), run_time=0.8)
        self.nettoyer()

        # 3. Une chaîne de Markov
        titre_m = texte("Chaque année : 10 % des villes partent, 20 % des campagnes arrivent", 24, DISCRET).to_edge(UP, buff=0.6)
        base = Line(LEFT * 3, RIGHT * 3, color=DISCRET).shift(DOWN * 2.2)
        x = ValueTracker(0.2)

        def barres():
            ville, campagne = x.get_value(), 1 - x.get_value()
            b1 = Rectangle(width=1.6, height=4.5 * ville, fill_color=ACCENT, fill_opacity=0.85, stroke_width=0)
            b2 = Rectangle(width=1.6, height=4.5 * campagne, fill_color=VERT, fill_opacity=0.85, stroke_width=0)
            b1.move_to(base.get_center() + LEFT * 1.4, aligned_edge=DOWN)
            b2.move_to(base.get_center() + RIGHT * 1.4, aligned_edge=DOWN)
            t1 = texte(f"ville {round(ville * 100)} %", 24, ACCENT).next_to(b1, UP, buff=0.15)
            t2 = texte(f"campagne {round(campagne * 100)} %", 24, VERT).next_to(b2, UP, buff=0.15)
            return VGroup(b1, b2, t1, t2)

        graphique = always_redraw(barres)
        annee = ValueTracker(0)
        compteur = always_redraw(lambda: texte(f"année {int(annee.get_value())}", 28, ENCRE).move_to([4.6, 1.2, 0]))
        with self.dire("Une application : chaque année, une partie des habitants des villes part à la campagne, et une partie de la campagne s'installe en ville."):
            self.play(FadeIn(titre_m), Create(base), FadeIn(graphique), FadeIn(compteur), run_time=1.5)
        with self.dire("Partons de vingt pour cent en ville. Année après année, la répartition se stabilise."):
            etat = np.array([0.2, 0.8])
            for k in range(1, 9):
                etat = M @ etat
                self.play(x.animate.set_value(etat[0]), annee.animate.set_value(k), run_time=0.5)
        equilibre = encadre(texte("équilibre : 2/3 en ville = le vecteur propre de valeur propre 1", 24, ORANGE)).to_edge(DOWN, buff=0.3)
        with self.dire("À deux tiers en ville, un tiers à la campagne, quel que soit le départ : c'est le vecteur propre de valeur propre un. PageRank fonctionne ainsi."):
            self.play(x.animate.set_value(2 / 3), annee.animate.set_value(30), run_time=1.5)
            self.play(FadeIn(equilibre), run_time=1)
        for m in (graphique, compteur):
            m.clear_updaters()

        self.conclure(
            ["A = P D P⁻¹ : dans la base propre, on étire.",
             "Aᵏ = P Dᵏ P⁻¹ : la plus grande valeur propre domine.",
             "Markov : tend vers le vecteur propre de valeur propre 1.",
             "Pas toujours diagonalisable (cisaillement)."],
            "À retenir : diagonaliser, c'est changer de base pour que la matrice ne fasse plus qu'étirer. Place au cours ! Bonne découverte.",
        )
