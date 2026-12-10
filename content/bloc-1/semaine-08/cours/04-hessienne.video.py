"""Vidéo d'introduction : la hessienne (bloc 1, semaine 8, cours 4)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


def ellipse(c, a, b, unite, couleur=DISCRET):
    """Ligne de niveau a x² + b y² = c."""
    return ParametricFunction(lambda t: point(np.sqrt(c / a) * np.cos(t), np.sqrt(c / b) * np.sin(t), unite),
                              t_range=(0, 2 * np.pi), color=couleur, stroke_width=2)


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 8 · Cours 4", "La hessienne",
            "Le gradient dit dans quelle direction descendre. La hessienne dit comment le terrain se courbe.",
        )

        # 1. La matrice des dérivées secondes
        H = MathTex(r"H = \begin{pmatrix} \dfrac{\partial^2 f}{\partial x^2} & \dfrac{\partial^2 f}{\partial x \partial y} \\[1.2em] \dfrac{\partial^2 f}{\partial y \partial x} & \dfrac{\partial^2 f}{\partial y^2} \end{pmatrix}",
                    color=ENCRE, font_size=44).shift(LEFT * 2.6 + UP * 0.6)
        proprietes = VGroup(texte("symétrique", 28, VERT), texte("la jacobienne du gradient", 28, ORANGE)).arrange(DOWN, aligned_edge=LEFT, buff=0.35).next_to(H, RIGHT, buff=0.9)
        exemple = encadre(MathTex(r"f = x^3 + 2xy^2 \quad\Rightarrow\quad H(1, 2) = \begin{pmatrix} 6 & 8 \\ 8 & 4 \end{pmatrix}", color=ACCENT, font_size=38)).to_edge(DOWN, buff=0.6)
        with self.dire("La hessienne est la matrice de toutes les dérivées secondes. Elle est symétrique, et c'est la jacobienne du gradient."):
            self.play(Write(H), run_time=2)
            self.play(FadeIn(proprietes), run_time=1)
        taylor = MathTex(r"f(\vec a + \vec h) \approx f(\vec a) + \nabla f \cdot \vec h + \tfrac{1}{2}\,\vec h^T H \vec h", color=ENCRE, font_size=40).to_edge(UP, buff=0.4)
        with self.dire("Elle complète le développement de Taylor : après le plan tangent, un terme de courbure."):
            self.play(FadeIn(exemple), run_time=1)
            self.play(Write(taylor), run_time=1.6)
        self.nettoyer()

        # 2. Les valeurs propres sont des courbures
        u = 1.3
        niveaux = VGroup(*[ellipse(c, 1, 6, u) for c in (1, 3, 6)]).shift(LEFT * 3.4 + DOWN * 0.3)
        o = LEFT * 3.4 + DOWN * 0.3
        raide = Arrow(o, o + point(0, 0.9, u), buff=0, color=ORANGE, stroke_width=6)
        plat = Arrow(o, o + point(2.2, 0, u), buff=0, color=VERT, stroke_width=6)
        n_raide = texte("grande valeur propre :\nça se courbe fort", 24, ORANGE).next_to(raide, UP, buff=0.15)
        n_plat = texte("petite valeur propre :\npresque plat", 24, VERT).next_to(niveaux, DOWN, buff=0.3)
        classement = encadre(VGroup(
            texte("en un point critique :", 26, ENCRE),
            texte("toutes positives → minimum", 24, VERT),
            texte("toutes négatives → maximum", 24, ROUGE),
            texte("signes mélangés → col", 24, ORANGE),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.2)).move_to([3.9, 0, 0])
        with self.dire("Ses valeurs propres mesurent la courbure dans chaque direction propre. Une grande valeur propre, c'est un ravin ; une petite, un terrain presque plat."):
            self.play(Create(niveaux), run_time=1.4)
            self.play(GrowArrow(raide), FadeIn(n_raide), GrowArrow(plat), FadeIn(n_plat), run_time=1.6)
        with self.dire("En un point critique, leurs signes disent tout : minimum, maximum ou col. Pour deux, cent, ou un million de variables."):
            self.play(FadeIn(classement), run_time=1.2)
        self.nettoyer()

        # 3. La hessienne règle la descente
        regles = VGroup(
            encadre(VGroup(texte("pas maximal", 26, ORANGE), MathTex(r"\eta < \frac{2}{\lambda_{\max}}", color=ENCRE, font_size=48)).arrange(DOWN, buff=0.25)),
            encadre(VGroup(texte("conditionnement", 26, VERT), MathTex(r"\kappa = \frac{\lambda_{\max}}{\lambda_{\min}}", color=ENCRE, font_size=48)).arrange(DOWN, buff=0.25)),
        ).arrange(RIGHT, buff=1.2).shift(UP * 1.3)
        with self.dire("La hessienne règle aussi la descente de gradient. La direction la plus courbée impose le pas maximal. Et le rapport des courbures dit à quel point la vallée est étroite."):
            self.play(FadeIn(regles[0]), run_time=1)
            self.play(FadeIn(regles[1]), run_time=1)
        comparaison = tableau([["salaires", "κ", "pas de descente"], ["données brutes", "≈ 56", "395"], ["données centrées", "1,25", "7"]],
                              taille=26, largeur=3.5, hauteur=0.65).shift(DOWN * 1.6)
        for j in range(3):
            comparaison[2][j][1].set_color(VERT)
        with self.dire("Exemple : en centrant les données des salaires, la vallée devient presque ronde. Il faut sept pas au lieu de près de quatre cents."):
            self.play(FadeIn(comparaison), run_time=1.5)
        self.nettoyer()

        # 4. Newton contre la descente de gradient
        u2 = 0.95
        decalage = RIGHT * 1.2 + DOWN * 0.3
        niveaux = VGroup(*[ellipse(c, 1, 10, u2) for c in (1, 4, 9, 16, 25)]).shift(decalage)
        p, chemin = np.array([-5.0, 1.5]), [np.array([-5.0, 1.5])]
        for _ in range(20):
            p = p - 0.09 * np.array([2 * p[0], 20 * p[1]])
            chemin.append(p.copy())
        trajet = VMobject(color=ACCENT, stroke_width=3).set_points_as_corners([point(*q, u2) + decalage for q in chemin])
        newton = Arrow(point(-5, 1.5, u2) + decalage, decalage, buff=0, color=ORANGE, stroke_width=6)
        leg = VGroup(texte("descente de gradient : 20 pas", 24, ACCENT), texte("Newton : 1 pas", 24, ORANGE)).arrange(DOWN, aligned_edge=LEFT).to_corner(UL, buff=0.4)
        formule = MathTex(r"\vec x \leftarrow \vec x - H^{-1}\nabla f", color=ORANGE, font_size=40).to_corner(UR, buff=0.4)
        with self.dire("La méthode de Newton utilise la courbure pour sauter directement au fond. Sur cette vallée étroite, la descente de gradient zigzague pendant vingt pas."):
            self.play(Create(niveaux), FadeIn(leg[0]), run_time=1.2)
            self.play(Create(trajet), run_time=2.5, rate_func=linear)
        with self.dire("Newton, lui, arrive au minimum en un seul saut."):
            self.play(GrowArrow(newton), FadeIn(leg[1]), FadeIn(formule), run_time=1.2)
        cout = encadre(texte("1 million de paramètres → H a 10¹² coefficients", 24, ROUGE)).to_edge(DOWN, buff=0.3)
        with self.dire("Mais pour un réseau d'un million de paramètres, la hessienne aurait mille milliards de coefficients. C'est pourquoi on s'en passe."):
            self.play(FadeIn(cout), run_time=1)

        self.conclure(
            ["H : les dérivées secondes, symétrique.",
             "Valeurs propres = courbures : elles classent les points critiques.",
             "η < 2/λmax ; κ = λmax/λmin mesure la difficulté.",
             "Newton : x ← x − H⁻¹∇f, trop coûteux pour un grand réseau."],
            "À retenir : la hessienne explique la vitesse et la stabilité de la descente de gradient. Place au cours ! Bonne découverte.",
        )
