"""Vidéo d'introduction : normalisation, dropout et weight decay (bloc 3, semaine 26, cours 3)."""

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
            "Bloc 3 · Semaine 26 · Cours 3", "Normalisation, dropout et weight decay",
            "Trois techniques présentes dans presque tous les réseaux modernes.",
        )

        # 1. La normalisation par lots
        bn = VGroup(
            MathTex(r"\hat z = \frac{z - \mu_{\text{lot}}}{\sigma_{\text{lot}}}, \quad \gamma \hat z + \beta", color=ENCRE),
            texte("10 couches, init. par défaut : 10,2 % → 96,3 %", 26, VERT),
            texte("en évaluation : moyennes mobiles, modele.eval()", 24, ORANGE),
        ).arrange(DOWN, buff=0.55)
        with self.dire("La normalisation par lots recentre chaque neurone sur le lot. Elle suffit à faire apprendre le réseau de dix couches mal initialisé. En évaluation, elle utilise des moyennes mobiles : n'oubliez pas le mode évaluation."):
            self.play(FadeIn(bn, lag_ratio=0.3), run_time=1.8)
        self.nettoyer()

        # 2. Dropout et pénalité
        dw = VGroup(
            texte("dropout : éteindre des neurones au hasard", 26, ACCENT),
            texte("pénalité des poids : rétrécir les poids", 26, ACCENT),
            texte("avec Adam, utiliser AdamW", 26, ORANGE),
        ).arrange(DOWN, buff=0.4)
        with self.dire("Le dropout éteint des neurones au hasard pendant l'entraînement. La pénalité des poids les rétrécit, comme Ridge ; avec Adam, elle doit être appliquée à part : c'est AdamW."):
            self.play(FadeIn(dw, lag_ratio=0.3), run_time=1.5)
        self.nettoyer()

        # 3. L'expérience
        lignes = tableau([["données, régularisation", "test"], ["200 images, aucune", "93,2 %"],
                          ["200 images, dropout + AdamW", "93,8 %"], ["1 257 images, aucune", "98,3 %"]],
                         taille=22, largeur=5.6, hauteur=0.65).shift(UP * 0.4)
        message = texte("plus de données bat toutes les régularisations", 26, VERT).to_edge(DOWN, buff=0.9)
        with self.dire("Sur deux cents images, les régularisations gagnent moins d'un point. Six fois plus de données en gagnent cinq. Quand on peut, on collecte des données avant de régler le dropout."):
            self.play(FadeIn(lignes), run_time=1.4)
            self.play(FadeIn(message), run_time=0.8)

        self.conclure(
            ["Normalisation par lots : aide l'optimisation.",
             "Normalisation de couche : celle des Transformers.",
             "Dropout et AdamW : régularisations courantes.",
             "Plus de données d'abord ; mesurer toujours."],
            "À retenir : choisir le bon remède, puis vérifier qu'il marche. Place au cours ! Bonne découverte.",
        )
