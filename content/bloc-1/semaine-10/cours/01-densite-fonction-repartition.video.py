"""Vidéo d'introduction : densité et fonction de répartition (bloc 1, semaine 10, cours 1)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


def histogramme(repere, valeurs, nb, couleur=ACCENT):
    hauteurs, bords = np.histogram(valeurs, bins=nb, range=(0, 1), density=True)
    groupe = VGroup()
    for h, a, b in zip(hauteurs, bords[:-1], bords[1:]):
        bas_g, haut_d = repere.c2p(a, 0), repere.c2p(b, h)
        groupe.add(Rectangle(width=haut_d[0] - bas_g[0], height=max(haut_d[1] - bas_g[1], 0.01), color=couleur,
                             fill_opacity=0.45, stroke_width=1).move_to(bas_g, aligned_edge=DL))
    return groupe


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 10 · Cours 1", "Densité et\nfonction de répartition",
            "Bienvenue dans la semaine dix. Son objectif : modéliser des données réelles, et comprendre pourquoi la loi normale est partout.",
        )

        # 1. P(X = 0,5) = 0
        question = texte("un nombre au hasard entre 0 et 1 : P(X = 0,5) ?", 30, ENCRE).shift(UP * 1.6)
        reponse = MathTex(r"P(X = 0{,}5) = 0", color=ROUGE, font_size=52)
        intervalle = MathTex(r"P(0{,}4 \leq X \leq 0{,}6) = 0{,}2", color=VERT, font_size=46).shift(DOWN * 1.5)
        with self.dire("Si l'on tire un nombre au hasard entre zéro et un, quelle est la probabilité de tomber exactement sur zéro virgule cinq ? Il y a une infinité de valeurs possibles : la réponse est zéro."):
            self.play(FadeIn(question), run_time=1)
            self.play(Write(reponse), run_time=1.2)
        with self.dire("Pour une variable continue, ce qui a du sens, ce sont les probabilités d'intervalles."):
            self.play(Write(intervalle), run_time=1.2)
        self.nettoyer()

        # 2. De l'histogramme à la densité
        rng = np.random.default_rng(0)
        valeurs = np.sqrt(rng.random(100_000))
        rep = axes((0, 1, 0.25), (0, 2.2, 0.5), 7.5, 4.6).shift(LEFT * 1.6 + DOWN * 0.4)
        h5 = histogramme(rep, valeurs, 5)
        titre_h = texte("histogramme normalisé de 100 000 valeurs", 26, ENCRE).to_edge(UP, buff=0.4)
        with self.dire("Faisons un histogramme de cent mille valeurs, normalisé pour que l'aire de chaque barre soit la proportion de valeurs dedans."):
            self.play(FadeIn(titre_h), Create(rep), run_time=1)
            self.play(LaggedStart(*[GrowFromEdge(b, DOWN) for b in h5], lag_ratio=0.1), run_time=1.5)
        h40 = histogramme(rep, valeurs, 40)
        courbe = rep.plot(lambda x: 2 * x, x_range=(0, 1), color=ORANGE, stroke_width=5)
        nom = MathTex("f(x) = 2x", color=ORANGE, font_size=42).move_to([4.4, 1.2, 0])
        with self.dire("Avec des barres de plus en plus fines, le haut de l'histogramme dessine une courbe lisse : c'est la densité."):
            self.play(ReplacementTransform(h5, h40), run_time=2)
            self.play(Create(courbe), FadeIn(nom), run_time=1.5)
        zone = rep.get_area(courbe, x_range=(0, 0.5), color=ORANGE, opacity=0.45)
        aire = encadre(MathTex(r"P(X \leq 0{,}5) = \int_0^{0{,}5} 2x\,dx = 0{,}25", color=ENCRE, font_size=32)).move_to([3.7, -0.3, 0])
        piege = texte("f(x) peut dépasser 1 :\nce n'est pas une probabilité", 22, ROUGE).move_to([4.0, -1.9, 0])
        with self.dire("Une probabilité devient une aire sous la courbe. Ici, la probabilité d'être sous zéro virgule cinq vaut un quart."):
            self.play(FadeOut(h40), FadeIn(zone), run_time=1.2)
            self.play(FadeIn(aire), run_time=1)
        with self.dire("Attention : la densité peut dépasser un. Ce n'est pas une probabilité, mais une probabilité par unité de longueur."):
            self.play(FadeIn(piege), run_time=1)
        self.nettoyer()

        # 3. La fonction de répartition et la médiane
        rep = axes((0, 1, 0.25), (0, 1, 0.25), 6, 4.4).shift(LEFT * 2 + DOWN * 0.3)
        F = rep.plot(lambda x: x**2, x_range=(0, 1), color=VERT, stroke_width=5)
        nom_F = MathTex(r"F(x) = P(X \leq x) = x^2", color=VERT, font_size=38).to_edge(UP, buff=0.5)
        m = np.sqrt(0.5)
        h_ligne = DashedLine(rep.c2p(0, 0.5), rep.c2p(m, 0.5), color=DISCRET)
        v_ligne = DashedLine(rep.c2p(m, 0.5), rep.c2p(m, 0), color=DISCRET)
        mediane = encadre(texte("médiane : F(x) = 0,5\nx ≈ 0,707", 26, ENCRE)).move_to([4.0, 0.2, 0])
        with self.dire("La fonction de répartition donne la probabilité d'être sous x : c'est l'aire à gauche. Elle monte de zéro à un, et sa dérivée redonne la densité."):
            self.play(FadeIn(nom_F), Create(rep), run_time=1)
            self.play(Create(F), run_time=1.5)
        with self.dire("On y lit la médiane : la valeur qui laisse la moitié de la probabilité à sa gauche, environ zéro virgule sept."):
            self.play(Create(h_ligne), Create(v_ligne), FadeIn(mediane), run_time=1.5)

        self.conclure(
            ["Variable continue : P(X = x) = 0.",
             "Probabilité = aire sous la densité.",
             "F(x) = P(X ≤ x), et F′ = f.",
             "E[X] = ∫ x f(x) dx : des intégrales à la place des sommes."],
            "À retenir : pour une variable continue, une probabilité est une aire. Place au cours ! Bonne découverte.",
        )
