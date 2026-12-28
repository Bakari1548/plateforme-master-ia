"""Vidéo d'introduction : autograd (bloc 3, semaine 25, cours 2)."""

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
            "Bloc 3 · Semaine 25 · Cours 2", "Autograd",
            "Avec autograd, PyTorch calcule les gradients pour vous.",
        )

        # 1. Un exemple
        code = VGroup(
            texte("x = torch.tensor(2.0, requires_grad=True)", 24, ENCRE),
            texte("y = x ** 3 + 2 * x", 24, ENCRE),
            texte("y.backward()", 24, ACCENT),
            texte("x.grad  →  14", 24, VERT),
        ).arrange(DOWN, buff=0.35, aligned_edge=LEFT)
        with self.dire("On marque un tenseur avec requires grad. PyTorch enregistre chaque opération dans un graphe. backward parcourt ce graphe à l'envers, avec la règle de la chaîne, et dépose la dérivée dans grad : ici quatorze."):
            self.play(FadeIn(code, lag_ratio=0.3), run_time=1.8)
        self.nettoyer()

        # 2. Les mêmes gradients
        egal = VGroup(
            texte("votre rétropropagation NumPy", 26, ENCRE),
            texte("= autograd", 30, VERT),
            texte("écart : 6 × 10⁻¹⁷", 26, DISCRET),
        ).arrange(DOWN, buff=0.4)
        with self.dire("Sur le réseau de la semaine dernière, autograd retrouve exactement vos gradients, aux arrondis près. Ce n'est pas une approximation : c'est la même règle de la chaîne."):
            self.play(FadeIn(egal, lag_ratio=0.3), run_time=1.4)
        self.nettoyer()

        # 3. Les pièges
        pieges = VGroup(
            texte("les gradients s'accumulent : remettre à zéro", 26, ROUGE),
            texte("backward part d'un nombre : moyenner la perte", 26, ORANGE),
            texte("évaluation : with torch.no_grad()", 26, ACCENT),
        ).arrange(DOWN, buff=0.45)
        with self.dire("Trois pièges. Les gradients s'accumulent : il faut les remettre à zéro à chaque pas. backward part d'une perte qui est un seul nombre. Et en évaluation, on suspend l'enregistrement du graphe."):
            self.play(FadeIn(pieges, lag_ratio=0.3), run_time=1.6)

        self.conclure(
            ["requires_grad : PyTorch enregistre le graphe.",
             "backward : la règle de la chaîne, à l'envers.",
             "Remettre les gradients à zéro à chaque pas.",
             "no_grad et detach hors de l'entraînement."],
            "À retenir : on n'écrit plus que la propagation avant. Place au cours ! Bonne découverte.",
        )
