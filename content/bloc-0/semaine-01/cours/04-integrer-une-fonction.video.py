"""Vidéo d'introduction : intégrer une fonction (bloc 0, semaine 1, cours 4)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 0 · Semaine 1 · Cours 4", "Intégrer une fonction",
            "Ce cours est un rappel sur l'intégrale. Si la dérivée mesure une pente, l'intégrale, elle, mesure une aire.",
        )

        # 1. Une aire sous une courbe, approchée par des rectangles
        repere = axes((0, 2.5, 0.5), (0, 5, 1), 7, 5).shift(LEFT * 2 + DOWN * 0.2)
        courbe = repere.plot(lambda x: x**2, x_range=(0, 2.25), color=ACCENT, stroke_width=4)
        nom = MathTex("y = x^2", color=ACCENT).next_to(repere.c2p(2.25, 5), LEFT)
        aire = repere.get_area(courbe, x_range=(0, 2), color=ACCENT, opacity=0.55)
        with self.dire("Prenez la courbe y égale x au carré, entre zéro et deux. L'intégrale, c'est l'aire de cette surface."):
            self.play(Create(repere), Create(courbe), FadeIn(nom), run_time=2)
            self.play(FadeIn(aire), run_time=1.2)

        def rectangles(n):
            return repere.get_riemann_rectangles(courbe, x_range=(0, 2), dx=2 / n, input_sample_type="right",
                                                 color=[ACCENT, VERT], fill_opacity=0.6, stroke_width=1,
                                                 stroke_color=FOND)

        somme = VGroup(texte("8 rectangles", 28, ENCRE), texte("aire ≈ 3,19", 28, ORANGE))
        somme.arrange(DOWN, aligned_edge=LEFT, buff=0.2).move_to([4.4, 1.5, 0])
        rects = rectangles(8)
        with self.dire("Pour l'estimer, on la découpe en fines bandes rectangulaires, et on additionne leurs aires."):
            self.play(FadeOut(aire), Create(rects), FadeIn(somme), run_time=2)
        # sommes à droite : 8 → 3,19 ; 32 → 2,79 ; 128 → 2,70
        with self.dire("Plus les bandes sont fines, plus le résultat est précis. On s'approche de huit tiers, environ deux virgule soixante-sept."):
            for n, valeur in [(32, "2,79"), (128, "2,70")]:
                nouveau = VGroup(texte(f"{n} rectangles", 28, ENCRE), texte(f"aire ≈ {valeur}", 28, ORANGE))
                nouveau.arrange(DOWN, aligned_edge=LEFT, buff=0.2).move_to(somme)
                self.play(Transform(rects, rectangles(n)), Transform(somme, nouveau), run_time=1.6)
            exact = MathTex(r"\text{aire} = \tfrac{8}{3} \approx 2{,}67", color=VERT).next_to(somme, DOWN, buff=0.5)
            self.play(Write(exact), run_time=1)
        self.nettoyer()

        # 2. La méthode rapide : une primitive
        etapes = VGroup(
            MathTex(r"F(x) = \frac{x^3}{3}", r"\quad \text{car } F'(x) = x^2"),
            MathTex(r"\int_0^2 x^2\,dx = F(2) - F(0)"),
            MathTex(r"= \frac{8}{3} - 0 = \frac{8}{3}"),
        ).set_color(ENCRE).arrange(DOWN, aligned_edge=LEFT, buff=0.45)
        etapes[0][1].set_color(DISCRET)
        etapes[2].set_color(VERT)
        primitive = texte("une primitive", 28, ACCENT).next_to(etapes, UP, buff=0.6).align_to(etapes, LEFT)
        with self.dire(
            "Heureusement, pas besoin de compter des rectangles à chaque fois. On cherche une primitive : "
            "une fonction dont la dérivée est la fonction de départ."
        ):
            self.play(FadeIn(primitive), Write(etapes[0]), run_time=2)
        with self.dire("On la calcule aux deux bornes, et on fait la différence. Dérivée et intégrale sont les deux faces d'une même idée."):
            self.play(Write(etapes[1]), run_time=1.5)
            self.play(Write(etapes[2]), run_time=1.2)
        self.nettoyer()

        # 3. En IA : une probabilité est une aire
        repere = axes((-3, 3, 1), (0, 0.5, 0.1), 9, 4).shift(DOWN * 0.6)
        densite = repere.plot(lambda x: np.exp(-x**2 / 2) / np.sqrt(2 * np.pi), x_range=(-3, 3), color=ORANGE,
                              stroke_width=4)
        zone = repere.get_area(densite, x_range=(-1, 1), color=ORANGE, opacity=0.4)
        legende = texte("probabilité d'être entre −1 et 1 ≈ 68 %", 28, ORANGE).next_to(repere, UP, buff=0.4)
        with self.dire(
            "Pourquoi en a-t-on besoin en IA ? Pour les probabilités. Une grandeur continue, comme une taille, "
            "se décrit par une courbe de densité."
        ):
            self.play(Create(repere), Create(densite), run_time=2)
        with self.dire("Et la probabilité de tomber dans un intervalle, c'est l'aire sous cette courbe."):
            self.play(FadeIn(zone), FadeIn(legende), run_time=1.5)

        self.conclure(
            ["L'intégrale mesure une aire.",
             "On la calcule avec une primitive : F(b) − F(a).",
             "En probabilités : une aire sous une densité."],
            "À retenir : l'intégrale est une aire, et une probabilité continue est une aire sous une courbe. "
            "Place au cours, et à ses questions de rappel. Bonne découverte !",
        )
