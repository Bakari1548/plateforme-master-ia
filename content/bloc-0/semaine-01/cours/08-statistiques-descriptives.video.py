"""Vidéo d'introduction : statistiques descriptives (bloc 0, semaine 1, cours 8)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403

SALAIRES = [150, 180, 200, 220, 250]  # en milliers de F CFA ; le sixième (2 000) arrive ensuite


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 0 · Semaine 1 · Cours 8", "Statistiques descriptives",
            "Dernier cours de la semaine : résumer une série de nombres en quelques indicateurs. "
            "Avant d'entraîner un modèle, on regarde toujours ses données ainsi.",
        )

        # 1. Moyenne et médiane
        axe = NumberLine(x_range=(0, 2100, 250), length=12, color=DISCRET, include_numbers=True,
                         font_size=22, decimal_number_config={"num_decimal_places": 0, "group_with_commas": False})
        axe.shift(DOWN * 0.8)
        unite = texte("salaires mensuels (milliers de F CFA)", 22, DISCRET).next_to(axe, DOWN, buff=0.55)
        points = VGroup(*[Dot(axe.n2p(s) + UP * 0.35, radius=0.11, color=ACCENT) for s in SALAIRES])
        with self.dire("Voici cinq salaires mensuels, groupés entre cent cinquante et deux cent cinquante mille francs."):
            self.play(Create(axe), FadeIn(unite), run_time=1.5)
            self.play(LaggedStart(*[FadeIn(p, shift=DOWN * 0.3) for p in points], lag_ratio=0.2), run_time=1.5)

        def repere(valeur, nom, couleur, hauteur):
            trait = Line(axe.n2p(valeur) + UP * 0.1, axe.n2p(valeur) + UP * hauteur, color=couleur, stroke_width=4)
            etiquette = texte(f"{nom} {valeur}", 24, couleur).next_to(trait, UP, buff=0.1)
            return VGroup(trait, etiquette)

        moyenne = ValueTracker(200)
        trait_moyenne = always_redraw(lambda: repere(int(round(moyenne.get_value())), "moyenne", ORANGE, 2.2))
        mediane = repere(200, "médiane", VERT, 1.3)
        with self.dire(
            "Quelle est la valeur typique ? La moyenne : on additionne tout, et on divise. "
            "Et la médiane : la valeur du milieu, une fois les nombres rangés."
        ):
            self.play(FadeIn(trait_moyenne), run_time=1)
            self.play(FadeIn(mediane), run_time=1)

        isole = Dot(axe.n2p(2000) + UP * 0.35, radius=0.11, color=ROUGE)
        with self.dire(
            "Ajoutons un sixième salaire, de deux millions. La moyenne bondit jusqu'à cinq cents, "
            "alors que la médiane reste à deux cent dix."
        ):
            self.play(FadeIn(isole, shift=DOWN * 0.3), run_time=0.8)
            self.play(moyenne.animate.set_value(500),
                      Transform(mediane, repere(210, "médiane", VERT, 1.3)), run_time=2.5)
        regle = encadre(texte("La moyenne est sensible aux valeurs extrêmes, la médiane beaucoup moins.", 26)).to_edge(UP, buff=0.6)
        with self.dire("Retenez-le : la moyenne est sensible aux valeurs extrêmes, la médiane beaucoup moins."):
            self.play(FadeIn(regle, shift=DOWN * 0.2), run_time=1)
        trait_moyenne.clear_updaters()
        self.nettoyer()

        # 2. La dispersion
        rng = np.random.default_rng(3)
        serre = rng.normal(0, 0.35, 14)
        etale = rng.normal(0, 1.4, 14)
        lignes = VGroup()
        for nom, valeurs, couleur, ecart in [("groupées", serre, VERT, "petit écart-type"),
                                             ("étalées", etale, ORANGE, "grand écart-type")]:
            axe_d = NumberLine(x_range=(-4, 4, 1), length=8, color=DISCRET)
            nuage = VGroup(*[Dot(axe_d.n2p(np.clip(v, -3.8, 3.8)) + UP * 0.25, radius=0.08, color=couleur)
                             for v in valeurs])
            lignes.add(VGroup(texte(nom, 26, couleur), VGroup(axe_d, nuage), texte(ecart, 24, DISCRET)))
        for ligne in lignes:
            ligne.arrange(RIGHT, buff=0.5)
        lignes.arrange(DOWN, buff=1.1).shift(UP * 0.4)
        with self.dire("Deuxième question : les valeurs sont-elles groupées, ou étalées ? C'est la dispersion."):
            self.play(FadeIn(lignes[0][:2]), FadeIn(lignes[1][:2]), run_time=1.5)
        formules = MathTex(r"\text{variance} = \text{moyenne des } (x - \bar{x})^2", r"\qquad \sigma = \sqrt{\text{variance}}",
                           color=ENCRE, font_size=40).to_edge(DOWN, buff=0.8)
        with self.dire(
            "On la mesure par la variance, la moyenne des carrés des écarts, puis par l'écart-type, sa racine carrée, "
            "qui s'exprime dans la même unité que les données."
        ):
            self.play(Write(formules), run_time=2)
            self.play(FadeIn(lignes[0][2]), FadeIn(lignes[1][2]), run_time=1)
        self.nettoyer()

        # 3. Le piège NumPy / pandas
        numpy = code(["import numpy as np", "np.var(x)       # divise par n"], 26)
        pandas = code(["import pandas as pd", "pd.Series(x).var()  # divise par n − 1"], 26)
        pieges = VGroup(numpy, pandas).arrange(DOWN, buff=0.5, aligned_edge=LEFT)
        alerte = texte("Deux résultats légèrement différents : sachez lequel vous calculez.", 26, ORANGE)
        alerte.next_to(pieges, DOWN, buff=0.6)
        with self.dire(
            "Enfin, un piège classique. Pour la variance, NumPy divise par le nombre de valeurs, "
            "pandas par ce nombre moins un. Les deux résultats diffèrent légèrement."
        ):
            self.play(FadeIn(numpy, shift=UP * 0.2), run_time=1)
            self.play(FadeIn(pandas, shift=UP * 0.2), run_time=1)
            self.play(FadeIn(alerte), run_time=0.8)

        self.conclure(
            ["Moyenne : sensible aux valeurs extrêmes.",
             "Médiane : la valeur du milieu, plus robuste.",
             "Écart-type : la dispersion, dans l'unité des données.",
             "NumPy divise par n, pandas par n − 1."],
            "À retenir : choisissez entre moyenne et médiane selon vos données, et mesurez toujours la dispersion. "
            "Place au cours ! Bonne découverte.",
        )
