"""Vidéo d'introduction : valeurs et vecteurs propres (bloc 1, semaine 6, cours 1)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403

U = 0.8
A = [[2, 1], [1, 2]]


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 6 · Cours 1", "Valeurs et vecteurs propres",
            "Bienvenue dans la semaine six. On commence par une idée qui révèle ce qu'une matrice a de plus important : les vecteurs propres.",
        )

        # 1. Des vecteurs qui tournent, et d'autres qui ne tournent pas
        fond, plan = plans(U)
        lignes = VGroup(DashedLine(point(-6, -6, U), point(6, 6, U), color=VERT, stroke_width=2),
                        DashedLine(point(-6, 6, U), point(6, -6, U), color=ORANGE, stroke_width=2))
        fleches = VGroup()
        for t in np.linspace(0, 2 * np.pi, 16, endpoint=False):
            v = np.array([np.cos(t), np.sin(t)]) * 1.6
            propre = abs(abs(np.cos(t)) - abs(np.sin(t))) < 1e-9
            couleur = (VERT if np.cos(t) * np.sin(t) > 0 else ORANGE) if propre else DISCRET
            fleches.add(Arrow(ORIGIN, point(*v, U), buff=0, color=couleur, stroke_width=6 if propre else 3,
                              max_tip_length_to_length_ratio=0.18))
        matrice = encadre(MathTex(r"A = \begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}", color=ENCRE)).to_corner(UL, buff=0.4)
        with self.dire("Une matrice transforme le plan. Prenons des vecteurs disposés en cercle, et appliquons-leur cette matrice."):
            self.play(FadeIn(fond), Create(plan), FadeIn(matrice), run_time=1)
            self.play(LaggedStart(*[GrowArrow(f) for f in fleches], lag_ratio=0.05), run_time=2)
        with self.dire("La plupart changent de direction. Mais ceux des deux droites en pointillés restent sur leur droite."):
            self.play(*[ApplyMatrix(A, f) for f in fleches], run_time=3)
            self.play(Create(lignes), run_time=1)
        etiquettes = VGroup(encadre(texte("étiré 3 fois : λ = 3", 26, VERT)).move_to([3.6, 3.0, 0]),
                            encadre(texte("inchangé : λ = 1", 26, ORANGE)).move_to([3.6, -2.6, 0]))
        definition = encadre(MathTex(r"A\vec v = \lambda\vec v", color=ENCRE, font_size=52)).to_corner(DL, buff=0.4)
        with self.dire(
            "Ce sont les vecteurs propres : la matrice se contente de les étirer. Le facteur d'étirement est la valeur propre : trois sur une droite, un sur l'autre."
        ):
            self.play(FadeIn(etiquettes[0]), FadeIn(etiquettes[1]), run_time=1.2)
            self.play(FadeIn(definition, scale=0.9), run_time=1)
        self.nettoyer()

        # 2. Trouver les valeurs propres
        etapes = VGroup(
            MathTex(r"\det(A - \lambda I) = 0", color=ACCENT, font_size=52),
            MathTex(r"\det\begin{pmatrix} 4 - \lambda & 1 \\ 2 & 3 - \lambda \end{pmatrix} = \lambda^2 - 7\lambda + 10", color=ENCRE),
            MathTex(r"(\lambda - 5)(\lambda - 2) = 0 \;\Rightarrow\; \lambda = 5 \text{ ou } \lambda = 2", color=VERT),
        ).arrange(DOWN, buff=0.5).shift(UP * 0.6)
        raccourci = texte("somme = trace (7)   ·   produit = déterminant (10)", 26, ORANGE).to_edge(DOWN, buff=0.8)
        with self.dire("Pour les trouver, on cherche les nombres lambda pour lesquels A moins lambda I écrase l'espace : son déterminant est nul."):
            self.play(Write(etapes[0]), run_time=1.5)
        with self.dire("Pour une matrice deux par deux, c'est une équation du second degré."):
            self.play(Write(etapes[1]), run_time=2)
            self.play(Write(etapes[2]), run_time=1.5)
        with self.dire("Deux raccourcis pour vérifier : la somme des valeurs propres est la trace, et leur produit est le déterminant."):
            self.play(FadeIn(raccourci), run_time=1)
        self.nettoyer()

        # 3. Une rotation n'a pas de vecteur propre réel
        fond, plan = plans(U)
        fleches = VGroup(*[Arrow(ORIGIN, point(np.cos(t) * 2, np.sin(t) * 2, U), buff=0, color=DISCRET, stroke_width=3)
                           for t in np.linspace(0, 2 * np.pi, 12, endpoint=False)])
        rotation = encadre(texte("rotation : tous les vecteurs tournent", 26, ROUGE)).to_corner(UL, buff=0.4)
        with self.dire("Attention : une rotation fait tourner tous les vecteurs. Elle n'a aucun vecteur propre réel."):
            self.play(FadeIn(fond), Create(plan), FadeIn(fleches), FadeIn(rotation), run_time=1)
            self.play(Rotate(fleches, angle=PI / 2, about_point=ORIGIN), run_time=2)

        self.conclure(
            ["A v = λ v : la direction de v ne tourne pas.",
             "Valeurs propres : det(A − λI) = 0.",
             "Somme = trace, produit = déterminant.",
             "Une rotation n'a pas de vecteur propre réel."],
            "À retenir : les vecteurs propres sont les directions qu'une matrice se contente d'étirer. Place au cours ! Bonne découverte.",
        )
