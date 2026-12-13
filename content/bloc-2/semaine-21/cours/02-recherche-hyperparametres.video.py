"""Vidéo d'introduction : la recherche d'hyperparamètres (bloc 2, semaine 21, cours 2)."""

import sys
from pathlib import Path

import numpy as np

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
            "Bloc 2 · Semaine 21 · Cours 2", "La recherche d’hyperparamètres",
            "Taux d'apprentissage, taille des arbres, régularisation : comment trouver les bons réglages ?",
        )

        # 1. Grille contre hasard
        def panneau(points, titre, couleur):
            cadre = Square(side_length=3.2, color=DISCRET, stroke_width=2)
            pts = VGroup(*[Dot(cadre.get_corner(DL) + np.array([x * 3.2, y * 3.2, 0]), radius=0.08, color=couleur) for x, y in points])
            proj = VGroup(*[Line(cadre.get_corner(DL) + np.array([x * 3.2, -0.25, 0]), cadre.get_corner(DL) + np.array([x * 3.2, -0.05, 0]), color=couleur, stroke_width=4) for x, _ in points])
            nom = texte(titre, 24, couleur).next_to(cadre, UP, buff=0.2)
            axe = texte("hyperparamètre important →", 18, DISCRET).next_to(cadre, DOWN, buff=0.4)
            return VGroup(cadre, pts, proj, nom, axe)
        grille = [(x, y) for x in (0.17, 0.5, 0.83) for y in (0.17, 0.5, 0.83)]
        rng = np.random.default_rng(1)
        hasard = [tuple(p) for p in rng.uniform(0.05, 0.95, (9, 2))]
        g = panneau(grille, "grille : 3 valeurs", ORANGE).shift(LEFT * 3)
        h = panneau(hasard, "hasard : 9 valeurs", ACCENT).shift(RIGHT * 3)
        with self.dire("Avec neuf essais, une grille n'essaie que trois valeurs de chaque hyperparamètre. Le hasard en essaie neuf. Or, souvent, un ou deux hyperparamètres seulement comptent vraiment."):
            self.play(FadeIn(g), run_time=1)
            self.play(FadeIn(h), run_time=1)
        self.nettoyer()

        # 2. Résultats
        lignes = tableau([["méthode", "validation", "test"], ["par défaut", "27 736", "26 468"], ["grille", "25 384", "24 872"],
                          ["aléatoire", "25 318", "24 752"], ["Optuna", "25 483", "25 043"]], taille=24, largeur=2.8, hauteur=0.6).shift(UP * 0.7)
        message = texte("le réglage fait gagner 9 % ; les méthodes se valent", 24, ACCENT).to_edge(DOWN, buff=1.2)
        with self.dire("Sur les annonces de location, vingt-sept essais suffisent. Le réglage fait gagner environ neuf pour cent. Grille, hasard, ou optimisation bayésienne avec Optuna : les écarts entre méthodes sont plus petits que le bruit d'un pli à l'autre."):
            self.play(FadeIn(lignes), run_time=1.2)
            self.play(FadeIn(message), run_time=0.8)
        self.nettoyer()

        # 3. Optimisme
        idee = VGroup(
            texte("le meilleur score de validation est optimiste", 28, ENCRE),
            texte("validation croisée imbriquée : 25 923 au lieu de 25 318", 26, ACCENT),
            texte("et jamais de réglage sur le test", 26, ROUGE),
        ).arrange(DOWN, buff=0.4)
        with self.dire("Attention : choisir le meilleur parmi beaucoup d'essais, c'est aussi choisir le plus chanceux. La validation croisée imbriquée estime honnêtement toute la procédure. Et on ne règle jamais rien sur le test."):
            self.play(FadeIn(idee, lag_ratio=0.4), run_time=1.6)

        self.conclure(
            ["Le hasard plutôt que la grille.",
             "Échelle logarithmique pour les taux.",
             "Divisions successives, Optuna si c'est coûteux.",
             "Meilleur score optimiste : imbriquer."],
            "À retenir : régler, oui, mais avec un budget et sans se mentir. Place au cours ! Bonne découverte.",
        )
