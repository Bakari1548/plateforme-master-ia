"""Vidéo d'introduction : Lasso et Elastic Net (bloc 2, semaine 16, cours 4)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 2 · Semaine 16 · Cours 4", "Lasso et\nElastic Net",
            "Et si la régularisation faisait aussi le tri parmi les variables ? C'est ce que fait le Lasso.",
        )

        # 1. Disque et losange
        u = 1.1
        def repere(centre):
            return VGroup(Line(centre + LEFT * 2, centre + RIGHT * 2.8, color=DISCRET, stroke_width=1.5), Line(centre + DOWN * 2, centre + UP * 2.4, color=DISCRET, stroke_width=1.5))
        cg, cd = np.array([-3.4, -0.2, 0]), np.array([3.0, -0.2, 0])
        disque = Circle(radius=u, color=ACCENT, fill_opacity=0.2).move_to(cg)
        losange = Polygon(cd + RIGHT * u, cd + UP * u, cd + LEFT * u, cd + DOWN * u, color=ACCENT, fill_opacity=0.2)
        # ellipse posée au contact du disque : on cherche son centre par dichotomie
        t = np.linspace(0, 2 * np.pi, 2000)
        def ecart(cx):
            return np.min(np.hypot(cx + 1.45 * np.cos(t), 0.6 + 0.9 * np.sin(t))) - u
        bas, haut = u, 5.0
        for _ in range(50):
            milieu = (bas + haut) / 2
            bas, haut = (bas, milieu) if ecart(milieu) > 0 else (milieu, haut)
        ell_g = Ellipse(width=2.9, height=1.8, color=ORANGE, stroke_width=4).move_to(cg + np.array([haut, 0.6, 0]))
        ell_d = Ellipse(width=2.9, height=1.8, color=ORANGE, stroke_width=4).move_to(cd + np.array([u + 1.45, 0, 0]))
        noms = VGroup(texte("Ridge : un disque", 24, ACCENT).next_to(disque, DOWN, buff=1.0), texte("Lasso : un losange", 24, ACCENT).next_to(losange, DOWN, buff=1.0))
        pointe = Dot(cd + RIGHT * u, color=ROUGE, radius=0.11)
        nom_pointe = texte("une pointe : w₂ = 0", 24, ROUGE).next_to(pointe, DOWN, buff=0.9)
        with self.dire("Ridge contraint les coefficients dans un disque. Le Lasso, avec la somme des valeurs absolues, les contraint dans un losange, dont les pointes sont sur les axes."):
            self.play(Create(repere(cg)), Create(repere(cd)), run_time=0.8)
            self.play(DrawBorderThenFill(disque), DrawBorderThenFill(losange), FadeIn(noms), run_time=1.5)
        with self.dire("L'erreur, qui forme des ellipses, touche souvent le losange sur une pointe. Là, un coefficient vaut exactement zéro."):
            self.play(Create(ell_g), Create(ell_d), run_time=1.5)
            self.play(FadeIn(pointe), FadeIn(nom_pointe), Flash(pointe, color=ROUGE), run_time=1)
        self.nettoyer()

        # 2. Les variables sortent une à une
        lignes = [("α = 0,1", "age sex bmi bp s1 s2 s4 s5 s6"), ("α = 5", "sex bmi bp s3 s5"), ("α = 10", "bmi bp s3 s5"), ("α = 40", "bmi s5")]
        tableau_l = VGroup(*[VGroup(texte(a, 26, ACCENT), texte(v, 26, ENCRE)).arrange(RIGHT, buff=0.8) for a, v in lignes]).arrange(DOWN, buff=0.4, aligned_edge=LEFT).shift(UP * 0.5)
        bilan = encadre(texte("5 variables sur 10 : R² de 0,466 contre 0,482", 26, VERT)).shift(DOWN * 2.2)
        with self.dire("Sur le diabète, quand on renforce la pénalité, les variables sortent du modèle une à une. L'indice de masse corporelle et une mesure sanguine résistent le plus longtemps."):
            self.play(LaggedStart(*[FadeIn(l, shift=RIGHT * 0.2) for l in tableau_l], lag_ratio=0.5), run_time=2.5)
        with self.dire("Avec cinq variables seulement, le modèle est presque aussi précis qu'avec les dix."):
            self.play(FadeIn(bilan), run_time=0.8)
        self.nettoyer()

        # 3. Ridge, Lasso, Elastic Net
        cartes = VGroup(
            VGroup(texte("Ridge", 30, ACCENT), texte("beaucoup de petits effets", 22, ENCRE)).arrange(DOWN, buff=0.2),
            VGroup(texte("Lasso", 30, ORANGE), texte("peu de variables utiles", 22, ENCRE)).arrange(DOWN, buff=0.2),
            VGroup(texte("Elastic Net", 30, VERT), texte("creux et stable si corrélées", 22, ENCRE)).arrange(DOWN, buff=0.2),
        ).arrange(RIGHT, buff=1.0).shift(UP * 0.6)
        exemple = texte("5 variables utiles sur 100 : Ridge R² = 0,32, Lasso R² = 0,90", 24, ENCRE).shift(DOWN * 1.4)
        with self.dire("Le Lasso brille quand peu de variables comptent : avec cinq variables utiles sur cent, il écrase Ridge. Mais face à des variables jumelles, il en garde une au hasard. Elastic Net combine les deux pénalités : un modèle creux, et stable."):
            self.play(LaggedStart(*[FadeIn(c, shift=UP * 0.2) for c in cartes], lag_ratio=0.5), run_time=2)
            self.play(FadeIn(exemple), run_time=1)

        self.conclure(
            ["Pénalité L1 : α Σ |wⱼ|.",
             "Des coefficients exactement nuls.",
             "Sélection de variables intégrée.",
             "Elastic Net pour les variables corrélées."],
            "À retenir : le Lasso simplifie le modèle en éliminant les variables inutiles. Place au cours ! Bonne découverte.",
        )
