"""Vidéo d'introduction : les modèles pré-entraînés (bloc 3, semaine 28, cours 1)."""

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
            "Bloc 3 · Semaine 28 · Cours 1", "Les modèles pré-entraînés",
            "Pourquoi repartir de zéro quand un réseau a déjà appris à voir ?",
        )

        # 1. Le principe
        source = carte(texte("source : MNIST\n3 500 chiffres", 24), ACCENT)
        corps = carte(texte("corps\n(convolutions)", 24), VERT)
        cible = carte(texte("cible : chiffres 8×8\npeu d'exemples", 24), ORANGE)
        VGroup(source, corps, cible).arrange(RIGHT, buff=1.0).shift(UP * 0.4)
        f1 = Arrow(source.get_right(), corps.get_left(), buff=0.1, color=DISCRET)
        f2 = Arrow(corps.get_right(), cible.get_left(), buff=0.1, color=DISCRET)
        note = texte("on réutilise ce que le réseau a appris : bords, traits, formes", 24, DISCRET).to_edge(DOWN, buff=0.9)
        with self.dire("Un réseau entraîné sur une grande tâche source a appris des bords, des traits et des formes. On réutilise ce corps sur une tâche cible, avec peu d'exemples."):
            self.play(FadeIn(source), GrowArrow(f1), FadeIn(corps), run_time=1.4)
            self.play(GrowArrow(f2), FadeIn(cible), run_time=1.0)
            self.play(FadeIn(note), run_time=0.6)
        self.nettoyer()

        # 2. Où les trouver
        sources = VGroup(
            texte("torchvision : ResNet, EfficientNet, ViT", 28),
            texte("timm : des centaines de modèles d'images", 28),
            texte("Hugging Face : images, textes, sons", 28),
            texte("même prétraitement qu'à l'entraînement", 28, ACCENT),
        ).arrange(DOWN, buff=0.45, aligned_edge=LEFT)
        with self.dire("On les trouve dans torchvision, timm ou sur Hugging Face. Une règle : appliquer exactement le prétraitement de l'entraînement d'origine, et lire la licence."):
            self.play(FadeIn(sources, lag_ratio=0.3), run_time=1.8)
        self.nettoyer()

        # 3. L'expérience
        resultats = tableau([["images par chiffre", "de zéro", "transfert"], ["2", "69,3 %", "75,2 %"],
                             ["10", "85,9 %", "90,0 %"], ["100", "97,5 %", "98,5 %"]],
                            taille=24, largeur=3.2, hauteur=0.62).shift(UP * 0.3)
        message = texte("le gain est grand quand les données sont rares", 24, VERT).to_edge(DOWN, buff=0.9)
        with self.dire("Sur notre expérience, avec deux images par chiffre, le transfert gagne six points. Avec cent, l'écart n'est plus que d'un point."):
            self.play(FadeIn(resultats), run_time=1.4)
            self.play(FadeIn(message), run_time=0.6)

        self.conclure(
            ["Un réseau pré-entraîné a appris à voir.",
             "torchvision, timm, Hugging Face.",
             "Même prétraitement, licence, biais.",
             "Gain maximal avec peu de données."],
            "À retenir : un modèle pré-entraîné est un excellent point de départ. Place au cours ! Bonne découverte.",
        )
