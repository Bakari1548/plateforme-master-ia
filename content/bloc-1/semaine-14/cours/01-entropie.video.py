"""Vidéo d'introduction : l'entropie (bloc 1, semaine 14, cours 1)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 14 · Cours 1", "L'entropie",
            "Bienvenue dans la dernière semaine du bloc un. Elle relie les mathématiques aux pertes de classification, et tout commence par une question : comment mesurer l'information ?",
        )

        # 1. La surprise
        exemples = VGroup(
            VGroup(texte("« il fait jour à midi »", 26, ENCRE), texte("presque aucune surprise", 22, DISCRET)).arrange(DOWN, buff=0.15),
            VGroup(texte("« il neige à Marseille en juillet »", 26, ENCRE), texte("énorme surprise", 22, ORANGE)).arrange(DOWN, buff=0.15),
        ).arrange(DOWN, buff=0.6).shift(UP * 1.4)
        formule = MathTex(r"\text{surprise} = -\log_2 p \;\; \text{(en bits)}", color=ACCENT, font_size=46).shift(DOWN * 0.6)
        valeurs = texte("p = 1/2 : 1 bit     p = 1/8 : 3 bits     p = 1/1024 : 10 bits", 24, ENCRE).shift(DOWN * 1.8)
        with self.dire("Un événement très probable ne nous apprend presque rien. Un événement rare nous surprend beaucoup."):
            self.play(LaggedStart(*[FadeIn(e, shift=UP * 0.2) for e in exemples], lag_ratio=0.6), run_time=2)
        with self.dire("Claude Shannon mesure cette surprise par moins le logarithme de la probabilité. Une chance sur deux vaut un bit ; une chance sur mille vingt-quatre, dix bits."):
            self.play(Write(formule), run_time=1.3)
            self.play(FadeIn(valeurs), run_time=0.8)
        self.nettoyer()

        # 2. L'entropie de la pièce
        definition = MathTex(r"H = -\sum_x p(x)\,\log_2 p(x)", color=ENCRE, font_size=48).to_edge(UP, buff=0.5)
        rep = axes((0, 1, 0.5), (0, 1.1, 0.5), 7, 3.6).shift(DOWN * 0.7)
        h = lambda p: -p * np.log2(p) - (1 - p) * np.log2(1 - p) if 0 < p < 1 else 0
        courbe = rep.plot(h, x_range=[0.001, 0.999], color=ACCENT, stroke_width=4)
        nom = texte("probabilité de face", 22, DISCRET).next_to(rep, DOWN, buff=0.2)
        with self.dire("L'entropie est la surprise moyenne d'une loi : elle mesure son incertitude."):
            self.play(Write(definition), run_time=1.3)
        with self.dire("Pour une pièce, elle est nulle quand le résultat est certain, et maximale, un bit, quand la pièce est équilibrée."):
            self.play(Create(rep), FadeIn(nom), run_time=0.8)
            self.play(Create(courbe), run_time=1.5)
            sommet = Dot(rep.c2p(0.5, 1), color=VERT, radius=0.1)
            truquee = Dot(rep.c2p(0.9, h(0.9)), color=ORANGE, radius=0.1)
            self.play(FadeIn(sommet), FadeIn(texte("1 bit", 22, VERT).next_to(sommet, UP, buff=0.1)), run_time=0.6)
            self.play(FadeIn(truquee), FadeIn(texte("pièce truquée : 0,47", 22, ORANGE).next_to(truquee, RIGHT, buff=0.15)), run_time=0.6)
        self.nettoyer()

        # 3. Le code de la station météo
        lignes = [("soleil", "1/2", "0"), ("nuages", "1/4", "10"), ("pluie", "1/8", "110"), ("neige", "1/8", "111")]
        tableau = VGroup()
        for nom_t, p, code_t in lignes:
            tableau.add(VGroup(texte(nom_t, 26, ENCRE), texte(p, 26, DISCRET), texte(code_t, 26, ACCENT)).arrange(RIGHT, buff=1.2))
        for ligne in tableau:
            for j, x in enumerate([-3, 0, 3]):
                ligne[j].move_to([x, 0, 0])
        tableau.arrange(DOWN, buff=0.35).shift(UP * 0.9)
        bilan = encadre(texte("longueur moyenne = entropie = 1,75 bit (au lieu de 2)", 28, VERT)).shift(DOWN * 2)
        with self.dire("L'entropie a un sens très concret. Une station météo envoie un message parmi quatre. En donnant les codes courts aux messages fréquents, on dépense en moyenne un virgule soixante-quinze bit par message."):
            self.play(LaggedStart(*[FadeIn(l, shift=RIGHT * 0.2) for l in tableau], lag_ratio=0.3), run_time=2)
        with self.dire("C'est exactement l'entropie, et Shannon a montré qu'aucun code ne peut faire mieux."):
            self.play(FadeIn(bilan), run_time=1)

        self.conclure(
            ["Surprise : − log₂ p bits.",
             "Entropie : surprise moyenne, l'incertitude.",
             "0 ≤ H ≤ log₂ k ; maximale si uniforme.",
             "H = longueur moyenne du meilleur code."],
            "À retenir : l'entropie mesure l'incertitude d'une loi, en bits. Place au cours ! Bonne découverte.",
        )
