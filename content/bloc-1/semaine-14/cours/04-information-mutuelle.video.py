"""Vidéo d'introduction : l'information mutuelle (bloc 1, semaine 14, cours 4)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 14 · Cours 4", "L'information mutuelle",
            "Cette variable aide-t-elle à prédire la cible ? Pour répondre, il existe un outil plus puissant que la corrélation : l'information mutuelle.",
        )

        # 1. Le parapluie
        question = texte("voir un parapluie renseigne-t-il sur la pluie ?", 28, ENCRE).to_edge(UP, buff=0.6)
        avant = texte("incertitude sur le temps : 0,881 bit", 26, DISCRET).shift(UP * 1.0)
        apres = texte("après avoir regardé le parapluie : 0,533 bit en moyenne", 26, ACCENT).shift(DOWN * 0.1)
        gain = encadre(texte("information mutuelle : 0,881 − 0,533 = 0,348 bit", 28, VERT)).shift(DOWN * 1.8)
        with self.dire("Prenons le temps qu'il fait et le fait qu'un passant porte un parapluie. Sans rien observer, l'incertitude sur le temps vaut zéro virgule huit cent quatre-vingt-un bit."):
            self.play(FadeIn(question), run_time=0.7)
            self.play(FadeIn(avant), run_time=0.8)
        with self.dire("Après avoir regardé le parapluie, il ne reste en moyenne que zéro virgule cinq cent trente-trois bit. La différence est l'information mutuelle : ce que le parapluie nous apprend sur la pluie."):
            self.play(FadeIn(apres), run_time=0.8)
            self.play(FadeIn(gain), run_time=1)
        self.nettoyer()

        # 2. Le diagramme
        gauche = Circle(radius=1.9, color=ACCENT, fill_opacity=0.15).shift(LEFT * 0.9 + DOWN * 0.3)
        droite = Circle(radius=1.9, color=ORANGE, fill_opacity=0.15).shift(RIGHT * 0.9 + DOWN * 0.3)
        etiquettes = VGroup(
            texte("H(X | Y)", 24, ACCENT).move_to(LEFT * 1.9 + DOWN * 0.3),
            texte("I(X ; Y)", 24, ENCRE).move_to(DOWN * 0.3),
            texte("H(Y | X)", 24, ORANGE).move_to(RIGHT * 1.9 + DOWN * 0.3),
            texte("H(X)", 24, ACCENT).next_to(gauche, UP, buff=0.1).shift(LEFT * 0.8),
            texte("H(Y)", 24, ORANGE).next_to(droite, UP, buff=0.1).shift(RIGHT * 0.8),
        )
        proprietes = texte("symétrique ; nulle si et seulement si X et Y sont indépendantes", 24, VERT).to_edge(DOWN, buff=0.4)
        with self.dire("Représentons les deux entropies par deux disques. Leur partie commune est l'information mutuelle. Elle est symétrique : la pluie renseigne autant sur le parapluie que l'inverse."):
            self.play(DrawBorderThenFill(gauche), DrawBorderThenFill(droite), run_time=1.5)
            self.play(FadeIn(etiquettes), run_time=1)
        with self.dire("Et elle est nulle exactement quand les deux variables sont indépendantes."):
            self.play(FadeIn(proprietes), run_time=0.8)
        self.nettoyer()

        # 3. Ce que la corrélation ne voit pas
        rep = axes((-1, 1, 0.5), (0, 1, 0.5), 5, 3).shift(LEFT * 2.8 + DOWN * 0.5)
        rng = np.random.default_rng(0)
        xs = rng.uniform(-1, 1, 120)
        ys = xs**2 + rng.normal(0, 0.05, 120)
        nuage = VGroup(*[Dot(rep.c2p(x, min(max(y, 0), 1)), radius=0.035, color=ACCENT) for x, y in zip(xs, ys)])
        mesures = VGroup(
            texte("y = x² + bruit", 26, ENCRE),
            texte("corrélation : −0,01", 26, ROUGE),
            texte("information mutuelle : 1,63", 26, VERT),
        ).arrange(DOWN, buff=0.45, aligned_edge=LEFT).shift(RIGHT * 2.6)
        with self.dire("Voici une relation parfaitement nette, en forme de parabole. La corrélation, qui ne voit que les lignes droites, est nulle. L'information mutuelle, elle, est grande : elle détecte toutes les formes de dépendance."):
            self.play(Create(rep), FadeIn(nuage, lag_ratio=0.01), run_time=1.5)
            self.play(LaggedStart(*[FadeIn(m, shift=LEFT * 0.2) for m in mesures], lag_ratio=0.5), run_time=2)

        self.conclure(
            ["H(X | Y) : incertitude qui reste sur X.",
             "I(X ; Y) = H(X) − H(X | Y).",
             "I = 0 ⟺ indépendance.",
             "Voit les dépendances non linéaires."],
            "À retenir : l'information mutuelle mesure ce qu'une variable apprend sur une autre. Place au cours ! Bonne découverte.",
        )
