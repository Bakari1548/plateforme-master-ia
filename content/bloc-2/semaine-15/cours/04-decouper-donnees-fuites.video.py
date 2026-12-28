"""Vidéo d'introduction : découper les données et éviter les fuites (bloc 2, semaine 15, cours 4)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 2 · Semaine 15 · Cours 4", "Découper les données\net éviter les fuites",
            "L'erreur la plus fréquente en apprentissage automatique n'est pas un mauvais algorithme : c'est une évaluation trop optimiste.",
        )

        # 1. Trois ensembles
        parts = VGroup(
            Rectangle(width=6.0, height=0.9, stroke_width=0, fill_color=ACCENT, fill_opacity=0.85),
            Rectangle(width=2.0, height=0.9, stroke_width=0, fill_color=ORANGE, fill_opacity=0.85),
            Rectangle(width=2.0, height=0.9, stroke_width=0, fill_color=DISCRET, fill_opacity=0.85),
        ).arrange(RIGHT, buff=0.08).shift(UP * 1.4)
        noms = VGroup(
            texte("entraînement : ajuster", 22, ACCENT).next_to(parts[0], DOWN, buff=0.3),
            texte("validation :\nchoisir", 22, ORANGE).next_to(parts[1], DOWN, buff=0.3),
            texte("test :\nune seule fois", 22, ENCRE).next_to(parts[2], DOWN, buff=0.3),
        )
        with self.dire("On découpe les données en trois ensembles, avant toute chose. L'entraînement sert à ajuster le modèle, la validation à choisir entre plusieurs modèles, et le test à estimer la performance, une seule fois, à la fin."):
            self.play(LaggedStart(*[GrowFromEdge(p, LEFT) for p in parts], lag_ratio=0.4), run_time=1.5)
            self.play(LaggedStart(*[FadeIn(n) for n in noms], lag_ratio=0.4), run_time=1.5)
        regle = encadre(texte("le test doit ressembler à l'usage réel", 28, VERT)).shift(DOWN * 2.2)
        with self.dire("Et surtout, le test doit ressembler à l'usage réel du modèle."):
            self.play(FadeIn(regle), run_time=0.8)
        self.nettoyer()

        # 2. Les données temporelles
        rng = np.random.default_rng(0)
        ventes = np.cumsum(rng.normal(0, 1, 1000)) + 100
        rep = axes((0, 1000, 200), (50, 115, 20), 10, 2.6).shift(UP * 1.2)
        serie = VMobject(color=ACCENT, stroke_width=2).set_points_as_corners([rep.c2p(j, ventes[j]) for j in range(0, 1000, 4)])
        idx = np.random.default_rng(1).choice(1000, 60, replace=False)
        tests = VGroup(*[Dot(rep.c2p(j, ventes[j]), radius=0.05, color=ORANGE) for j in idx])
        score1 = texte("au hasard : R² = 0,99 (trop beau)", 24, ROUGE).next_to(rep, DOWN, buff=0.25)
        rep2 = axes((0, 1000, 200), (50, 115, 20), 10, 2.6).shift(DOWN * 2.0)
        passe = VMobject(color=ACCENT, stroke_width=2).set_points_as_corners([rep2.c2p(j, ventes[j]) for j in range(0, 800, 4)])
        futur = VMobject(color=ORANGE, stroke_width=3).set_points_as_corners([rep2.c2p(j, ventes[j]) for j in range(800, 1000, 4)])
        score2 = texte("dans le temps : R² = −0,55 (la vérité)", 24, VERT).next_to(rep2, DOWN, buff=0.15)
        with self.dire("Prenons une série de ventes. Si l'on tire les jours de test au hasard, chacun est entouré de jours d'entraînement : il suffit de regarder la veille et le lendemain. Le score paraît excellent."):
            self.play(Create(rep), Create(serie), run_time=1.2)
            self.play(FadeIn(tests, lag_ratio=0.02), FadeIn(score1), run_time=1.2)
        with self.dire("Mais le vrai problème est de prévoir l'avenir. En testant sur les derniers jours, le même modèle s'effondre."):
            self.play(Create(rep2), Create(passe), run_time=1)
            self.play(Create(futur), FadeIn(score2), run_time=1.2)
        self.nettoyer()

        # 3. La fuite spectaculaire
        enonce = VGroup(
            texte("100 patients, 5 000 variables de pur bruit,", 26, ENCRE),
            texte("une cible tirée à pile ou face : le hasard donne 50 %", 26, ENCRE),
        ).arrange(DOWN, buff=0.2).to_edge(UP, buff=0.6)
        barres = VGroup(
            VGroup(Rectangle(width=1.6, height=0.85 * 4, stroke_width=0, fill_color=ROUGE, fill_opacity=0.85), texte("sélection avant\nle découpage", 22, ENCRE)),
            VGroup(Rectangle(width=1.6, height=0.48 * 4, stroke_width=0, fill_color=VERT, fill_opacity=0.85), texte("sélection dans\nchaque découpage", 22, ENCRE)),
        )
        for i, b in enumerate(barres):
            b[0].move_to([-2 + i * 4, -2.2, 0], aligned_edge=DOWN)
            b[1].next_to(b[0], DOWN, buff=0.15)
        valeurs = VGroup(texte("85 %", 30, ROUGE).next_to(barres[0][0], UP, buff=0.1), texte("48 %", 30, VERT).next_to(barres[1][0], UP, buff=0.1))
        with self.dire("Une fuite, c'est une information du test qui se glisse dans l'entraînement. Exemple saisissant : cinq mille variables de pur bruit, aucun modèle ne peut dépasser le hasard."):
            self.play(FadeIn(enonce), run_time=1)
        with self.dire("Si l'on choisit les variables sur toutes les données avant de découper, on obtient quatre-vingt-cinq pour cent. En refaisant la sélection dans chaque découpage, on retrouve la vérité : le hasard."):
            self.play(GrowFromEdge(barres[0][0], DOWN), FadeIn(barres[0][1]), FadeIn(valeurs[0]), run_time=1.2)
            self.play(GrowFromEdge(barres[1][0], DOWN), FadeIn(barres[1][1]), FadeIn(valeurs[1]), run_time=1.2)

        self.conclure(
            ["Entraînement, validation, test.",
             "Le test ne sert qu'une fois, à la fin.",
             "Temps : tester sur le futur ; groupes : ensemble.",
             "Toute préparation s'apprend sur l'entraînement."],
            "À retenir : un score trop beau doit toujours éveiller les soupçons. Place au cours ! Bonne découverte.",
        )
