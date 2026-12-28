"""Vidéo d'introduction : pooling et architecture d'un CNN (bloc 3, semaine 27, cours 2)."""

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
            "Bloc 3 · Semaine 27 · Cours 2", "Pooling et architecture d’un CNN",
            "Une convolution seule ne fait pas un réseau : assemblons les pièces.",
        )

        # 1. Le pooling
        pool = VGroup(
            MathTex(r"\begin{pmatrix} 1&3&2&0\\ 4&2&1&1\\ 0&1&5&2\\ 2&2&3&4 \end{pmatrix}", color=ENCRE),
            MathTex(r"\xrightarrow{\ \max\ 2 \times 2\ }", color=DISCRET),
            MathTex(r"\begin{pmatrix} 4&2\\ 2&5 \end{pmatrix}", color=VERT),
        ).arrange(RIGHT, buff=0.4).shift(UP * 0.4)
        note = texte("taille divisée par deux, aucun paramètre", 24, DISCRET).to_edge(DOWN, buff=1.0)
        with self.dire("Le max pooling garde le maximum de chaque bloc de deux pixels sur deux. Il divise la taille par deux, sans aucun paramètre."):
            self.play(FadeIn(pool, lag_ratio=0.3), run_time=1.4)
            self.play(FadeIn(note), run_time=0.6)
        self.nettoyer()

        # 2. L'architecture
        etapes = VGroup(*[carte(texte(t, 26, c), c) for t, c in [
            ("1 × 28 × 28", DISCRET), ("16 × 28 × 28", ACCENT), ("16 × 14 × 14", ACCENT),
            ("32 × 14 × 14", ACCENT), ("32 × 7 × 7", ACCENT), ("64", ORANGE), ("10", VERT)]])
        etapes.arrange_in_grid(rows=2, cols=4, buff=(0.4, 0.5)).shift(UP * 0.6)
        note2 = texte("la taille diminue, les canaux augmentent", 26, ENCRE).next_to(etapes, DOWN, buff=0.8)
        with self.dire("Un réseau convolutif enchaîne convolutions et poolings : la taille de l'image diminue pendant que le nombre de canaux augmente. Puis des couches denses donnent les dix classes."):
            self.play(FadeIn(etapes, lag_ratio=0.15), run_time=1.6)
            self.play(FadeIn(note2), run_time=0.6)
        self.nettoyer()

        # 3. La comparaison
        lignes = tableau([["modèle", "paramètres", "test", "décalé de 3 px"], ["perceptron", "101 770", "93,0 %", "45,9 %"],
                          ["CNN", "105 866", "96,6 %", "61,1 %"]], taille=22, largeur=2.8, hauteur=0.65).shift(UP * 0.4)
        message = texte("deux fois moins d'erreurs, mais pas invariant", 26, ORANGE).to_edge(DOWN, buff=1.0)
        with self.dire("À taille égale, le réseau convolutif fait deux fois moins d'erreurs que le perceptron multicouche. Il résiste mieux aux images décalées, sans y être insensible : à trois pixels, lui aussi s'effondre."):
            self.play(FadeIn(lignes), run_time=1.2)
            self.play(FadeIn(message), run_time=0.8)

        self.conclure(
            ["Pooling : taille divisée par deux.",
             "Convolutions, pooling, puis couches denses.",
             "Moins de résolution, plus de canaux.",
             "Comparer à une référence de même taille."],
            "À retenir : un CNN est conçu pour les images, et ça se voit. Place au cours ! Bonne découverte.",
        )
