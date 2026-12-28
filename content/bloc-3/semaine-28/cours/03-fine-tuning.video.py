"""Vidéo d'introduction : le fine-tuning (bloc 3, semaine 28, cours 3)."""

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
            "Bloc 3 · Semaine 28 · Cours 3", "Le fine-tuning",
            "Et si l'on laissait aussi apprendre le corps du réseau ?",
        )

        # 1. Les trois réglages
        reglages = VGroup(
            texte("1. petit taux pour le corps : 1e-4", 28),
            texte("2. taux plus grand pour la tête : 1e-3", 28),
            texte("3. dégel progressif : la tête d'abord", 28),
        ).arrange(DOWN, buff=0.5, aligned_edge=LEFT).shift(UP * 0.3)
        risque = texte("le risque : abîmer les bons filtres", 26, ROUGE).to_edge(DOWN, buff=0.9)
        with self.dire("Le fine-tuning entraîne aussi le corps. Le risque est d'abîmer ses filtres, surtout au début, quand la tête est aléatoire. Trois réglages le protègent."):
            self.play(FadeIn(reglages, lag_ratio=0.3), run_time=1.6)
            self.play(FadeIn(risque), run_time=0.6)
        self.nettoyer()

        # 2. Les résultats
        resultats = tableau([["méthode", "10 / chiffre", "100 / chiffre"], ["de zéro", "85,9 %", "97,5 %"],
                             ["extraction", "90,0 %", "98,5 %"], ["tout à 1e-3", "89,1 %", "97,6 %"],
                             ["corps 1e-4, tête 1e-3", "89,7 %", "98,6 %"]],
                            taille=22, largeur=3.9, hauteur=0.6).shift(UP * 0.3)
        message = texte("peu d'images : l'extraction suffit", 24, VERT).to_edge(DOWN, buff=0.7)
        with self.dire("Avec dix images par chiffre, l'extraction fait au moins aussi bien. Avec cent, le fine-tuning à taux différents la rattrape. Un seul grand taux est le moins stable."):
            self.play(FadeIn(resultats), run_time=1.4)
            self.play(FadeIn(message), run_time=0.6)
        self.nettoyer()

        # 3. Quand choisir
        regle = VGroup(
            texte("peu de données, cible proche : extraction", 28),
            texte("beaucoup de données, cible éloignée : fine-tuning", 28),
            texte("toujours comparer à l'extraction", 28, ACCENT),
        ).arrange(DOWN, buff=0.5, aligned_edge=LEFT)
        with self.dire("La règle pratique : peu de données ou une cible proche, extraction ; beaucoup de données et une cible éloignée, fine-tuning. Et toujours comparer à l'extraction."):
            self.play(FadeIn(regle, lag_ratio=0.3), run_time=1.6)

        self.conclure(
            ["Le fine-tuning adapte aussi le corps.",
             "Petit taux pour le corps.",
             "Dégel progressif possible.",
             "L'extraction reste la référence."],
            "À retenir : un fine-tuning bien réglé, c'est d'abord un petit taux. Place au cours ! Bonne découverte.",
        )
