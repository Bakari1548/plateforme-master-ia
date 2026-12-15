"""Vidéo d'introduction : les embeddings de mots (bloc 3, semaine 29, cours 3)."""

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
            "Bloc 3 · Semaine 29 · Cours 3", "Les embeddings de mots",
            "Un vecteur par mot, pour que des mots proches aient des vecteurs proches.",
        )

        # 1. L'idée
        idee = VGroup(
            texte("« un mot se connaît à ses voisins »", 30, ACCENT),
            texte("word2vec : prédire les mots autour", 28),
            texte("chaque mot devient un vecteur de 100 nombres", 28),
        ).arrange(DOWN, buff=0.55)
        with self.dire("L'idée : un mot se connaît à ses voisins. Word2vec apprend, pour chaque mot, un vecteur qui permet de prédire les mots qui l'entourent."):
            self.play(FadeIn(idee, lag_ratio=0.3), run_time=1.6)
        self.nettoyer()

        # 2. Sur nos cours
        sims = tableau([["paire de mots", "cosinus"], ["ridge, lasso", "0,76"], ["ligne, colonne", "0,70"],
                        ["précision, rappel", "0,65"], ["gradient, image", "0,25"]],
                       taille=22, largeur=3.6, hauteur=0.6).shift(UP * 0.3)
        note = texte("corpus : les cours des semaines 1 à 27", 24, DISCRET).to_edge(DOWN, buff=0.8)
        with self.dire("Entraîné sur les textes de ce parcours, le modèle rapproche ridge et lasso, ou précision et rappel, sans qu'on le lui dise."):
            self.play(FadeIn(sims), run_time=1.4)
            self.play(FadeIn(note), run_time=0.6)
        self.nettoyer()

        # 3. Dans un réseau
        couche = VGroup(
            texte("nn.Embedding(2703, 100)", 32, ACCENT),
            texte("une table : un vecteur par mot du vocabulaire", 28),
            texte("apprise de zéro, ou initialisée par word2vec", 28),
        ).arrange(DOWN, buff=0.55)
        with self.dire("Dans un réseau, c'est une simple table : une ligne par mot. On peut l'apprendre de zéro, ou partir de vecteurs pré-entraînés."):
            self.play(FadeIn(couche, lag_ratio=0.3), run_time=1.6)

        self.conclure(
            ["Un vecteur dense par mot.",
             "Appris du contexte des mots.",
             "Similarité cosinus.",
             "nn.Embedding : première couche."],
            "À retenir : les embeddings sont la porte d'entrée du texte dans les réseaux. Place au cours ! Bonne découverte.",
        )
