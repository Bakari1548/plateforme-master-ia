"""Vidéo d'introduction : l'augmentation de données (bloc 3, semaine 27, cours 4)."""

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
            "Bloc 3 · Semaine 27 · Cours 4", "L’augmentation de données",
            "Plus de données sans étiqueter : l'augmentation de données.",
        )

        # 1. L'idée
        idee = VGroup(
            texte("à chaque époque, des variantes plausibles :", 26, ENCRE),
            texte("décalage, rotation, recadrage, couleurs, bruit", 26, ACCENT),
            texte("l'étiquette ne change pas", 26, VERT),
            texte("un 6 retourné devient un 9 !", 26, ROUGE),
        ).arrange(DOWN, buff=0.4)
        with self.dire("À chaque époque, on montre au modèle des variantes plausibles de ses images : décalées, tournées, recadrées. Seule règle : l'étiquette ne doit pas changer. Un six retourné devient un neuf."):
            self.play(FadeIn(idee, lag_ratio=0.3), run_time=1.8)
        self.nettoyer()

        # 2. L'expérience
        lignes = tableau([["500 images", "test", "décalé de 3 px"], ["sans augmentation", "89,4 %", "49,3 %"],
                          ["avec augmentation", "93,5 %", "85,5 %"]], taille=24, largeur=3.6, hauteur=0.65).shift(UP * 0.4)
        message = texte("plus exact, et bien plus robuste", 26, VERT).to_edge(DOWN, buff=1.0)
        with self.dire("Avec cinq cents images seulement, l'augmentation fait gagner quatre points sur le test, et passe de quarante-neuf à quatre-vingt-cinq pour cent sur les images décalées."):
            self.play(FadeIn(lignes), run_time=1.2)
            self.play(FadeIn(message), run_time=0.8)
        self.nettoyer()

        # 3. Les règles
        regles = VGroup(
            texte("seulement à l'entraînement", 26, ORANGE),
            texte("afficher les images augmentées", 26, ENCRE),
            texte("régler la force sur la validation", 26, ENCRE),
        ).arrange(DOWN, buff=0.4)
        with self.dire("Trois règles : n'augmenter que l'entraînement, regarder les images augmentées avant d'entraîner, et régler la force des transformations sur la validation."):
            self.play(FadeIn(regles, lag_ratio=0.3), run_time=1.5)

        self.conclure(
            ["Des variantes qui gardent l'étiquette.",
             "Permises selon la tâche.",
             "Plus exact et plus robuste.",
             "Jamais sur la validation ni le test."],
            "À retenir : la façon la moins chère d'avoir plus de données. Place au cours ! Bonne découverte.",
        )
