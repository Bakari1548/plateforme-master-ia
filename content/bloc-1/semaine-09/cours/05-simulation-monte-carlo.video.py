"""Vidéo d'introduction : la simulation de Monte-Carlo (bloc 1, semaine 9, cours 5)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403

COTE = 4.6


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 9 · Cours 5", "La simulation\nde Monte-Carlo",
            "Dernier cours de la semaine, et son objectif central : vérifier ses calculs par simulation.",
        )

        # 1. Des fléchettes pour estimer π
        coin = np.array([-6.0, -2.6, 0])
        carre = Square(COTE, color=DISCRET, stroke_width=3).move_to(coin + np.array([COTE / 2, COTE / 2, 0]))
        quart = Arc(radius=COTE, start_angle=0, angle=PI / 2, arc_center=coin, color=ACCENT, stroke_width=4)
        rng = np.random.default_rng(1)
        tirages = rng.random((3000, 2))
        dedans = (tirages**2).sum(axis=1) <= 1
        idee = encadre(VGroup(
            texte("une fléchette tombe dans le quart de disque", 24, ENCRE),
            texte("avec la probabilité π / 4", 24, ENCRE),
            MathTex(r"\pi \approx 4 \times \frac{\text{fléchettes dedans}}{N}", color=ACCENT, font_size=40),
        ).arrange(DOWN, buff=0.25)).move_to([3.0, 1.6, 0])
        with self.dire("L'idée est simple : pour estimer une probabilité, on fait répéter l'expérience à l'ordinateur, et on compte. Premier exemple : estimer pi avec des fléchettes."):
            self.play(Create(carre), Create(quart), run_time=1.4)
            self.play(FadeIn(idee), run_time=1.2)
        lecture = VGroup()
        nuages = VGroup()
        for n_avant, n in [(0, 10), (10, 100), (100, 3000)]:
            pts = VGroup(*[Dot(coin + COTE * np.array([x, y, 0]), radius=0.05 if n < 1000 else 0.025,
                               color=VERT if d else ORANGE) for (x, y), d in zip(tirages[n_avant:n], dedans[n_avant:n])])
            estimation = 4 * dedans[:n].mean()
            nouvelle = encadre(texte(f"N = {n:,} :  π ≈ {estimation:.3f}".replace(",", " ").replace(".", ","), 28, ENCRE)).move_to([3.0, -1.0, 0])
            texte_dire = {10: "Avec dix fléchettes, l'estimation est grossière.",
                          100: "Avec cent, elle se rapproche.",
                          3000: "Avec trois mille, on approche trois virgule quatorze."}[n]
            with self.dire(texte_dire):
                self.play(FadeIn(pts, lag_ratio=0.002 if n > 100 else 0.05), Transform(lecture, nouvelle) if len(lecture) else FadeIn(nouvelle), run_time=1.6)
                if not len(lecture):
                    lecture = nouvelle
            nuages.add(pts)
        self.nettoyer()

        # 2. La précision : la règle des racines carrées
        rng = np.random.default_rng(0)
        cumul = ((rng.random((1_000_000, 2)) ** 2).sum(axis=1) <= 1).cumsum()
        exposants = np.linspace(1, 6, 300)
        ns = np.unique((10**exposants).astype(int))
        estim = 4 * cumul[ns - 1] / ns
        rep = axes((1, 6, 1), (2.6, 3.7, 0.2), 8.5, 4.4).shift(DOWN * 0.5 + LEFT * 0.8)
        sigma = 4 * np.sqrt(np.pi / 4 * (1 - np.pi / 4) / ns)
        lx = np.log10(ns)
        haut = [rep.c2p(x, min(np.pi + 2 * s, 3.7)) for x, s in zip(lx, sigma)]
        bas = [rep.c2p(x, max(np.pi - 2 * s, 2.6)) for x, s in zip(lx, sigma)]
        bande = Polygon(*haut, *bas[::-1], color=DISCRET, fill_color=DISCRET, fill_opacity=0.25, stroke_width=0)
        courbe = VMobject(color=ACCENT, stroke_width=3).set_points_as_corners([rep.c2p(x, y) for x, y in zip(lx, estim)])
        ligne_pi = DashedLine(rep.c2p(1, np.pi), rep.c2p(6, np.pi), color=ORANGE)
        reperes = VGroup(*[MathTex(f"10^{k}", color=DISCRET, font_size=26).next_to(rep.c2p(k, 2.6), DOWN, buff=0.15) for k in range(1, 7)])
        nom_pi = MathTex(r"\pi", color=ORANGE, font_size=36).next_to(rep.c2p(6, np.pi), RIGHT, buff=0.15)
        with self.dire("Mais une estimation sans marge d'erreur ne vaut pas grand-chose. Voici l'estimation de pi selon le nombre de fléchettes, jusqu'à un million."):
            self.play(Create(rep), FadeIn(reperes), Create(ligne_pi), FadeIn(nom_pi), run_time=1.2)
            self.play(Create(courbe), run_time=3, rate_func=linear)
        regle = encadre(VGroup(
            MathTex(r"\text{marge} \approx 2\sqrt{\frac{p(1-p)}{N}}", color=ENCRE, font_size=36),
            texte("un chiffre exact de plus = 100 fois plus de tirages", 22, VERT),
        ).arrange(DOWN, buff=0.2)).to_corner(UR, buff=0.3)
        with self.dire("La bande grise montre la marge d'erreur. Elle se resserre comme un sur la racine du nombre de tirages : pour gagner un chiffre exact, il faut cent fois plus de tirages."):
            self.play(FadeIn(bande), run_time=1.2)
            self.play(FadeIn(regle), run_time=1)
        self.nettoyer()

        # 3. Se convaincre d'un résultat surprenant
        question = texte("23 personnes : deux ont-elles le même anniversaire ?", 30, ENCRE).shift(UP * 1.8)
        resultats = VGroup(
            texte("intuition : peu probable", 28, DISCRET),
            texte("calcul exact : 50,7 %", 28, ACCENT),
            texte("simulation de 100 000 groupes : ≈ 50,5 % ± 0,3 %", 28, VERT),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.35).shift(DOWN * 0.3)
        ia = texte("en IA : apprentissage par renforcement, incertitude d'un réseau, inférence bayésienne", 22, ORANGE).to_edge(DOWN, buff=0.5)
        with self.dire("Enfin, la simulation sert à se convaincre d'un résultat surprenant. Dans un groupe de vingt-trois personnes, il y a plus d'une chance sur deux que deux aient le même anniversaire."):
            self.play(FadeIn(question), run_time=1)
            self.play(LaggedStart(*[FadeIn(r) for r in resultats], lag_ratio=0.6), run_time=2.5)
        with self.dire("En IA, la méthode de Monte-Carlo est partout : en apprentissage par renforcement, pour mesurer l'incertitude d'un réseau, ou en apprentissage bayésien."):
            self.play(FadeIn(ia), run_time=1)

        self.conclure(
            ["Probabilité ≈ fréquence, espérance ≈ moyenne, sur N tirages.",
             "Simulez avec NumPy, avec une graine fixée.",
             "Marge ≈ 2σ / √N : 100 fois plus de tirages par chiffre.",
             "Toujours annoncer l'estimation avec sa marge."],
            "À retenir : quand un calcul est difficile ou surprenant, simulez-le. C'est la fin de la semaine neuf. Place au cours ! Bonne découverte.",
        )
