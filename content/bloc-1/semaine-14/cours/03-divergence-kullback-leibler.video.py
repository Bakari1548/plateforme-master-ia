"""Vidéo d'introduction : la divergence de Kullback-Leibler (bloc 1, semaine 14, cours 3)."""

import sys
from pathlib import Path

from scipy.stats import norm

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 14 · Cours 3", "La divergence de\nKullback-Leibler",
            "Comment mesurer l'écart entre deux lois de probabilité ? Avec la divergence de Kullback-Leibler, présente partout en intelligence artificielle.",
        )

        # 1. Le coût en trop
        barres = VGroup(
            Rectangle(width=1.75 * 3, height=0.7, stroke_width=0, fill_color=VERT, fill_opacity=0.85),
            Rectangle(width=0.25 * 3, height=0.7, stroke_width=0, fill_color=ORANGE, fill_opacity=0.9),
        ).arrange(RIGHT, buff=0).shift(UP * 1.2)
        noms = VGroup(
            texte("H(p) = 1,75", 24, VERT).next_to(barres[0], DOWN, buff=0.2),
            texte("KL = 0,25", 24, ORANGE).next_to(barres[1], UP, buff=0.2),
        )
        accolade = Brace(barres, UP, color=ENCRE).shift(UP * 0.55)
        total = texte("H(p, q) = 2 bits", 24, ENCRE).next_to(accolade, UP, buff=0.1)
        formule = MathTex(r"D_{\mathrm{KL}}(p \,\|\, q) = H(p, q) - H(p) = \sum_x p(x)\log\frac{p(x)}{q(x)}", color=ENCRE, font_size=40).shift(DOWN * 1.4)
        with self.dire("Coder la météo avec un mauvais modèle coûtait deux bits au lieu d'un virgule soixante-quinze. Les zéro virgule vingt-cinq bit en trop sont la divergence de Kullback-Leibler."):
            self.play(GrowFromEdge(barres[0], LEFT), FadeIn(noms[0]), run_time=1)
            self.play(GrowFromEdge(barres[1], LEFT), FadeIn(noms[1]), GrowFromCenter(accolade), FadeIn(total), run_time=1.2)
        with self.dire("C'est l'entropie croisée moins l'entropie. Elle est toujours positive, et nulle seulement quand le modèle coïncide avec la réalité."):
            self.play(Write(formule), run_time=1.6)
        self.nettoyer()

        # 2. Le lien avec l'entraînement
        chaine = VGroup(
            encadre(texte("maximiser la\nvraisemblance", 24, ENCRE)),
            encadre(texte("minimiser\nl'entropie croisée", 24, ENCRE)),
            encadre(texte("minimiser\nla divergence KL", 24, ACCENT)),
        ).arrange(RIGHT, buff=0.7)
        egal = VGroup(*[MathTex("=", color=DISCRET, font_size=48).move_to((chaine[i].get_right() + chaine[i + 1].get_left()) / 2) for i in range(2)])
        with self.dire("Comme l'entropie des données ne dépend pas du modèle, minimiser l'entropie croisée revient à minimiser la divergence. Trois façons de décrire le même entraînement."):
            self.play(LaggedStart(*[FadeIn(c) for c in chaine], lag_ratio=0.4), FadeIn(egal), run_time=2)
        self.nettoyer()

        # 3. Les deux sens
        rep = axes((-6, 6, 2), (0, 0.6, 0.2), 10, 3.6).shift(DOWN * 0.8)
        rep.y_axis.set_opacity(0)
        p = rep.plot(lambda x: 0.5 * norm.pdf(x, -2.5, 0.8) + 0.5 * norm.pdf(x, 2.5, 0.8), x_range=[-6, 6], color=DISCRET, stroke_width=4)
        direct = rep.plot(lambda x: norm.pdf(x, 0, 2.62), x_range=[-6, 6], color=ACCENT, stroke_width=4)
        inverse = DashedVMobject(rep.plot(lambda x: norm.pdf(x, 2.49, 0.81), x_range=[-6, 6], color=ORANGE, stroke_width=4), num_dashes=60)
        asym = texte("pas symétrique : ce n'est pas une distance", 26, ROUGE).to_edge(UP, buff=0.4)
        legendes = VGroup(texte("D(p ‖ q) : couvre les deux bosses", 22, ACCENT), texte("D(q ‖ p) : choisit une bosse", 22, ORANGE)).arrange(DOWN, aligned_edge=LEFT).next_to(asym, DOWN, buff=0.3)
        with self.dire("Attention : la divergence n'est pas symétrique. Ajustons une seule cloche à une loi à deux bosses."):
            self.play(FadeIn(asym), Create(rep), Create(p), run_time=1.5)
        with self.dire("Dans un sens, la cloche s'étale pour couvrir les deux bosses. Dans l'autre, elle se loge dans une seule."):
            self.play(Create(direct), FadeIn(legendes[0]), run_time=1.3)
            self.play(Create(inverse), FadeIn(legendes[1]), run_time=1.3)

        self.conclure(
            ["KL = H(p, q) − H(p) ≥ 0.",
             "Nulle seulement si q = p.",
             "Non symétrique : pas une distance.",
             "Entraîner = minimiser KL(p ‖ modèle)."],
            "À retenir : la divergence de Kullback-Leibler mesure le coût d'un modèle imparfait. Place au cours ! Bonne découverte.",
        )
