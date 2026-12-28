"""Vidéo d'introduction : normes L1, L2 et distances (bloc 1, semaine 5, cours 2)."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403

U = 0.9
ORIGINE = LEFT * 4.2 + DOWN * 2


def p(x, y):
    return ORIGINE + point(x, y, U)


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 5 · Cours 2", "Normes L1, L2 et distances",
            "Comment mesurer une longueur, et donc une distance ? Il y a plusieurs réponses, et en IA, ce choix change les résultats.",
        )

        # 1. Le taxi et l'oiseau
        rues = VGroup(*[Line(p(k, -0.3), p(k, 4.3), color=DISCRET, stroke_width=10, stroke_opacity=0.25) for k in range(5)],
                      *[Line(p(-0.3, k), p(4.3, k), color=DISCRET, stroke_width=10, stroke_opacity=0.25) for k in range(5)])
        depart, arrivee = Dot(p(0, 0), color=ENCRE, radius=0.1), Dot(p(3, 4), color=ENCRE, radius=0.1)
        taxi = VMobject(color=ORANGE, stroke_width=6).set_points_as_corners([p(0, 0), p(3, 0), p(3, 4)])
        oiseau = DashedLine(p(0, 0), p(3, 4), color=ACCENT, stroke_width=5)
        normes = VGroup(
            VGroup(texte("L2 : à vol d'oiseau", 28, ACCENT), MathTex(r"\sqrt{3^2 + 4^2} = 5", color=ENCRE)).arrange(DOWN, aligned_edge=LEFT, buff=0.15),
            VGroup(texte("L1 : en taxi", 28, ORANGE), MathTex(r"|3| + |4| = 7", color=ENCRE)).arrange(DOWN, aligned_edge=LEFT, buff=0.15),
            VGroup(texte("L∞ : la plus grande composante", 28, VERT), MathTex(r"\max(3, 4) = 4", color=ENCRE)).arrange(DOWN, aligned_edge=LEFT, buff=0.15),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.5).move_to([2.6, 0, 0])
        with self.dire("Pour aller de trois rues à l'est et quatre au nord, l'oiseau vole tout droit : c'est la norme L2, celle de Pythagore."):
            self.play(FadeIn(rues), FadeIn(depart), FadeIn(arrivee), run_time=1)
            self.play(Create(oiseau), FadeIn(normes[0]), run_time=1.8)
        with self.dire("Le taxi, lui, suit les rues : trois plus quatre, sept blocs. C'est la norme L1."):
            self.play(Create(taxi), run_time=2)
            self.play(FadeIn(normes[1]), run_time=0.8)
        with self.dire("Et la norme L-infini ne garde que la plus grande composante."):
            self.play(FadeIn(normes[2]), run_time=1)
        self.nettoyer()

        # 2. Les boules unités
        fond, plan = plans(2.2)
        cercle = Circle(radius=2.2, color=ACCENT, stroke_width=5)
        losange = Polygon(point(1, 0, 2.2), point(0, 1, 2.2), point(-1, 0, 2.2), point(0, -1, 2.2), color=ORANGE, stroke_width=5)
        carre = Square(side_length=4.4, color=VERT, stroke_width=5)
        noms = VGroup(texte("L2 : cercle", 26, ACCENT), texte("L1 : losange", 26, ORANGE), texte("L∞ : carré", 26, VERT))
        noms.arrange(DOWN, aligned_edge=LEFT, buff=0.25)
        legende = encadre(VGroup(texte("vecteurs de longueur 1", 24, DISCRET), noms).arrange(DOWN, aligned_edge=LEFT, buff=0.3))
        legende.to_corner(UL, buff=0.4)
        with self.dire("Les vecteurs de longueur un dessinent la forme de chaque norme : un cercle pour L2, un losange pour L1, un carré pour L-infini."):
            self.play(FadeIn(fond), Create(plan), FadeIn(legende[0]), FadeIn(legende[1][0]), run_time=1)
            for forme, nom in zip([cercle, losange, carre], noms):
                self.play(Create(forme), FadeIn(nom), run_time=1.2)
        distance = encadre(MathTex(r"d(\vec a, \vec b) = \|\vec a - \vec b\|", color=ENCRE)).to_corner(DR, buff=0.4)
        with self.dire("La distance entre deux points, c'est la norme de leur différence."):
            self.play(FadeIn(distance), run_time=1)
        self.nettoyer()

        # 3. L1 contre L2 pour mesurer une erreur
        erreurs = [1, 1, 1, 10]
        barres = VGroup(*[Rectangle(width=0.8, height=e * 0.35, fill_color=ROUGE if e > 5 else ACCENT, fill_opacity=0.8,
                                    stroke_width=0) for e in erreurs]).arrange(RIGHT, buff=0.3, aligned_edge=DOWN)
        barres.move_to([-3.5, -0.5, 0])
        titre_barres = texte("quatre erreurs : 1, 1, 1 et 10", 26, DISCRET).next_to(barres, UP, buff=0.4)
        mesures = VGroup(
            VGroup(texte("MAE (L1)", 28, ORANGE), MathTex(r"\tfrac{1 + 1 + 1 + 10}{4} = 3{,}25", color=ENCRE)).arrange(DOWN, buff=0.15),
            VGroup(texte("RMSE (L2)", 28, ACCENT), MathTex(r"\sqrt{\tfrac{1 + 1 + 1 + 100}{4}} \approx 5{,}07", color=ENCRE)).arrange(DOWN, buff=0.15),
        ).arrange(DOWN, buff=0.6).move_to([3, 0, 0])
        with self.dire("Pour mesurer les erreurs d'un modèle, la version L2 élève les écarts au carré : elle amplifie les grosses erreurs."):
            self.play(FadeIn(titre_barres), LaggedStart(*[GrowFromEdge(b, DOWN) for b in barres], lag_ratio=0.2), run_time=1.5)
            self.play(FadeIn(mesures[0]), run_time=1)
            self.play(FadeIn(mesures[1]), Indicate(barres[3], color=ROUGE), run_time=1.2)
        self.nettoyer()

        # 4. Le piège des échelles
        clients = tableau([["client", "âge", "salaire (F)"], ["A", 25, "300 000"], ["B", 60, "310 000"], ["C", 26, "400 000"]], 24, 2.2, 0.6)
        for case in clients[0]:
            case[1].set_color(DISCRET)
        clients.shift(LEFT * 3 + UP * 0.3)
        verdict = VGroup(texte("d(A, B) ≈ 10 000", 28, ROUGE), texte("d(A, C) ≈ 100 000", 28, ENCRE),
                         texte("le salaire écrase l'âge", 26, ORANGE), texte("→ standardiser d'abord", 28, VERT))
        verdict.arrange(DOWN, aligned_edge=LEFT, buff=0.3).move_to([3.5, 0.2, 0])
        with self.dire(
            "Enfin, un piège courant. Le salaire, en centaines de milliers, écrase l'âge dans le calcul des distances : "
            "A paraît plus proche de B, qui a trente-cinq ans de plus, que de C. Avant de comparer, on met les colonnes à la même échelle."
        ):
            self.play(FadeIn(clients), run_time=1)
            self.play(LaggedStart(*[FadeIn(v, shift=LEFT * 0.2) for v in verdict], lag_ratio=0.5), run_time=4)

        self.conclure(
            ["L2 : vol d'oiseau ; L1 : taxi ; L∞ : maximum.",
             "Distance = norme de la différence.",
             "L2 amplifie les grosses erreurs.",
             "Mettre les données à la même échelle."],
            "À retenir : choisissez votre norme selon ce que vous mesurez, et standardisez avant de comparer. Place au cours ! Bonne découverte.",
        )
