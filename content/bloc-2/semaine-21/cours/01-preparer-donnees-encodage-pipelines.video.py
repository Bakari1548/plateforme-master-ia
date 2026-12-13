"""Vidéo d'introduction : préparer les données (bloc 2, semaine 21, cours 1)."""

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
            "Bloc 2 · Semaine 21 · Cours 1", "Préparer les données : encodage, variables et pipelines",
            "Avant de choisir un modèle, préparez bien vos données : c'est souvent là que tout se joue.",
        )

        # 1. Encoder le quartier
        lignes = tableau([["quartier", "Ridge", "boosting"], ["ignoré", "48 854", "41 189"], ["ordinal", "47 391", "28 440"],
                          ["one-hot", "32 502", "28 180"], ["par la cible", "32 504", "27 181"]],
                         taille=24, largeur=2.8, hauteur=0.6).shift(UP * 0.5)
        titre_t = texte("erreur absolue moyenne, en FCFA (3 000 annonces de location)", 22, DISCRET).next_to(lignes, UP, buff=0.35)
        with self.dire("Prenons trois mille annonces de location. Le quartier compte beaucoup, mais c'est un texte. Encodé par un simple numéro, il n'aide presque pas un modèle linéaire. En one-hot, ou par le loyer moyen du quartier, l'erreur baisse d'un tiers."):
            self.play(FadeIn(titre_t), FadeIn(lignes), run_time=1.4)
        piege = texte("encodage par la cible fait à la main : une fuite", 26, ROUGE).to_edge(DOWN, buff=0.9)
        with self.dire("Attention : calculer soi-même la moyenne de la cible par catégorie est une fuite. Utilisez TargetEncoder, qui procède par ajustement croisé."):
            self.play(FadeIn(piege), run_time=0.8)
        self.nettoyer()

        # 2. Des variables utiles
        etapes = VGroup(
            texte("indicateur de valeur manquante", 26, ENCRE),
            texte("cible en logarithme", 26, ENCRE),
            texte("log de la surface, mois sur un cercle", 26, ENCRE),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.35).shift(LEFT * 1.6 + UP * 0.6)
        erreurs = VGroup(*[texte(t, 26, ACCENT) for t in ["32 177", "29 792", "26 606"]])
        for e, l in zip(erreurs, etapes):
            e.next_to(l, RIGHT, buff=0.6).align_to(etapes, RIGHT).shift(RIGHT * 2.6)
        cercle = MathTex(r"\left(\cos\tfrac{2\pi(m-1)}{12},\ \sin\tfrac{2\pi(m-1)}{12}\right)", color=DISCRET, font_size=34).to_edge(DOWN, buff=1.1)
        with self.dire("Ensuite, construisez des variables. Un indicateur pour les surfaces manquantes, car elles manquent surtout dans les petites annonces. Le loyer en logarithme. Le logarithme de la surface, et le mois placé sur un cercle, pour que décembre soit voisin de janvier."):
            for l, e in zip(etapes, erreurs):
                self.play(FadeIn(l), FadeIn(e), run_time=0.7)
            self.play(Write(cercle), run_time=1)
        with self.dire("Bien préparée, la régression Ridge rejoint presque le gradient boosting."):
            self.wait(0.6)

        self.conclure(
            ["One-hot, par la cible ou natif selon le modèle.",
             "TargetEncoder, jamais une moyenne à la main.",
             "Se demander pourquoi une valeur manque.",
             "Tout ce qui apprend va dans le pipeline."],
            "À retenir : de bonnes variables valent souvent un meilleur modèle. Place au cours ! Bonne découverte.",
        )
