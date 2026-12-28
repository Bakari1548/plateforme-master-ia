"""Vidéo d'introduction : l'astuce du noyau (bloc 2, semaine 18, cours 4)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 2 · Semaine 18 · Cours 4", "L’astuce du noyau",
            "Et si aucune droite ne sépare les classes ? Changeons d'espace, sans jamais le construire.",
        )

        # 1. Ajouter une dimension
        xs = np.array([-2.6, -2.1, -1.8, -1.0, -0.6, -0.2, 0.3, 0.8, 1.2, 1.9, 2.3, 2.8])
        classes = (np.abs(xs) > 1.5).astype(int)
        couleurs = [ORANGE if c else ACCENT for c in classes]
        ligne = NumberLine(x_range=[-3, 3, 1], length=8, color=DISCRET, include_numbers=False).shift(DOWN * 2.3)
        points = VGroup(*[Dot(ligne.n2p(x), color=c, radius=0.1) for x, c in zip(xs, couleurs)])
        with self.dire("Sur cette droite, les points orange sont aux deux extrémités, les bleus au milieu. Aucun seuil unique ne les sépare."):
            self.play(Create(ligne), FadeIn(points), run_time=1)
        rep = axes((-3, 3, 1), (0, 8, 2), 8, 3.6).shift(UP * 0.4)
        nom = texte("hauteur = x²", 24, DISCRET).next_to(rep, UP, buff=0.1).shift(RIGHT * 2.5)
        hauts = VGroup(*[Dot(rep.c2p(x, x**2), color=c, radius=0.1) for x, c in zip(xs, couleurs)])
        seuil = DashedLine(rep.c2p(-3, 2.25), rep.c2p(3, 2.25), color=VERT, stroke_width=3)
        with self.dire("Ajoutons une deuxième coordonnée : le carré de x. Les points orange montent bien plus haut que les bleus, et une simple droite horizontale les sépare."):
            self.play(Create(rep), FadeIn(nom), run_time=0.8)
            self.play(TransformFromCopy(points, hauts), run_time=1.5)
            self.play(Create(seuil), run_time=0.8)
        self.nettoyer()

        # 2. L'astuce
        decision = MathTex(r"f(x) = \sum_{i} \alpha_i\, y_i\, (x_i \cdot x) + b", color=ENCRE, font_size=42).shift(UP * 2.2)
        noyau = MathTex(r"f(x) = \sum_{i} \alpha_i\, y_i\, K(x_i, x) + b", color=ACCENT, font_size=42).shift(UP * 2.2)
        with self.dire("La SVM n'utilise les données qu'à travers des produits scalaires entre points."):
            self.play(Write(decision), run_time=1.4)
        exemple = VGroup(
            texte("K(x, z) = (x · z + 1)²", 28, ACCENT),
            texte("x = (1, 2), z = (3, 1) : K = (5 + 1)² = 36", 26, ENCRE),
            texte("= produit scalaire en dimension 6, calculé en dimension 2", 24, DISCRET),
        ).arrange(DOWN, buff=0.3).shift(DOWN * 0.2)
        with self.dire("L'astuce consiste à remplacer chaque produit scalaire par un noyau, une fonction qui vaut le produit scalaire dans un espace plus grand. Ici, un calcul en dimension deux donne le résultat d'un produit en dimension six."):
            self.play(TransformMatchingTex(decision, noyau), run_time=1.2)
            self.play(FadeIn(exemple, lag_ratio=0.3), run_time=1.5)
        rbf = carte(texte("noyau gaussien : K = exp(−γ ‖x − z‖²) · dimension infinie", 26, VERT), VERT).shift(DOWN * 2.3)
        with self.dire("Le noyau gaussien, le plus utilisé, mesure la ressemblance entre deux points. Il correspond à un espace de dimension infinie, pour le prix d'une exponentielle."):
            self.play(FadeIn(rbf), run_time=0.8)
        self.nettoyer()

        # 3. Régler gamma
        lignes = tableau([["γ", "0,1", "1", "10", "100"], ["entraînement", "0,85", "0,91", "0,92", "0,97"], ["test", "0,88", "0,90", "0,89", "0,86"]],
                         taille=24, largeur=2.3, hauteur=0.65).shift(UP * 1)
        conseil = VGroup(
            texte("grand γ : influence très locale, apprentissage par cœur", 24, ROUGE),
            texte("γ et C choisis ensemble par validation croisée", 24, VERT),
        ).arrange(DOWN, buff=0.3).shift(DOWN * 1.5)
        with self.dire("Sur des demi-lunes bruitées, augmenter gamma améliore l'entraînement mais finit par dégrader le test : chaque point n'influence plus qu'un minuscule voisinage, et le modèle apprend par cœur."):
            self.play(FadeIn(lignes), run_time=1)
            self.play(FadeIn(conseil, lag_ratio=0.4), run_time=1.2)

        self.conclure(
            ["Un plongement rend les classes séparables.",
             "Un noyau = un produit scalaire sans plongement.",
             "Gaussien : ressemblance, dimension infinie.",
             "Régler γ et C, et commencer linéaire."],
            "À retenir : changer d'espace sans jamais le construire. Place au cours ! Bonne découverte.",
        )
