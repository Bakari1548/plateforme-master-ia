"""Vidéo d'introduction : momentum et Adam (bloc 1, semaine 13, cours 4)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 13 · Cours 4", "Momentum et Adam",
            "La descente de gradient simple est rarement utilisée seule. Ce cours présente les optimiseurs qui entraînent les réseaux modernes : le momentum et Adam.",
        )

        # 1. Descente simple vs momentum dans la vallée
        echelle = np.array([0.5, 1.6, 0])

        def trajet(methode):
            p, v = np.array([10.0, 1.0]), np.zeros(2)
            pts = [p.copy()]
            for _ in range(60):
                g = np.array([2 * p[0], 100 * p[1]])
                if methode == "simple":
                    p = p - 0.019 * g
                else:
                    v = 0.9 * v + g
                    p = p - 0.01 * v
                pts.append(p.copy())
            return [np.array([q[0], q[1], 0]) * echelle + DOWN * 0.6 for q in pts]

        ellipses = VGroup(*[Ellipse(width=2 * r * 0.5, height=2 * r / np.sqrt(50) * 1.6, color=DISCRET, stroke_width=1.2).shift(DOWN * 0.6) for r in (2, 4, 6, 8, 10.3)])
        simple = VMobject(color=DISCRET, stroke_width=2.5).set_points_as_corners(trajet("simple"))
        mom = VMobject(color=ACCENT, stroke_width=3.5).set_points_as_corners(trajet("momentum"))
        legendes = VGroup(texte("descente simple : 238 étapes", 24, DISCRET), texte("momentum : 153 étapes", 24, ACCENT)).arrange(DOWN, aligned_edge=LEFT).to_corner(UL, buff=0.5)
        with self.dire("Dans une vallée allongée, la descente simple rebondit d'un bord à l'autre, et avance lentement."):
            self.play(Create(ellipses), FadeIn(legendes[0]), run_time=1)
            self.play(Create(simple), run_time=2.5, rate_func=linear)
        with self.dire("Le momentum, lui, garde de l'élan, comme une bille qui roule. Il dépasse un peu le but, mais l'atteint bien plus tôt."):
            self.play(FadeIn(legendes[1]), Create(mom), run_time=2.5, rate_func=linear)
        self.nettoyer()

        # 2. La formule du momentum
        formule = MathTex(r"v \leftarrow \beta\,v + \nabla f(w), \qquad w \leftarrow w - \eta\,v", color=ENCRE, font_size=48).shift(UP * 1.6)
        effets = liste(["même direction : l'élan s'accumule (jusqu'à 10 fois avec β = 0,9)", "direction qui change : les poussées se compensent"], 26).shift(DOWN * 0.3)
        with self.dire("Le momentum garde une vitesse, la moyenne des gradients récents. Dans une direction constante, l'élan s'accumule. Quand la pente change de sens, les poussées successives se compensent."):
            self.play(Write(formule), run_time=1.5)
            self.play(LaggedStart(*[FadeIn(e, shift=RIGHT * 0.2) for e in effets], lag_ratio=0.5), run_time=2)
        self.nettoyer()

        # 3. Adam
        etapes = VGroup(
            MathTex(r"m \leftarrow \beta_1 m + (1-\beta_1)\,g", color=ACCENT, font_size=40),
            MathTex(r"s \leftarrow \beta_2 s + (1-\beta_2)\,g^2", color=ORANGE, font_size=40),
            MathTex(r"w \leftarrow w - \eta\,\frac{\hat m}{\sqrt{\hat s} + \varepsilon}", color=ENCRE, font_size=44),
        ).arrange(DOWN, buff=0.45).shift(UP * 0.6 + LEFT * 2)
        notes = VGroup(
            texte("momentum", 24, ACCENT),
            texte("taille des gradients", 24, ORANGE),
            texte("pas normalisé ≈ η", 24, ENCRE),
        )
        for n, e in zip(notes, etapes):
            n.next_to(e, RIGHT, buff=0.8).align_to(etapes, RIGHT).shift(RIGHT * 3.6)
        defauts = encadre(texte("défauts : η = 0,001, β₁ = 0,9, β₂ = 0,999", 26, VERT)).shift(DOWN * 2.4)
        with self.dire("Adam combine deux idées. Une moyenne des gradients, c'est le momentum. Et une moyenne de leurs carrés, qui mesure leur taille, paramètre par paramètre."):
            self.play(Write(etapes[0]), FadeIn(notes[0]), run_time=1.2)
            self.play(Write(etapes[1]), FadeIn(notes[1]), run_time=1.2)
        with self.dire("En divisant l'une par la racine de l'autre, chaque paramètre avance d'environ êta par étape, quelle que soit l'échelle de son gradient. Ses réglages par défaut marchent très souvent."):
            self.play(Write(etapes[2]), FadeIn(notes[2]), run_time=1.5)
            self.play(FadeIn(defauts), run_time=0.8)

        self.conclure(
            ["Momentum : accumuler les gradients passés.",
             "RMSProp : un pas adapté à chaque paramètre.",
             "Adam = momentum + pas adaptatif.",
             "Adam est l'optimiseur par défaut des réseaux."],
            "À retenir : Adam fait avancer chaque paramètre à sa juste vitesse. Place au cours ! Bonne découverte.",
        )
