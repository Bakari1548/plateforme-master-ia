"""Vidéo d'introduction : dérivées et développement de Taylor (bloc 1, semaine 7, cours 1)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 7 · Cours 1", "Dérivées et\ndéveloppement de Taylor",
            "Bienvenue dans la semaine sept. Son objectif : savoir dans quelle direction une erreur diminue. On commence par la dérivée, avec deux outils nouveaux.",
        )

        # 1. La règle de la chaîne
        x_bloc = carte(MathTex("x", color=ENCRE, font_size=48), DISCRET)
        g_bloc = carte(MathTex(r"u = 3x + 1", color=ENCRE, font_size=44), VERT)
        f_bloc = carte(MathTex(r"u^2", color=ENCRE, font_size=48), ORANGE)
        chaine = VGroup(x_bloc, g_bloc, f_bloc).arrange(RIGHT, buff=1.2).shift(UP * 1.4)
        fleches = VGroup(fleche(x_bloc.get_right(), g_bloc.get_left(), DISCRET),
                         fleche(g_bloc.get_right(), f_bloc.get_left(), DISCRET))
        regle = MathTex(r"\big(f(g(x))\big)' = f'(g(x)) \times g'(x)", color=ACCENT, font_size=50).shift(DOWN * 0.4)
        exemple = MathTex(r"\big((3x+1)^2\big)' = ", r"2(3x+1)", r"\times", r"3", color=ENCRE, font_size=46).shift(DOWN * 1.8)
        exemple[1].set_color(ORANGE)
        exemple[3].set_color(VERT)
        with self.dire("Beaucoup de fonctions sont des compositions : on calcule d'abord trois x plus un, puis on met le résultat au carré."):
            self.play(LaggedStart(FadeIn(x_bloc), GrowArrow(fleches[0]), FadeIn(g_bloc), GrowArrow(fleches[1]), FadeIn(f_bloc),
                                  lag_ratio=0.3), run_time=2.5)
        with self.dire("Pour dériver, on dérive l'extérieur en gardant l'intérieur, puis on multiplie par la dérivée de l'intérieur. C'est la règle de la chaîne."):
            self.play(Write(regle), run_time=2)
            self.play(Write(exemple), run_time=2)
        sigmoide = encadre(MathTex(r"\sigma' = \sigma(1 - \sigma)", color=ENCRE, font_size=40)).to_corner(DR, buff=0.4)
        with self.dire("Elle donne par exemple la dérivée de la sigmoïde, et elle est le cœur de l'algorithme qui entraîne les réseaux de neurones."):
            self.play(FadeIn(sigmoide), run_time=1)
        self.nettoyer()

        # 2. Taylor : droite, parabole, cubique
        repere = axes((-2, 2, 1), (-1, 7, 1), 7, 5.2).shift(LEFT * 2 + DOWN * 0.3)
        courbe = repere.plot(np.exp, x_range=(-2, 1.95), color=ENCRE, stroke_width=5)
        nom = MathTex("e^x", color=ENCRE, font_size=40).next_to(repere.c2p(1.9, 6.7), LEFT, buff=0.15)
        depart = Dot(repere.c2p(0, 1), color=ENCRE, radius=0.08)

        def approx(n):
            return lambda x: sum(x**k / np.prod(range(1, k + 1)) for k in range(n + 1))

        def bornes(n):
            xs = np.linspace(-2, 2, 400)
            ok = xs[(approx(n)(xs) <= 7) & (approx(n)(xs) >= -1)]
            return (ok.min(), ok.max())

        couleurs = [ORANGE, VERT, ACCENT]
        traces = VGroup(*[repere.plot(approx(n), x_range=bornes(n), color=couleurs[n - 1], stroke_width=4) for n in (1, 2, 3)])
        formules = VGroup(
            MathTex(r"1 + x", color=ORANGE, font_size=38),
            MathTex(r"+ \frac{x^2}{2}", color=VERT, font_size=38),
            MathTex(r"+ \frac{x^3}{6}", color=ACCENT, font_size=38),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.35).move_to([4.4, 1.4, 0])
        with self.dire("Près d'un point, une courbe ressemble beaucoup à sa tangente. Voici l'exponentielle, et sa tangente au point zéro."):
            self.play(Create(repere), Create(courbe), FadeIn(nom), FadeIn(depart), run_time=2)
            self.play(Create(traces[0]), FadeIn(formules[0]), run_time=1.5)
        with self.dire("On ajoute un terme avec la dérivée seconde, qui mesure la courbure : on obtient une parabole, plus proche de la courbe."):
            self.play(Create(traces[1]), FadeIn(formules[1]), run_time=2)
        with self.dire("Puis un terme d'ordre trois. C'est le développement de Taylor : plus on ajoute de termes, plus l'approximation colle à la courbe."):
            self.play(Create(traces[2]), FadeIn(formules[2]), run_time=2)
        self.nettoyer()

        # 3. Un petit pas dans le sens opposé à la pente
        repere = axes((0, 6, 1), (0, 9, 1), 7, 5).shift(LEFT * 2 + DOWN * 0.4)
        parabole = repere.plot(lambda x: (x - 3) ** 2, x_range=(0, 6), color=ENCRE, stroke_width=4)
        nom = MathTex(r"f(x) = (x - 3)^2", color=ENCRE, font_size=36).to_corner(UL, buff=0.4)
        bille = Dot(repere.c2p(1, 4), color=ACCENT, radius=0.13)
        tangente = repere.plot(lambda x: 4 - 4 * (x - 1), x_range=(0.2, 1.8), color=ORANGE, stroke_width=4)
        pente = texte("pente : −4", 24, ORANGE).next_to(repere.c2p(0.3, 7.5), RIGHT, buff=0.1)
        with self.dire("Pourquoi est-ce si utile ? Un algorithme d'apprentissage ne voit pas toute la courbe. Il ne connaît que la valeur et la pente là où il se trouve."):
            self.play(Create(repere), Create(parabole), FadeIn(nom), FadeIn(bille), run_time=1.6)
            self.play(Create(tangente), FadeIn(pente), run_time=1)
        regle = encadre(MathTex(r"f(x - \eta f'(x)) \approx f(x) - \eta\, f'(x)^2", color=ACCENT, font_size=38)).move_to([3.7, 2.3, 0])
        bilan = encadre(texte("pas 0,1 : f passe de 4 à 2,56", 24, VERT)).move_to([3.7, 0.9, 0])
        with self.dire("Taylor montre qu'un petit pas dans le sens opposé à la pente fait forcément baisser la fonction. C'est la justification de la descente de gradient."):
            self.play(FadeIn(regle), run_time=1)
            self.play(bille.animate.move_to(repere.c2p(1.4, 2.56)), FadeOut(tangente), FadeOut(pente), run_time=1.5)
            self.play(FadeIn(bilan), run_time=0.8)
        trop = encadre(texte("pas 1,1 : f remonte à 5,76", 24, ROUGE)).move_to([3.7, -0.5, 0])
        with self.dire("Mais un pas trop grand saute par-dessus le fond, et l'erreur remonte."):
            self.play(bille.animate.move_to(repere.c2p(1, 4)), run_time=0.6)
            self.play(bille.animate.move_to(repere.c2p(5.4, 5.76)).set_color(ROUGE), run_time=1.2)
            self.play(FadeIn(trop), run_time=0.8)

        self.conclure(
            ["Règle de la chaîne : dériver l'extérieur, × dérivée de l'intérieur.",
             "Ordre 1 : f(a + h) ≈ f(a) + f′(a) h, la tangente.",
             "Taylor ajoute la courbure, puis les ordres suivants.",
             "Un petit pas contre la pente fait baisser f."],
            "À retenir : près d'un point, la valeur et les dérivées suffisent à prévoir la fonction. Place au cours ! Bonne découverte.",
        )
