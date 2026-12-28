"""Vidéo d'introduction : théorie de l'apprentissage, ERM, PAC et dimension VC (bloc 2, semaine 15, cours 6)."""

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
            "Bloc 2 · Semaine 15 · Cours 6", "Théorie de l’apprentissage : ERM, PAC et dimension VC",
            "Pourquoi un modèle trop riche surapprend-il, et combien de données faut-il pour lui faire confiance ?",
        )

        # 1. Risque et ERM
        defs = VGroup(
            MathTex(r"R(h) = P\big(h(\vec x) \neq y\big)", color=ENCRE, font_size=40),
            MathTex(r"\hat R_n(h) = \tfrac{1}{n}\textstyle\sum_i \mathbf{1}[h(\vec x_i) \neq y_i]", color=ENCRE, font_size=40),
            MathTex(r"\hat h = \arg\min_{h \in \mathcal{H}} \hat R_n(h)", color=ACCENT, font_size=40),
        ).arrange(DOWN, buff=0.45).shift(UP * 0.8)
        noms = VGroup(texte("risque réel", 22, DISCRET), texte("risque empirique", 22, DISCRET), texte("minimisation du risque empirique (ERM)", 22, ACCENT))
        for nom, d in zip(noms, defs):
            nom.next_to(d, RIGHT, buff=0.5)
        VGroup(defs, noms).move_to(UP * 0.8)
        piege = texte("ĥ est choisi en regardant les données : son score d'entraînement est optimiste", 22, ORANGE).to_edge(DOWN, buff=1)
        with self.dire("Le risque réel d'un modèle est sa probabilité d'erreur sur de nouvelles données. On ne le connaît pas ; on mesure le risque empirique, sur l'entraînement, et l'on choisit le modèle qui le minimise."):
            self.play(LaggedStart(*[FadeIn(VGroup(d, n)) for d, n in zip(defs, noms)], lag_ratio=0.4), run_time=2.4)
        with self.dire("Mais ce modèle a été choisi en regardant les données : son score d'entraînement est forcément optimiste. De combien ?"):
            self.play(FadeIn(piege), run_time=0.8)
        self.nettoyer()

        # 2. La borne
        borne = MathTex(r"R(h) \le \hat R_n(h) + \sqrt{\frac{\ln(2|\mathcal{H}|/\delta)}{2n}}", color=ENCRE, font_size=48).shift(UP * 1.6)
        sous = texte("pour tous les h à la fois, avec probabilité au moins 1 − δ", 24, DISCRET).next_to(borne, DOWN, buff=0.3)
        lecons = VGroup(
            texte("Hoeffding + borne de l'union", 24, ACCENT),
            texte("4 fois plus d'exemples : écart divisé par 2", 24, ENCRE),
            texte("classe plus riche : moins de biais, plus d'écart", 24, ORANGE),
        ).arrange(DOWN, buff=0.3).shift(DOWN * 1.3)
        with self.dire("Avec l'inégalité de Hoeffding et la borne de l'union, on obtient une garantie pour tous les modèles de la classe à la fois : l'erreur réelle dépasse l'erreur d'entraînement d'au plus cet écart."):
            self.play(Write(borne), FadeIn(sous), run_time=1.8)
        with self.dire("L'écart décroît comme un sur racine de n, et ne dépend que du logarithme du nombre de modèles. C'est le compromis biais-variance, écrit en formule."):
            self.play(FadeIn(lecons, lag_ratio=0.3), run_time=1.5)
        self.nettoyer()

        # 3. La dimension VC
        points = VGroup(Dot(LEFT * 1.2 + DOWN * 0.6, radius=0.12), Dot(RIGHT * 1.2 + DOWN * 0.6, radius=0.12), Dot(UP * 0.9, radius=0.12)).shift(LEFT * 3.2)
        couleurs = [[ACCENT, ORANGE, ORANGE], [ORANGE, ACCENT, ORANGE], [ORANGE, ORANGE, ACCENT], [ACCENT, ACCENT, ORANGE]]
        carre = VGroup(*[Dot(p, radius=0.12, color=c) for p, c in zip([LEFT + DOWN, RIGHT + UP, LEFT + UP, RIGHT + DOWN], [ORANGE, ORANGE, ACCENT, ACCENT])]).shift(RIGHT * 3.2)
        t1 = texte("3 points : toutes les couleurs séparables", 22, VERT).next_to(points, DOWN, buff=0.6)
        t2 = texte("4 points : impossible", 22, ROUGE).next_to(carre, DOWN, buff=0.6)
        resume = texte("droites du plan : dimension VC = 3 ;  dans ℝᵈ : d + 1", 26, ACCENT).to_edge(UP, buff=0.7)
        with self.dire("Pour une famille infinie de modèles, on mesure la richesse par la dimension VC : le plus grand nombre de points que la famille peut séparer de toutes les façons possibles."):
            self.play(FadeIn(points), run_time=0.6)
            for c in couleurs:
                self.play(*[p.animate.set_color(col) for p, col in zip(points, c)], run_time=0.5)
            self.play(FadeIn(t1), run_time=0.5)
        with self.dire("Les droites du plan y arrivent pour trois points, jamais pour quatre : leur dimension VC vaut trois. L'écart de généralisation grandit alors comme la racine de la dimension VC divisée par n."):
            self.play(FadeIn(carre), FadeIn(t2), run_time=0.8)
            self.play(FadeIn(resume), run_time=0.8)

        self.conclure(
            ["ERM : minimiser l'erreur d'entraînement.",
             "Écart en √(ln|H| / n).",
             "PAC : probablement, approximativement correct.",
             "Dimension VC : la richesse d'une classe."],
            "À retenir : la théorie explique pourquoi la complexité se paie en données. Place au cours ! Bonne découverte.",
        )
