"""Vidéo d'introduction : lois uniforme, exponentielle et normale (bloc 1, semaine 10, cours 2)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


def phi(x):
    return np.exp(-(x**2) / 2) / np.sqrt(2 * np.pi)


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 10 · Cours 2", "Lois uniforme,\nexponentielle et normale",
            "Trois lois continues reviennent sans cesse en IA. Ce cours les présente.",
        )

        # 1. Uniforme et exponentielle
        rep_u = axes((0, 12, 2), (0, 0.15, 0.05), 5.4, 3.2).shift(LEFT * 3.4 + DOWN * 0.6)
        u = VGroup(Line(rep_u.c2p(0, 0.1), rep_u.c2p(10, 0.1), color=ACCENT, stroke_width=5),
                   DashedLine(rep_u.c2p(10, 0.1), rep_u.c2p(10, 0), color=ACCENT))
        zone_u = Polygon(rep_u.c2p(7, 0), rep_u.c2p(10, 0), rep_u.c2p(10, 0.1), rep_u.c2p(7, 0.1),
                         color=ACCENT, fill_opacity=0.4, stroke_width=0)
        t_u = texte("uniforme : attendre un bus\nP(attente > 7 min) = 0,3", 28, ACCENT).next_to(rep_u, UP, buff=0.3)
        rep_e = axes((0, 2, 0.5), (0, 3.2, 1), 5.4, 3.2).shift(RIGHT * 3.4 + DOWN * 0.6)
        e = rep_e.plot(lambda x: 3 * np.exp(-3 * x), x_range=(0, 2), color=ORANGE, stroke_width=5)
        zone_e = rep_e.get_area(e, x_range=(0.5, 2), color=ORANGE, opacity=0.4)
        t_e = texte("exponentielle : un message\nP(attente > 30 min) ≈ 0,22", 28, ORANGE).next_to(rep_e, UP, buff=0.3)
        with self.dire("La loi uniforme ne favorise aucune valeur : c'est le temps d'attente d'un bus qui passe toutes les dix minutes, quand on arrive sans connaître l'horaire."):
            self.play(Create(rep_u), Create(u), FadeIn(t_u), run_time=1.5)
            self.play(FadeIn(zone_u), run_time=0.8)
        with self.dire("La loi exponentielle décrit l'attente entre deux événements aléatoires, comme des messages qui arrivent en moyenne trois fois par heure. Elle n'a pas de mémoire."):
            self.play(Create(rep_e), Create(e), FadeIn(t_e), run_time=1.5)
            self.play(FadeIn(zone_e), run_time=0.8)
        self.nettoyer()

        # 2. La loi normale et la règle des 68-95-99,7
        rep = axes((-4, 4, 1), (0, 0.45, 0.1), 10, 4.4).shift(DOWN * 0.6)
        cloche = rep.plot(phi, x_range=(-4, 4), color=ENCRE, stroke_width=4)
        formule = MathTex(r"\mathcal{N}(\mu, \sigma^2) : \; f(x) = \frac{1}{\sigma\sqrt{2\pi}}\,e^{-\frac{(x-\mu)^2}{2\sigma^2}}", color=ENCRE, font_size=36).to_edge(UP, buff=0.35)
        noms = VGroup(*[MathTex(t, color=DISCRET, font_size=28).next_to(rep.c2p(k, 0), DOWN, buff=0.15)
                        for k, t in zip(range(-3, 4), [r"-3\sigma", r"-2\sigma", r"-\sigma", r"\mu", r"+\sigma", r"+2\sigma", r"+3\sigma"])])
        with self.dire("Enfin, la loi normale, la célèbre courbe en cloche, symétrique autour de sa moyenne."):
            self.play(FadeIn(formule), Create(rep), FadeIn(noms), run_time=1.2)
            self.play(Create(cloche), run_time=1.5)
        bandes = [(1, ACCENT, "68 %"), (2, VERT, "95 %"), (3, ORANGE, "99,7 %")]
        precedent = None
        etiquette = None
        for k, couleur, pourcent in bandes:
            zone = rep.get_area(cloche, x_range=(-k, k), color=couleur, opacity=0.35)
            nouvelle = texte(f"à moins de {k} σ : {pourcent}", 30, couleur).move_to([0, 2.2, 0])
            with self.dire({1: "Soixante-huit pour cent des valeurs sont à moins d'un écart-type de la moyenne.",
                            2: "Quatre-vingt-quinze pour cent à moins de deux écarts-types.",
                            3: "Et presque toutes, quatre-vingt-dix-neuf virgule sept pour cent, à moins de trois."}[k]):
                animations = [FadeIn(zone)]
                if precedent is not None:
                    animations.append(FadeOut(precedent))
                animations.append(Transform(etiquette, nouvelle) if etiquette is not None else FadeIn(nouvelle))
                self.play(*animations, run_time=1.2)
                if etiquette is None:
                    etiquette = nouvelle
            precedent = zone
        self.nettoyer()

        # 3. Standardiser : le score z
        z = MathTex(r"z = \frac{x - \mu}{\sigma}", color=ACCENT, font_size=60).shift(UP * 1.6)
        sens = texte("à combien d'écarts-types de la moyenne ?", 26, DISCRET).next_to(z, DOWN, buff=0.3)
        comparaison = VGroup(
            texte("Awa : 14/20 à un examen de moyenne 11, σ = 2  →  z = 1,5", 26, VERT),
            texte("Moussa : 16/20 à un examen de moyenne 14, σ = 3  →  z ≈ 0,67", 26, ORANGE),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.3).shift(DOWN * 1.2)
        with self.dire("Pour comparer, on standardise : on compte à combien d'écarts-types de la moyenne se trouve une valeur. C'est le score z."):
            self.play(Write(z), FadeIn(sens), run_time=1.6)
        with self.dire("Awa a une note plus basse que Moussa, mais un meilleur score z : sa performance relative est meilleure."):
            self.play(LaggedStart(*[FadeIn(c) for c in comparaison], lag_ratio=0.6), run_time=2)

        self.conclure(
            ["Uniforme : aucune valeur favorisée.",
             "Exponentielle : temps d'attente, sans mémoire.",
             "Normale : 68 % à ±σ, 95 % à ±2σ, 99,7 % à ±3σ.",
             "Standardiser : z = (x − μ) / σ."],
            "À retenir : ces trois lois servent partout, de l'initialisation des réseaux aux modèles qui génèrent des images. Place au cours ! Bonne découverte.",
        )
