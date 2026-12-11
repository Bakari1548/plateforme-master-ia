"""Vidéo d'introduction : la régression linéaire (bloc 2, semaine 16, cours 1)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 2 · Semaine 16 · Cours 1", "La régression\nlinéaire",
            "Cette semaine, on apprend à prédire un nombre. Premier modèle, le plus simple et le plus utilisé : la régression linéaire.",
        )

        # 1. Le modèle
        formule = MathTex(r"\widehat{\text{prix}} = 50 + 3 \times \text{surface} - 4 \times \text{distance}", color=ENCRE, font_size=42).shift(UP * 1.8)
        lectures = VGroup(
            texte("+ 3 k€ par m², à distance égale", 26, VERT),
            texte("− 4 k€ par km d'éloignement, à surface égale", 26, ORANGE),
        ).arrange(DOWN, buff=0.35).shift(UP * 0.2)
        attention = encadre(texte("une association dans les données, pas une cause", 26, ROUGE)).shift(DOWN * 1.8)
        with self.dire("La prédiction est une somme pondérée des variables. Pour un logement : une base, plus trois mille euros par mètre carré, moins quatre mille euros par kilomètre d'éloignement du centre."):
            self.play(Write(formule), run_time=2)
        with self.dire("Chaque coefficient se lit simplement : ce que rapporte une unité de plus d'une variable, toutes les autres restant égales."):
            self.play(LaggedStart(*[FadeIn(l, shift=RIGHT * 0.2) for l in lectures], lag_ratio=0.5), run_time=1.5)
        with self.dire("Mais attention : un coefficient décrit une association dans les données, pas l'effet d'une intervention."):
            self.play(FadeIn(attention), run_time=0.8)
        self.nettoyer()

        # 2. Les métriques
        rng = np.random.default_rng(0)
        rep = axes((0, 10, 2), (0, 10, 2), 5, 4).shift(LEFT * 3 + DOWN * 0.3)
        xs = rng.uniform(1, 9, 14)
        ys = 0.8 * xs + 1 + rng.normal(0, 0.9, 14)
        droite = rep.plot(lambda x: 0.8 * x + 1, x_range=[0.5, 9.5], color=ACCENT)
        pts = VGroup(*[Dot(rep.c2p(x, y), radius=0.06, color=ENCRE) for x, y in zip(xs, ys)])
        residus = VGroup(*[Line(rep.c2p(x, y), rep.c2p(x, 0.8 * x + 1), color=ORANGE, stroke_width=2.5) for x, y in zip(xs, ys)])
        metriques = VGroup(
            texte("RMSE : erreur typique (unité de la cible)", 24, ENCRE),
            texte("MAE : erreur absolue moyenne", 24, ENCRE),
            texte("R² : comparé à « toujours la moyenne »", 24, ENCRE),
        ).arrange(DOWN, buff=0.4, aligned_edge=LEFT).shift(RIGHT * 2.8)
        with self.dire("Pour mesurer la qualité du modèle sur le test, on regarde les écarts entre les prédictions et la réalité."):
            self.play(Create(rep), FadeIn(pts), Create(droite), run_time=1.5)
            self.play(LaggedStart(*[Create(r) for r in residus], lag_ratio=0.05), run_time=1.2)
        with self.dire("La racine de l'erreur quadratique moyenne et l'erreur absolue moyenne s'expriment dans l'unité de la cible. Le coefficient de détermination compare le modèle à une prédiction constante, égale à la moyenne."):
            self.play(LaggedStart(*[FadeIn(m, shift=LEFT * 0.2) for m in metriques], lag_ratio=0.5), run_time=2)
        self.nettoyer()

        # 3. Lire les résidus
        rep_a = axes((0, 10, 2), (-3, 3, 1), 5, 3).shift(LEFT * 3.2 + DOWN * 0.2)
        rep_b = axes((0, 10, 2), (-3, 3, 1), 5, 3).shift(RIGHT * 3.2 + DOWN * 0.2)
        xa = rng.uniform(0.5, 9.5, 40)
        bruit = VGroup(*[Dot(rep_a.c2p(x, rng.normal(0, 0.8)), radius=0.05, color=VERT) for x in xa])
        courbe = VGroup(*[Dot(rep_b.c2p(x, 0.12 * (x - 5) ** 2 - 1.0 + rng.normal(0, 0.3)), radius=0.05, color=ROUGE) for x in xa])
        noms = VGroup(
            texte("du bruit : modèle adapté", 22, VERT).next_to(rep_a, DOWN, buff=0.25),
            texte("une courbe : relation manquée", 22, ROUGE).next_to(rep_b, DOWN, buff=0.25),
        )
        titre_r = texte("les résidus doivent ressembler à du bruit", 28, ENCRE).to_edge(UP, buff=0.6)
        with self.dire("Enfin, on regarde les résidus, les erreurs du modèle. S'ils ressemblent à du bruit, le modèle est adapté. S'ils dessinent une courbe, il a manqué une relation non linéaire."):
            self.play(FadeIn(titre_r), Create(rep_a), Create(rep_b), run_time=1)
            self.play(FadeIn(bruit, lag_ratio=0.02), FadeIn(noms[0]), run_time=1.2)
            self.play(FadeIn(courbe, lag_ratio=0.02), FadeIn(noms[1]), run_time=1.2)

        self.conclure(
            ["ŷ = w₀ + Σ wⱼ xⱼ.",
             "Coefficient : effet à autres variables fixées.",
             "RMSE, MAE et R² sur le test.",
             "Des résidus sans structure."],
            "À retenir : simple, rapide et interprétable, la régression linéaire est la référence à battre. Place au cours ! Bonne découverte.",
        )
