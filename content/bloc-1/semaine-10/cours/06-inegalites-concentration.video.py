"""Vidéo d'introduction : les inégalités de concentration (bloc 1, semaine 10, cours 6)."""

import sys
from pathlib import Path

import numpy as np
from scipy.stats import binom

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 10 · Cours 6", "Les inégalités de concentration",
            "Une exactitude mesurée sur mille exemples peut-elle se tromper ? De combien, au plus ?",
        )

        # 1. Markov, Tchebychev, Hoeffding
        formules = VGroup(
            VGroup(texte("Markov", 26, DISCRET), MathTex(r"P(X \ge a) \le \frac{\mathbb{E}[X]}{a}", color=ENCRE, font_size=38)).arrange(RIGHT, buff=0.6),
            VGroup(texte("Tchebychev", 26, DISCRET), MathTex(r"P(|\bar X_n - \mu| \ge \varepsilon) \le \frac{\sigma^2}{n\varepsilon^2}", color=ENCRE, font_size=38)).arrange(RIGHT, buff=0.6),
            VGroup(texte("Hoeffding", 26, ACCENT), MathTex(r"P(|\bar X_n - \mu| \ge \varepsilon) \le 2\,e^{-2n\varepsilon^2}", color=ACCENT, font_size=38)).arrange(RIGHT, buff=0.6),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.5).shift(UP * 0.4)
        note = texte("Hoeffding : variables à valeurs dans [0, 1], décroissance exponentielle", 22, VERT).to_edge(DOWN, buff=0.8)
        with self.dire("L'inégalité de Markov borne la queue d'une variable positive par sa moyenne. Tchebychev utilise la variance, et décroît comme un sur n."):
            self.play(FadeIn(formules[0]), run_time=0.8)
            self.play(FadeIn(formules[1]), run_time=0.8)
        with self.dire("Pour des variables bornées, comme une bonne ou une mauvaise réponse, Hoeffding fait bien mieux : la borne décroît exponentiellement."):
            self.play(FadeIn(formules[2]), FadeIn(note), run_time=1)
        self.nettoyer()

        # 2. Le graphique
        n = 100
        rep = axes((0, 0.3, 0.1), (-9, 0, 3), 8, 4.2).shift(DOWN * 0.4)
        titre_g = texte("100 lancers : log₁₀ de la probabilité d'un écart ≥ ε", 22, DISCRET).to_edge(UP, buff=0.5)
        eps = np.linspace(0.02, 0.3, 80)
        exacte = [binom.cdf(np.floor(n * (0.5 - e) + 1e-9), n, 0.5) + binom.sf(np.ceil(n * (0.5 + e) - 1e-9) - 1, n, 0.5) for e in eps]
        courbes = VGroup()
        for valeurs, couleur in [(exacte, ENCRE), (np.minimum(2 * np.exp(-2 * n * eps**2), 1), ACCENT), (np.minimum(0.25 / (n * eps**2), 1), ORANGE)]:
            pts = [rep.c2p(e, max(np.log10(max(v, 1e-12)), -9)) for e, v in zip(eps, valeurs)]
            courbes.add(VMobject(color=couleur, stroke_width=4).set_points_as_corners(pts))
        legende = VGroup(texte("exacte", 22, ENCRE), texte("Hoeffding", 22, ACCENT), texte("Tchebychev", 22, ORANGE)).arrange(RIGHT, buff=0.6).next_to(titre_g, DOWN, buff=0.2)
        with self.dire("Sur cent lancers d'une pièce, les deux bornes restent toujours au-dessus de la vraie probabilité. Mais celle de Hoeffding plonge comme elle, alors que celle de Tchebychev reste haute."):
            self.play(FadeIn(titre_g), Create(rep), FadeIn(legende), run_time=1)
            self.play(LaggedStart(*[Create(c) for c in courbes], lag_ratio=0.4), run_time=2.4)
        self.nettoyer()

        # 3. Combien d'exemples de test ?
        calcul = MathTex(r"n \ge \frac{\ln(2K/\delta)}{2\varepsilon^2}", color=ENCRE, font_size=50).shift(UP * 1.6)
        lignes = VGroup(
            texte("±2 points, 95 % de confiance, 1 modèle : 4 612 exemples", 26, ACCENT),
            texte("10 modèles comparés à la fois : 7 490 exemples", 26, ORANGE),
            texte("le nombre de modèles n'entre que par son logarithme", 24, VERT),
        ).arrange(DOWN, buff=0.35).shift(DOWN * 0.8)
        with self.dire("Retournée, l'inégalité donne le nombre d'exemples de test nécessaires. Pour connaître une exactitude à deux points près avec quatre-vingt-quinze pour cent de confiance, il en faut environ quatre mille six cents."):
            self.play(Write(calcul), run_time=1.2)
            self.play(FadeIn(lignes[0]), run_time=0.8)
        with self.dire("Et pour comparer dix modèles à la fois, la borne de l'union demande seulement un peu plus : le nombre de modèles n'intervient que par son logarithme. C'est l'idée clé de la théorie de l'apprentissage."):
            self.play(FadeIn(lignes[1:], lag_ratio=0.4), run_time=1.2)

        self.conclure(
            ["Markov, puis Tchebychev.",
             "Hoeffding : décroissance exponentielle.",
             "n ≥ ln(2/δ) / 2ε².",
             "Borne de l'union : un facteur ln K."],
            "À retenir : des garanties, pas seulement des approximations. Place au cours ! Bonne découverte.",
        )
