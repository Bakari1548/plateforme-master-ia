"""Vidéo d'introduction : combinaisons linéaires (bloc 1, semaine 3, cours 2)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403

U = 0.9


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 3 · Cours 2", "Combinaisons linéaires",
            "Ce cours présente une idée qui revient partout en IA : la combinaison linéaire.",
        )

        # 1. Une recette
        recette = MathTex(r"\text{prix} = ", r"w_1", r"\times \text{surface} + ", r"w_2", r"\times \text{pièces}",
                          color=ENCRE, font_size=52).shift(UP * 0.6)
        recette[1].set_color(ORANGE)
        recette[3].set_color(ORANGE)
        explication = texte("Apprendre, c'est trouver les bons coefficients.", 30, ORANGE).next_to(recette, DOWN, buff=0.7)
        with self.dire(
            "Une combinaison linéaire, c'est un mélange : on multiplie chaque vecteur par un nombre, un coefficient, puis on additionne. "
            "Comme une recette. Un modèle linéaire fait exactement cela."
        ):
            self.play(Write(recette), run_time=2.5)
        with self.dire("Et apprendre, pour lui, c'est trouver les bons coefficients."):
            self.play(Indicate(recette[1], color=ORANGE), Indicate(recette[3], color=ORANGE), FadeIn(explication), run_time=1.5)
        self.nettoyer()

        # 2. Atteindre une cible
        fond, plan = plans(U)
        cible = Dot(point(3, 1, U), color=ROUGE, radius=0.1)
        nom_cible = encadre(MathTex("(3, 1)", color=ROUGE), marge=0.06).next_to(cible, RIGHT, buff=0.15)
        a, b = ValueTracker(1), ValueTracker(0)
        u_base, v_base = np.array([1, 1]), np.array([1, -1])
        fleche_u = always_redraw(lambda: Arrow(ORIGIN, point(*(a.get_value() * u_base), U), buff=0, color=VERT, stroke_width=6))
        fleche_v = always_redraw(lambda: Arrow(point(*(a.get_value() * u_base), U),
                                               point(*(a.get_value() * u_base + b.get_value() * v_base), U),
                                               buff=0, color=ORANGE, stroke_width=6))
        lecture = always_redraw(lambda: encadre(MathTex(
            f"{a.get_value():.1f}".replace(".", "{,}") + r"\,\vec u + " + f"{b.get_value():.1f}".replace(".", "{,}") + r"\,\vec v",
            color=ENCRE)).to_corner(UL, buff=0.4))
        bases = encadre(VGroup(MathTex(r"\vec u = (1, 1)", color=VERT), MathTex(r"\vec v = (1, -1)", color=ORANGE))
                        .arrange(DOWN, aligned_edge=LEFT)).to_corner(DL, buff=0.4)
        with self.dire("Avec u et v, peut-on atteindre ce point rouge ? Il faut trouver combien de u, et combien de v."):
            self.play(FadeIn(fond), Create(plan), FadeIn(cible), FadeIn(nom_cible), FadeIn(bases), run_time=1.5)
            self.play(FadeIn(fleche_u), FadeIn(fleche_v), FadeIn(lecture), run_time=0.8)
        with self.dire("En jouant sur les deux coefficients… deux fois u, plus une fois v. Cela revient à résoudre un petit système."):
            self.play(a.animate.set_value(2.5), run_time=1.5)
            self.play(b.animate.set_value(1), run_time=1.2)
            self.play(a.animate.set_value(2), run_time=1)
            self.play(Indicate(cible, color=ROUGE, scale_factor=1.8), run_time=0.8)
        for m in (fleche_u, fleche_v, lecture):
            m.clear_updaters()
        self.nettoyer()

        # 3. Le produit matrice-vecteur, vu comme un mélange de colonnes
        lien = MathTex(r"\begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix}", r"\begin{pmatrix} 2 \\ 1 \end{pmatrix}", "=",
                       "2", r"\begin{pmatrix} 1 \\ 1 \end{pmatrix}", "+", "1", r"\begin{pmatrix} 1 \\ -1 \end{pmatrix}",
                       "=", r"\begin{pmatrix} 3 \\ 1 \end{pmatrix}", color=ENCRE, font_size=48)
        lien[3:5].set_color(VERT)
        lien[6:8].set_color(ORANGE)
        lien[1].set_color(DISCRET)
        phrase = texte("multiplier par une matrice = mélanger ses colonnes", 28, ACCENT).next_to(lien, DOWN, buff=0.6)
        with self.dire(
            "Le cours fait ensuite un lien très utile : multiplier une matrice par un vecteur, c'est faire une combinaison linéaire de ses colonnes."
        ):
            self.play(Write(lien), run_time=3)
            self.play(FadeIn(phrase), run_time=0.8)
        self.nettoyer()

        # 4. L'espace engendré
        fond_g, plan_g = plans(0.45)
        gauche = VGroup(fond_g, plan_g).shift(LEFT * 3.5)
        fond_d, plan_d = plans(0.45)
        droite = VGroup(fond_d, plan_d).shift(RIGHT * 3.5)
        for g in (gauche, droite):
            g.set(width=6.4)
        cache = VGroup(*[Rectangle(width=0.6, height=8, fill_color=FOND, fill_opacity=1, stroke_width=0)])
        rng = np.random.default_rng(1)
        points_g = VGroup(*[Dot(gauche.get_center() + point(*(s * np.array([1, 1]) + t * np.array([1, -1])), 0.4),
                                radius=0.04, color=ACCENT)
                            for s, t in rng.uniform(-3.5, 3.5, (160, 2)) if abs(s + t) < 7 and abs(s - t) < 4.5])
        points_d = VGroup(*[Dot(droite.get_center() + point(*(s * np.array([1, 2]) + t * np.array([2, 4])), 0.4),
                                radius=0.04, color=ORANGE)
                            for s, t in rng.uniform(-1, 1, (60, 2))])
        titres = VGroup(texte("(1, 1) et (1, −1) : tout le plan", 24, ACCENT).move_to([-3.5, 3.4, 0]),
                        texte("(1, 2) et (2, 4) : une seule droite", 24, ORANGE).move_to([3.5, 3.4, 0]))
        with self.dire(
            "Dernière question : avec une famille de vecteurs, que peut-on atteindre ? C'est l'espace engendré. "
            "Deux vecteurs qui ne sont pas alignés remplissent tout le plan."
        ):
            self.play(FadeIn(gauche), FadeIn(droite), FadeIn(cache), run_time=1)
            self.play(FadeIn(titres[0]), LaggedStart(*[FadeIn(p) for p in points_g], lag_ratio=0.01), run_time=2.5)
        with self.dire("Deux vecteurs alignés n'atteignent qu'une droite : le second n'apporte rien de nouveau."):
            self.play(FadeIn(titres[1]), LaggedStart(*[FadeIn(p) for p in points_d], lag_ratio=0.02), run_time=2.5)

        self.conclure(
            ["Combinaison linéaire : coefficients × vecteurs, puis somme.",
             "Matrice × vecteur = mélange des colonnes.",
             "Espace engendré : tout ce qu'on peut atteindre."],
            "À retenir : une combinaison linéaire mélange des vecteurs, et l'espace engendré est tout ce qu'on peut atteindre. "
            "Place au cours ! Bonne découverte.",
        )
