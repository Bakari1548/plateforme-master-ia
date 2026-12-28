"""Vidéo d'introduction : examen blanc corrigé du bloc 2 (bloc 2, semaine 23, cours 4)."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 2 · Semaine 23 · Cours 4", "Examen blanc corrigé",
            "Pour finir le bloc, un examen blanc au format d'une épreuve écrite de master.",
        )

        # 1. Le format
        format_ = VGroup(
            carte(VGroup(texte("3 heures", 30, ACCENT), texte("d'une traite", 20, DISCRET)).arrange(DOWN, buff=0.1), ACCENT),
            carte(VGroup(texte("5 problèmes", 30, ORANGE), texte("à rédiger", 20, DISCRET)).arrange(DOWN, buff=0.1), ORANGE),
            carte(VGroup(texte("20 points", 30, VERT), texte("barème détaillé", 20, DISCRET)).arrange(DOWN, buff=0.1), VERT),
        ).arrange(RIGHT, buff=0.6).shift(UP * 1.2)
        consigne = texte("sur papier, sans cours ni Python, une calculatrice simple", 24, DISCRET).shift(DOWN * 0.3)
        with self.dire("Trois heures, cinq problèmes, vingt points. Sur papier, sans cours ni Python : comme une épreuve écrite de première année de master."):
            self.play(FadeIn(format_, lag_ratio=0.3), run_time=1.4)
            self.play(FadeIn(consigne), run_time=0.6)
        self.nettoyer()

        # 2. Les problèmes
        problemes = tableau([["problème", "domaine", "points"],
                             ["1", "régularisation", "5"],
                             ["2", "classification", "5"],
                             ["3", "arbres et noyaux", "4"],
                             ["4", "non supervisé", "3"],
                             ["5", "méthodologie", "3"]],
                            taille=22, largeur=3.4, hauteur=0.6)
        with self.dire("Les cinq problèmes couvrent le bloc : la régularisation, les métriques de classification, les arbres et les noyaux, l'apprentissage non supervisé, et la méthodologie d'un projet."):
            self.play(FadeIn(problemes), run_time=1.4)
        self.nettoyer()

        # 3. Se corriger
        etapes = liste(["faire l'examen d'une traite",
                        "ouvrir les corrections problème par problème",
                        "se noter avec le barème",
                        "reprendre les semaines des points perdus"], 28)
        objectif = texte("objectif : au moins 12 sur 20", 28, VERT).to_edge(DOWN, buff=0.9)
        with self.dire("Ensuite seulement, ouvrez les corrections détaillées, notez-vous honnêtement, et reprenez les semaines où vous avez perdu le plus de points. Visez au moins douze sur vingt."):
            self.play(FadeIn(etapes, lag_ratio=0.3), run_time=1.6)
            self.play(FadeIn(objectif), run_time=0.6)

        self.conclure(
            ["Rédiger, pas seulement reconnaître.",
             "Temps limité, sans aide.",
             "Se corriger avec le barème.",
             "Retravailler ses points faibles."],
            "À retenir : un examen se prépare en s'entraînant comme le jour J. Bon courage !",
        )
