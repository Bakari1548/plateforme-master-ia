"""Vidéo d'introduction : de la SVD à l'ACP (bloc 1, semaine 6, cours 6)."""

import sys
from pathlib import Path

import numpy as np
from sklearn.datasets import load_wine
from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 6 · Cours 6", "De la SVD à l’ACP",
            "Pourquoi l'analyse en composantes principales marche-t-elle, et comment la lire ?",
        )

        # 1. La variance dans une direction
        rng = np.random.default_rng(1)
        nuage = rng.multivariate_normal([0, 0], [[5, 2], [2, 2]], 120) * 0.45
        rep = axes((-3, 3, 1), (-3, 3, 1), 5.6, 5.6).shift(LEFT * 3 + DOWN * 0.3)
        points = VGroup(*[Dot(rep.c2p(*p), radius=0.035, color=DISCRET) for p in nuage])
        angle = ValueTracker(-0.9)

        def direction():
            a = angle.get_value()
            u = np.array([np.cos(a), np.sin(a)])
            return Line(rep.c2p(*(-3 * u)), rep.c2p(*(3 * u)), color=ORANGE, stroke_width=3)

        droite = always_redraw(direction)

        def variance():
            a = angle.get_value()
            u = np.array([np.cos(a), np.sin(a)])
            return texte(f"variance projetée : {np.var(nuage @ u, ddof=1):.2f}".replace(".", ","), 26, ORANGE).move_to(RIGHT * 2.9 + UP * 1.5)

        valeur = always_redraw(variance)
        formule = MathTex(r"\mathrm{Var}(X_c \vec v) = \vec v^{\,T} S\, \vec v", color=ENCRE, font_size=40).move_to(RIGHT * 2.9 + UP * 0.3)
        with self.dire("Projetons tous les points sur une direction, et mesurons la variance des projections. Elle s'écrit comme une forme quadratique de la matrice de covariance."):
            self.play(Create(rep), FadeIn(points), run_time=1)
            self.play(Create(droite), FadeIn(valeur), Write(formule), run_time=1.2)
        a1 = np.arctan2(*np.linalg.eigh(np.cov(nuage, rowvar=False))[1][:, -1][::-1])
        conclusion = texte("maximum : le premier vecteur propre", 24, VERT).move_to(RIGHT * 2.9 + DOWN * 1)
        with self.dire("En tournant la direction, la variance change. Elle est maximale exactement pour le premier vecteur propre de la covariance : c'est la première composante principale."):
            self.play(angle.animate.set_value(1.3), run_time=2)
            self.play(angle.animate.set_value(a1), run_time=1.5)
            self.play(FadeIn(conclusion), run_time=0.6)
        self.nettoyer()

        # 2. Variance et erreur
        pyth = MathTex(r"\|\vec x\|^2 = \underbrace{\textstyle\sum_{i \le k} (\vec x \cdot \vec v_i)^2}_{\text{conservé}} + \underbrace{\|\vec x - \hat{\vec x}\|^2}_{\text{erreur}}", color=ENCRE, font_size=40).shift(UP * 1.3)
        bilan = VGroup(
            texte("maximiser la variance conservée = minimiser l'erreur", 26, ACCENT),
            texte("erreur moyenne = somme des valeurs propres jetées", 26, VERT),
        ).arrange(DOWN, buff=0.35).shift(DOWN * 1.2)
        with self.dire("Par Pythagore, chaque point se partage entre ce que la projection conserve et l'erreur. Le total étant fixe, maximiser la variance conservée revient à minimiser l'erreur de reconstruction."):
            self.play(Write(pyth), run_time=1.8)
            self.play(FadeIn(bilan, lag_ratio=0.4), run_time=1.2)
        self.nettoyer()

        # 3. Lire une ACP sur les vins
        d = load_wine()
        Z = StandardScaler().fit_transform(d.data)
        acp = PCA(n_components=2).fit(Z)
        P = acp.transform(Z) * np.sign([acp.components_[0][6], acp.components_[1][9]])
        rep2 = axes((-5, 5, 1), (-4, 4, 1), 5, 4.4).shift(LEFT * 3.8 + DOWN * 0.3)
        couleurs = [ACCENT, ORANGE, VERT]
        vins = VGroup(*[Dot(rep2.c2p(*p), radius=0.045, color=couleurs[c]) for p, c in zip(P, d.target)])
        lecture = VGroup(
            texte("composante 1 (36 %) : composés phénoliques", 22, ENCRE),
            texte("composante 2 (19 %) : couleur et alcool", 22, ENCRE),
            texte("trois cépages séparés, sans étiquettes", 22, VERT),
            texte("piège : sans standardiser, la proline écrase tout", 22, ROUGE),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.3).shift(RIGHT * 2.6)
        with self.dire("Sur cent soixante-dix-huit vins décrits par treize mesures, les deux premières composantes forment une carte où les trois cépages se séparent, alors que l'ACP ne connaît pas leurs étiquettes."):
            self.play(Create(rep2), run_time=0.6)
            self.play(LaggedStart(*[FadeIn(v) for v in vins], lag_ratio=0.005), run_time=1.5)
        with self.dire("Les poids des variables disent ce que mesure chaque axe. Et attention : sans standardisation, une seule variable de grande unité écrase toutes les autres."):
            self.play(FadeIn(lecture, lag_ratio=0.3), run_time=1.6)

        self.conclure(
            ["Variance projetée : vᵀSv.",
             "Maximum : premier vecteur propre.",
             "Variance conservée = erreur minimale.",
             "Lire les poids et la carte."],
            "À retenir : l'ACP cherche les directions où les données s'étalent le plus. Place au cours ! Bonne découverte.",
        )
