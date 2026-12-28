"""Vidéo d'introduction : la régression logistique (bloc 2, semaine 17, cours 1)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 2 · Semaine 17 · Cours 1", "La régression logistique",
            "Prédire une classe plutôt qu'un nombre : voici la régression logistique, le classifieur de base.",
        )

        # 1. La sigmoïde
        rep = axes((-6, 6, 2), (0, 1, 0.5), 8, 3.8).shift(DOWN * 0.4)
        courbe = rep.plot(lambda z: 1 / (1 + np.exp(-z)), color=ACCENT, stroke_width=4)
        seuil = DashedLine(rep.c2p(-6, 0.5), rep.c2p(6, 0.5), color=ORANGE, stroke_width=2)
        nom_x = texte("z = w₀ + w₁x₁ + w₂x₂ + …", 24, DISCRET).next_to(rep, DOWN, buff=0.25)
        formule = MathTex(r"\hat p = \sigma(z) = \frac{1}{1 + e^{-z}}", color=ENCRE, font_size=44).to_edge(UP, buff=0.4)
        with self.dire("On calcule d'abord une combinaison des variables, comme en régression linéaire. Puis la fonction sigmoïde l'écrase entre zéro et un : c'est la probabilité de la classe positive."):
            self.play(Write(formule), run_time=1.2)
            self.play(Create(rep), FadeIn(nom_x), run_time=0.8)
            self.play(Create(courbe), run_time=1.5)
        etiquette = texte("seuil 0,5", 22, ORANGE).next_to(seuil, UP, buff=0.15).align_to(rep, LEFT)
        with self.dire("Au-dessus d'un demi, on prédit la classe positive. La frontière entre les deux classes est donc l'endroit où z s'annule : une droite, ou un plan."):
            self.play(Create(seuil), FadeIn(etiquette), run_time=1)
        self.nettoyer()

        # 2. Apprendre et lire
        perte = MathTex(r"L = -\sum \big[\, y_i \ln \hat p_i + (1 - y_i) \ln(1 - \hat p_i) \,\big]", color=ENCRE, font_size=40).shift(UP * 1.6)
        sous = texte("l'entropie croisée, minimisée par descente de gradient", 24, DISCRET).next_to(perte, DOWN, buff=0.3)
        with self.dire("Le modèle apprend en minimisant l'entropie croisée : elle punit sévèrement une probabilité faible donnée à la vraie classe."):
            self.play(Write(perte), run_time=1.6)
            self.play(FadeIn(sous), run_time=0.6)
        cote = VGroup(
            texte("tumeurs du sein : rayon et texture", 26, ENCRE),
            texte("rayon : coefficient 1,014 → cote × 2,76", 26, ACCENT),
            texte("texture : coefficient 0,181 → cote × 1,20", 26, ACCENT),
        ).arrange(DOWN, buff=0.3).shift(DOWN * 1.3)
        with self.dire("Chaque coefficient se lit comme un facteur sur la cote. Sur les tumeurs du sein, un millimètre de rayon en plus multiplie la cote de malignité par deux virgule soixante-seize."):
            self.play(FadeIn(cote, lag_ratio=0.3), run_time=1.5)
        self.nettoyer()

        # 3. Le résultat
        score = carte(texte("92,3 % de tumeurs bien classées avec 2 variables", 30, VERT), VERT).shift(UP * 0.8)
        tout = texte("98,6 % avec les 30 variables standardisées", 28, ENCRE).shift(DOWN * 0.6)
        reg = texte("C règle la régularisation : petit C, forte régularisation", 26, ORANGE).shift(DOWN * 1.8)
        with self.dire("Avec deux mesures, le modèle classe correctement plus de neuf tumeurs sur dix ; avec les trente, presque quatre-vingt-dix-neuf pour cent. Et le paramètre C règle la régularisation de la semaine dernière."):
            self.play(FadeIn(score), run_time=0.8)
            self.play(FadeIn(tout), run_time=0.6)
            self.play(FadeIn(reg), run_time=0.6)

        self.conclure(
            ["p̂ = σ(w · x) : une probabilité.",
             "Perte : l'entropie croisée.",
             "Coefficient : facteur sur la cote.",
             "C : inverse de la régularisation."],
            "À retenir : une combinaison linéaire, une sigmoïde, et des probabilités. Place au cours ! Bonne découverte.",
        )
