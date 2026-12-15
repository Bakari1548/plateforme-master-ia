"""Vidéo d'introduction : les modèles autorégressifs et ARIMA (bloc 3, semaine 29, cours 2)."""

import sys
from pathlib import Path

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
            "Bloc 3 · Semaine 29 · Cours 2", "Modèles autorégressifs et ARIMA",
            "Prévoir une série à partir de son propre passé.",
        )

        # 1. L'AR(1)
        formule = MathTex(r"y_t = c + \varphi\, y_{t-1} + \varepsilon_t", color=ACCENT).scale(1.3).shift(UP * 0.8)
        ajuste = texte("mil : φ = 0,952, presque 1", 28).next_to(formule, DOWN, buff=0.6)
        sens = texte("φ = 1 : marche aléatoire, prévision naïve", 26, DISCRET).next_to(ajuste, DOWN, buff=0.4)
        with self.dire("Un modèle autorégressif d'ordre un prévoit la valeur à partir de la précédente. Sur le mil, le coefficient vaut zéro virgule neuf cinq : la série est presque une marche aléatoire."):
            self.play(Write(formule), run_time=1.2)
            self.play(FadeIn(ajuste), run_time=0.6)
            self.play(FadeIn(sens), run_time=0.6)
        self.nettoyer()

        # 2. Stationnarité
        etapes = VGroup(
            texte("test ADF sur le prix : p = 0,50", 28),
            texte("sur les différences : p < 0,001", 28),
            texte("ARIMA(p, d, q) : d = nombre de différences", 28, ACCENT),
            texte("ACF et PACF pour choisir p et q", 28),
        ).arrange(DOWN, buff=0.45, aligned_edge=LEFT)
        with self.dire("Le prix n'est pas stationnaire, ses variations le sont. On différencie une fois, puis on lit les autocorrélations simples et partielles pour choisir les ordres."):
            self.play(FadeIn(etapes, lag_ratio=0.3), run_time=1.8)
        self.nettoyer()

        # 3. Le verdict
        verdict = tableau([["modèle", "MAE glissante"], ["naïve", "18,1"], ["AR(1)", "17,9"], ["AR(2)", "18,4"],
                           ["ARIMA(1,1,1)", "19,4"], ["SARIMA saisonnier", "18,4"]],
                          taille=22, largeur=3.6, hauteur=0.58).shift(UP * 0.3)
        message = texte("aucun ne bat vraiment la naïve", 24, ROUGE).to_edge(DOWN, buff=0.6)
        with self.dire("En prévision glissante sur trois ans, l'AR un gagne deux dixièmes, les autres font moins bien que la naïve. Une leçon d'humilité."):
            self.play(FadeIn(verdict), run_time=1.4)
            self.play(FadeIn(message), run_time=0.6)

        self.conclure(
            ["AR : le passé prédit le présent.",
             "Différencier pour stationnariser.",
             "ACF et PACF guident les ordres.",
             "Juger contre la naïve."],
            "À retenir : un modèle classique bien évalué vaut mieux qu'un modèle complexe mal évalué. Place au cours ! Bonne découverte.",
        )
