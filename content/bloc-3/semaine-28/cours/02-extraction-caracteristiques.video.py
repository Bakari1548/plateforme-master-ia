"""Vidéo d'introduction : l'extraction de caractéristiques (bloc 3, semaine 28, cours 2)."""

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
            "Bloc 3 · Semaine 28 · Cours 2", "L’extraction de caractéristiques",
            "Garder le corps, changer la tête.",
        )

        # 1. Geler le corps
        corps = carte(texte("corps gelé\n4 800 paramètres", 26), ACCENT)
        tete = carte(texte("nouvelle tête\n101 130 paramètres", 26), ORANGE)
        VGroup(corps, tete).arrange(RIGHT, buff=1.4).shift(UP * 0.4)
        fleche = Arrow(corps.get_right(), tete.get_left(), buff=0.1, color=DISCRET)
        sous = texte("le corps transforme chaque image en 1 568 caractéristiques", 22, DISCRET).next_to(VGroup(corps, tete), DOWN, buff=0.5)
        code = texte("p.requires_grad_(False)", 26, ACCENT).to_edge(DOWN, buff=0.9)
        with self.dire("On gèle le corps : ses poids ne bougent plus. Il transforme chaque image en mille cinq cent soixante-huit caractéristiques, et l'on n'entraîne que la nouvelle tête."):
            self.play(FadeIn(corps), GrowArrow(fleche), FadeIn(sous), FadeIn(tete), run_time=1.6)
            self.play(FadeIn(code), run_time=0.6)
        self.nettoyer()

        # 2. Les résultats
        resultats = tableau([["par chiffre", "de zéro", "tête gelée", "logistique"], ["2", "69,3 %", "75,2 %", "77,7 %"],
                             ["10", "85,9 %", "90,0 %", "91,1 %"], ["100", "97,5 %", "98,5 %", "98,9 %"]],
                            taille=22, largeur=2.6, hauteur=0.62).shift(UP * 0.3)
        message = texte("même une régression logistique suffit", 24, VERT).to_edge(DOWN, buff=0.9)
        with self.dire("Avec dix images par chiffre, on passe de quatre-vingt-six à quatre-vingt-dix pour cent. Une simple régression logistique sur les caractéristiques fait encore un peu mieux."):
            self.play(FadeIn(resultats), run_time=1.4)
            self.play(FadeIn(message), run_time=0.6)
        self.nettoyer()

        # 3. Où couper
        niveaux = VGroup(
            texte("premières couches : bords, très générales", 28),
            texte("couches du milieu : motifs, formes", 28),
            texte("dernières couches : spécialisées pour la source", 28, ORANGE),
        ).arrange(DOWN, buff=0.5, aligned_edge=LEFT)
        with self.dire("Plus une couche est proche de la fin, plus elle est spécialisée. Si la cible est éloignée de la source, on coupe plus tôt."):
            self.play(FadeIn(niveaux, lag_ratio=0.3), run_time=1.6)

        self.conclure(
            ["Corps gelé, nouvelle tête.",
             "Caractéristiques calculées une fois.",
             "Peu de données : gros gain.",
             "Couper plus tôt si la cible est loin."],
            "À retenir : l'extraction est rapide, stable et souvent suffisante. Place au cours ! Bonne découverte.",
        )
