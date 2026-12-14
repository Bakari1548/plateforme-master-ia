"""Vidéo d'introduction : explorer et préparer les données (bloc 2, semaine 22, cours 2)."""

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
            "Bloc 2 · Semaine 22 · Cours 2", "Explorer et préparer les données",
            "Sur des données réelles, l'exploration révèle ce que les données peuvent dire, et ce qu'elles ne peuvent pas dire.",
        )

        # 1. Le dépistage
        lignes = tableau([["colonne seule", "ROC-AUC"], ["mode de paiement", "0,993"], ["population à gagner", "0,988"],
                          ["qualité de l'eau", "0,951"], ["gestionnaire", "0,596"]], taille=24, largeur=3.6, hauteur=0.6).shift(UP * 0.6)
        alerte = texte("trop beau pour être vrai : des fuites", 26, ROUGE).to_edge(DOWN, buff=1.0)
        with self.dire("Première méthode : entraîner un petit modèle sur chaque colonne seule. Certaines prédisent la panne presque parfaitement. C'est trop beau pour être vrai."):
            self.play(FadeIn(lignes), run_time=1.2)
            self.play(FadeIn(alerte), run_time=0.8)
        self.nettoyer()

        # 2. Le mécanisme
        meca = VGroup(
            texte("la question du paiement n'est posée", 26, ENCRE),
            texte("que si le point donne de l'eau", 26, ENCRE),
            texte("valeur manquante → panne dans 99,5 % des cas", 26, ROUGE),
            texte("règle : on garde ce qu'on sait avant la visite", 26, ACCENT),
        ).arrange(DOWN, buff=0.35)
        with self.dire("Le mécanisme : l'enquêteur ne demande comment l'eau est payée que si le point fonctionne. Quand la réponse manque, le point est en panne presque à coup sûr. La fuite se cache dans les valeurs manquantes. La règle de tri : on garde ce que l'inventaire connaît avant la visite."):
            self.play(FadeIn(meca, lag_ratio=0.3), run_time=1.8)
        self.nettoyer()

        # 3. Le fichier administratif
        adm = VGroup(
            texte("fichier par chefferie : 478 lignes, dont 306 doublons", 24, ENCRE),
            texte("des comptes de pannes : la cible, agrégée", 24, ROUGE),
            texte("une autre base : 104 040 points en service", 24, DISCRET),
            texte("→ on ne le joint pas au modèle", 26, ACCENT),
        ).arrange(DOWN, buff=0.35)
        with self.dire("Un fichier complémentaire se vérifie avant d'être joint. Celui-ci compte deux tiers de doublons, contient la cible agrégée par chefferie, et vient d'une autre base. On ne le joint pas."):
            self.play(FadeIn(adm, lag_ratio=0.3), run_time=1.6)

        self.conclure(
            ["Une colonne seule trop forte : enquêter.",
             "Les fuites se cachent aussi dans les manquants.",
             "Garder ce qu'on sait avant la prédiction.",
             "Vérifier une jointure : compter les lignes."],
            "À retenir : explorer, c'est d'abord savoir ce qu'on n'a pas le droit d'utiliser. Place au cours ! Bonne découverte.",
        )
