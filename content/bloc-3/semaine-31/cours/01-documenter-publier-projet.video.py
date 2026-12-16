"""Vidéo d'introduction : documenter et publier un projet de deep learning (bloc 3, semaine 31, cours 1)."""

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
            "Bloc 3 · Semaine 31 · Cours 1", "Documenter et publier un projet de deep learning",
            "Un projet que personne ne peut vérifier n'existe pas vraiment.",
        )

        # 1. Le mini-projet
        projet = VGroup(
            texte("WolBanking77 : demandes bancaires en wolof", 28),
            texte("77 intentions, 4 000 phrases d'entraînement", 26),
            texte("audit : le découpage « full » a ~1 950 étiquettes fausses", 24, ORANGE),
        ).arrange(DOWN, buff=0.5)
        with self.dire("Le mini-projet : reconnaître l'intention d'une demande bancaire écrite en wolof. Et d'abord, auditer les données : le grand découpage contient près de deux mille étiquettes fausses."):
            self.play(FadeIn(projet, lag_ratio=0.3), run_time=1.6)
        self.nettoyer()

        # 2. Les résultats
        resultats = tableau([["modèle", "wolof", "français"], ["TF-IDF caractères", "74,5 %", "87,6 %"],
                             ["sac d'embeddings", "67,5 %", "83,6 %"], ["Transformer de zéro", "51,1 %", "69,5 %"]],
                            taille=22, largeur=3.8, hauteur=0.62).shift(UP * 0.3)
        message = texte("sans pré-entraînement, la référence gagne", 24, VERT).to_edge(DOWN, buff=0.9)
        with self.dire("Avec quatre mille phrases, la référence classique bat le Transformer entraîné de zéro. C'est le pré-entraînement qui rend les Transformers forts."):
            self.play(FadeIn(resultats), run_time=1.4)
            self.play(FadeIn(message), run_time=0.6)
        self.nettoyer()

        # 3. Publier
        depot = VGroup(
            texte("README : chiffres produits par le code", 26),
            texte("fiche de modèle : usages, limites", 26),
            texte("fiche de données : origine, licence", 26),
            texte("démonstration : 3 intentions et leurs probabilités", 26, ACCENT),
        ).arrange(DOWN, buff=0.4, aligned_edge=LEFT)
        with self.dire("Un dépôt publié contient le code qui produit chaque chiffre, une fiche de modèle, une fiche de données, et, pourquoi pas, une démonstration qui montre quand le modèle hésite."):
            self.play(FadeIn(depot, lag_ratio=0.3), run_time=1.8)

        self.conclure(
            ["Auditer les données d'abord.",
             "Références et plusieurs graines.",
             "Fiche de modèle et de données.",
             "Dire ce que l'on n'a pas montré."],
            "À retenir : un bon projet est un projet vérifiable. Place au cours ! Bonne découverte.",
        )
