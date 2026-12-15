"""Vidéo d'introduction : construire un mini-GPT (bloc 3, semaine 30, cours 4)."""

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
            "Bloc 3 · Semaine 30 · Cours 4", "Construire un mini-GPT",
            "Prédire le caractère suivant, puis écrire en boucle.",
        )

        # 1. L'architecture
        pile = VGroup(
            carte(texte("embeddings + positions", 24), ACCENT),
            carte(texte("4 blocs Transformer causaux", 24), VERT),
            carte(texte("tête : un score par caractère", 24), ORANGE),
        ).arrange(DOWN, buff=0.4).shift(UP * 0.3)
        note = texte("837 484 paramètres", 26, DISCRET).to_edge(DOWN, buff=0.8)
        with self.dire("Un mini-GPT : des embeddings de caractères et de positions, quatre blocs Transformer avec un masque causal, et une tête qui donne un score à chaque caractère suivant possible."):
            self.play(FadeIn(pile, lag_ratio=0.3), run_time=1.6)
            self.play(FadeIn(note), run_time=0.6)
        self.nettoyer()

        # 2. Les résultats
        pertes = tableau([["modèle", "entropie croisée"], ["unigramme", "3,33"], ["bigramme", "2,50"],
                          ["mini-GPT, validation", "1,24"]],
                         taille=24, largeur=4.0, hauteur=0.62).shift(UP * 0.3)
        message = texte("entraîné sur les cours des semaines 1 à 27", 24, DISCRET).to_edge(DOWN, buff=0.9)
        with self.dire("Entraîné sur les textes du parcours, il divise par deux l'erreur du modèle qui ne regarde que le caractère précédent."):
            self.play(FadeIn(pertes), run_time=1.4)
            self.play(FadeIn(message), run_time=0.6)
        self.nettoyer()

        # 3. Générer
        points = VGroup(
            texte("la forme des cours : oui", 28, VERT),
            texte("le sens et les calculs : non", 28, ROUGE),
            texte("température : sûreté contre variété", 28),
        ).arrange(DOWN, buff=0.5, aligned_edge=LEFT)
        with self.dire("Le texte généré imite très bien la forme des cours, mais il n'a pas de sens et ses calculs sont faux. La température règle le compromis entre sûreté et variété."):
            self.play(FadeIn(points, lag_ratio=0.3), run_time=1.6)

        self.conclure(
            ["Prédire le symbole suivant.",
             "Blocs causaux empilés.",
             "1,24 contre 2,50 pour le bigramme.",
             "Même architecture que les grands modèles."],
            "À retenir : un GPT, c'est un modèle de langage qui prédit la suite. Place au cours ! Bonne découverte.",
        )
