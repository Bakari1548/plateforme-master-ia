"""Vidéo d'introduction : gradient stochastique et mini-lots (bloc 1, semaine 13, cours 3)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 13 · Cours 3", "Gradient stochastique\net mini-lots",
            "Comment entraîner un modèle sur des millions d'exemples ? Pas en calculant le gradient exact à chaque pas : ce serait bien trop long.",
        )

        # 1. Le coût du gradient complet
        rng = np.random.default_rng(0)
        donnees = VGroup(*[Square(0.22, stroke_width=0, fill_color=DISCRET, fill_opacity=0.6) for _ in range(160)]).arrange_in_grid(8, 20, buff=0.06).shift(UP * 1.2)
        complet = texte("gradient exact : parcourir tous les exemples pour un seul pas", 26, ROUGE).next_to(donnees, DOWN, buff=0.4)
        with self.dire("Le gradient exact est une moyenne sur tous les exemples. Pour faire un seul pas, il faudrait parcourir tout le jeu de données."):
            self.play(FadeIn(donnees), run_time=1)
            self.play(donnees.animate.set_fill(ROUGE, opacity=0.7), FadeIn(complet), run_time=1.2)
        idx = rng.choice(160, 16, replace=False)
        lot = texte("mini-lot : 16 exemples au hasard → un pas", 26, VERT).next_to(donnees, DOWN, buff=0.4)
        with self.dire("L'idée : estimer ce gradient sur un petit paquet d'exemples tirés au hasard, un mini-lot, faire un pas, puis passer au paquet suivant."):
            self.play(donnees.animate.set_fill(DISCRET, opacity=0.6), FadeOut(complet), run_time=0.6)
            self.play(*[donnees[i].animate.set_fill(VERT, opacity=1) for i in idx], FadeIn(lot), run_time=1)
        epoque = texte("une époque = un passage complet sur les données", 24, ACCENT).to_edge(DOWN, buff=0.6)
        with self.dire("Un passage complet sur les données s'appelle une époque. Avec cent mille exemples et des lots de trente-deux, une époque compte plus de trois mille pas."):
            self.play(FadeIn(epoque), run_time=0.8)
        self.nettoyer()

        # 2. Trajectoires
        ellipses = VGroup(*[Ellipse(width=r * 2.6, height=r * 1.4, color=DISCRET, stroke_width=1.5) for r in (0.6, 1.2, 1.8, 2.4)]).shift(RIGHT * 1.5)
        centre = ellipses.get_center()
        depart = centre + np.array([-3.3, 1.8, 0])
        lisse = [depart + (centre - depart) * (1 - 0.7**k) for k in range(5)]
        bruit = [depart]
        r = np.random.default_rng(3)
        for k in range(40):
            p = bruit[-1]
            bruit.append(p + (centre - p) * 0.12 + np.array([r.normal(0, 0.18), r.normal(0, 0.18), 0]))
        ch_lisse = VMobject(color=ACCENT, stroke_width=4).set_points_as_corners(lisse)
        pts_lisse = VGroup(*[Dot(p, radius=0.07, color=ACCENT) for p in lisse])
        ch_bruit = VMobject(color=ORANGE, stroke_width=2.5).set_points_as_corners(bruit)
        legende = VGroup(texte("descente complète : 4 pas", 22, ACCENT), texte("mini-lots : 40 pas, même calcul", 22, ORANGE)).arrange(DOWN, aligned_edge=LEFT).to_corner(UL, buff=0.5)
        with self.dire("Chaque pas d'un mini-lot est approximatif : la trajectoire est bruitée. Mais pour le même calcul, on fait beaucoup plus de pas, et on arrive bien plus vite."):
            self.play(Create(ellipses), FadeIn(legende), run_time=1)
            self.play(Create(ch_lisse), FadeIn(pts_lisse), Create(ch_bruit), run_time=3, rate_func=linear)
        self.nettoyer()

        # 3. Taille du lot et bruit
        formule = MathTex(r"\text{bruit du gradient} \;\propto\; \frac{1}{\sqrt{B}}", color=ENCRE, font_size=48).shift(UP * 2)
        tailles = [1, 32, 256, 1024]
        bruits = [24.5, 4.2, 1.5, 0.7]
        barres = VGroup()
        for i, (b, v) in enumerate(zip(tailles, bruits)):
            h = v / 24.5 * 3
            rect = Rectangle(width=1.0, height=max(h, 0.05), stroke_width=0, fill_color=ORANGE, fill_opacity=0.85)
            rect.move_to([-3.6 + i * 2.4, -2.4, 0], aligned_edge=DOWN)
            barres.add(VGroup(rect, texte(f"B = {b}", 22, ENCRE).next_to(rect, DOWN, buff=0.15), texte(f"{v}".replace(".", ","), 22, ORANGE).next_to(rect, UP, buff=0.1)))
        with self.dire("La taille du lot règle le bruit : il diminue comme un sur la racine de la taille du lot. Petits lots : beaucoup de pas bruités. Grands lots : des pas précis, mais moins nombreux."):
            self.play(Write(formule), run_time=1.2)
            self.play(LaggedStart(*[FadeIn(b, shift=UP * 0.2) for b in barres], lag_ratio=0.3), run_time=2)
        self.nettoyer()

        # 4. Décroissance du taux
        rep = axes((0, 10, 2), (0, 1.1, 0.5), 9, 3.6).shift(DOWN * 0.6)
        r = np.random.default_rng(5)
        xs = np.linspace(0, 10, 200)
        constant = [0.25 + 0.75 * np.exp(-x) + 0.06 * r.normal() for x in xs]
        decroit = [0.08 + 0.9 * np.exp(-x) + 0.06 * np.exp(-x / 2.5) * r.normal() for x in xs]
        c1 = VMobject(color=ROUGE, stroke_width=2.5).set_points_as_corners([rep.c2p(x, y) for x, y in zip(xs, constant)])
        c2 = VMobject(color=VERT, stroke_width=2.5).set_points_as_corners([rep.c2p(x, y) for x, y in zip(xs, decroit)])
        noms = VGroup(texte("taux constant : on tremble", 22, ROUGE), texte("taux décroissant : on se pose", 22, VERT)).arrange(DOWN, aligned_edge=LEFT).to_corner(UR, buff=0.5)
        with self.dire("Avec un taux constant, le bruit empêche de se poser au fond : les paramètres tremblent autour du minimum. On fait donc décroître le taux au fil de l'entraînement."):
            self.play(Create(rep), run_time=0.8)
            self.play(Create(c1), Create(c2), FadeIn(noms), run_time=2.5)

        self.conclure(
            ["Mini-lot : gradient estimé sur B exemples.",
             "Époque : n / B pas.",
             "Bruit ∝ 1 / √B.",
             "Faire décroître le taux d'apprentissage."],
            "À retenir : beaucoup de pas approximatifs valent mieux que peu de pas exacts. Place au cours ! Bonne découverte.",
        )
