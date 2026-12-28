"""Vidéo d'introduction : tests d'hypothèse et p-valeur (bloc 1, semaine 12, cours 2)."""

import sys
from pathlib import Path

import numpy as np
from scipy import stats

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 12 · Cours 2", "Tests d'hypothèse\net p-valeur",
            "Une pièce donne soixante faces sur cent lancers. Est-elle truquée ? Ce cours présente l'outil qui répond à ce genre de question : le test d'hypothèse.",
        )

        # 1. Le raisonnement
        etapes = VGroup(
            texte("1.  supposer que rien ne se passe :  H₀ « la pièce est équilibrée »", 26, ENCRE),
            texte("2.  calculer à quel point les données seraient surprenantes sous H₀", 26, ENCRE),
            texte("3.  si elles sont très surprenantes, rejeter H₀", 26, ENCRE),
        ).arrange(DOWN, buff=0.5, aligned_edge=LEFT).shift(UP * 0.5)
        proces = texte("comme au tribunal : présumé innocent", 26, ACCENT).shift(DOWN * 2)
        with self.dire("Le raisonnement ressemble à un procès. On suppose d'abord qu'il ne se passe rien : c'est l'hypothèse nulle. Puis on regarde si les données seraient surprenantes dans ce cas."):
            self.play(LaggedStart(*[FadeIn(e, shift=RIGHT * 0.2) for e in etapes], lag_ratio=0.6), run_time=3)
        with self.dire("Si elles le sont vraiment, on rejette l'hypothèse nulle. Comme au tribunal, l'accusé est présumé innocent."):
            self.play(FadeIn(proces), run_time=0.8)
        self.nettoyer()

        # 2. La loi binomiale et la p-valeur
        k = np.arange(30, 71)
        pk = stats.binom.pmf(k, 100, 0.5)
        rep = axes((29, 71, 10), (0, 0.09, 0.02), 10, 4).shift(DOWN * 0.4)
        barres = VGroup()
        for ki, p in zip(k, pk):
            queue = ki >= 60 or ki <= 40
            b = Rectangle(width=0.2, height=rep.c2p(0, p)[1] - rep.c2p(0, 0)[1], stroke_width=0,
                          fill_color=ROUGE if queue else DISCRET, fill_opacity=0.9)
            b.move_to(rep.c2p(ki, 0), aligned_edge=DOWN)
            b.queue = queue
            barres.add(b)
        nom_x = texte("nombre de faces sur 100 lancers, si la pièce est équilibrée", 22, DISCRET).next_to(rep, DOWN, buff=0.2)
        with self.dire("Si la pièce est équilibrée, le nombre de faces suit une loi binomiale, centrée sur cinquante, avec un écart-type de cinq."):
            self.play(Create(rep), FadeIn(nom_x), run_time=1)
            self.play(LaggedStart(*[GrowFromEdge(b, DOWN) for b in barres], lag_ratio=0.02), run_time=2)
        obs = Arrow(rep.c2p(60, 0.06), rep.c2p(60, 0.015), color=ORANGE, buff=0)
        nom_obs = texte("observé : 60", 24, ORANGE).next_to(obs, UP, buff=0.1)
        p_val = encadre(texte("p-valeur ≈ 0,057", 30, ROUGE)).move_to(rep.c2p(36, 0.07))
        with self.dire("On a observé soixante. La p-valeur est la probabilité, si la pièce est équilibrée, d'un écart au moins aussi grand, dans un sens ou dans l'autre : la surface des deux queues. Ici, environ zéro virgule zéro cinq sept."):
            self.play(GrowArrow(obs), FadeIn(nom_obs), run_time=0.8)
            self.play(*[b.animate.set_opacity(1) for b in barres if b.queue], FadeIn(p_val), run_time=1.2)
        conclusion = texte("0,057 > 0,05 : on ne rejette pas H₀ (sans prouver qu'elle est vraie)", 24, ENCRE).to_edge(DOWN, buff=0.25)
        with self.dire("Au seuil habituel de cinq pour cent, on ne rejette pas l'hypothèse d'une pièce équilibrée. Mais on n'a pas prouvé qu'elle l'est : les données ne suffisent pas, c'est tout."):
            self.play(FadeOut(nom_x), FadeIn(conclusion), run_time=1)
        self.nettoyer()

        # 3. Ce qu'une p-valeur n'est pas
        titre_n = texte("une p-valeur n'est pas…", 30, ROUGE).to_edge(UP, buff=0.7)
        pieges = liste(["la probabilité que H₀ soit vraie", "la taille de l'effet", "une garantie que le résultat se reproduira"], 28).shift(UP * 0.3)
        with self.dire("Attention aux contresens. Une p-valeur n'est pas la probabilité que l'hypothèse nulle soit vraie, ni une mesure de l'importance de l'effet."):
            self.play(FadeIn(titre_n), run_time=0.6)
            self.play(LaggedStart(*[FadeIn(p, shift=RIGHT * 0.2) for p in pieges], lag_ratio=0.5), run_time=2.5)
        multiples = encadre(VGroup(
            texte("20 tests sans aucun effet :", 26, ENCRE),
            MathTex(r"1 - 0{,}95^{20} \approx 0{,}64", color=ORANGE, font_size=44),
            texte("de chances d'au moins un « succès »", 24, ORANGE),
        ).arrange(DOWN, buff=0.2)).shift(DOWN * 2)
        with self.dire("Et méfiez-vous des comparaisons multiples : avec vingt tests sur des données sans aucun effet, on a presque deux chances sur trois d'obtenir au moins un résultat significatif."):
            self.play(FadeIn(multiples), run_time=1.2)

        self.conclure(
            ["H₀ : « rien ne se passe ».",
             "p-valeur : probabilité d'un résultat aussi extrême sous H₀.",
             "p < α (souvent 5 %) : on rejette H₀.",
             "Multiplier les tests multiplie les faux positifs."],
            "À retenir : une p-valeur mesure la surprise des données sous l'hypothèse nulle, rien de plus. Place au cours ! Bonne découverte.",
        )
