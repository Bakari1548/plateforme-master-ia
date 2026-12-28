"""Vidéo d'introduction : la régression Ridge (bloc 2, semaine 16, cours 3)."""

import sys
from pathlib import Path

import numpy as np
from sklearn.datasets import load_diabetes
from sklearn.linear_model import Ridge
from sklearn.preprocessing import StandardScaler

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 2 · Semaine 16 · Cours 3", "La régression Ridge",
            "Quand les variables sont nombreuses ou corrélées, la régression linéaire s'emballe. Premier remède : la régression Ridge.",
        )

        # 1. Le problème
        coefs = VGroup(
            VGroup(texte("s1", 26, ENCRE), texte("− 37,7", 30, ROUGE)).arrange(RIGHT, buff=0.5),
            VGroup(texte("s2", 26, ENCRE), texte("+ 22,7", 30, ROUGE)).arrange(RIGHT, buff=0.5),
        ).arrange(DOWN, buff=0.4).shift(UP * 1.2)
        explication = texte("deux mesures corrélées à 0,90 : des coefficients qui se compensent", 24, DISCRET).shift(DOWN * 0.4)
        with self.dire("Sur le jeu du diabète, deux mesures de cholestérol très corrélées reçoivent des coefficients énormes et de signes opposés. Ils se compensent, et changent complètement d'un échantillon à l'autre."):
            self.play(FadeIn(coefs), run_time=1)
            self.play(FadeIn(explication), run_time=0.8)
        self.nettoyer()

        # 2. La perte
        perte = MathTex(r"L(w) = \underbrace{\sum (y_i - \hat y_i)^2}_{\text{coller aux données}} + \alpha \underbrace{\sum w_j^2}_{\text{coefficients modestes}}", color=ENCRE, font_size=42).shift(UP * 1.2)
        extremes = VGroup(
            texte("α = 0 : régression ordinaire", 24, ENCRE),
            texte("α très grand : tout s'écrase vers 0", 24, ENCRE),
        ).arrange(DOWN, buff=0.3).shift(DOWN * 0.8)
        standard = encadre(texte("toujours standardiser les variables avant", 26, ORANGE)).shift(DOWN * 2.4)
        with self.dire("Ridge ajoute à l'erreur une pénalité sur la taille des coefficients. Le réglage alpha dose l'équilibre entre coller aux données et garder des coefficients modestes."):
            self.play(Write(perte), run_time=2)
        with self.dire("Avec alpha nul, on retrouve la régression ordinaire. Très grand, tous les coefficients sont écrasés vers zéro. Et comme la pénalité dépend des unités, on standardise toujours les variables avant."):
            self.play(FadeIn(extremes), run_time=1)
            self.play(FadeIn(standard), run_time=0.8)
        self.nettoyer()

        # 3. Le chemin
        donnees = load_diabetes()
        X = StandardScaler().fit_transform(donnees.data)
        alphas = np.logspace(-2, 4, 40)
        C = np.array([Ridge(alpha=a).fit(X, donnees.target).coef_ for a in alphas])
        rep = axes((0, 6, 1), (-40, 40, 20), 9, 4.4).shift(DOWN * 0.3)
        couleurs = [ACCENT, ORANGE, VERT, ROUGE, ENCRE, DISCRET, ACCENT, ORANGE, VERT, ROUGE]
        courbes = VGroup(*[VMobject(color=couleurs[j], stroke_width=3).set_points_as_corners([rep.c2p(np.log10(a) + 2, c) for a, c in zip(alphas, C[:, j])]) for j in range(10)])
        nom_x = texte("α (échelle logarithmique) →", 22, DISCRET).next_to(rep, DOWN, buff=0.2)
        with self.dire("Voici les dix coefficients quand alpha augmente. Ils se resserrent progressivement vers zéro, et les plus instables, ceux des deux mesures corrélées, se calment les premiers."):
            self.play(Create(rep), FadeIn(nom_x), run_time=0.8)
            self.play(LaggedStart(*[Create(c) for c in courbes], lag_ratio=0.1), run_time=3)
        choix = texte("α se choisit par validation croisée (RidgeCV)", 26, VERT).to_edge(UP, buff=0.4)
        with self.dire("On choisit alpha par validation croisée, sur une grille de valeurs très espacées."):
            self.play(FadeIn(choix), run_time=0.8)

        self.conclure(
            ["Pénalité L2 : α Σ wⱼ².",
             "Standardiser avant de régulariser.",
             "Stabilise les variables corrélées.",
             "α par validation croisée."],
            "À retenir : un peu de biais pour beaucoup de stabilité. Place au cours ! Bonne découverte.",
        )
