"""Vidéo d'introduction : estimateurs, biais et variance (bloc 1, semaine 11, cours 1)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


def cible(centre, rng, decalage, dispersion, titre, couleur_titre):
    anneaux = VGroup(*[Circle(radius=r, color=DISCRET, stroke_width=1.5).move_to(centre) for r in (1.3, 0.85, 0.4)])
    coeur = Dot(centre, radius=0.12, color=ENCRE)
    tirs = rng.normal(0, dispersion, size=(14, 2)) + np.array([decalage, decalage * 0.8])
    points = VGroup(*[Dot(centre + np.array([x, y, 0]), radius=0.06, color=ROUGE) for x, y in tirs])
    nom = texte(titre, 22, couleur_titre).next_to(anneaux, DOWN, buff=0.2)
    return VGroup(anneaux, coeur), points, nom


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 11 · Cours 1", "Estimateurs,\nbiais et variance",
            "Bienvenue dans la semaine onze. Son objectif : comprendre d'où viennent les fonctions de perte des modèles. On commence par une idée fondamentale : une estimation est aléatoire.",
        )

        # 1. Un estimateur change d'un échantillon à l'autre
        rng = np.random.default_rng(3)
        rep = axes((0, 10, 1), (0, 1, 1), 9, 0.01).shift(DOWN * 0.3)
        rep.y_axis.set_opacity(0)
        vraie = Line(rep.c2p(5, 0) + DOWN * 0.4, rep.c2p(5, 0) + UP * 1.6, color=ORANGE, stroke_width=4)
        nom_vraie = texte("vraie moyenne μ = 5", 24, ORANGE).next_to(vraie, UP, buff=0.15)
        titre = texte("la moyenne de 10 valeurs, pour 12 échantillons différents", 26, ENCRE).to_edge(UP, buff=0.5)
        with self.dire("On veut connaître une moyenne inconnue, et on la calcule sur un échantillon. Mais avec un autre échantillon, on obtiendrait un autre nombre."):
            self.play(FadeIn(titre), Create(rep), Create(vraie), FadeIn(nom_vraie), run_time=1.4)
        estimations = rng.normal(5, 3, size=(12, 10)).mean(axis=1)
        points = VGroup(*[Dot(rep.c2p(e, 0) + UP * 0.25 * (i % 4 + 1) * 0.6, radius=0.09, color=ACCENT) for i, e in enumerate(estimations)])
        conclusion = encadre(texte("un estimateur est une variable aléatoire", 28, ACCENT)).shift(DOWN * 2)
        with self.dire("Un estimateur est donc lui-même une variable aléatoire, avec une loi, une espérance et une variance."):
            self.play(LaggedStart(*[FadeIn(p, scale=0.5) for p in points], lag_ratio=0.15), run_time=2.2)
            self.play(FadeIn(conclusion), run_time=0.8)
        self.nettoyer()

        # 2. Les quatre cibles
        positions = [np.array([-4.2, 1.4, 0]), np.array([-1.4, 1.4, 0]), np.array([1.4, 1.4, 0]), np.array([4.2, 1.4, 0])]
        cas = [(0, 0.15, "biais faible\nvariance faible", VERT), (0.6, 0.15, "biais fort\nvariance faible", ORANGE),
               (0, 0.45, "biais faible\nvariance forte", ORANGE), (0.6, 0.45, "biais fort\nvariance forte", ROUGE)]
        cibles = VGroup()
        tirs = VGroup()
        noms = VGroup()
        for pos, (d, s, t, c) in zip(positions, cas):
            fond, pts, nom = cible(pos, rng, d, s, t, c)
            cibles.add(fond)
            tirs.add(pts)
            noms.add(nom)
        with self.dire("L'image classique est celle d'une cible. Le biais décale les tirs : c'est l'erreur systématique. La variance les disperse : c'est la fluctuation d'un échantillon à l'autre."):
            self.play(FadeIn(cibles), run_time=1)
            self.play(LaggedStart(*[FadeIn(t, lag_ratio=0.05) for t in tirs], lag_ratio=0.4), FadeIn(noms), run_time=2.5)
        formule = encadre(MathTex(r"\text{erreur} = \text{biais}^2 + \text{variance}", color=ENCRE, font_size=44)).shift(DOWN * 2.3)
        with self.dire("Et l'erreur totale se décompose simplement : biais au carré, plus variance."):
            self.play(FadeIn(formule), run_time=1.2)
        self.nettoyer()

        # 3. Pourquoi n − 1
        deux = VGroup(
            MathTex(r"\frac{1}{n}\sum (X_i - \bar X)^2", color=ROUGE, font_size=44),
            MathTex(r"\frac{1}{n-1}\sum (X_i - \bar X)^2", color=VERT, font_size=44),
        ).arrange(RIGHT, buff=1.6).shift(UP * 1.2)
        resultats = VGroup(texte("en moyenne : 3,2 (trop petit)", 24, ROUGE).next_to(deux[0], DOWN, buff=0.4),
                           texte("en moyenne : 4,0 (juste)", 24, VERT).next_to(deux[1], DOWN, buff=0.4))
        contexte = texte("échantillons de 5 valeurs d'une loi de variance 4", 24, DISCRET).to_edge(UP, buff=0.6)
        raison = texte("les écarts à x̄ sont plus petits que les écarts à la vraie moyenne", 24, ENCRE).shift(DOWN * 1.6)
        with self.dire("Pour estimer une variance, diviser par n donne une valeur systématiquement trop petite. Avec des échantillons de cinq valeurs d'une loi de variance quatre, on trouve en moyenne trois virgule deux."):
            self.play(FadeIn(contexte), Write(deux[0]), run_time=1.5)
            self.play(FadeIn(resultats[0]), run_time=0.8)
        with self.dire("En divisant par n moins un, le biais disparaît. C'est ce que fait l'option d d o f égale un en Python."):
            self.play(Write(deux[1]), FadeIn(resultats[1]), run_time=1.5)
            self.play(FadeIn(raison), run_time=0.8)
        self.nettoyer()

        # 4. Un estimateur biaisé peut être meilleur
        cs = [1, 0.8, 0.5]
        biais2 = [0, 0.04, 0.25]
        variances = [0.8, 0.512, 0.2]
        rep = axes((0, 4, 1), (0, 0.9, 0.2), 6.4, 4).shift(LEFT * 2 + DOWN * 0.5)
        piles = VGroup()
        for i, (b2, v) in enumerate(zip(biais2, variances)):
            x = i + 1
            bas_v, haut_v = rep.c2p(x, 0), rep.c2p(x, v)
            haut_b = rep.c2p(x, v + b2)
            rv = Rectangle(width=1.0, height=haut_v[1] - bas_v[1], color=ACCENT, fill_opacity=0.7, stroke_width=1).move_to(bas_v, aligned_edge=DOWN)
            rb = Rectangle(width=1.0, height=max(haut_b[1] - haut_v[1], 0.01), color=ORANGE, fill_opacity=0.8, stroke_width=1).move_to(haut_v, aligned_edge=DOWN)
            nom = texte(f"c = {cs[i]}".replace(".", ","), 22, DISCRET).next_to(bas_v, DOWN, buff=0.15)
            total = texte(f"{v + b2:.2f}".replace(".", ","), 22, ENCRE).next_to(rb, UP, buff=0.1)
            piles.add(VGroup(rv, rb, nom, total))
        legende = VGroup(texte("variance", 24, ACCENT), texte("biais²", 24, ORANGE)).arrange(DOWN, aligned_edge=LEFT).move_to([3.6, 1.6, 0])
        estimateur = MathTex(r"\hat\mu_c = c\,\bar X", color=ENCRE, font_size=44).move_to([3.6, 0.2, 0])
        conclusion = texte("un peu de biais,\nbeaucoup moins de variance :\nc'est la régularisation", 24, VERT).move_to([3.6, -1.6, 0])
        with self.dire("Surprise : un estimateur biaisé peut être meilleur. On tire la moyenne vers zéro en la multipliant par un nombre c plus petit que un."):
            self.play(Create(rep), FadeIn(legende), Write(estimateur), run_time=1.5)
        with self.dire("Le biais apparaît, mais la variance fond. L'erreur totale passe de zéro virgule quatre-vingts à zéro virgule quarante-cinq. C'est le principe de la régularisation des modèles."):
            self.play(LaggedStart(*[FadeIn(p) for p in piles], lag_ratio=0.5), run_time=2.5)
            self.play(FadeIn(conclusion), run_time=1)

        self.conclure(
            ["Un estimateur est une variable aléatoire.",
             "Erreur = biais² + variance.",
             "Variance : diviser par n − 1 (ddof=1).",
             "Un peu de biais peut réduire l'erreur totale."],
            "À retenir : on juge un estimateur à son erreur totale, pas seulement à son biais. Place au cours ! Bonne découverte.",
        )
