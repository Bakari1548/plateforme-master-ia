"""Vidéo d'introduction : covariance, corrélation et loi normale multivariée (bloc 1, semaine 10, cours 3)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403

U = 0.95


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 10 · Cours 3", "Covariance, corrélation\net loi normale multivariée",
            "Les données réelles ont plusieurs colonnes, et elles ne sont pas indépendantes. Ce cours apprend à mesurer comment deux variables varient ensemble.",
        )

        # 1. Un nuage dont la corrélation change
        rng = np.random.default_rng(4)
        x = rng.normal(size=220)
        bruit = rng.normal(size=220)
        rho = ValueTracker(0.0)
        cadre = Square(6.2, color=DISCRET, stroke_width=1.5).shift(LEFT * 2.6 + DOWN * 0.3)
        centre = cadre.get_center()

        def nuage():
            r = rho.get_value()
            y = r * x + np.sqrt(max(1 - r * r, 0)) * bruit
            return VGroup(*[Dot(centre + np.array([a * U, b * U, 0]), radius=0.045, color=ACCENT)
                            for a, b in zip(np.clip(x, -3.1, 3.1), np.clip(y, -3.1, 3.1))])

        points = always_redraw(nuage)
        lecture = always_redraw(lambda: encadre(texte(f"ρ = {rho.get_value():+.2f}".replace(".", ",").replace("+", "").replace("-", "−"), 36, ENCRE)).move_to([4.0, 1.4, 0]))
        definition = MathTex(r"\rho = \frac{\text{Cov}(X, Y)}{\sigma_X \sigma_Y}", color=ENCRE, font_size=40).move_to([4.0, -0.4, 0])
        bornes = texte("toujours entre −1 et 1", 24, DISCRET).next_to(definition, DOWN, buff=0.3)
        with self.dire("La covariance est positive quand deux variables montent ensemble. Divisée par les écarts-types, elle donne la corrélation, toujours entre moins un et un."):
            self.play(Create(cadre), FadeIn(points), FadeIn(lecture), run_time=1.2)
            self.play(Write(definition), FadeIn(bornes), run_time=1.5)
        with self.dire("Quand la corrélation approche un, les points s'alignent sur une droite montante."):
            self.play(rho.animate.set_value(0.95), run_time=2.5)
        with self.dire("Négative, la droite descend. Proche de zéro, aucune tendance linéaire."):
            self.play(rho.animate.set_value(-0.8), run_time=2.5)
            self.play(rho.animate.set_value(0.0), run_time=1.5)
        points.clear_updaters()
        lecture.clear_updaters()
        self.nettoyer()

        # 2. Ce que la corrélation ne dit pas
        rep = axes((-2.5, 2.5, 1), (0, 6.5, 1), 5.6, 4.4).shift(LEFT * 3.2 + DOWN * 0.4)
        y2 = x**2 + 0.3 * bruit
        parabole = VGroup(*[Dot(rep.c2p(a, b), radius=0.04, color=ORANGE) for a, b in zip(x, y2) if abs(a) < 2.5 and 0 <= b < 6.5])
        titre_p = texte("y ≈ x² : parfaitement prévisible,\nmais ρ ≈ 0", 26, ORANGE).next_to(rep, UP, buff=0.25)
        causalite = encadre(VGroup(
            texte("corrélation ≠ causalité", 30, ROUGE),
            texte("glaces et noyades\nmontent ensemble…", 24, ENCRE),
            texte("parce qu'il fait chaud", 24, DISCRET),
        ).arrange(DOWN, buff=0.25)).move_to([3.5, 0, 0])
        with self.dire("Attention à ce que la corrélation ne dit pas. Ce nuage en forme de parabole est parfaitement prévisible, et pourtant sa corrélation est presque nulle : elle ne mesure que les relations en ligne droite."):
            self.play(Create(rep), FadeIn(titre_p), FadeIn(parabole, lag_ratio=0.01), run_time=2)
        with self.dire("Et surtout, corrélation n'est pas causalité. Les ventes de glaces et les noyades montent ensemble, simplement parce qu'il fait chaud."):
            self.play(FadeIn(causalite), run_time=1.2)
        self.nettoyer()

        # 3. La loi normale multivariée : des ellipses
        Sigma = np.array([[49.0, 49.0], [49.0, 100.0]])
        valeurs, vecteurs = np.linalg.eigh(Sigma)
        echelle = 0.1
        origine = LEFT * 2.6 + DOWN * 0.2
        tirages = rng.multivariate_normal([0, 0], Sigma, size=300)
        nuage2 = VGroup(*[Dot(origine + echelle * np.array([a, b, 0]), radius=0.035, color=ACCENT) for a, b in tirages
                          if abs(a) < 28 and abs(b) < 28])
        ellipses = VGroup()
        for k in (1, 2):
            t = np.linspace(0, 2 * np.pi, 120)
            pts = vecteurs @ (k * np.sqrt(valeurs)[:, None] * np.stack([np.cos(t), np.sin(t)]))
            ellipses.add(VMobject(color=ENCRE, stroke_width=2.5).set_points_smoothly([origine + echelle * np.array([a, b, 0]) for a, b in pts.T]))
        axes_propres = VGroup(*[Arrow(origine, origine + echelle * 2 * np.sqrt(l) * np.array([*(v if v[1] >= 0 else -v), 0]),
                                      buff=0, color=c, stroke_width=6) for v, l, c in zip(vecteurs.T, valeurs, [VERT, ORANGE])])
        noms = texte("taille et poids : ρ = 0,7", 26, ENCRE).to_edge(UP, buff=0.4)
        lien = encadre(VGroup(
            texte("lignes de niveau : des ellipses", 24, ENCRE),
            texte("leurs axes : les vecteurs propres", 24, ORANGE),
            texte("de la matrice de covariance Σ", 24, ORANGE),
            texte("(l'ACP de la semaine 6)", 22, DISCRET),
        ).arrange(DOWN, buff=0.2)).move_to([3.9, 0, 0])
        with self.dire("En plusieurs dimensions, la loi normale a la forme d'une ellipse. Voici la taille et le poids d'adultes, de corrélation zéro virgule sept."):
            self.play(FadeIn(noms), FadeIn(nuage2, lag_ratio=0.005), run_time=1.6)
            self.play(Create(ellipses), run_time=1.2)
        with self.dire("Les axes de ces ellipses sont les vecteurs propres de la matrice de covariance : exactement les directions que cherche l'ACP de la semaine six."):
            self.play(*[GrowArrow(a) for a in axes_propres], FadeIn(lien), run_time=1.6)

        self.conclure(
            ["Covariance : positive si les variables montent ensemble.",
             "Corrélation entre −1 et 1 : l'alignement linéaire.",
             "Corrélation nulle ≠ indépendance ; corrélation ≠ causalité.",
             "Normale multivariée : ellipses d'axes propres de Σ."],
            "À retenir : la corrélation est un premier outil d'exploration, à interpréter avec prudence. Place au cours ! Bonne découverte.",
        )
