"""Vidéo d'introduction : la jacobienne (bloc 1, semaine 8, cours 1)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403

U = 1.0


def deformation(p):
    """Une transformation non linéaire du plan : (x, y) ↦ (x + 0,3 sin y, y + 0,3 sin x)."""
    x, y = p[0] / U, p[1] / U
    return np.array([(x + 0.3 * np.sin(y)) * U, (y + 0.3 * np.sin(x)) * U, 0])


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 8 · Cours 1", "La jacobienne",
            "Bienvenue dans la semaine huit. Son objectif : préparer la rétropropagation, et coder un petit moteur de gradient. On commence par la jacobienne.",
        )

        # 1. Une fonction qui renvoie un vecteur, et sa matrice de dérivées
        boite = carte(MathTex(r"\vec f", color=ENCRE, font_size=56), ACCENT).scale(1.2).shift(UP * 1.6)
        entrees = VGroup(MathTex("x", color=VERT, font_size=44), MathTex("y", color=VERT, font_size=44)).arrange(DOWN, buff=0.5).next_to(boite, LEFT, buff=1.6)
        sorties = VGroup(MathTex("f_1 = x^2 y", color=ORANGE, font_size=40), MathTex("f_2 = x + 3y", color=ORANGE, font_size=40)).arrange(DOWN, buff=0.5).next_to(boite, RIGHT, buff=1.6)
        fl_e = VGroup(*[fleche(e.get_right(), boite.get_left(), DISCRET) for e in entrees])
        fl_s = VGroup(*[fleche(boite.get_right(), s.get_left(), DISCRET) for s in sorties])
        with self.dire("Jusqu'ici, nos fonctions renvoyaient un seul nombre. Mais une couche de neurones prend un vecteur et renvoie un autre vecteur."):
            self.play(FadeIn(entrees), *[GrowArrow(f) for f in fl_e], FadeIn(boite), run_time=1.5)
            self.play(*[GrowArrow(f) for f in fl_s], FadeIn(sorties), run_time=1.2)
        J = MathTex(r"J = \begin{pmatrix} \dfrac{\partial f_1}{\partial x} & \dfrac{\partial f_1}{\partial y} \\[1.2em] \dfrac{\partial f_2}{\partial x} & \dfrac{\partial f_2}{\partial y} \end{pmatrix}", color=ENCRE, font_size=42).shift(DOWN * 1.5 + LEFT * 2.2)
        regle = VGroup(texte("une ligne par sortie", 26, ORANGE), texte("une colonne par entrée", 26, VERT)).arrange(DOWN, aligned_edge=LEFT, buff=0.3).next_to(J, RIGHT, buff=0.8)
        valeur = encadre(MathTex(r"J(2, 1) = \begin{pmatrix} 4 & 4 \\ 1 & 3 \end{pmatrix}", color=ACCENT, font_size=40)).next_to(regle, DOWN, buff=0.35, aligned_edge=LEFT)
        with self.dire("On range toutes les dérivées partielles dans un tableau : une ligne par sortie, une colonne par entrée. C'est la matrice jacobienne."):
            self.play(Write(J), run_time=2)
            self.play(FadeIn(regle), run_time=1)
        with self.dire("Au point deux, un, elle vaut quatre, quatre, un, trois."):
            self.play(FadeIn(valeur), run_time=1)
        self.nettoyer()

        # 2. Vue de près, la fonction est linéaire
        plan = NumberPlane(x_range=(-4, 4, 1), y_range=(-3, 3, 1),
                           background_line_style={"stroke_color": DISCRET, "stroke_width": 1.2, "stroke_opacity": 0.6},
                           axis_config={"stroke_color": DISCRET}).shift(LEFT * 2.6)
        plan.prepare_for_nonlinear_transform()
        a = np.array([-0.4, -0.4])
        carre = Polygon(*[plan.c2p(*(a + d)) for d in ([0, 0], [0.8, 0], [0.8, 0.8], [0, 0.8])],
                        color=ORANGE, fill_color=ORANGE, fill_opacity=0.5, stroke_width=3)
        carre.insert_n_curves(20)
        with self.dire("Voici une transformation qui courbe toutes les lignes d'une grille. Suivons un petit carré."):
            self.play(Create(plan), FadeIn(carre), run_time=1.5)
        decale = LEFT * 2.6

        def f_ecran(p):
            return deformation(p - decale) + decale

        with self.dire("Après la transformation, les lignes sont courbes. Mais le petit carré, lui, est devenu presque un parallélogramme."):
            self.play(plan.animate.apply_function(f_ecran), carre.animate.apply_function(f_ecran), run_time=3)
        Jloc = np.array([[1, 0.3 * np.cos(a[1])], [0.3 * np.cos(a[0]), 1]])
        image = deformation(np.array([*a, 0]))[:2]
        para = Polygon(*[np.array([*(image + Jloc @ d), 0]) + decale for d in (np.array([0, 0]), np.array([0.8, 0]), np.array([0.8, 0.8]), np.array([0, 0.8]))],
                       color=ACCENT, stroke_width=4)
        explication = encadre(VGroup(
            texte("vue de près, la fonction", 26, ENCRE),
            texte("se comporte comme la", 26, ENCRE),
            texte("transformation linéaire J", 26, ACCENT),
            MathTex(r"\vec f(\vec a + \vec h) \approx \vec f(\vec a) + J\,\vec h", color=ENCRE, font_size=34),
        ).arrange(DOWN, buff=0.18)).move_to([4.2, 0.6, 0])
        with self.dire("Ce parallélogramme, c'est celui que dessine la jacobienne. Vue de près, la fonction se comporte comme une transformation linéaire : la jacobienne."):
            self.play(Create(para), run_time=1.2)
            self.play(FadeIn(explication), run_time=1)
        aire = encadre(texte("|det J| : facteur des aires", 24, VERT)).move_to([4.2, -1.9, 0])
        with self.dire("Et son déterminant dit de combien les aires sont agrandies, comme en semaine quatre."):
            self.play(FadeIn(aire), run_time=1)
        self.nettoyer()

        # 3. La jacobienne d'une couche
        lin = VGroup(
            MathTex(r"\vec z = W\vec x + \vec b", color=ENCRE, font_size=46),
            MathTex(r"J = W", color=ACCENT, font_size=50),
        ).arrange(RIGHT, buff=1.4).shift(UP * 1.6)
        act = VGroup(
            MathTex(r"a_i = \sigma(z_i)", color=ENCRE, font_size=46),
            MathTex(r"J = \begin{pmatrix} \sigma'(z_1) & 0 \\ 0 & \sigma'(z_2) \end{pmatrix}", color=ACCENT, font_size=42),
        ).arrange(RIGHT, buff=1.4).shift(DOWN * 0.6)
        tag_lin = texte("partie linéaire : la matrice des poids", 24, DISCRET).next_to(lin, DOWN, buff=0.25)
        tag_act = texte("activation : une matrice diagonale", 24, DISCRET).next_to(act, DOWN, buff=0.25)
        with self.dire("Pour une couche de neurones, c'est très simple. La jacobienne de la partie linéaire est la matrice des poids elle-même."):
            self.play(Write(lin), FadeIn(tag_lin), run_time=2)
        with self.dire("Et l'activation agit sur chaque neurone séparément : sa jacobienne est diagonale."):
            self.play(Write(act), FadeIn(tag_act), run_time=2)
        sature = encadre(texte("σ′ ≈ 0 : neurone saturé, il ne réagit presque plus", 24, ORANGE)).to_edge(DOWN, buff=0.4)
        with self.dire("Quand la dérivée de l'activation est presque nulle, le neurone est saturé : il ne réagit presque plus à ses entrées."):
            self.play(FadeIn(sature), run_time=1)

        self.conclure(
            ["La jacobienne : une ligne par sortie, une colonne par entrée.",
             "f(a + h) ≈ f(a) + J h : vue de près, f est linéaire.",
             "|det J| dit comment les aires changent.",
             "Couche : J = W, puis une diagonale pour l'activation."],
            "À retenir : la jacobienne généralise la dérivée aux fonctions qui renvoient des vecteurs. Place au cours ! Bonne découverte.",
        )
