"""Vidéo d'introduction : la rétropropagation (bloc 3, semaine 24, cours 4)."""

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
            "Bloc 3 · Semaine 24 · Cours 4", "La rétropropagation",
            "Voici le cœur de l'apprentissage profond : la rétropropagation.",
        )

        # 1. La règle de la chaîne à l'envers
        formules = VGroup(
            MathTex(r"\delta_{Z_2} = (P - Y)/n", color=VERT),
            MathTex(r"\delta_{W_2} = H^\top \delta_{Z_2}", color=ENCRE),
            MathTex(r"\delta_{H} = \delta_{Z_2} W_2^\top", color=ENCRE),
            MathTex(r"\delta_{Z_1} = \delta_H \odot \mathbf{1}[Z_1 > 0]", color=ACCENT),
            MathTex(r"\delta_{W_1} = X^\top \delta_{Z_1}", color=ENCRE),
        ).arrange(DOWN, buff=0.3)
        with self.dire("La rétropropagation applique la règle de la chaîne de la perte vers l'entrée. On part du gradient de sortie, p moins y, et l'on remonte couche par couche, en réutilisant les valeurs gardées pendant la propagation avant."):
            self.play(FadeIn(formules, lag_ratio=0.3), run_time=2.0)
        self.nettoyer()

        # 2. Vérifier
        verif = VGroup(
            MathTex(r"\frac{L(w+\varepsilon) - L(w-\varepsilon)}{2\varepsilon}", color=ENCRE).scale(1.1),
            texte("erreur relative : 6,7 × 10⁻⁹", 28, VERT),
        ).arrange(DOWN, buff=0.6)
        with self.dire("Une erreur dans ces formules ne produit aucun message. On les vérifie donc avec des différences finies : ici, l'erreur relative est de l'ordre de dix puissance moins neuf. Les gradients sont justes."):
            self.play(FadeIn(verif, lag_ratio=0.3), run_time=1.4)
        self.nettoyer()

        # 3. Entraîner
        lignes = tableau([["époque", "exactitude (test)"], ["1", "63,3 %"], ["5", "91,9 %"],
                          ["30", "97,0 %"], ["logistique", "97,0 %"]], taille=24, largeur=3.6, hauteur=0.62).shift(UP * 0.4)
        message = texte("toujours comparer à une référence", 26, ORANGE).to_edge(DOWN, buff=0.9)
        with self.dire("Par descente de gradient stochastique, le réseau passe de soixante-trois à quatre-vingt-dix-sept pour cent en trente époques. Exactement comme la régression logistique : sur ce petit problème, la référence simple suffisait."):
            self.play(FadeIn(lignes), run_time=1.2)
            self.play(FadeIn(message), run_time=0.8)

        self.conclure(
            ["La règle de la chaîne, à l'envers.",
             "Les formes des gradients doivent correspondre.",
             "Vérifier par différences finies.",
             "Lire les courbes ; comparer à une référence."],
            "À retenir : vous avez codé un réseau complet, sans boîte noire. Place au cours ! Bonne découverte.",
        )
