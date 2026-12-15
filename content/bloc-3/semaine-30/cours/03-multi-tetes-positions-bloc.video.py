"""Vidéo d'introduction : multi-têtes, encodage positionnel et bloc Transformer (bloc 3, semaine 30, cours 3)."""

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
            "Bloc 3 · Semaine 30 · Cours 3", "Multi-têtes, encodage positionnel et bloc Transformer",
            "Les pièces de la brique de base des Transformers.",
        )

        # 1. Multi-têtes
        tetes = VGroup(*[carte(texte(f"tête {i}", 24), ACCENT) for i in range(1, 5)]).arrange(RIGHT, buff=0.4).shift(UP * 0.8)
        note = texte("h attentions en dimension d/h, puis concaténées", 26).next_to(tetes, DOWN, buff=0.6)
        param = texte("4d² + 4d paramètres, quel que soit h", 26, DISCRET).next_to(note, DOWN, buff=0.4)
        with self.dire("L'attention multi-têtes fait plusieurs attentions en parallèle, chacune sur une partie de la dimension, puis les recombine. Le nombre de paramètres ne change pas."):
            self.play(FadeIn(tetes, lag_ratio=0.2), run_time=1.2)
            self.play(FadeIn(note), FadeIn(param), run_time=1.0)
        self.nettoyer()

        # 2. Les positions
        resultats = tableau([["tâche", "sans positions", "avec positions"], ["compter", "100,0 %", "100,0 %"],
                             ["premier > dernier ?", "50,3 %", "83,8 %"]],
                            taille=22, largeur=4.0, hauteur=0.65).shift(UP * 0.3)
        message = texte("sans positions, la séquence est un ensemble", 24, ORANGE).to_edge(DOWN, buff=0.9)
        with self.dire("La self-attention ne voit pas l'ordre. Sans encodage positionnel, un Transformer compte parfaitement, mais reste au hasard dès qu'il faut savoir qui est premier."):
            self.play(FadeIn(resultats), run_time=1.4)
            self.play(FadeIn(message), run_time=0.6)
        self.nettoyer()

        # 3. Le bloc
        etapes = VGroup(
            texte("normalisation → attention → + x", 28),
            texte("normalisation → réseau dense → + x", 28),
            texte("× N blocs", 30, ACCENT),
        ).arrange(DOWN, buff=0.5)
        with self.dire("Un bloc : une normalisation, l'attention, une connexion résiduelle ; puis une normalisation, un réseau dense, une autre connexion résiduelle. On empile N blocs."):
            self.play(FadeIn(etapes, lag_ratio=0.3), run_time=1.6)

        self.conclure(
            ["Plusieurs têtes, mêmes paramètres.",
             "L'attention ignore l'ordre.",
             "Encodage positionnel indispensable.",
             "Bloc : attention, dense, résiduelles."],
            "À retenir : tout Transformer est une pile de ces blocs. Place au cours ! Bonne découverte.",
        )
