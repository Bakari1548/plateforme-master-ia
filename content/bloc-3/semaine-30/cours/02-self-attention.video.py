"""Vidéo d'introduction : la self-attention (bloc 3, semaine 30, cours 2)."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def ouvrir(self, surtitre: str, intitule: str, phrase: str):
        """Titre trop long pour la largeur de l'écran : on le réduit au lieu de le couper."""
        with self.dire(phrase):
            haut = texte(surtitre, 24, DISCRET)
            grand = texte(intitule, 50)
            if grand.width > 12.4:
                grand.scale_to_fit_width(12.4)
            trait = Line(LEFT * 2.5, RIGHT * 2.5, color=ACCENT, stroke_width=4)
            ecran = VGroup(haut, grand, trait).arrange(DOWN, buff=0.35)
            self.play(FadeIn(haut, shift=UP * 0.2), Write(grand), run_time=1.6)
            self.play(FadeIn(trait), run_time=0.5)
        self.play(FadeOut(ecran), run_time=0.6)

    def construct(self):
        self.ouvrir(
            "Bloc 3 · Semaine 30 · Cours 2", "La self-attention",
            "Chaque mot interroge tous les autres.",
        )

        # 1. La formule
        formule = MathTex(r"Z = \mathrm{softmax}\!\left(\frac{QK^\top}{\sqrt{d}}\right) V", color=ACCENT).scale(1.3).shift(UP * 0.8)
        detail = texte("Q = X W_Q,   K = X W_K,   V = X W_V", 28).next_to(formule, DOWN, buff=0.6)
        forme = texte("QKᵀ : une matrice T × T de scores", 26, DISCRET).next_to(detail, DOWN, buff=0.4)
        with self.dire("Chaque position produit une requête, une clé et une valeur. Tous les scores forment une matrice T fois T, et un seul produit de matrices calcule toutes les positions à la fois."):
            self.play(Write(formule), run_time=1.2)
            self.play(FadeIn(detail), FadeIn(forme), run_time=1.0)
        self.nettoyer()

        # 2. Racine de d
        racine = tableau([["dimension d", "poids max, sans", "poids max, avec"], ["4", "0,50", "0,31"],
                          ["64", "0,86", "0,32"], ["256", "0,93", "0,32"]],
                         taille=24, largeur=3.6, hauteur=0.62).shift(UP * 0.3)
        note = texte("diviser par √d garde la softmax utile", 24, VERT).to_edge(DOWN, buff=0.9)
        with self.dire("Sans diviser par la racine de d, les scores grandissent avec la dimension, et la softmax met tout le poids sur une seule position. Avec la division, le comportement ne dépend plus de d."):
            self.play(FadeIn(racine), run_time=1.4)
            self.play(FadeIn(note), run_time=0.6)
        self.nettoyer()

        # 3. Masque et coût
        points = VGroup(
            texte("masque causal : jamais regarder l'avenir", 28),
            texte("coût en T² : 16 Mio pour 2 048 positions", 28),
            texte("4 Gio pour 32 768 positions, par tête", 28, ORANGE),
        ).arrange(DOWN, buff=0.5, aligned_edge=LEFT)
        with self.dire("Pour générer, un masque causal interdit de regarder l'avenir. Et le coût croît comme le carré de la longueur : c'est la limite du contexte."):
            self.play(FadeIn(points, lag_ratio=0.3), run_time=1.6)

        self.conclure(
            ["Chaque position : requête, clé, valeur.",
             "softmax(QKᵀ/√d) V.",
             "Masque causal pour générer.",
             "Coût quadratique en T."],
            "À retenir : la self-attention mélange toute la séquence en une seule opération. Place au cours ! Bonne découverte.",
        )
