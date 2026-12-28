"""Vidéo d'introduction : séries temporelles et validation dans le temps (bloc 3, semaine 29, cours 1)."""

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
            "Bloc 3 · Semaine 29 · Cours 1", "Séries temporelles et validation dans le temps",
            "Prévoir le prix du mil, sans tricher avec le futur.",
        )

        # 1. La série
        faits = tableau([["prix du mil, Kaolack", "valeur"], ["mois", "238 (2007-2026)"], ["moyenne", "214 FCFA/kg"],
                         ["maximum", "475 (sept. 2022)"], ["autocorrélation à 1 mois", "0,92"]],
                        taille=22, largeur=4.0, hauteur=0.6).shift(UP * 0.3)
        note = texte("soudure : + 9 % en septembre", 24, ORANGE).to_edge(DOWN, buff=0.8)
        with self.dire("Notre série : le prix mensuel du mil à Kaolack, de deux mille sept à deux mille vingt-six. Une tendance, une saison avec la soudure, et une très forte persistance."):
            self.play(FadeIn(faits), run_time=1.4)
            self.play(FadeIn(note), run_time=0.6)
        self.nettoyer()

        # 2. La règle d'or
        axe = NumberLine(x_range=[0, 10, 1], length=10, include_numbers=False, color=DISCRET).shift(UP * 0.5)
        entr = Rectangle(width=7, height=0.5, fill_color=ACCENT, fill_opacity=0.5, stroke_width=0).move_to(axe.n2p(3.5) + UP * 0.6)
        test = Rectangle(width=3, height=0.5, fill_color=ORANGE, fill_opacity=0.6, stroke_width=0).move_to(axe.n2p(8.5) + UP * 0.6)
        l1 = texte("entraînement : le passé", 22, ENCRE).next_to(entr, UP, buff=0.15)
        l2 = texte("test : le futur", 22, ENCRE).next_to(test, UP, buff=0.15)
        regle = texte("jamais de données du futur pour apprendre", 26, ROUGE).to_edge(DOWN, buff=1.0)
        with self.dire("La règle d'or : on apprend sur le passé et l'on teste sur la période la plus récente. Une validation croisée mélangée utilise le futur, et elle est trop optimiste."):
            self.play(Create(axe), FadeIn(entr), FadeIn(l1), run_time=1.2)
            self.play(FadeIn(test), FadeIn(l2), run_time=0.8)
            self.play(FadeIn(regle), run_time=0.6)
        self.nettoyer()

        # 3. Les références
        refs = tableau([["prévision", "MAE (FCFA/kg)"], ["naïve : le dernier prix", "18,1"], ["régression, 12 retards", "19,8"],
                        ["moyenne du passé", "35,9"], ["naïve saisonnière", "67,6"]],
                       taille=22, largeur=4.0, hauteur=0.6).shift(UP * 0.3)
        message = texte("la naïve est difficile à battre", 24, VERT).to_edge(DOWN, buff=0.8)
        with self.dire("Sur les trois dernières années, la prévision naïve, qui répète le dernier prix, se trompe de dix-huit francs en moyenne. Elle bat une régression sur douze mois passés."):
            self.play(FadeIn(refs), run_time=1.4)
            self.play(FadeIn(message), run_time=0.6)

        self.conclure(
            ["Tendance, saison, persistance.",
             "Tester sur la période la plus récente.",
             "Valider en avançant dans le temps.",
             "Toujours comparer à la naïve."],
            "À retenir : en prévision, la référence naïve est le premier adversaire. Place au cours ! Bonne découverte.",
        )
