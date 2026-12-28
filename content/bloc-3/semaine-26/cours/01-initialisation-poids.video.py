"""Vidéo d'introduction : l'initialisation des poids (bloc 3, semaine 26, cours 1)."""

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
            "Bloc 3 · Semaine 26 · Cours 1", "L’initialisation des poids",
            "Cette semaine, on apprend à réussir un entraînement. Premier suspect : l'initialisation.",
        )

        # 1. Le signal à travers dix couches
        lignes = tableau([["poids", "couche 10", "test (20 ép.)"], ["N(0 ; 0,01²)", "8 × 10⁻¹⁴", "10,2 %"],
                          ["défaut PyTorch", "0,049", "10,2 %"], ["He", "0,23", "96,9 %"], ["N(0 ; 1)", "8 × 10⁶", "nan"]],
                         taille=24, largeur=3.4, hauteur=0.62).shift(UP * 0.4)
        message = texte("trop petits : le signal s'éteint · trop grands : il explose", 24, ROUGE).to_edge(DOWN, buff=0.9)
        with self.dire("Un réseau de dix couches, et seule l'échelle des poids de départ change. Trop petits, le signal s'éteint ; trop grands, il explose. Seule l'initialisation de He permet d'apprendre."):
            self.play(FadeIn(lignes), run_time=1.4)
            self.play(FadeIn(message), run_time=0.8)
        self.nettoyer()

        # 2. Les gradients
        grad = VGroup(
            texte("défaut : gradient de la 1re couche", 26, ENCRE),
            texte("500 fois plus petit que celui de la sortie", 26, ROUGE),
            texte("He : même ordre de grandeur partout", 26, VERT),
        ).arrange(DOWN, buff=0.4)
        with self.dire("Les gradients suivent le même chemin. Avec l'initialisation par défaut, la première couche reçoit un gradient cinq cents fois plus petit que la sortie : elle n'apprend presque pas."):
            self.play(FadeIn(grad, lag_ratio=0.3), run_time=1.5)
        self.nettoyer()

        # 3. La règle
        regle = VGroup(
            texte("conserver la variance d'une couche à l'autre", 28, ACCENT),
            MathTex(r"\text{He (ReLU)} : \ \mathrm{Var}(w) = 2/d", color=ENCRE),
            MathTex(r"\text{Xavier (tanh)} : \ \mathrm{Var}(w) = 2/(d + d')", color=ENCRE),
        ).arrange(DOWN, buff=0.5)
        with self.dire("La règle : conserver la variance des activations et des gradients d'une couche à l'autre. He pour ReLU, Xavier pour tanh et la sigmoïde."):
            self.play(FadeIn(regle, lag_ratio=0.3), run_time=1.5)

        self.conclure(
            ["L'échelle se multiplie à chaque couche.",
             "He pour ReLU, Xavier pour tanh.",
             "Le défaut de PyTorch ne suffit pas en profondeur.",
             "Mesurer activations et gradients avant d'entraîner."],
            "À retenir : un réseau profond commence par une bonne initialisation. Place au cours ! Bonne découverte.",
        )
