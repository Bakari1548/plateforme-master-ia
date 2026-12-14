"""Vidéo d'introduction : fonctions d'activation et de perte (bloc 3, semaine 24, cours 2)."""

import sys
from pathlib import Path

import numpy as np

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
            "Bloc 3 · Semaine 24 · Cours 2", "Fonctions d’activation et de perte",
            "Deux choix décident si un réseau apprend bien : l'activation et la perte.",
        )

        # 1. Les activations
        axes = Axes(x_range=[-4, 4, 2], y_range=[-1.2, 2.2, 1], x_length=7, y_length=3.6,
                    axis_config={"color": DISCRET}).shift(UP * 0.3)
        sig = axes.plot(lambda z: 1 / (1 + np.exp(-z)), color=ORANGE)
        th = axes.plot(np.tanh, color=VERT)
        relu = axes.plot(lambda z: max(z, 0), x_range=[-4, 2.2], color=ACCENT)
        legende = VGroup(texte("sigmoïde", 22, ORANGE), texte("tanh", 22, VERT), texte("ReLU", 22, ACCENT)
                         ).arrange(RIGHT, buff=0.8).next_to(axes, DOWN, buff=0.4)
        with self.dire("Trois activations classiques : la sigmoïde, la tangente hyperbolique, et ReLU, qui vaut zéro pour les entrées négatives et l'identité au-delà."):
            self.play(Create(axes), run_time=0.8)
            self.play(Create(sig), Create(th), Create(relu), FadeIn(legende), run_time=1.6)
        self.nettoyer()

        # 2. L'évanouissement
        lignes = tableau([["activation", "époque 5", "époque 30"], ["ReLU", "91,3 %", "96,9 %"],
                          ["tanh", "92,8 %", "96,7 %"], ["sigmoïde", "65,0 %", "93,9 %"]],
                         taille=24, largeur=3.0, hauteur=0.65).shift(UP * 0.6)
        message = texte("dérivée de la sigmoïde ≤ 0,25 : le gradient s'évanouit", 24, ROUGE).to_edge(DOWN, buff=1.0)
        with self.dire("La dérivée de la sigmoïde ne dépasse pas un quart : à travers les couches, le gradient s'évanouit. Sur nos chiffres, le même réseau apprend bien plus lentement avec elle."):
            self.play(FadeIn(lignes), run_time=1.2)
            self.play(FadeIn(message), run_time=0.8)
        self.nettoyer()

        # 3. Sortie et perte
        regles = VGroup(
            texte("régression : sortie linéaire, erreur quadratique", 24, ENCRE),
            texte("k classes : softmax, entropie croisée", 24, ACCENT),
        ).arrange(DOWN, buff=0.35).shift(UP * 1.0)
        gradient = MathTex(r"\frac{\partial L}{\partial z} = p - y", color=VERT).scale(1.2).next_to(regles, DOWN, buff=0.7)
        repere = texte("perte initiale ≈ log 10 ≈ 2,30", 24, ORANGE).next_to(gradient, DOWN, buff=0.6)
        with self.dire("La sortie et la perte vont avec la tâche. Pour plusieurs classes, softmax et entropie croisée : le gradient vaut simplement p moins y. Et la perte initiale doit être proche du logarithme du nombre de classes."):
            self.play(FadeIn(regles, lag_ratio=0.3), run_time=1.2)
            self.play(Write(gradient), FadeIn(repere), run_time=1.2)

        self.conclure(
            ["ReLU par défaut, GELU dans les Transformers.",
             "Sigmoïde empilée : gradient évanoui.",
             "Softmax et entropie croisée pour classer.",
             "Perte initiale ≈ log k."],
            "À retenir : l'activation et la perte décident de la vitesse d'apprentissage. Place au cours ! Bonne découverte.",
        )
