"""Vidéo d'introduction : dualité et conditions KKT (bloc 1, semaine 13, cours 6)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 13 · Cours 6", "Dualité et conditions KKT",
            "Optimiser sous des contraintes d'inégalité : les conditions KKT et la dualité.",
        )

        # 1. Les conditions KKT
        probleme = MathTex(r"\min f(\vec x) \quad \text{sous} \quad g_i(\vec x) \le 0", color=ENCRE, font_size=44).to_edge(UP, buff=0.6)
        conditions = VGroup(
            texte("1. stationnarité : ∇f + Σ λᵢ ∇gᵢ = 0", 26, ENCRE),
            texte("2. faisabilité : gᵢ ≤ 0", 26, ENCRE),
            texte("3. multiplicateurs positifs : λᵢ ≥ 0", 26, ENCRE),
            texte("4. complémentarité : λᵢ gᵢ = 0", 26, ACCENT),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.3).shift(UP * 0.1)
        sens = texte("contrainte qui ne gêne pas → λ = 0   ·   contrainte active → λ = son prix", 22, VERT).to_edge(DOWN, buff=0.9)
        with self.dire("On cherche le minimum d'une fonction sous des contraintes d'inégalité. À l'optimum, quatre conditions sont vérifiées : ce sont les conditions KKT."):
            self.play(Write(probleme), run_time=1.2)
            self.play(FadeIn(conditions, lag_ratio=0.3), run_time=1.8)
        with self.dire("La plus parlante est la complémentarité : une contrainte qui ne gêne pas a un multiplicateur nul ; une contrainte active a un multiplicateur positif, le prix de la contrainte."):
            self.play(Indicate(conditions[3]), FadeIn(sens), run_time=1.2)
        self.nettoyer()

        # 2. La géométrie
        rep = axes((-0.5, 2.5, 0.5), (-0.5, 2.5, 0.5), 5, 5).shift(LEFT * 3 + DOWN * 0.3)
        cercles = VGroup(*[Circle(radius=r * rep.x_length / 3, color=DISCRET, stroke_width=1.5).move_to(rep.c2p(0, 0)) for r in (0.5, 1, np.sqrt(2))])
        droite = Line(rep.c2p(-0.5, 2.5), rep.c2p(2.5, -0.5), color=VERT, stroke_width=4)
        point = Dot(rep.c2p(1, 1), color=ENCRE, radius=0.09)
        gf = Arrow(rep.c2p(1, 1), rep.c2p(1.5, 1.5), buff=0, color=ORANGE, stroke_width=5)
        gg = Arrow(rep.c2p(1, 1), rep.c2p(0.6, 0.6), buff=0, color=ACCENT, stroke_width=5)
        texte_g = VGroup(
            texte("min x² + y²  sous  x + y ≥ 2", 24, ENCRE),
            texte("optimum (1, 1), λ = 2", 24, ACCENT),
            texte("∇f + λ ∇g = 0 : gradients alignés", 22, ORANGE),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.3).shift(RIGHT * 2.8)
        with self.dire("Exemple : le point le plus proche de l'origine au-dessus de la droite x plus y égale deux. À l'optimum, le gradient de la fonction et celui de la contrainte sont alignés, et le multiplicateur vaut deux."):
            self.play(Create(rep), Create(cercles), run_time=1)
            self.play(Create(droite), FadeIn(texte_g[0]), run_time=0.8)
            self.play(FadeIn(point), GrowArrow(gf), GrowArrow(gg), FadeIn(texte_g[1:]), run_time=1.4)
        self.nettoyer()

        # 3. La dualité
        rep2 = axes((0, 4, 1), (0, 2.5, 0.5), 6, 3.6).shift(LEFT * 2.6 + DOWN * 0.6)
        duale = rep2.plot(lambda l: 2 * l - l**2 / 2, x_range=[0, 4], color=ACCENT, stroke_width=4)
        optimum = DashedLine(rep2.c2p(0, 2), rep2.c2p(4, 2), color=ORANGE)
        formule = MathTex(r"d(\lambda) = \min_{\vec x} \mathcal{L}(\vec x, \lambda) = 2\lambda - \tfrac{\lambda^2}{2}", color=ENCRE, font_size=36).to_edge(UP, buff=0.6)
        notes = VGroup(
            texte("toujours sous l'optimum", 24, ACCENT),
            texte("(dualité faible)", 20, DISCRET),
            texte("problème convexe : le maximum", 24, VERT),
            texte("atteint l'optimum (dualité forte)", 24, VERT),
            texte("SVM : le dual n'utilise que", 22, ORANGE),
            texte("des produits scalaires", 22, ORANGE),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.2).shift(RIGHT * 3.6 + DOWN * 0.3)
        with self.dire("En minimisant le lagrangien sans contrainte, on obtient la fonction duale. Chacune de ses valeurs est une borne inférieure de l'optimum."):
            self.play(Write(formule), Create(rep2), Create(optimum), run_time=1.2)
            self.play(Create(duale), FadeIn(notes[:2]), run_time=1.2)
        with self.dire("Pour un problème convexe, son maximum atteint exactement l'optimum. Et c'est le dual des SVM, écrit avec des produits scalaires, qui ouvre la porte aux noyaux."):
            self.play(FadeIn(notes[2:], lag_ratio=0.3), run_time=1.4)

        self.conclure(
            ["Quatre conditions KKT.",
             "Complémentarité : λᵢ gᵢ = 0.",
             "Fonction duale : borne inférieure.",
             "Convexe : dualité forte."],
            "À retenir : les multiplicateurs disent quelles contraintes comptent. Place au cours ! Bonne découverte.",
        )
