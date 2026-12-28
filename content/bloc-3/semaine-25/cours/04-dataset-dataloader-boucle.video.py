"""Vidéo d'introduction : Dataset, DataLoader et boucle d'entraînement (bloc 3, semaine 25, cours 4)."""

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
            "Bloc 3 · Semaine 25 · Cours 4", "Dataset, DataLoader et boucle d’entraînement",
            "Dernière étape : la boucle d'entraînement complète.",
        )

        # 1. Données et lots
        chaine = VGroup(
            carte(VGroup(texte("Dataset", 28, ACCENT), texte("taille et exemple i", 20, DISCRET)).arrange(DOWN, buff=0.1), ACCENT),
            carte(VGroup(texte("DataLoader", 28, VERT), texte("lots mélangés", 20, DISCRET)).arrange(DOWN, buff=0.1), VERT),
            carte(VGroup(texte("modèle", 28, ENCRE), texte("un pas par lot", 20, DISCRET)).arrange(DOWN, buff=0.1), DISCRET),
        ).arrange(RIGHT, buff=0.9)
        fleches = VGroup(*[Arrow(chaine[i].get_right(), chaine[i + 1].get_left(), color=DISCRET, buff=0.1) for i in range(2)])
        with self.dire("Un Dataset sait combien il a d'exemples et renvoie l'exemple numéro i. Un DataLoader en fait des lots mélangés, qui nourrissent le modèle un pas après l'autre."):
            self.play(FadeIn(chaine, lag_ratio=0.3), Create(fleches), run_time=1.6)
        self.nettoyer()

        # 2. La boucle
        boucle = VGroup(
            texte("pour chaque époque :", 26, ENCRE),
            texte("  modele.train() · un pas par lot", 26, ACCENT),
            texte("  modele.eval() · validation sous no_grad", 26, VERT),
            texte("  garder le meilleur modèle", 26, ORANGE),
            texte("à la fin, une seule fois : le test", 26, ROUGE),
        ).arrange(DOWN, buff=0.3, aligned_edge=LEFT)
        with self.dire("À chaque époque : le mode entraînement et un pas par lot, puis le mode évaluation et la validation, sans enregistrer de graphe. On garde le meilleur modèle. Et le test, une seule fois, à la fin."):
            self.play(FadeIn(boucle, lag_ratio=0.25), run_time=1.8)
        self.nettoyer()

        # 3. L'arrêt précoce
        lignes = tableau([["époque", "perte (entr.)", "perte (val.)"], ["10", "0,080", "0,158"],
                          ["23", "—", "0,143 (min.)"], ["50", "0,004", "0,167"]], taille=24, largeur=3.2, hauteur=0.65).shift(UP * 0.5)
        message = texte("on garde l'époque 23 : 96,5 % sur le test", 26, VERT).to_edge(DOWN, buff=1.0)
        with self.dire("La perte d'entraînement tend vers zéro, mais la perte de validation remonte après l'époque vingt-trois : c'est le surapprentissage. On garde le modèle de cette époque, qui atteint quatre-vingt-seize virgule cinq pour cent sur le test."):
            self.play(FadeIn(lignes), run_time=1.2)
            self.play(FadeIn(message), run_time=0.8)

        self.conclure(
            ["Dataset : taille et exemple i.",
             "DataLoader : lots mélangés.",
             "train(), puis eval() et no_grad().",
             "Meilleur modèle en validation ; test à la fin."],
            "À retenir : cette boucle servira pour tous les modèles du bloc. Place au cours ! Bonne découverte.",
        )
