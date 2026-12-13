"""Vidéo d'introduction : mélanges gaussiens et algorithme EM (bloc 2, semaine 20, cours 2)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def ouvrir(self, surtitre: str, intitule: str, phrase: str):
        """Titre trop long pour la largeur de l'écran : on le réduit au lieu de le couper."""
        with self.dire(phrase):
            haut = texte(surtitre, 24, DISCRET)
            grand = texte(intitule, 50)
            if grand.width > 12.4:
                grand.scale_to_fit_width(12.4)
            trait = Line(LEFT * 2.5, RIGHT * 2.5, color=ACCENT, stroke_width=4)
            ecran = VGroup(haut, grand, trait).arrange(DOWN, buff=0.35)
            self.play(FadeIn(haut, shift=UP * 0.2), Write(grand), run_time=1.6)
            self.play(FadeIn(trait), run_time=0.5)
        self.play(FadeOut(ecran), run_time=0.6)

    def construct(self):
        self.ouvrir(
            "Bloc 2 · Semaine 20 · Cours 2", "Mélanges gaussiens et algorithme EM",
            "Et si chaque groupe était une loi normale, et le groupe de chaque point, une variable cachée ?",
        )

        # 1. Le modèle
        modele = MathTex(r"p(\vec x) = \sum_{k=1}^{K} \pi_k\, \mathcal{N}(\vec x \mid \vec\mu_k, \Sigma_k)", color=ENCRE, font_size=46).shift(UP * 1.6)
        recette = VGroup(
            texte("1. tirer un groupe caché z avec les probabilités π", 26, ENCRE),
            texte("2. tirer x selon la loi normale de ce groupe", 26, ENCRE),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.3).shift(DOWN * 0.4)
        with self.dire("Un mélange gaussien raconte comment les données sont nées : on tire d'abord un groupe, caché, puis un point selon la loi normale de ce groupe."):
            self.play(Write(modele), run_time=1.6)
            self.play(FadeIn(recette, lag_ratio=0.4), run_time=1.2)
        self.nettoyer()

        # 2. EM sur six points
        ax = Axes(x_range=[-1, 11, 1], y_range=[0, 0.55, 0.1], x_length=10, y_length=3.6, tips=False,
                  axis_config={"color": DISCRET, "include_ticks": True}).shift(DOWN * 0.6)
        xs = [1, 2, 3, 7, 8, 9]
        points = VGroup(*[Dot(ax.c2p(x, 0), radius=0.09, color=ENCRE) for x in xs])
        etats = [
            ("départ", (0.5, 2.5, 2.0), (0.5, 6.5, 2.0)),
            ("itération 1", (0.471, 2.169, 1.356), (0.529, 7.525, 1.769)),
            ("itération 3", (0.5, 2.0, 0.816), (0.5, 8.0, 0.817)),
        ]

        def courbe(pi, mu, s, couleur):
            return ax.plot(lambda x: pi * np.exp(-((x - mu) ** 2) / (2 * s * s)) / (s * np.sqrt(2 * np.pi)),
                           x_range=[-1, 11, 0.05], color=couleur, stroke_width=4)

        nom, a, b = etats[0]
        c1, c2 = courbe(*a, ACCENT), courbe(*b, ORANGE)
        etiquette = texte(nom, 26, ENCRE).to_edge(UP, buff=0.5)
        with self.dire("Six points sur une droite, et deux gaussiennes mal placées au départ."):
            self.play(Create(ax), FadeIn(points), run_time=1)
            self.play(Create(c1), Create(c2), FadeIn(etiquette), run_time=1.2)
        regles = VGroup(
            texte("étape E : responsabilités, par la formule de Bayes", 22, ACCENT),
            texte("étape M : moyennes, écarts-types et poids pondérés", 22, ORANGE),
        ).arrange(DOWN, buff=0.15).next_to(etiquette, DOWN, buff=0.25)
        with self.dire("L'étape E calcule, pour chaque point, la probabilité qu'il vienne de chaque gaussienne. L'étape M recalcule chaque gaussienne avec ces poids."):
            self.play(FadeIn(regles), run_time=1)
        for (nom, a, b), phrase in zip(etats[1:], [
            "Après une itération, les gaussiennes se rapprochent des deux groupes.",
            "Après trois itérations, elles se sont fixées : moyennes deux et huit. La vraisemblance a monté à chaque étape.",
        ]):
            with self.dire(phrase):
                self.play(Transform(c1, courbe(*a, ACCENT)), Transform(c2, courbe(*b, ORANGE)),
                          Transform(etiquette, texte(nom, 26, ENCRE).move_to(etiquette)), run_time=1.6)
        self.nettoyer()

        # 3. Ce qu'apporte le mélange
        atouts = VGroup(
            texte("affectations souples : une mesure d'incertitude", 26, ENCRE),
            texte("groupes elliptiques, grâce aux covariances", 26, ENCRE),
            texte("une densité : générer, détecter des anomalies", 26, ENCRE),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.3).shift(UP * 1.4)
        bic = MathTex(r"\mathrm{BIC} = -2\,\ell(\hat\theta) + p \log n", color=ACCENT, font_size=40).shift(DOWN * 1.2)
        note = texte("vins : le BIC est minimal pour 3 composantes", 24, DISCRET).next_to(bic, DOWN, buff=0.35)
        with self.dire("Par rapport aux K-means, le mélange donne des affectations souples, des groupes elliptiques, et une densité, utile pour repérer les cas atypiques."):
            self.play(FadeIn(atouts, lag_ratio=0.3), run_time=1.4)
        with self.dire("Pour choisir le nombre de composantes, on pénalise la vraisemblance par le nombre de paramètres : c'est le BIC."):
            self.play(Write(bic), FadeIn(note), run_time=1.2)

        self.conclure(
            ["Mélange : un groupe caché, puis une gaussienne.",
             "EM : étape E (responsabilités), étape M.",
             "La vraisemblance monte, vers un maximum local.",
             "BIC pour K ; densité pour les anomalies."],
            "À retenir : EM devine les groupes cachés, puis réestime, et recommence. Place au cours ! Bonne découverte.",
        )
