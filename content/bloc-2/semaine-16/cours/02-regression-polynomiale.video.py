"""Vidéo d'introduction : la régression polynomiale (bloc 2, semaine 16, cours 2)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 2 · Semaine 16 · Cours 2", "La régression\npolynomiale",
            "Comment un modèle linéaire peut-il suivre une courbe ? En lui donnant de meilleures variables.",
        )

        # 1. La consommation en U
        rng = np.random.default_rng(0)
        v = rng.uniform(30, 130, 120)
        c = 4 + 0.0012 * (v - 70) ** 2 + rng.normal(0, 0.4, 120)
        rep = axes((30, 130, 20), (2, 9, 1), 8, 4.2).shift(DOWN * 0.4)
        pts = VGroup(*[Dot(rep.c2p(a, b), radius=0.04, color=DISCRET) for a, b in zip(v, c)])
        a1, b1 = np.polyfit(v, c, 1)
        p2 = np.polyfit(v, c, 2)
        droite = rep.plot(lambda x: a1 * x + b1, x_range=[30, 130], color=ROUGE, stroke_width=4)
        parabole = rep.plot(lambda x: np.polyval(p2, x), x_range=[30, 130], color=ACCENT, stroke_width=5)
        noms_axes = VGroup(texte("vitesse (km/h)", 22, DISCRET).next_to(rep, DOWN, buff=0.2), texte("consommation", 22, DISCRET).next_to(rep, UP, buff=0.1).align_to(rep, LEFT))
        with self.dire("La consommation d'une voiture est minimale vers soixante-dix kilomètres heure, et augmente de part et d'autre : un U."):
            self.play(Create(rep), FadeIn(noms_axes), FadeIn(pts, lag_ratio=0.01), run_time=1.5)
        with self.dire("Une droite ne peut pas suivre un U."):
            self.play(Create(droite), run_time=1)
        formule = MathTex(r"\hat y = w_0 + w_1 x + w_2\,x^2", color=ACCENT, font_size=44).to_edge(UP, buff=0.3).shift(RIGHT * 2)
        with self.dire("Ajoutons une nouvelle colonne : le carré de la vitesse. Le modèle reste une régression linéaire, mais il trace maintenant une parabole."):
            self.play(Write(formule), run_time=1.2)
            self.play(Create(parabole), run_time=1.5)
        self.nettoyer()

        # 2. Interactions et explosion
        inter = MathTex(r"\text{prix} = \dots + w \times \text{surface} \times \text{distance}", color=ENCRE, font_size=40).shift(UP * 2.2)
        lecture = texte("le prix d'un m² dépend de la distance au centre", 26, VERT).shift(UP * 1.2)
        tableau_n = VGroup(
            VGroup(texte("10 variables, degré 2", 24, ENCRE), texte("65 colonnes", 24, ORANGE)).arrange(RIGHT, buff=1.0),
            VGroup(texte("10 variables, degré 3", 24, ENCRE), texte("285 colonnes", 24, ORANGE)).arrange(RIGHT, buff=1.0),
            VGroup(texte("100 variables, degré 2", 24, ENCRE), texte("5 150 colonnes", 24, ROUGE)).arrange(RIGHT, buff=1.0),
        ).arrange(DOWN, buff=0.3, aligned_edge=RIGHT).shift(DOWN * 1.0)
        with self.dire("Avec plusieurs variables, on ajoute aussi des produits : les interactions. L'effet d'un mètre carré peut alors dépendre de la distance au centre."):
            self.play(Write(inter), run_time=1.5)
            self.play(FadeIn(lecture), run_time=0.8)
        with self.dire("Mais le nombre de colonnes explose vite, et avec lui le risque de surapprentissage. On choisit donc le degré par validation croisée."):
            self.play(LaggedStart(*[FadeIn(t) for t in tableau_n], lag_ratio=0.4), run_time=2)
        self.nettoyer()

        # 3. L'extrapolation
        rep = axes((30, 210, 30), (0, 60, 10), 9, 4.2).shift(DOWN * 0.4)
        zone = Rectangle(width=rep.c2p(130, 0)[0] - rep.c2p(30, 0)[0], height=4.2, stroke_width=0, fill_color=ACCENT, fill_opacity=0.08).move_to(rep.c2p(80, 30))
        nom_zone = texte("données", 22, ACCENT).move_to(rep.c2p(80, 55))
        vraie = DashedVMobject(rep.plot(lambda x: 4 + 0.0012 * (x - 70) ** 2, x_range=[30, 205], color=ENCRE), num_dashes=40)
        p6 = np.polyfit(v, c, 6)
        deg2 = rep.plot(lambda x: np.polyval(p2, x), x_range=[30, 205], color=ACCENT, stroke_width=4)
        deg6 = rep.plot(lambda x: float(np.clip(np.polyval(p6, x), 0, 60)), x_range=[30, 205], color=ROUGE, stroke_width=4)
        noms = VGroup(texte("degré 2", 22, ACCENT), texte("degré 6", 22, ROUGE), texte("vérité", 22, ENCRE)).arrange(DOWN, aligned_edge=LEFT).to_corner(UL, buff=0.6)
        with self.dire("Dernier piège : hors de la zone des données, un polynôme part dans tous les sens. Deux modèles aussi bons sur les données peuvent prédire n'importe quoi au-delà. On ne prédit jamais loin des données d'entraînement."):
            self.play(Create(rep), FadeIn(zone), FadeIn(nom_zone), run_time=1)
            self.play(Create(vraie), Create(deg2), Create(deg6), FadeIn(noms), run_time=2.5)

        self.conclure(
            ["Ajouter x², x³… : un modèle linéaire en ses poids.",
             "Interactions : effets qui dépendent l'un de l'autre.",
             "Degré choisi par validation croisée.",
             "Ne jamais extrapoler."],
            "À retenir : de meilleures variables rendent un modèle simple puissant. Place au cours ! Bonne découverte.",
        )
