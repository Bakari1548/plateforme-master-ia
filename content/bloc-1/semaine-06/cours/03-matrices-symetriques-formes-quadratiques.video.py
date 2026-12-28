"""Vidéo d'introduction : matrices symétriques et formes quadratiques (bloc 1, semaine 6, cours 3)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403

U = 1.1
R2 = np.sqrt(2)


def ellipse(niveau, l1=3.0, l2=1.0):
    """Ligne de niveau 3u² + v² = niveau, dans les axes propres (1, 1)/√2 et (1, −1)/√2."""
    e1, e2 = np.array([1, 1]) / R2, np.array([1, -1]) / R2

    def f(t):
        u, v = np.sqrt(niveau / l1) * np.cos(t), np.sqrt(niveau / l2) * np.sin(t)
        return point(*(u * e1 + v * e2), U)

    return ParametricFunction(f, t_range=(0, 2 * np.pi), color=ACCENT, stroke_width=3)


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 6 · Cours 3", "Matrices symétriques\net formes quadratiques",
            "Ce cours porte sur les matrices symétriques, les plus agréables de toutes, et partout en apprentissage automatique.",
        )

        # 1. Le théorème spectral
        theoreme = VGroup(
            MathTex(r"S = S^T", color=ENCRE, font_size=56),
            liste(["valeurs propres réelles", "vecteurs propres perpendiculaires"], 30),
            MathTex(r"S = Q\,\Lambda\,Q^T", color=ACCENT, font_size=64),
            texte("un étirement selon des axes perpendiculaires", 26, DISCRET),
        ).arrange(DOWN, buff=0.45)
        with self.dire(
            "Une matrice symétrique est égale à sa transposée. Le théorème spectral dit qu'elle a des valeurs propres réelles, et des vecteurs propres perpendiculaires."
        ):
            self.play(Write(theoreme[0]), run_time=1)
            self.play(FadeIn(theoreme[1], shift=UP * 0.2), run_time=1.5)
        with self.dire("Elle se diagonalise donc dans une base orthonormée : c'est un étirement selon des axes perpendiculaires."):
            self.play(Write(theoreme[2]), run_time=1.2)
            self.play(FadeIn(theoreme[3]), run_time=0.8)
        self.nettoyer()

        # 2. Les lignes de niveau d'une forme quadratique
        fond, plan = plans(U)
        forme = encadre(VGroup(MathTex(r"q(x, y) = 2x^2 + 2xy + 2y^2", color=ENCRE),
                               MathTex(r"= 3u^2 + v^2", color=ACCENT)).arrange(DOWN, aligned_edge=LEFT, buff=0.2)).to_corner(UL, buff=0.4)
        courbes = VGroup(*[ellipse(n) for n in (0.5, 1.5, 3, 5)])
        axes_propres = VGroup(Arrow(ORIGIN, point(1 / R2 * 1.4, 1 / R2 * 1.4, U), buff=0, color=VERT, stroke_width=6),
                              Arrow(ORIGIN, point(1 / R2 * 2.4, -1 / R2 * 2.4, U), buff=0, color=ORANGE, stroke_width=6))
        noms = VGroup(encadre(texte("λ = 3 : monte vite", 24, VERT)).move_to([2.6, 2.2, 0]),
                      encadre(texte("λ = 1 : monte lentement", 24, ORANGE)).move_to([3.6, -2.6, 0]))
        with self.dire("À une matrice symétrique, on associe une forme quadratique : des carrés et un terme croisé."):
            self.play(FadeIn(fond), Create(plan), FadeIn(forme), run_time=1.2)
        with self.dire(
            "Dans la base des vecteurs propres, le terme croisé disparaît, et ses lignes de niveau sont des ellipses : étroites selon la grande valeur propre, allongées selon la petite."
        ):
            self.play(LaggedStart(*[Create(c) for c in courbes], lag_ratio=0.3), run_time=2.5)
            self.play(GrowArrow(axes_propres[0]), GrowArrow(axes_propres[1]), FadeIn(noms), run_time=1.5)
        self.nettoyer()

        # 3. Un bol ou une selle
        bol = VGroup(*[Circle(radius=r, color=VERT, stroke_width=3) for r in (0.4, 0.8, 1.2, 1.6)]).move_to([-3.5, -0.3, 0])
        hyperboles = VGroup()
        for c in (0.3, 0.8, 1.4):
            for signe in (1, -1):
                hyperboles.add(ParametricFunction(lambda t, c=c, s=signe: np.array([s * c * np.cosh(t), c * np.sinh(t), 0]) + np.array([3.5, -0.3, 0]),
                                                  t_range=(-1.25, 1.25), color=ROUGE, stroke_width=3))
                hyperboles.add(ParametricFunction(lambda t, c=c, s=signe: np.array([c * np.sinh(t), s * c * np.cosh(t), 0]) + np.array([3.5, -0.3, 0]),
                                                  t_range=(-1.25, 1.25), color=ORANGE, stroke_width=3))
        titres = VGroup(VGroup(texte("valeurs propres > 0", 26, VERT), texte("un bol : un minimum", 26)).arrange(DOWN, buff=0.12).move_to([-3.5, 2.4, 0]),
                        VGroup(texte("signes différents", 26, ROUGE), texte("une selle : un col", 26)).arrange(DOWN, buff=0.12).move_to([3.5, 2.4, 0]))
        with self.dire("Le signe des valeurs propres décide de la forme. Toutes positives : un bol, avec un minimum au fond."):
            self.play(FadeIn(titres[0]), LaggedStart(*[Create(c) for c in bol], lag_ratio=0.2), run_time=2)
        with self.dire("De signes différents : une selle, comme un col en montagne. Ça monte dans une direction, et ça descend dans l'autre."):
            self.play(FadeIn(titres[1]), Create(hyperboles), run_time=2.5)
        self.nettoyer()

        # 4. La matrice de covariance
        fond, plan = plans(0.8)
        rng = np.random.default_rng(2)
        d = np.array([0.72, 0.69])
        n = np.array([-0.69, 0.72])
        nuage = VGroup(*[Dot(point(*(t * d + rng.normal(0, 0.35) * n), 0.8), radius=0.05, color=ORANGE)
                         for t in rng.normal(0, 2.2, 60)])
        axes_cov = VGroup(Arrow(ORIGIN, point(*(d * 3.5), 0.8), buff=0, color=VERT, stroke_width=6),
                          Arrow(ORIGIN, point(*(n * 1.0), 0.8), buff=0, color=ACCENT, stroke_width=6))
        legende = encadre(VGroup(texte("matrice de covariance : symétrique", 24),
                                 texte("ses vecteurs propres : où les données s'étalent", 24, VERT)).arrange(DOWN, aligned_edge=LEFT, buff=0.15)).to_corner(UL, buff=0.4)
        with self.dire("Enfin, la matrice de covariance des données est symétrique. Ses vecteurs propres montrent les directions où les données s'étalent le plus."):
            self.play(FadeIn(fond), Create(plan), LaggedStart(*[FadeIn(p) for p in nuage], lag_ratio=0.02), run_time=2)
            self.play(GrowArrow(axes_cov[0]), GrowArrow(axes_cov[1]), FadeIn(legende), run_time=1.5)

        self.conclure(
            ["Symétrique : S = Q Λ Qᵀ, axes perpendiculaires.",
             "Forme quadratique : des ellipses selon les axes propres.",
             "Valeurs propres > 0 : un minimum ; mélangées : un col.",
             "La covariance est symétrique : base de l'ACP."],
            "À retenir : les valeurs propres d'une matrice symétrique disent la forme d'une fonction : un bol ou un col. Place au cours ! Bonne découverte.",
        )
