"""Vidéo d'introduction : la décomposition en valeurs singulières (bloc 1, semaine 6, cours 4)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403

U_ = 0.5
A = np.array([[3.0, 0.0], [4.0, 5.0]])
UU, S, VT = np.linalg.svd(A)
if UU[0, 0] < 0:
    UU[:, 0] *= -1
    VT[0] *= -1
if np.linalg.det(VT) < 0:
    VT[1] *= -1
    UU[:, 1] *= -1


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 6 · Cours 4", "La décomposition\nen valeurs singulières",
            "Bienvenue dans ce cours sur la SVD, peut-être la décomposition la plus utile de toute l'algèbre linéaire appliquée.",
        )

        # 1. Toute matrice : rotation, étirement, rotation
        formule = MathTex("A", "=", "U", r"\Sigma", "V^T", color=ENCRE, font_size=80).shift(UP * 1.2)
        formule[2].set_color(VERT)
        formule[3].set_color(ORANGE)
        formule[4].set_color(VERT)
        roles = VGroup(texte("rotation", 26, VERT).next_to(formule[2], DOWN, buff=0.5),
                       texte("étirement", 26, ORANGE).next_to(formule[3], DOWN, buff=1.1),
                       texte("rotation", 26, VERT).next_to(formule[4], DOWN, buff=0.5))
        atout = texte("pour n'importe quelle matrice, même rectangulaire", 28, ACCENT).to_edge(DOWN, buff=1)
        with self.dire("Son grand atout : elle marche pour n'importe quelle matrice. Toute matrice est une rotation, suivie d'un étirement selon les axes, suivi d'une autre rotation."):
            self.play(Write(formule), run_time=1.5)
            self.play(FadeIn(roles[2]), run_time=0.6)
            self.play(FadeIn(roles[1]), run_time=0.6)
            self.play(FadeIn(roles[0]), run_time=0.6)
            self.play(FadeIn(atout), run_time=0.8)
        self.nettoyer()

        # 2. Le cercle devient une ellipse
        fond, plan = plans(U_)
        cercle = Circle(radius=U_, color=ACCENT, fill_opacity=0.15, stroke_width=4)
        v1 = Arrow(ORIGIN, point(*VT[0], U_), buff=0, color=VERT, stroke_width=6)
        v2 = Arrow(ORIGIN, point(*VT[1], U_), buff=0, color=ORANGE, stroke_width=6)
        forme = VGroup(cercle, v1, v2)
        etape = encadre(texte("le cercle unité", 26)).to_corner(UL, buff=0.4)
        with self.dire("L'image à retenir : appliquons la matrice au cercle. Voici deux directions perpendiculaires bien choisies."):
            self.play(FadeIn(fond), Create(plan), FadeIn(etape), run_time=1)
            self.play(Create(cercle), GrowArrow(v1), GrowArrow(v2), run_time=1.5)
        for nom, matrice, phrase in [
            ("1. rotation : Vᵀ", VT, "Première rotation : les deux directions viennent sur les axes."),
            ("2. étirement : Σ", np.diag(S), "Puis un étirement : six virgule sept sur un axe, deux virgule deux sur l'autre."),
            ("3. rotation : U", UU, "Puis une seconde rotation. Le cercle est devenu une ellipse."),
        ]:
            nouvelle = encadre(texte(nom, 26, ORANGE if "Σ" in nom else VERT)).to_corner(UL, buff=0.4)
            with self.dire(phrase):
                self.play(Transform(etape, nouvelle), run_time=0.4)
                self.play(ApplyMatrix(matrice, forme), run_time=2.2)
        demi_axes = encadre(texte("demi-axes = valeurs singulières : σ₁ ≈ 6,71 et σ₂ ≈ 2,24", 24, ENCRE)).to_corner(DL, buff=0.4)
        with self.dire("Les longueurs des demi-axes de l'ellipse sont les valeurs singulières."):
            self.play(FadeIn(demi_axes), run_time=1)
        self.nettoyer()

        # 3. Le calcul, et la somme de couches
        calcul = VGroup(
            MathTex(r"A^TA = \begin{pmatrix} 25 & 20 \\ 20 & 25 \end{pmatrix}", color=ENCRE),
            MathTex(r"\text{valeurs propres } 45 \text{ et } 5 \;\Rightarrow\; \sigma_1 = \sqrt{45},\ \sigma_2 = \sqrt 5", color=ENCRE),
        ).arrange(DOWN, buff=0.4).shift(UP * 1.6)
        couches = MathTex(r"A = \sigma_1\,\vec u_1\vec v_1^T + \sigma_2\,\vec u_2\vec v_2^T + \cdots", color=ACCENT, font_size=52).shift(DOWN * 0.6)
        rang = texte("nombre de couches non nulles = le rang", 26, DISCRET).next_to(couches, DOWN, buff=0.5)
        with self.dire("Pour les calculer, on passe par A transposée A, qui est symétrique : ses valeurs propres sont les carrés des valeurs singulières."):
            self.play(Write(calcul[0]), run_time=1.2)
            self.play(Write(calcul[1]), run_time=1.5)
        with self.dire(
            "Enfin, la SVD écrit une matrice comme une somme de couches simples, de la plus importante à la moins importante. Dans des notes de films, ces couches révèlent des goûts cachés."
        ):
            self.play(Write(couches), run_time=2)
            self.play(FadeIn(rang), run_time=0.8)

        self.conclure(
            ["A = U Σ Vᵀ : rotation, étirement, rotation.",
             "Le cercle devient une ellipse de demi-axes σᵢ.",
             "σᵢ² = valeurs propres de AᵀA.",
             "A = somme de couches σᵢ uᵢ vᵢᵀ."],
            "À retenir : toute matrice est une rotation, un étirement et une rotation. Place au cours ! Bonne découverte.",
        )
