"""Vidéo d'introduction : tenseurs et GPU (bloc 3, semaine 25, cours 1)."""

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
            "Bloc 3 · Semaine 25 · Cours 1", "Tenseurs et GPU",
            "Cette semaine, on passe à PyTorch. Son objet de base : le tenseur.",
        )

        # 1. Le tenseur
        lignes = tableau([["objet", "forme"], ["un nombre", "()"], ["un vecteur de pixels", "(64,)"],
                          ["un lot d'images aplaties", "(32, 64)"], ["un lot d'images en couleur", "(32, 3, 28, 28)"]],
                         taille=24, largeur=5.2, hauteur=0.62).shift(UP * 0.4)
        message = texte("un tableau NumPy, qui vit sur GPU et calcule ses gradients", 24, ACCENT).to_edge(DOWN, buff=0.9)
        with self.dire("Un tenseur est un tableau à plusieurs dimensions : un nombre, un vecteur, une matrice, un lot d'images. C'est un tableau NumPy, avec deux pouvoirs de plus : il peut vivre sur une carte graphique, et il calcule ses gradients."):
            self.play(FadeIn(lignes), run_time=1.4)
            self.play(FadeIn(message), run_time=0.8)
        self.nettoyer()

        # 2. Les types
        types = VGroup(
            texte("données et poids : float32", 28, ENCRE),
            texte("classes : int64", 28, ENCRE),
            texte("NumPy : float64 par défaut !", 28, ROUGE),
            texte("torch.tensor(X, dtype=torch.float32)", 24, ACCENT),
        ).arrange(DOWN, buff=0.4)
        with self.dire("Première source d'erreurs : les types. Les réseaux travaillent en float32, les classes en entiers. Mais NumPy produit du float64 : convertissez toujours explicitement."):
            self.play(FadeIn(types, lag_ratio=0.3), run_time=1.6)
        self.nettoyer()

        # 3. Le GPU
        cartes = VGroup(
            carte(VGroup(texte("CPU", 30, ENCRE), texte("quelques cœurs puissants", 20, DISCRET)).arrange(DOWN, buff=0.1), DISCRET),
            carte(VGroup(texte("GPU", 30, VERT), texte("des milliers de petits cœurs", 20, DISCRET)).arrange(DOWN, buff=0.1), VERT),
        ).arrange(RIGHT, buff=1.0).shift(UP * 0.8)
        regle = texte("même appareil pour tous les tenseurs : .to(appareil)", 26, ORANGE).next_to(cartes, DOWN, buff=0.9)
        with self.dire("Un GPU fait la même opération sur beaucoup de nombres à la fois : idéal pour multiplier des matrices. Règle d'or : tous les tenseurs d'une opération doivent être sur le même appareil."):
            self.play(FadeIn(cartes, lag_ratio=0.3), run_time=1.2)
            self.play(FadeIn(regle), run_time=0.8)

        self.conclure(
            ["Tenseur : forme, type, appareil.",
             "float32 pour les données, int64 pour les classes.",
             "from_numpy partage la mémoire.",
             "Même appareil ; transferts coûteux."],
            "À retenir : surveillez la forme, le type et l'appareil de chaque tenseur. Place au cours ! Bonne découverte.",
        )
