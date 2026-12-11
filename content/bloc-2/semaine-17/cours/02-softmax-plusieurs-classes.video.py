"""Vidéo d'introduction : softmax et plusieurs classes (bloc 2, semaine 17, cours 2)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 2 · Semaine 17 · Cours 2", "Softmax et plusieurs classes",
            "Reconnaître un chiffre parmi dix ou un vin parmi trois : comment passer de deux classes à plusieurs ?",
        )

        # 1. Des scores aux probabilités
        scores = [-2.12, -2.29, 4.41]
        probas = np.exp(scores) / np.exp(scores).sum()
        formule = MathTex(r"\hat p_k = \frac{e^{z_k}}{\sum_j e^{z_j}}", color=ENCRE, font_size=46).to_edge(UP, buff=0.4)
        gauche = axes((0, 3, 1), (-3, 5, 1), 3.6, 3.6).shift(LEFT * 3.2 + DOWN * 0.7)
        droite = axes((0, 3, 1), (0, 1, 0.5), 3.6, 3.6).shift(RIGHT * 3.2 + DOWN * 0.7)
        barres_g = VGroup(*[Rectangle(width=0.6, height=abs(s) * 3.6 / 8, fill_color=ORANGE, fill_opacity=0.85, stroke_width=0)
                            .move_to(gauche.c2p(k + 0.5, s / 2)) for k, s in enumerate(scores)])
        barres_d = VGroup(*[Rectangle(width=0.6, height=max(p * 3.6, 0.02), fill_color=ACCENT, fill_opacity=0.85, stroke_width=0)
                            .move_to(droite.c2p(k + 0.5, p / 2)) for k, p in enumerate(probas)])
        noms = VGroup(*[texte(f"cépage {k}", 18, DISCRET).next_to(gauche.c2p(k + 0.5, -3), DOWN, buff=0.15) for k in range(3)],
                      *[texte(f"cépage {k}", 18, DISCRET).next_to(droite.c2p(k + 0.5, 0), DOWN, buff=0.15) for k in range(3)])
        t_g = texte("scores : −2,12  −2,29  4,41", 22, ORANGE).next_to(gauche, UP, buff=0.2)
        t_d = texte("probabilités : 0,001  0,001  0,997", 22, ACCENT).next_to(droite, UP, buff=0.2)
        with self.dire("Le modèle calcule un score par classe. Pour ce vin, les trois scores valent moins deux, moins deux, et plus quatre virgule quatre."):
            self.play(Write(formule), run_time=1)
            self.play(Create(gauche), FadeIn(barres_g), FadeIn(t_g), FadeIn(noms[:3]), run_time=1.2)
        with self.dire("La softmax prend l'exponentielle de chaque score et divise par leur somme : on obtient des probabilités positives, de somme un. Ici, le troisième cépage l'emporte à plus de quatre-vingt-dix-neuf pour cent."):
            self.play(Create(droite), FadeIn(noms[3:]), run_time=0.8)
            self.play(TransformFromCopy(barres_g, barres_d), FadeIn(t_d), run_time=1.5)
        self.nettoyer()

        # 2. L'hésitation
        net = carte(VGroup(texte("chiffre net", 26, ENCRE), texte("une probabilité proche de 1", 22, VERT)).arrange(DOWN, buff=0.2), VERT).shift(LEFT * 3 + UP * 0.6)
        flou = carte(VGroup(texte("chiffre ambigu", 26, ENCRE), texte("0,36 · 0,30 · 0,20 …", 22, ORANGE)).arrange(DOWN, buff=0.2), ORANGE).shift(RIGHT * 3 + UP * 0.6)
        bilan = texte("chiffres manuscrits : 97,2 % · dans les 2 premiers : 99,8 %", 26, ENCRE).shift(DOWN * 1.6)
        with self.dire("Les probabilités disent aussi quand le modèle hésite. Sur les chiffres manuscrits, il est très sûr de lui pour les chiffres nets, et partagé pour les chiffres mal écrits."):
            self.play(FadeIn(net), FadeIn(flou), run_time=1)
        with self.dire("Il en reconnaît quatre-vingt-dix-sept pour cent, et la bonne réponse figure dans ses deux premières propositions presque à chaque fois."):
            self.play(FadeIn(bilan), run_time=0.8)

        self.conclure(
            ["Un score par classe.",
             "Softmax : probabilités de somme 1.",
             "Perte : l'entropie croisée.",
             "Les probabilités mesurent l'hésitation."],
            "À retenir : la softmax généralise la sigmoïde à plusieurs classes. Place au cours ! Bonne découverte.",
        )
