"""Vidéo d'introduction : orthogonalité et bases orthonormées (bloc 1, semaine 5, cours 3)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403

U = 0.65
R2 = np.sqrt(2)


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 5 · Cours 3", "Orthogonalité et bases orthonormées",
            "Ce cours présente les bases les plus confortables qui soient : les bases orthonormées.",
        )

        # 1. Une base orthonormée, et les coordonnées par produits scalaires
        fond, plan = plans(U)
        u = Arrow(ORIGIN, point(1 / R2, 1 / R2, U * 2), buff=0, color=VERT, stroke_width=6)
        v = Arrow(ORIGIN, point(1 / R2, -1 / R2, U * 2), buff=0, color=ORANGE, stroke_width=6)
        definition = encadre(VGroup(texte("orthogonaux : u · v = 0", 26), texte("de longueur 1", 26))
                             .arrange(DOWN, aligned_edge=LEFT, buff=0.15)).to_corner(UL, buff=0.4)
        with self.dire("Une base orthonormée : des vecteurs perpendiculaires deux à deux, et de longueur un. En voici une, inclinée de quarante-cinq degrés."):
            self.play(FadeIn(fond), Create(plan), run_time=1)
            self.play(GrowArrow(u), GrowArrow(v), FadeIn(definition), run_time=1.5)
        w = Dot(point(5, 4, U), color=ROUGE, radius=0.11)
        nom_w = encadre(MathTex("w = (5, 4)", color=ROUGE), marge=0.06).next_to(w, RIGHT, buff=0.15)
        pied_u = point(4.5, 4.5, U)
        pied_v = point(0.5, -0.5, U)
        projections = VGroup(DashedLine(point(5, 4, U), pied_u, color=VERT), DashedLine(point(5, 4, U), pied_v, color=ORANGE),
                             Line(ORIGIN, pied_u, color=VERT, stroke_width=5), Line(ORIGIN, pied_v, color=ORANGE, stroke_width=5))
        coordonnees = encadre(VGroup(MathTex(r"w \cdot u = \tfrac{9}{\sqrt 2} \approx 6{,}36", color=VERT),
                                     MathTex(r"w \cdot v = \tfrac{1}{\sqrt 2} \approx 0{,}71", color=ORANGE))
                              .arrange(DOWN, aligned_edge=LEFT, buff=0.2)).to_corner(DL, buff=0.4)
        with self.dire(
            "Son grand avantage : pour trouver les coordonnées du point w, plus besoin de résoudre un système. "
            "Il suffit d'un produit scalaire avec chaque vecteur de la base."
        ):
            self.play(FadeIn(w), FadeIn(nom_w), run_time=0.8)
            self.play(Create(projections[0]), Create(projections[2]), run_time=1.2)
            self.play(Create(projections[1]), Create(projections[3]), run_time=1.2)
            self.play(FadeIn(coordonnees), run_time=1)
        self.nettoyer()

        # 2. Les matrices orthogonales
        fond, plan = plans(0.9)
        carre = Polygon(ORIGIN, point(2, 0, 0.9), point(2, 2, 0.9), point(0, 2, 0.9), color=ACCENT, fill_opacity=0.35)
        regle = encadre(VGroup(MathTex(r"Q^TQ = I \quad\Rightarrow\quad Q^{-1} = Q^T", color=ENCRE),
                               texte("conserve longueurs et angles", 26, VERT)).arrange(DOWN, buff=0.2)).to_corner(UL, buff=0.4)
        with self.dire(
            "Rangés en colonnes, ces vecteurs forment une matrice orthogonale. Son inverse ne coûte rien : c'est sa transposée. "
            "Et elle conserve les longueurs et les angles : c'est une rotation, ou une symétrie."
        ):
            self.play(FadeIn(fond), Create(plan), FadeIn(carre), FadeIn(regle), run_time=1.2)
            self.play(Rotate(carre, angle=PI / 3, about_point=ORIGIN), run_time=2)
            self.play(Rotate(carre, angle=-PI / 3, about_point=ORIGIN), run_time=1.5)
        self.nettoyer()

        # 3. Gram-Schmidt
        fond, plan = plans(1.3)
        k = 1.3
        a1, a2 = np.array([3.0, 1.0]), np.array([2.0, 2.0])
        q1 = a1 / np.linalg.norm(a1)
        partie = (a2 @ q1) * q1
        reste = a2 - partie
        q2 = reste / np.linalg.norm(reste)
        f1 = Arrow(ORIGIN, point(*a1, k), buff=0, color=ACCENT, stroke_width=6)
        f2 = Arrow(ORIGIN, point(*a2, k), buff=0, color=ORANGE, stroke_width=6)
        noms = VGroup(MathTex("a_1", color=ACCENT).next_to(f1.get_end(), DOWN, buff=0.1),
                      MathTex("a_2", color=ORANGE).next_to(f2.get_end(), UP, buff=0.1))
        titre_gs = encadre(texte("Gram-Schmidt", 30, ACCENT)).to_corner(UL, buff=0.4)
        with self.dire("Comment fabriquer une base orthonormée à partir de n'importe quelle base ? Avec le procédé de Gram-Schmidt."):
            self.play(FadeIn(fond), Create(plan), FadeIn(titre_gs), run_time=1)
            self.play(GrowArrow(f1), GrowArrow(f2), FadeIn(noms), run_time=1.5)
        ombre = Line(ORIGIN, point(*partie, k), color=DISCRET, stroke_width=10, stroke_opacity=0.5)
        chute = DashedLine(point(*a2, k), point(*partie, k), color=ROUGE)
        f_reste = Arrow(ORIGIN, point(*reste, k), buff=0, color=ROUGE, stroke_width=6)
        with self.dire("On garde la direction du premier. On retire au second sa partie dans cette direction : ce qui reste est perpendiculaire."):
            self.play(Create(ombre), Create(chute), run_time=1.5)
            self.play(TransformFromCopy(f2, f_reste), run_time=1.5)
        g1 = Arrow(ORIGIN, point(*q1, k), buff=0, color=ACCENT, stroke_width=7)
        g2 = Arrow(ORIGIN, point(*q2, k), buff=0, color=ROUGE, stroke_width=7)
        qr = encadre(code(["Q, R = np.linalg.qr(A)"], 24)).to_corner(DR, buff=0.4)
        with self.dire("On ramène chaque vecteur à une longueur de un, et l'on obtient la base orthonormée. NumPy le fait pour vous."):
            self.play(FadeOut(ombre), FadeOut(chute), FadeOut(noms), Transform(f1, g1), Transform(f_reste, g2), FadeOut(f2), run_time=2)
            self.play(FadeIn(qr), run_time=0.8)

        self.conclure(
            ["Orthogonaux : produit scalaire nul.",
             "Base orthonormée : coordonnées = produits scalaires.",
             "Matrice orthogonale : Q⁻¹ = Qᵀ.",
             "Gram-Schmidt : retirer, puis normaliser."],
            "À retenir : dans une base orthonormée, tout se calcule avec des produits scalaires. Place au cours ! Bonne découverte.",
        )
