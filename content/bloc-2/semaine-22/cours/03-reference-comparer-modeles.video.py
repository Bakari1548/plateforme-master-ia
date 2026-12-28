"""Vidéo d'introduction : établir une référence et comparer des modèles (bloc 2, semaine 22, cours 3)."""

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
            "Bloc 2 · Semaine 22 · Cours 3", "Établir une référence et comparer des modèles",
            "Un score n'a de sens que comparé à quelque chose.",
        )

        # 1. Références
        refs = VGroup(
            carte(VGroup(texte("le hasard", 24, DISCRET), texte("PR-AUC 0,28", 20, DISCRET)).arrange(DOWN, buff=0.1), DISCRET),
            carte(VGroup(texte("le taux du district", 24, ORANGE), texte("PR-AUC 0,32", 20, DISCRET)).arrange(DOWN, buff=0.1), ORANGE),
        ).arrange(RIGHT, buff=0.8)
        with self.dire("Avant tout modèle, deux références : visiter au hasard, et la règle qu'un responsable appliquerait à la main, commencer par les districts où les pannes sont les plus fréquentes."):
            self.play(FadeIn(refs, lag_ratio=0.3), run_time=1.2)
        self.nettoyer()

        # 2. Le renversement
        lignes = tableau([["PR-AUC", "aléatoire", "par chefferie"], ["logistique", "0,484", "0,409"],
                          ["forêt", "0,603", "0,407"], ["boosting", "0,580", "0,407"]], taille=24, largeur=3.0, hauteur=0.65).shift(UP * 0.7)
        message = texte("la forêt mémorisait les voisins", 26, ROUGE).to_edge(DOWN, buff=1.2)
        with self.dire("En validation aléatoire, la forêt l'emporte nettement. Par chefferie, le schéma qui imite l'usage, les trois modèles se valent. La forêt mémorisait les pannes des villages voisins, inutiles dans une chefferie nouvelle."):
            self.play(FadeIn(lignes), run_time=1.2)
            self.play(FadeIn(message), run_time=0.8)
        self.nettoyer()

        # 3. Test externe et choix
        fin = VGroup(
            texte("autre relevé, 2020 : le modèle reste utile", 24, VERT),
            texte("relevé de 2010 : presque au hasard", 24, ROUGE),
            texte("choix : la logistique, simple et lisible", 26, ACCENT),
            texte("1,6 fois plus de pannes trouvées qu'au hasard", 24, ENCRE),
        ).arrange(DOWN, buff=0.35)
        with self.dire("Testé sur d'autres relevés, le modèle reste utile en 2020, mais pas sur un relevé ancien, d'une autre organisation. À performances égales, on choisit le modèle le plus simple : la régression logistique, qui trouve une fois et demie plus de pannes qu'au hasard."):
            self.play(FadeIn(fin, lag_ratio=0.3), run_time=1.6)

        self.conclure(
            ["D'abord le hasard et une règle simple.",
             "Mêmes plis, même métrique, schéma de l'usage.",
             "L'aléatoire peut flatter la mémorisation.",
             "Test externe ; à égalité, le plus simple."],
            "À retenir : le meilleur modèle dépend de l'usage. Place au cours ! Bonne découverte.",
        )
