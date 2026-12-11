"""Vidéo d'introduction : matrice de confusion, précision, rappel et F1 (bloc 2, semaine 17, cours 3)."""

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
            grand = texte(intitule, 50).scale_to_fit_width(12.4)
            trait = Line(LEFT * 2.5, RIGHT * 2.5, color=ACCENT, stroke_width=4)
            ecran = VGroup(haut, grand, trait).arrange(DOWN, buff=0.35)
            self.play(FadeIn(haut, shift=UP * 0.2), Write(grand), run_time=1.6)
            self.play(FadeIn(trait), run_time=0.5)
        self.play(FadeOut(ecran), run_time=0.6)

    def construct(self):
        self.ouvrir(
            "Bloc 2 · Semaine 17 · Cours 3", "Matrice de confusion, précision, rappel et F1",
            "Quatre-vingt-quinze pour cent de bonnes réponses, et pourtant un modèle inutile : comment est-ce possible ?",
        )

        # 1. Le piège
        piege = VGroup(
            texte("1 000 patients, dont 50 malades", 28, ENCRE),
            texte("modèle « tout le monde est sain »", 28, ENCRE),
            texte("exactitude : 95 %   ·   malades détectés : 0", 30, ROUGE),
        ).arrange(DOWN, buff=0.4)
        with self.dire("Sur mille patients, dont cinquante malades, un modèle qui déclare tout le monde sain a quatre-vingt-quinze pour cent de bonnes réponses. Et il ne détecte aucun malade."):
            self.play(FadeIn(piege, lag_ratio=0.4), run_time=1.6)
        self.nettoyer()

        # 2. La matrice
        grille = tableau([["", "prédit sain", "prédit malade"], ["sain", "VN 855", "FP 95"], ["malade", "FN 5", "VP 45"]],
                         taille=24, largeur=2.6, hauteur=0.8).shift(UP * 0.9)
        for (i, j), c in {(1, 1): VERT, (2, 2): VERT, (1, 2): ROUGE, (2, 1): ROUGE}.items():
            grille[i][j][1].set_color(c)
        with self.dire("Prenons un vrai modèle de dépistage. La matrice de confusion range ses mille prédictions en quatre cases : les bonnes réponses en vert, les deux sortes d'erreurs en rouge."):
            self.play(FadeIn(grille), run_time=1.2)
        metriques = VGroup(
            texte("précision = VP / (VP + FP) = 45 / 140 ≈ 0,32", 26, ACCENT),
            texte("rappel = VP / (VP + FN) = 45 / 50 = 0,90", 26, ORANGE),
            texte("F1 = moyenne harmonique ≈ 0,47", 26, ENCRE),
        ).arrange(DOWN, buff=0.28).shift(DOWN * 1.9)
        with self.dire("La précision dit si les alertes sont justifiées : ici, à peine une sur trois. Le rappel dit quelle part des malades est détectée : neuf sur dix. Le score F1 résume les deux."):
            self.play(FadeIn(metriques[0]), run_time=0.8)
            self.play(FadeIn(metriques[1]), run_time=0.8)
            self.play(FadeIn(metriques[2]), run_time=0.8)
        self.nettoyer()

        # 3. Choisir
        choix = VGroup(
            carte(VGroup(texte("rappel d'abord", 28, ORANGE), texte("cancer, fraude, sécurité", 22, DISCRET)).arrange(DOWN, buff=0.2), ORANGE),
            carte(VGroup(texte("précision d'abord", 28, ACCENT), texte("spam, recommandations", 22, DISCRET)).arrange(DOWN, buff=0.2), ACCENT),
        ).arrange(RIGHT, buff=1)
        with self.dire("Laquelle privilégier ? Le rappel quand un cas manqué coûte cher, comme un cancer ou une fraude. La précision quand une fausse alerte est gênante, comme un vrai message classé en spam."):
            self.play(FadeIn(choix, lag_ratio=0.3), run_time=1.2)

        self.conclure(
            ["Matrice : VN, FP, FN, VP.",
             "Précision : les alertes sont-elles justes ?",
             "Rappel : les positifs sont-ils détectés ?",
             "F1 : un compromis des deux."],
            "À retenir : l'exactitude ne suffit pas, regardez les erreurs. Place au cours ! Bonne découverte.",
        )
