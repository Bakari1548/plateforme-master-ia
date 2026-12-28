"""Vidéo d'introduction : extremums et convexité (bloc 1, semaine 13, cours 1)."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 13 · Cours 1", "Extremums\net convexité",
            "Bienvenue dans la semaine treize, consacrée à l'optimisation. Première question : le minimum qu'on cherche est-il facile à trouver ?",
        )

        # 1. Deux creux
        f = lambda x: x**4 - 4 * x**2 + x
        df = lambda x: 4 * x**3 - 8 * x + 1
        rep = axes((-2.2, 2.2, 1), (-6, 6, 2), 9, 4.6).shift(DOWN * 0.3)
        courbe = rep.plot(f, x_range=[-2.15, 2.1], color=ENCRE, stroke_width=4)
        with self.dire("Voici une perte avec deux creux. Le plus profond, à gauche, est le minimum global. L'autre, à droite, est un minimum local : le plus bas de son voisinage seulement."):
            self.play(Create(rep), Create(courbe), run_time=1.5)
            g = Dot(rep.c2p(-1.47, f(-1.47)), color=VERT, radius=0.1)
            l_ = Dot(rep.c2p(1.35, f(1.35)), color=ORANGE, radius=0.1)
            ng = texte("minimum global", 22, VERT).next_to(g, DOWN, buff=0.2)
            nl = texte("minimum local", 22, ORANGE).next_to(l_, DOWN, buff=0.2)
            self.play(FadeIn(g), FadeIn(ng), FadeIn(l_), FadeIn(nl), run_time=1)
        bille = Dot(rep.c2p(2.0, f(2.0)), color=ROUGE, radius=0.12)
        x = ValueTracker(2.0)
        bille.add_updater(lambda d: d.move_to(rep.c2p(x.get_value(), f(x.get_value()))))
        with self.dire("Lâchons une bille à droite, qui descend la pente. Elle s'arrête dans le creux le plus proche, et ne voit jamais la vallée plus profonde de l'autre côté."):
            self.add(bille)
            xs = [2.0]
            for _ in range(25):
                xs.append(xs[-1] - 0.02 * df(xs[-1]))
            self.play(x.animate.set_value(xs[-1]), run_time=2.5, rate_func=rate_functions.ease_out_cubic)
        piege = texte("le résultat dépend du point de départ", 26, ROUGE).to_edge(UP, buff=0.4)
        with self.dire("Le résultat dépend du point de départ."):
            self.play(FadeIn(piege), run_time=0.8)
        bille.clear_updaters()
        self.nettoyer()

        # 2. La convexité
        rep = axes((-2, 2, 1), (0, 4.5, 1), 7, 4.2).shift(DOWN * 0.4)
        bol = rep.plot(lambda x: x**2 + 0.3 * x, x_range=[-2, 1.9], color=ENCRE, stroke_width=4)
        a, b = -1.6, 1.3
        corde = Line(rep.c2p(a, a**2 + 0.3 * a), rep.c2p(b, b**2 + 0.3 * b), color=VERT, stroke_width=5)
        points = VGroup(Dot(corde.get_start(), color=VERT), Dot(corde.get_end(), color=VERT))
        definition = texte("convexe : toute corde reste au-dessus de la courbe", 26, VERT).to_edge(UP, buff=0.5)
        with self.dire("Une fonction convexe a la forme d'un bol : le segment entre deux points quelconques de sa courbe reste toujours au-dessus."):
            self.play(Create(rep), Create(bol), run_time=1.2)
            self.play(FadeIn(points), Create(corde), FadeIn(definition), run_time=1.2)
        critere = encadre(MathTex(r"f''(x) \geq 0 \quad \text{partout}", color=ENCRE, font_size=40)).move_to(rep.c2p(0, 3.6))
        with self.dire("Le critère pratique : la dérivée seconde est positive partout. En plusieurs variables, la hessienne n'a que des valeurs propres positives ou nulles."):
            self.play(FadeIn(critere), run_time=1)
        self.nettoyer()

        # 3. Pourquoi c'est important
        garantie = encadre(texte("convexe : tout minimum local est global", 32, VERT)).shift(UP * 2)
        colonnes = VGroup(
            VGroup(texte("convexes", 28, VERT), liste(["régression linéaire", "régression logistique", "ridge, lasso"], 24)).arrange(DOWN, buff=0.35, aligned_edge=LEFT),
            VGroup(texte("non convexes", 28, ORANGE), liste(["réseaux de neurones", "beaucoup de points cols", "minimums de qualité proche"], 24)).arrange(DOWN, buff=0.35, aligned_edge=LEFT),
        ).arrange(RIGHT, buff=1.5, aligned_edge=UP).shift(DOWN * 0.8)
        with self.dire("Pour une fonction convexe, tout minimum local est global : impossible de se faire piéger. La régression linéaire, la régression logistique, ridge et lasso sont convexes."):
            self.play(FadeIn(garantie), run_time=1)
            self.play(FadeIn(colonnes[0]), run_time=1)
        with self.dire("Les réseaux de neurones, eux, ne le sont pas. Pourtant, en pratique, leurs minimums se valent souvent."):
            self.play(FadeIn(colonnes[1]), run_time=1)

        self.conclure(
            ["Minimum local ≠ minimum global.",
             "Hessienne : minimum, maximum ou point col.",
             "Convexe : cordes au-dessus, f'' ≥ 0.",
             "Convexe : tout minimum local est global."],
            "À retenir : la convexité garantit que l'optimisation trouve le meilleur modèle. Place au cours ! Bonne découverte.",
        )
