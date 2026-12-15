"""Vidéo d'introduction : les réseaux récurrents, LSTM et GRU (bloc 3, semaine 29, cours 4)."""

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
            "Bloc 3 · Semaine 29 · Cours 4", "Réseaux récurrents, LSTM et GRU",
            "Lire une séquence pas à pas, en gardant une mémoire.",
        )

        # 1. Le RNN
        formule = MathTex(r"h_t = \tanh(W_x x_t + W_h h_{t-1} + b)", color=ACCENT).scale(1.2).shift(UP * 0.8)
        sens = texte("un même bloc, appliqué à chaque pas", 28).next_to(formule, DOWN, buff=0.6)
        with self.dire("Un réseau récurrent applique le même bloc à chaque pas de la séquence. Son état caché résume ce qu'il a déjà lu."):
            self.play(Write(formule), run_time=1.2)
            self.play(FadeIn(sens), run_time=0.6)
        self.nettoyer()

        # 2. Le gradient qui s'évanouit
        ratios = tableau([["longueur", "RNN", "LSTM", "LSTM, oubli à 3"], ["20", "4e-6", "7e-5", "0,95"],
                          ["50", "4e-14", "2e-10", "1,06"], ["100", "5e-27", "7e-20", "0,65"]],
                         taille=22, largeur=2.8, hauteur=0.62).shift(UP * 0.3)
        note = texte("gradient au premier pas / au dernier", 24, DISCRET).to_edge(DOWN, buff=0.8)
        with self.dire("Le gradient qui remonte au premier pas s'évanouit dans un RNN simple. Les portes du LSTM, avec une porte d'oubli bien initialisée, le laissent passer."):
            self.play(FadeIn(ratios), run_time=1.4)
            self.play(FadeIn(note), run_time=0.6)
        self.nettoyer()

        # 3. Sur le mil
        mil = tableau([["prévision", "MAE"], ["naïve", "18,1"], ["LSTM sans arrêt précoce", "26,1"],
                       ["LSTM, arrêt précoce", "18,4"], ["GRU, arrêt précoce", "18,5"]],
                      taille=22, largeur=4.0, hauteur=0.6).shift(UP * 0.3)
        message = texte("une série courte : le modèle simple gagne", 24, ORANGE).to_edge(DOWN, buff=0.8)
        with self.dire("Sur le prix du mil, un LSTM sans précaution surapprend. Avec l'arrêt précoce, il rejoint la prévision naïve, sans la battre."):
            self.play(FadeIn(mil), run_time=1.4)
            self.play(FadeIn(message), run_time=0.6)

        self.conclure(
            ["RNN : un état mis à jour à chaque pas.",
             "Le gradient s'évanouit.",
             "LSTM et GRU : des portes.",
             "Toujours comparer à un modèle simple."],
            "À retenir : les récurrents gardent la mémoire, mais ils ont besoin de données. Place au cours ! Bonne découverte.",
        )
