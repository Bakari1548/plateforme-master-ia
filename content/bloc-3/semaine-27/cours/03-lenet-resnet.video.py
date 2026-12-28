"""Vidéo d'introduction : de LeNet à ResNet (bloc 3, semaine 27, cours 3)."""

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
            "Bloc 3 · Semaine 27 · Cours 3", "De LeNet à ResNet",
            "De LeNet à ResNet, quelques idées ont transformé la vision.",
        )

        # 1. L'histoire
        lignes = tableau([["année", "réseau", "erreur top-5"], ["2012", "AlexNet", "15,3 %"], ["2014", "VGG", "7,3 %"],
                          ["2014", "GoogLeNet", "6,7 %"], ["2015", "ResNet", "3,6 %"]], taille=24, largeur=3.0, hauteur=0.62).shift(UP * 0.3)
        note = texte("sur ImageNet : un million d'images, mille catégories", 24, DISCRET).to_edge(DOWN, buff=0.9)
        with self.dire("Sur ImageNet, l'erreur a été divisée par quatre en quatre ans : AlexNet sur GPU, VGG et ses petits filtres, GoogLeNet et ses modules en parallèle, puis ResNet."):
            self.play(FadeIn(lignes), run_time=1.4)
            self.play(FadeIn(note), run_time=0.6)
        self.nettoyer()

        # 2. La dégradation
        degr = tableau([["réseau", "perte d'entr.", "test"], ["5 couches, simple", "1,05", "85,4 %"],
                        ["31 couches, simple", "0,81", "66,6 %"], ["31 couches, résiduel", "0,05", "92,5 %"]],
                       taille=22, largeur=3.6, hauteur=0.62).shift(UP * 0.3)
        message = texte("plus profond, mais moins bien en test", 24, ROUGE).to_edge(DOWN, buff=0.9)
        with self.dire("Un réseau ordinaire de trente et une couches n'apprend pas mieux qu'un réseau de cinq, et fait moins bien en test. Avec des connexions résiduelles, le même réseau descend à une perte vingt fois plus petite."):
            self.play(FadeIn(degr), run_time=1.4)
            self.play(FadeIn(message), run_time=0.8)
        self.nettoyer()

        # 3. Le bloc résiduel
        bloc = VGroup(
            MathTex(r"y = \mathrm{ReLU}\big(F(x) + x\big)", color=ACCENT).scale(1.3),
            texte("ne rien changer devient facile : F(x) ≈ 0", 26, ENCRE),
            texte("le gradient passe par le raccourci", 26, VERT),
        ).arrange(DOWN, buff=0.5)
        with self.dire("L'idée de ResNet : ajouter l'entrée du bloc à sa sortie. Ne rien changer devient facile, et le gradient traverse le raccourci sans s'évanouir."):
            self.play(FadeIn(bloc, lag_ratio=0.3), run_time=1.5)

        self.conclure(
            ["LeNet, AlexNet, VGG, GoogLeNet, ResNet.",
             "Dégradation : un problème d'optimisation.",
             "Bloc résiduel : F(x) + x.",
             "La profondeur devient utilisable."],
            "À retenir : la connexion résiduelle est partout, jusque dans les Transformers. Place au cours ! Bonne découverte.",
        )
