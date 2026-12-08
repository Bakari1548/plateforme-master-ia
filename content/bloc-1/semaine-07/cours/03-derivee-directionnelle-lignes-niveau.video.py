"""Vidéo d'introduction : dérivée directionnelle et lignes de niveau (bloc 1, semaine 7, cours 3)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403

U = 1.2
GRAD = np.array([2.0, 6.0])


def ellipse(c, b, unite, couleur=DISCRET, epaisseur=2):
    """Ligne de niveau x² + b y² = c."""
    return ParametricFunction(
        lambda t: point(np.sqrt(c) * np.cos(t), np.sqrt(c / b) * np.sin(t), unite),
        t_range=(0, 2 * np.pi), color=couleur, stroke_width=epaisseur)


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 7 · Cours 3", "Dérivée directionnelle\net lignes de niveau",
            "Ce cours répond à la question de la semaine : dans quelle direction une erreur diminue-t-elle le plus vite ?",
        )

        # 1. La pente dans toutes les directions
        niveaux = VGroup(*[ellipse(c, 3, U) for c in (1, 4, 8)]).shift(LEFT * 2.2)
        origine = point(1, 1, U) + LEFT * 2.2
        a = Dot(origine, color=ENCRE, radius=0.08)
        gradient = Arrow(origine, origine + point(*GRAD * 0.25, U), buff=0, color=ORANGE, stroke_width=6)
        nom_grad = MathTex(r"\nabla f = (2, 6)", color=ORANGE, font_size=34).next_to(gradient.get_end(), UP, buff=0.1)
        fonction = encadre(MathTex(r"f(x, y) = x^2 + 3y^2", color=ENCRE, font_size=38)).to_corner(UL, buff=0.35)
        with self.dire("Voici la fonction x carré plus trois y carré, vue d'en haut, avec son gradient au point un, un."):
            self.play(FadeIn(fonction), Create(niveaux), FadeIn(a), run_time=1.6)
            self.play(GrowArrow(gradient), FadeIn(nom_grad), run_time=1)
        angle = ValueTracker(0.0)
        direction = always_redraw(lambda: Arrow(
            origine, origine + 1.5 * np.array([np.cos(angle.get_value()), np.sin(angle.get_value()), 0]),
            buff=0, color=ACCENT, stroke_width=6))

        def lecture():
            u = np.array([np.cos(angle.get_value()), np.sin(angle.get_value())])
            pente = float(GRAD @ u)
            couleur = VERT if pente < -0.05 else (ROUGE if pente > 0.05 else DISCRET)
            return encadre(VGroup(
                MathTex(r"D_{\vec u} f = \nabla f \cdot \vec u", color=ACCENT, font_size=38),
                texte(f"pente : {pente:+.2f}".replace(".", ",").replace("+0,00", "0,00").replace("-0,00", "0,00"), 30, couleur),
            ).arrange(DOWN, buff=0.25)).move_to([4.2, 1.2, 0])

        panneau = always_redraw(lecture)
        with self.dire("On peut marcher dans n'importe quelle direction u. La pente dans cette direction est le produit scalaire du gradient et de u."):
            self.play(GrowArrow(direction), FadeIn(panneau), run_time=1)
            self.play(angle.animate.set_value(PI / 2), run_time=2.5)
        theta = np.arctan2(6, 2)
        maxi = encadre(texte("maximum : le long du gradient", 24, ROUGE)).move_to([4.2, -0.4, 0])
        mini = encadre(texte("minimum : à l'opposé", 24, VERT)).move_to([4.2, -1.3, 0])
        nul = encadre(texte("nul : perpendiculairement", 24, DISCRET)).move_to([4.2, -2.2, 0])
        with self.dire("La pente est la plus forte dans la direction du gradient : six virgule trente-deux."):
            self.play(angle.animate.set_value(theta), run_time=1.2)
            self.play(FadeIn(maxi), run_time=0.8)
        with self.dire("Elle est la plus négative dans la direction opposée. Pour descendre le plus vite, on marche à l'opposé du gradient."):
            self.play(angle.animate.set_value(theta + PI), run_time=1.6)
            self.play(FadeIn(mini), run_time=0.8)
        with self.dire("Et perpendiculairement au gradient, la pente est nulle : on avance à altitude constante."):
            self.play(angle.animate.set_value(theta + 3 * PI / 2), run_time=1.2)
            self.play(FadeIn(nul), run_time=0.8)
        for mob in (direction, panneau):
            mob.clear_updaters()
        self.nettoyer()

        # 2. Les lignes de niveau et le gradient perpendiculaire
        niveaux = VGroup(*[ellipse(c, 3, U) for c in (1, 2, 4, 6, 8)])
        fleches = VGroup()
        for t in np.linspace(0, 2 * np.pi, 12, endpoint=False):
            p = np.array([2 * np.cos(t), 2 / np.sqrt(3) * np.sin(t)])
            g = np.array([2 * p[0], 6 * p[1]]) * 0.12
            fleches.add(Arrow(point(*p, U), point(*(p + g), U), buff=0, color=ORANGE, stroke_width=5,
                              max_tip_length_to_length_ratio=0.3))
        carte_txt = encadre(texte("comme une carte de randonnée :\nchaque ligne relie les points\nde même altitude", 24, ENCRE)).to_corner(UL, buff=0.35)
        with self.dire("Les lignes de niveau relient les points de même altitude, comme sur une carte de randonnée. Des lignes serrées signalent un terrain raide."):
            self.play(LaggedStart(*[Create(n) for n in niveaux], lag_ratio=0.2), FadeIn(carte_txt), run_time=2.5)
        perp = encadre(texte("le gradient coupe les lignes à angle droit", 24, ORANGE)).to_corner(DR, buff=0.35)
        with self.dire("Le gradient est toujours perpendiculaire aux lignes de niveau, et pointe vers les valeurs croissantes."):
            self.play(LaggedStart(*[GrowArrow(f) for f in fleches], lag_ratio=0.08), run_time=2)
            self.play(FadeIn(perp), run_time=0.8)
        self.nettoyer()

        # 3. Le zigzag dans une vallée étroite
        u2 = 0.95
        niveaux = VGroup(*[ellipse(c, 10, u2) for c in (1, 4, 9, 16, 25)]).shift(RIGHT * 1.5 + DOWN * 0.4)
        p, chemin = np.array([-5.0, 1.5]), [np.array([-5.0, 1.5])]
        for _ in range(20):
            p = p - 0.09 * np.array([2 * p[0], 20 * p[1]])
            chemin.append(p.copy())
        decalage = RIGHT * 1.5 + DOWN * 0.4
        trajet = VMobject(color=ACCENT, stroke_width=4).set_points_as_corners([point(*q, u2) + decalage for q in chemin])
        billes = VGroup(*[Dot(point(*q, u2) + decalage, color=ACCENT, radius=0.05) for q in chemin])
        vallee = encadre(MathTex(r"f = x^2 + 10\,y^2", color=ENCRE, font_size=38)).to_corner(UL, buff=0.35)
        with self.dire("Enfin, pourquoi l'entraînement est-il parfois lent ? Voici une vallée étroite, dix fois plus raide dans une direction que dans l'autre."):
            self.play(FadeIn(vallee), Create(niveaux), run_time=1.6)
        with self.dire("Le gradient pointe surtout vers la paroi d'en face. La descente zigzague d'une paroi à l'autre, en avançant lentement vers le fond."):
            self.play(Create(trajet), FadeIn(billes, lag_ratio=0.1), run_time=4, rate_func=linear)
        echelle = encadre(texte("d'où l'intérêt de mettre les données à la même échelle", 24, VERT)).to_edge(DOWN, buff=0.35)
        with self.dire("C'est une des raisons pour lesquelles on met les données à la même échelle avant d'entraîner un modèle."):
            self.play(FadeIn(echelle), run_time=1)

        self.conclure(
            ["Pente dans la direction u : ∇f · u.",
             "Plus forte montée : le gradient. Plus forte descente : −∇f.",
             "Le gradient est perpendiculaire aux lignes de niveau.",
             "Dans une vallée étroite, la descente zigzague."],
            "À retenir : pour faire baisser une fonction le plus vite possible, on avance à l'opposé de son gradient. Place au cours ! Bonne découverte.",
        )
