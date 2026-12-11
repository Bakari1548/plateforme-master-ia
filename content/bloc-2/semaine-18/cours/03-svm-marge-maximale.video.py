"""Vidéo d'introduction : SVM et marge maximale (bloc 2, semaine 18, cours 3)."""

import sys
from pathlib import Path


sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 2 · Semaine 18 · Cours 3", "SVM et marge maximale",
            "Parmi toutes les droites qui séparent deux classes, laquelle choisir ?",
        )

        rep = axes((-1, 6, 1), (-1, 5, 1), 6.3, 5.4).shift(LEFT * 2.8 + DOWN * 0.2)
        bleus = [(0, 0), (1, 0), (1, 1)]
        oranges = [(3, 3), (4, 4), (5, 3)]
        nuage = VGroup(*[Dot(rep.c2p(*p), color=ACCENT, radius=0.1) for p in bleus],
                       *[Dot(rep.c2p(*p), color=ORANGE, radius=0.1) for p in oranges])

        def droite(a, b, c, couleur, epaisseur=3, pointille=False):
            """Droite a·x + b·y = c dans le repère."""
            # extrémités du segment à l'intérieur du cadre [-1, 6] × [-1, 5]
            bouts = []
            for x in (-1.0, 6.0):
                y = (c - a * x) / b
                if -1 <= y <= 5:
                    bouts.append((x, y))
            for y in (-1.0, 5.0):
                x = (c - b * y) / a
                if -1 <= x <= 6:
                    bouts.append((x, y))
            (x0, y0), (x1, y1) = bouts[0], bouts[1]
            cls = DashedLine if pointille else Line
            return cls(rep.c2p(x0, y0), rep.c2p(x1, y1), color=couleur, stroke_width=epaisseur)

        # 1. Plusieurs frontières
        candidates = VGroup(droite(0.4, 1, 2.6, DISCRET), droite(2.5, 1, 6.4, DISCRET), droite(1, 1.4, 4.3, DISCRET))
        with self.dire("Ces deux classes sont séparables, et bien des droites les séparent. Mais certaines frôlent les points : un nouvel exemple un peu différent tomberait du mauvais côté."):
            self.play(Create(rep), FadeIn(nuage), run_time=1)
            self.play(LaggedStart(*[Create(d) for d in candidates], lag_ratio=0.3), run_time=1.5)
        self.play(FadeOut(candidates), run_time=0.5)

        # 2. La marge maximale
        frontiere = droite(1, 1, 4, ENCRE, 4)
        bords = VGroup(droite(1, 1, 2, ENCRE, 2, True), droite(1, 1, 6, ENCRE, 2, True))
        supports = VGroup(*[Circle(radius=0.22, color=VERT, stroke_width=3).move_to(rep.c2p(*p)) for p in [(1, 1), (3, 3)]])
        legende = VGroup(
            texte("frontière : x₁ + x₂ = 4", 24, ENCRE),
            texte("marge = 2 / ‖w‖ ≈ 2,83", 24, ACCENT),
            texte("vecteurs de support (en vert)", 24, VERT),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.3).shift(RIGHT * 3.6 + UP * 0.5)
        with self.dire("La SVM choisit la frontière qui laisse la bande la plus large entre les deux classes. Cette largeur, c'est la marge."):
            self.play(Create(frontiere), run_time=0.8)
            self.play(Create(bords), FadeIn(legende[:2]), run_time=1)
        with self.dire("La frontière ne dépend que des points situés sur le bord de la bande : les vecteurs de support. Les autres pourraient bouger sans rien changer."):
            self.play(Create(supports), FadeIn(legende[2]), run_time=1)
        formule = MathTex(r"\min \tfrac12 \|w\|^2 \ \text{ sous } \ y_i(w \cdot x_i + b) \geq 1", color=ENCRE, font_size=34).shift(RIGHT * 3.4 + DOWN * 1.6)
        with self.dire("Maximiser la marge revient à minimiser la norme de w sous contraintes : un problème que l'on résout avec des multiplicateurs de Lagrange."):
            self.play(Write(formule), run_time=1.5)
        self.nettoyer()

        # 3. La marge souple
        tableau_c = tableau([["C", "0,01", "0,1", "1", "100"], ["vecteurs", "45", "20", "11", "7"], ["marge", "4,10", "2,15", "0,98", "0,89"]],
                            taille=24, largeur=1.6, hauteur=0.65).shift(UP * 1.2)
        explication = VGroup(
            texte("petit C : marge large et tolérante (biais)", 24, ACCENT),
            texte("grand C : marge serrée, peu d'erreurs (variance)", 24, ORANGE),
            texte("perte charnière : max(0, 1 − y · score)", 24, ENCRE),
        ).arrange(DOWN, buff=0.25).shift(DOWN * 1.5)
        with self.dire("Sur de vraies données, les classes se chevauchent. La marge souple tolère des points dans la bande, moyennant une pénalité réglée par C."):
            self.play(FadeIn(tableau_c), run_time=1)
        with self.dire("Petit C, marge large ; grand C, marge serrée. Et la pénalité de chaque point est la perte charnière, nulle dès qu'il est bien classé hors de la bande."):
            self.play(FadeIn(explication, lag_ratio=0.3), run_time=1.5)

        self.conclure(
            ["Frontière de marge maximale.",
             "Seuls les vecteurs de support comptent.",
             "Marge souple réglée par C.",
             "Perte charnière + pénalité L2."],
            "À retenir : la SVM cherche la frontière la plus robuste. Place au cours ! Bonne découverte.",
        )
