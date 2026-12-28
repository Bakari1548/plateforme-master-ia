"""Vidéo d'introduction : la loi des grands nombres (bloc 1, semaine 10, cours 4)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 10 · Cours 4", "La loi des grands nombres",
            "Pourquoi a-t-on le droit de faire confiance à une moyenne calculée sur un échantillon ? Ce cours répond à cette question.",
        )

        # 1. Les moyennes courantes de dés
        rep = axes((0, 4, 1), (1, 6, 1), 10, 4.8).shift(DOWN * 0.4)
        reperes = VGroup(*[MathTex(f"10^{k}", color=DISCRET, font_size=26).next_to(rep.c2p(k, 1), DOWN, buff=0.15) for k in range(5)])
        valeurs_y = VGroup(*[Text(str(v), font=POLICE, font_size=20, color=DISCRET).next_to(rep.c2p(0, v), LEFT, buff=0.15) for v in range(1, 7)])
        esperance = DashedLine(rep.c2p(0, 3.5), rep.c2p(4, 3.5), color=ENCRE)
        nom_e = texte("espérance 3,5", 22, ENCRE).next_to(rep.c2p(4, 3.5), UP, buff=0.1).shift(LEFT * 0.8)
        titre = texte("moyenne des n premiers lancers de dé", 26, ENCRE).to_edge(UP, buff=0.4)
        rng = np.random.default_rng(2)
        n = np.unique(np.logspace(0, 4, 250).astype(int))
        couleurs = [ACCENT, ORANGE, VERT, ROUGE, "#b07cf0"]
        chemins = VGroup()
        for c in couleurs:
            des = rng.integers(1, 7, size=10_000)
            moy = (des.cumsum() / np.arange(1, 10_001))[n - 1]
            chemins.add(VMobject(color=c, stroke_width=3).set_points_as_corners([rep.c2p(np.log10(k), m) for k, m in zip(n, moy)]))
        with self.dire("On lance un dé, encore et encore, et on suit la moyenne des lancers. Voici cinq séries de dix mille lancers."):
            self.play(FadeIn(titre), Create(rep), FadeIn(reperes), FadeIn(valeurs_y), Create(esperance), FadeIn(nom_e), run_time=1.5)
        with self.dire("Au début, les moyennes partent dans tous les sens. Puis elles se resserrent toutes autour de trois virgule cinq, l'espérance."):
            self.play(*[Create(ch) for ch in chemins], run_time=4, rate_func=linear)
        enonce = encadre(MathTex(r"\bar{X}_n = \frac{X_1 + \cdots + X_n}{n} \longrightarrow \mu", color=ACCENT, font_size=38)).to_corner(UR, buff=0.3).shift(DOWN * 0.7)
        with self.dire("C'est la loi des grands nombres : la moyenne d'observations indépendantes se rapproche de l'espérance. Et la fréquence d'un événement, de sa probabilité."):
            self.play(FadeIn(enonce), run_time=1)
        self.nettoyer()

        # 2. Bienaymé-Tchebychev
        inegalite = MathTex(r"P\big(|\bar{X}_n - \mu| \geq \varepsilon\big) \leq \frac{\sigma^2}{n\,\varepsilon^2}", color=ENCRE, font_size=50).shift(UP * 1.2)
        tend = texte("→ 0 quand n grandit", 30, VERT).next_to(inegalite, DOWN, buff=0.4)
        nom = texte("l'inégalité de Bienaymé-Tchebychev, valable pour toutes les lois", 24, DISCRET).next_to(tend, DOWN, buff=0.5)
        with self.dire("La démonstration tient en une ligne, grâce à une inégalité valable pour toutes les lois. La variance de la moyenne est divisée par n, donc la probabilité d'un grand écart tend vers zéro."):
            self.play(Write(inegalite), run_time=2)
            self.play(FadeIn(tend), FadeIn(nom), run_time=1.2)
        self.nettoyer()

        # 3. Le hasard ne compense pas
        tableau_pc = tableau([["lancers n", "écart |piles − n/2|", "écart ÷ n"],
                              ["100", "5", "0,05"], ["10 000", "23", "0,0023"], ["1 000 000", "267", "0,0003"]],
                             taille=26, largeur=3.6, hauteur=0.7).shift(DOWN * 0.3)
        for i in range(1, 4):
            tableau_pc[i][1][1].set_color(ROUGE)
            tableau_pc[i][2][1].set_color(VERT)
        titre_c = texte("après dix « pile », « face » n'est pas plus probable", 28, ENCRE).to_edge(UP, buff=0.6)
        conclusion = texte("les proportions convergent, pas les effectifs", 26, VERT).to_edge(DOWN, buff=0.5)
        with self.dire("Attention à une erreur fréquente : le hasard ne compense pas. Après dix pile, face n'est pas plus probable."):
            self.play(FadeIn(titre_c), run_time=1)
            self.play(FadeIn(tableau_pc), run_time=1.5)
        with self.dire("L'écart entre le nombre de pile et la moitié des lancers grandit. C'est seulement divisé par n qu'il diminue : les premiers lancers sont noyés dans la masse, pas compensés."):
            self.play(FadeIn(conclusion), run_time=1)
        self.nettoyer()

        # 4. Le lien avec l'IA
        risque = MathTex(r"\underbrace{\frac{1}{n}\sum_{i=1}^{n} L(h, x_i)}_{\text{erreur sur les données}} \;\longrightarrow\; \underbrace{E\big[L(h, X)\big]}_{\text{vraie erreur}}",
                         color=ENCRE, font_size=42).shift(UP * 0.6)
        conditions = texte("si les exemples sont indépendants et représentatifs", 26, ORANGE).shift(DOWN * 1.6)
        with self.dire("En IA, c'est ce qui justifie d'entraîner et d'évaluer un modèle sur un échantillon : son erreur moyenne sur les données se rapproche de sa vraie erreur."):
            self.play(Write(risque), run_time=2.5)
        with self.dire("À condition que les exemples soient indépendants, et représentatifs des données réelles."):
            self.play(FadeIn(conditions), run_time=1)

        self.conclure(
            ["La moyenne d'observations indépendantes → l'espérance.",
             "La fréquence → la probabilité.",
             "Le hasard ne compense pas : seules les proportions convergent.",
             "Il faut une espérance finie, et des données représentatives."],
            "À retenir : avec assez de données indépendantes, les moyennes sont fiables. Place au cours ! Bonne découverte.",
        )
