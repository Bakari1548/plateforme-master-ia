"""Vidéo d'introduction : produit de matrices et composition (bloc 1, semaine 4, cours 2)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403

R = [[0, -1], [1, 0]]  # rotation d'un quart de tour
S = [[1, 0], [0, -1]]  # symétrie par rapport à l'axe x
F_POINTS = [(0, 0), (0.4, 0), (0.4, 0.8), (1.1, 0.8), (1.1, 1.2), (0.4, 1.2), (0.4, 1.6), (1.4, 1.6), (1.4, 2), (0, 2)]


def lettre_f(centre, unite=0.75):
    return Polygon(*[centre + point(x, y, unite) for x, y in F_POINTS], color=ORANGE, fill_color=ORANGE,
                   fill_opacity=0.55, stroke_width=3)


def panneau(centre, titre_panneau):
    fond, plan = plans(0.5)
    groupe = VGroup(fond, plan).move_to(centre)
    nom = encadre(texte(titre_panneau, 24, ACCENT)).move_to(centre + UP * 3.3)
    return groupe, nom


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 4 · Cours 2", "Produit et composition",
            "Vous savez calculer un produit de matrices. Ici, on répond enfin à la question : pourquoi le calcule-t-on de cette façon ?",
        )

        # 1. Enchaîner deux transformations
        idee = VGroup(
            texte("faire B, puis A", 34),
            MathTex(r"\longrightarrow", color=DISCRET),
            MathTex(r"A\,B", color=ACCENT, font_size=64),
        ).arrange(RIGHT, buff=0.5).shift(UP * 0.5)
        lecture = texte("un produit se lit de droite à gauche", 28, DISCRET).next_to(idee, DOWN, buff=0.6)
        with self.dire(
            "Une matrice est une transformation du plan. Si on applique une transformation, puis une autre, on obtient une nouvelle "
            "transformation, et sa matrice, c'est justement le produit des deux."
        ):
            self.play(FadeIn(idee[0]), run_time=1)
            self.play(FadeIn(idee[1]), Write(idee[2]), run_time=1.5)
        with self.dire("A fois B veut dire : faire B d'abord, puis A. Le produit se lit de droite à gauche, comme une composition de fonctions."):
            self.play(FadeIn(lecture), run_time=1)
        self.nettoyer()

        # 2. L'ordre compte : la lettre F
        cg, cd = np.array([-3.5, -0.3, 0]), np.array([3.5, -0.3, 0])
        (pg, ng), (pd, nd) = panneau(cg, "tourner, puis symétrie : SR"), panneau(cd, "symétrie, puis tourner : RS")
        cache = Rectangle(width=0.5, height=8, fill_color=FOND, fill_opacity=1, stroke_width=0)
        fg, fd = lettre_f(cg), lettre_f(cd)
        with self.dire("L'ordre compte. Prenons une lettre F, et deux transformations : une rotation d'un quart de tour, et une symétrie."):
            self.play(FadeIn(pg), FadeIn(pd), FadeIn(cache), run_time=1)
            self.play(FadeIn(fg), FadeIn(fd), FadeIn(ng), FadeIn(nd), run_time=1)
        with self.dire("À gauche, on tourne, puis on applique la symétrie. À droite, l'inverse."):
            self.play(ApplyMatrix(R, fg, about_point=cg), ApplyMatrix(S, fd, about_point=cd), run_time=1.8)
            self.play(ApplyMatrix(S, fg, about_point=cg), ApplyMatrix(R, fd, about_point=cd), run_time=1.8)
        different = encadre(MathTex(r"S R \neq R S", color=ROUGE, font_size=56)).to_edge(DOWN, buff=0.4)
        with self.dire("Les deux résultats sont différents : voilà pourquoi, en général, A fois B n'est pas égal à B fois A."):
            self.play(FadeIn(different, scale=0.9), run_time=1.2)
        self.nettoyer()

        # 3. Les règles de calcul
        regles = VGroup(
            VGroup(texte("associativité", 26, DISCRET), MathTex(r"(AB)C = A(BC)", color=ENCRE)),
            VGroup(texte("identité", 26, DISCRET), MathTex(r"I A = A I = A", color=ENCRE)),
            VGroup(texte("transposée", 26, DISCRET), MathTex(r"(AB)^T = B^T A^T", color=ENCRE)),
            VGroup(texte("puissances", 26, DISCRET), MathTex(r"A^3 = A\,A\,A", color=ENCRE)),
        )
        for r in regles:
            r.arrange(RIGHT, buff=0.6)
            r[0].set_width(r[0].width)
        regles.arrange(DOWN, aligned_edge=LEFT, buff=0.4)
        with self.dire("Le cours présente ensuite les règles de calcul : l'associativité, la matrice identité qui ne change rien, la transposée, et les puissances."):
            self.play(LaggedStart(*[FadeIn(r, shift=RIGHT * 0.2) for r in regles], lag_ratio=0.5), run_time=3.5)
        self.nettoyer()

        # 4. Les couches d'un réseau
        tailles = VGroup(*[carte(texte(t, 26, c), c, 0.2) for t, c in
                           [("X : 32 × 784", ENCRE), ("W₁ : 784 × 128", ACCENT), ("32 × 128", ENCRE),
                            ("W₂ : 128 × 10", ACCENT), ("32 × 10", VERT)]])
        tailles.arrange(RIGHT, buff=0.45).scale_to_fit_width(13).shift(UP * 1.2)
        liens = VGroup(*[Arrow(a.get_right(), b.get_left(), buff=0.05, color=DISCRET, stroke_width=3)
                         for a, b in zip(tailles, tailles[1:])])
        with self.dire(
            "Le lien avec l'IA : un réseau de neurones enchaîne des couches. Un lot de trente-deux images traverse la première couche, "
            "puis la seconde, et vous apprendrez à suivre les tailles d'une couche à l'autre."
        ):
            self.play(FadeIn(tailles[0]), run_time=0.6)
            for i in range(1, 5):
                self.play(GrowArrow(liens[i - 1]), FadeIn(tailles[i], shift=RIGHT * 0.2), run_time=0.8)
        fait = VGroup(
            MathTex(r"(X W_1)\,W_2 = X\,(W_1 W_2)", color=ENCRE, font_size=50),
            texte("deux couches linéaires = une seule couche linéaire", 28, ORANGE),
            texte("d'où les fonctions d'activation non linéaires (bloc 3)", 24, DISCRET),
        ).arrange(DOWN, buff=0.3).shift(DOWN * 1.5)
        with self.dire(
            "Et un fait fondamental : deux couches linéaires à la suite ne valent qu'une seule couche, puisque le produit de deux matrices "
            "est encore une matrice. C'est la raison d'être des fonctions d'activation non linéaires."
        ):
            self.play(Write(fait[0]), run_time=1.5)
            self.play(FadeIn(fait[1]), run_time=0.8)
            self.play(FadeIn(fait[2]), run_time=0.8)

        self.conclure(
            ["AB : faire B, puis A.",
             "L'ordre compte : en général AB ≠ BA.",
             "Deux couches linéaires = une seule."],
            "À retenir : un produit de matrices est un enchaînement de transformations, lu de droite à gauche. "
            "Place au cours ! Bonne découverte.",
        )
