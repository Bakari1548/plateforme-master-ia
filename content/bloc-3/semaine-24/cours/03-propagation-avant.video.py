"""Vidéo d'introduction : la propagation avant (bloc 3, semaine 24, cours 3)."""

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
            "Bloc 3 · Semaine 24 · Cours 3", "La propagation avant",
            "Comment un réseau calcule-t-il une prédiction ?",
        )

        # 1. Les étapes
        etapes = VGroup(*[carte(texte(t, 24, c), c) for t, c in [
            ("X", DISCRET), ("XW₁ + b₁", ENCRE), ("ReLU", ACCENT), ("HW₂ + b₂", ENCRE), ("softmax", VERT), ("perte", ORANGE)]]
        ).arrange(RIGHT, buff=0.35)
        etapes.scale_to_fit_width(12.4)
        formes = VGroup(*[texte(t, 20, DISCRET) for t in ["(32, 64)", "(32, 32)", "(32, 32)", "(32, 10)", "(32, 10)", "nombre"]])
        for f, e in zip(formes, etapes):
            f.next_to(e, DOWN, buff=0.35)
        with self.dire("La propagation avant enchaîne, couche après couche, une multiplication par les poids, l'ajout du biais et l'activation, jusqu'à la perte. Pour un lot de trente-deux images, chaque couche est une seule multiplication de matrices."):
            self.play(FadeIn(etapes, lag_ratio=0.15), run_time=1.6)
            self.play(FadeIn(formes, lag_ratio=0.15), run_time=1.0)
        self.nettoyer()

        # 2. Suivre les formes
        conseils = VGroup(
            texte("écrire la forme attendue de chaque tableau", 26, ENCRE),
            texte("vérifier avec .shape", 26, ACCENT),
            texte("softmax ligne par ligne : axis=1", 26, ROUGE),
        ).arrange(DOWN, buff=0.4)
        with self.dire("La plupart des erreurs de code en apprentissage profond sont des erreurs de forme. Écrivez la forme attendue, vérifiez-la, et attention à l'axe de la softmax : une erreur d'axe ne déclenche aucun message."):
            self.play(FadeIn(conseils, lag_ratio=0.3), run_time=1.6)
        self.nettoyer()

        # 3. L'initialisation
        lignes = tableau([["écart-type des poids", "après 10 couches"], ["0,01", "3 × 10⁻¹⁰"],
                          ["He : √(2/d)", "0,77"], ["1", "3 × 10¹⁰"]], taille=24, largeur=4.0, hauteur=0.65)
        with self.dire("Enfin, l'initialisation. Trop petits, les poids éteignent le signal ; trop grands, ils le font exploser. L'initialisation de He, pensée pour ReLU, le garde stable à travers dix couches."):
            self.play(FadeIn(lignes), run_time=1.4)

        self.conclure(
            ["Linéaire, biais, activation, couche après couche.",
             "Un lot : une multiplication par couche.",
             "Suivre les formes de chaque tableau.",
             "Initialiser : aléatoire et bien mis à l'échelle."],
            "À retenir : savoir suivre les formes, c'est savoir déboguer un réseau. Place au cours ! Bonne découverte.",
        )
