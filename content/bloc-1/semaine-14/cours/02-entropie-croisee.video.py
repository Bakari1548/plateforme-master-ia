"""Vidéo d'introduction : l'entropie croisée (bloc 1, semaine 14, cours 2)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 14 · Cours 2", "L'entropie croisée",
            "Presque tous les classifieurs, des plus simples aux grands modèles de langage, sont entraînés avec la même perte : l'entropie croisée.",
        )

        # 1. Coder avec la mauvaise loi
        formule = MathTex(r"H(p, q) = -\sum_x p(x)\,\log q(x)", color=ENCRE, font_size=48).shift(UP * 1.8)
        lecture = texte("le coût de décrire la réalité p avec le modèle q", 26, ACCENT).shift(UP * 0.7)
        meteo = VGroup(
            texte("météo avec le bon code : 1,75 bit", 26, VERT),
            texte("météo avec un code uniforme : 2 bits", 26, ORANGE),
        ).arrange(DOWN, buff=0.3).shift(DOWN * 0.7)
        inegalite = encadre(MathTex(r"H(p, q) \geq H(p)", color=ENCRE, font_size=42)).shift(DOWN * 2.4)
        with self.dire("Si l'on code des messages avec un code conçu pour une mauvaise loi, on dépense plus de bits que nécessaire. Ce coût moyen est l'entropie croisée."):
            self.play(Write(formule), run_time=1.3)
            self.play(FadeIn(lecture), run_time=0.8)
        with self.dire("Pour la station météo, un code uniforme coûte deux bits au lieu d'un virgule soixante-quinze. L'entropie croisée est toujours au moins égale à l'entropie."):
            self.play(FadeIn(meteo), run_time=1)
            self.play(FadeIn(inegalite), run_time=0.8)
        self.nettoyer()

        # 2. La perte d'un classifieur
        reduit = MathTex(r"\text{perte} = -\ln q_{\text{bonne classe}}", color=ENCRE, font_size=46).to_edge(UP, buff=0.5)
        rep = axes((0, 1, 0.2), (0, 5, 1), 8, 3.8).shift(DOWN * 0.6)
        courbe = rep.plot(lambda q: -np.log(q), x_range=[0.007, 1], color=ACCENT, stroke_width=4)
        nom = texte("probabilité donnée à la bonne classe", 22, DISCRET).next_to(rep, DOWN, buff=0.2)
        with self.dire("Pour une image, la vraie loi est certaine : c'est sa bonne étiquette. La perte se réduit à moins le logarithme de la probabilité donnée à la bonne classe."):
            self.play(Write(reduit), run_time=1.3)
            self.play(Create(rep), FadeIn(nom), Create(courbe), run_time=1.5)
        points = VGroup()
        for v, couleur in [(0.99, VERT), (0.7, VERT), (0.1, ORANGE), (0.01, ROUGE)]:
            d = Dot(rep.c2p(v, -np.log(v)), color=couleur, radius=0.09)
            t = texte(f"{v:g} → {-np.log(v):.2f}".replace(".", ","), 22, couleur).next_to(d, UL if v > 0.9 else UR, buff=0.1)
            points.add(VGroup(d, t))
        with self.dire("Confiant et juste, la perte est presque nulle. Confiant et faux, elle explose : donner un pour cent à la bonne classe coûte quatre virgule six."):
            self.play(LaggedStart(*[FadeIn(p) for p in points], lag_ratio=0.4), run_time=2)
        self.nettoyer()

        # 3. Softmax et gradient
        scores = MathTex(r"z = (2 \,;\, 1 \,;\, 0{,}1)", color=ENCRE, font_size=42).shift(UP * 2.2)
        softmax = MathTex(r"q_k = \frac{e^{z_k}}{\sum_j e^{z_j}} \;\Rightarrow\; q \approx (0{,}66 \,;\, 0{,}24 \,;\, 0{,}10)", color=ACCENT, font_size=40).shift(UP * 0.9)
        gradient = encadre(MathTex(r"\frac{\partial L}{\partial z} = q - p = (-0{,}34 \,;\, 0{,}24 \,;\, 0{,}10)", color=VERT, font_size=40)).shift(DOWN * 0.6)
        lien = texte("minimiser l'entropie croisée = maximiser la vraisemblance", 26, ENCRE).shift(DOWN * 2.3)
        with self.dire("Un réseau produit des scores, que la fonction softmax transforme en probabilités."):
            self.play(Write(scores), run_time=0.8)
            self.play(Write(softmax), run_time=1.5)
        with self.dire("Le gradient de la perte est remarquablement simple : les probabilités prédites, moins la vraie loi. Et minimiser cette perte, c'est maximiser la vraisemblance, comme à la semaine onze."):
            self.play(FadeIn(gradient), run_time=1)
            self.play(FadeIn(lien), run_time=0.8)

        self.conclure(
            ["H(p, q) = − Σ p log q ≥ H(p).",
             "Perte d'une image : − ln q(bonne classe).",
             "Punit fort les erreurs avec assurance.",
             "Gradient softmax : q − p."],
            "À retenir : l'entropie croisée est la perte naturelle des classifieurs. Place au cours ! Bonne découverte.",
        )
