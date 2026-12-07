"""Vidéo d'introduction : dériver une fonction (bloc 0, semaine 1, cours 3)."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 0 · Semaine 1 · Cours 3", "Dériver une fonction",
            "Bienvenue dans ce rappel sur la dérivée, l'outil le plus utilisé pour entraîner un modèle d'IA.",
        )

        # 1. Une dérivée est une pente
        repere = axes((-3, 3, 1), (-1, 9, 2), 8, 5.2).shift(LEFT * 1.6 + DOWN * 0.3)
        courbe = repere.plot(lambda x: x**2, x_range=(-2.9, 2.9), color=ACCENT, stroke_width=4)
        nom = MathTex("y = x^2", color=ACCENT).next_to(repere.c2p(2.4, 6.5), LEFT)
        x = ValueTracker(-2)

        def tangente():
            a = x.get_value()
            pente = 2 * a
            couleur = VERT if pente > 0.05 else ROUGE if pente < -0.05 else ORANGE
            return repere.plot(lambda t: a**2 + pente * (t - a), x_range=(a - 1.1, a + 1.1), color=couleur,
                               stroke_width=4)

        trait = always_redraw(tangente)
        point_courbe = always_redraw(lambda: Dot(repere.c2p(x.get_value(), x.get_value() ** 2), color=ENCRE))
        etiquette = texte("pente", 26, DISCRET)
        valeur = DecimalNumber(-4, num_decimal_places=1, color=ENCRE, font_size=48, include_sign=True)
        valeur.add_updater(lambda v: v.set_value(2 * x.get_value()))
        lecture = VGroup(etiquette, valeur).arrange(DOWN, buff=0.15).move_to([4.9, 1.6, 0])

        with self.dire(
            "Une dérivée mesure une pente. Imaginez que vous marchez le long de cette courbe : "
            "à chaque endroit, la pente dit si le chemin monte ou descend, et à quelle vitesse."
        ):
            self.play(Create(repere), Create(courbe), FadeIn(nom), run_time=2)
            self.play(Create(trait), FadeIn(point_courbe), FadeIn(lecture), run_time=1)
        with self.dire("Ici, la pente est négative : ça descend. Puis elle s'adoucit…"):
            self.play(x.animate.set_value(-0.8), run_time=3, rate_func=linear)
        with self.dire("jusqu'à zéro, au fond du creux : un endroit plat. Ensuite, elle devient positive : ça monte."):
            self.play(x.animate.set_value(0), run_time=1.8, rate_func=linear)
            self.wait(0.6)
            self.play(x.animate.set_value(1.8), run_time=2.5, rate_func=linear)
        with self.dire("Retenez cette image : une pente nulle signale un minimum, ou un maximum."):
            self.play(x.animate.set_value(0), run_time=1.5)
            self.play(Indicate(point_courbe, color=ORANGE, scale_factor=2), run_time=1)
        valeur.clear_updaters()
        self.nettoyer()

        # 2. Pourquoi l'IA en a besoin : descendre vers l'erreur minimale
        repere = axes((-3, 3, 1), (-1, 9, 2), 8, 5.2).shift(DOWN * 0.3)
        courbe = repere.plot(lambda x: x**2, x_range=(-2.9, 2.9), color=ACCENT, stroke_width=4)
        titre_erreur = texte("erreur du modèle", 26, DISCRET).next_to(repere, UP, buff=0.1).align_to(repere, LEFT)
        bille = Dot(repere.c2p(2.6, 2.6**2), radius=0.14, color=ORANGE)
        with self.dire(
            "C'est exactement ce dont l'IA a besoin. Un modèle commet une erreur, et on veut la rendre la plus petite possible : "
            "on cherche le fond du creux. La dérivée indique dans quel sens descendre."
        ):
            self.play(Create(repere), Create(courbe), FadeIn(titre_erreur), FadeIn(bille), run_time=1.5)
            position = 2.6
            for _ in range(6):
                position -= 0.35 * 2 * position
                self.play(bille.animate.move_to(repere.c2p(position, position**2)), run_time=0.7)
        self.nettoyer()

        # 3. Le calcul : tableau des dérivées et règle du produit
        regles = VGroup(
            MathTex(r"(x^n)' = n\,x^{n-1}"),
            MathTex(r"(e^x)' = e^x"),
            MathTex(r"(\ln x)' = \frac{1}{x}"),
            MathTex(r"(\sin x)' = \cos x"),
        ).set_color(ENCRE).arrange(DOWN, aligned_edge=LEFT, buff=0.35).shift(LEFT * 3.2)
        produit = VGroup(
            texte("règle du produit", 26, ACCENT),
            MathTex(r"(u\,v)' = u'\,v + u\,v'", color=ENCRE, font_size=52),
        ).arrange(DOWN, buff=0.3).shift(RIGHT * 2.8)
        with self.dire(
            "Côté calcul, le cours vous redonne le tableau des dérivées usuelles : puissances, exponentielle, logarithme, sinus."
        ):
            self.play(LaggedStart(*[Write(r) for r in regles], lag_ratio=0.3), run_time=3)
        with self.dire("Puis la règle du produit, appliquée pas à pas, et vérifiée en Python."):
            self.play(FadeIn(produit, shift=UP * 0.2), run_time=1.5)

        self.conclure(
            ["Une dérivée est une pente.",
             "Pente nulle : minimum ou maximum.",
             "L'IA descend la pente de son erreur."],
            "À retenir : une dérivée est une pente, et un modèle apprend en descendant la pente de son erreur. "
            "Place au cours, en commençant par les questions de rappel. Bonne découverte !",
        )
