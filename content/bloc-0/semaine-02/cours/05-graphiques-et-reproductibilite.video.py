"""Vidéo d'introduction : graphiques et reproductibilité (bloc 0, semaine 2, cours 5)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


def petit_repere(titre_graphique, x_nom, y_nom, couleur):
    repere = Axes(x_range=(0, 10, 2), y_range=(0, 10, 2), x_length=3.4, y_length=2.6,
                  axis_config={"color": DISCRET, "stroke_width": 2, "include_ticks": False, "tip_length": 0.15})
    noms = VGroup(texte(x_nom, 16, DISCRET).next_to(repere.x_axis, DOWN, buff=0.12),
                  texte(y_nom, 16, DISCRET).rotate(PI / 2).next_to(repere.y_axis, LEFT, buff=0.12))
    question, nom = titre_graphique.split(" : ")
    entete = VGroup(texte(nom, 26, couleur), texte(question, 18, DISCRET)).arrange(DOWN, buff=0.08)
    entete.next_to(repere, UP, buff=0.25)
    return repere, noms, entete


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 0 · Semaine 2 · Cours 5", "Graphiques et reproductibilité",
            "Dernier cours de la semaine, sur deux habitudes de professionnel : choisir le bon graphique, "
            "et travailler de façon reproductible.",
        )

        rng = np.random.default_rng(42)
        # 1. Un graphique répond à une question
        r1, n1, t1 = petit_repere("évolution dans le temps : courbe", "mois", "ventes", ACCENT)
        courbe = r1.plot_line_graph(list(range(0, 11)), [2, 2.6, 3.1, 3, 4.2, 4.8, 5.1, 6.3, 6.9, 7.4, 8.6],
                                    line_color=ACCENT, add_vertex_dots=False, stroke_width=3)
        r2, n2, t2 = petit_repere("répartition : histogramme", "taille", "nombre", ORANGE)
        hauteurs = [1, 2.5, 5, 8, 9, 7, 4, 2, 1]
        barres = VGroup(*[Rectangle(width=0.32, height=h * 0.26, stroke_width=1, stroke_color=FOND, fill_color=ORANGE,
                                    fill_opacity=0.85).move_to(r2.c2p(0.6 + i * 1.1, 0), aligned_edge=DOWN)
                          for i, h in enumerate(hauteurs)])
        r3, n3, t3 = petit_repere("lien entre deux grandeurs : nuage de points", "surface", "prix", VERT)
        xs = rng.uniform(1, 9, 25)
        nuage = VGroup(*[Dot(r3.c2p(x, np.clip(0.9 * x + rng.normal(0, 0.8), 0.3, 9.7)), radius=0.045, color=VERT)
                         for x in xs])
        graphes = VGroup(VGroup(r1, n1, t1, courbe), VGroup(r2, n2, t2, barres), VGroup(r3, n3, t3, nuage))
        graphes.arrange(RIGHT, buff=0.6).shift(UP * 0.4)
        with self.dire("Un graphique répond à une question. Pour suivre une évolution dans le temps, on trace une courbe."):
            self.play(Create(r1), FadeIn(n1), FadeIn(t1), run_time=1)
            self.play(Create(courbe), run_time=1.5)
        with self.dire("Pour voir comment des valeurs se répartissent, un histogramme."):
            self.play(Create(r2), FadeIn(n2), FadeIn(t2), run_time=0.8)
            self.play(LaggedStart(*[GrowFromEdge(b, DOWN) for b in barres], lag_ratio=0.1), run_time=1.5)
        with self.dire("Et pour savoir si deux grandeurs sont liées, comme la surface d'un logement et son prix, un nuage de points."):
            self.play(Create(r3), FadeIn(n3), FadeIn(t3), run_time=0.8)
            self.play(LaggedStart(*[FadeIn(d, scale=0.5) for d in nuage], lag_ratio=0.04), run_time=1.5)
        lisible = texte("Toujours : un titre, des axes nommés, des unités.", 28, ENCRE).to_edge(DOWN, buff=0.8)
        with self.dire("Et un graphique doit se lire seul : un titre, des axes nommés, avec leur unité."):
            self.play(FadeIn(lisible), *[Indicate(g[1], color=ENCRE) for g in graphes], run_time=1.5)
        self.nettoyer()

        # 2. Trois règles de reproductibilité
        regles = VGroup(
            VGroup(texte("1. Fixer la graine du hasard", 28, ACCENT), code(["rng = np.random.default_rng(42)"], 22)),
            VGroup(texte("2. Relancer le notebook du début à la fin", 28, ORANGE),
                   code(["Exécution › Redémarrer et tout exécuter"], 22)),
            VGroup(texte("3. Lister les bibliothèques utilisées", 28, VERT), code(["requirements.txt"], 22)),
        )
        for r in regles:
            r.arrange(DOWN, aligned_edge=LEFT, buff=0.2)
        regles.arrange(DOWN, aligned_edge=LEFT, buff=0.45).shift(DOWN * 0.4)
        intro = texte("Un résultat qu'on ne peut pas refaire ne vaut pas grand-chose.", 28, DISCRET).to_edge(UP, buff=0.7)
        with self.dire("La deuxième partie parle de reproductibilité. Un résultat qu'on ne peut pas refaire ne vaut pas grand-chose."):
            self.play(FadeIn(intro), run_time=1)
        with self.dire("Trois règles vous protègent. Fixez la graine du hasard, pour que les tirages aléatoires soient les mêmes à chaque exécution."):
            self.play(FadeIn(regles[0], shift=RIGHT * 0.2), run_time=1.2)
        with self.dire("Avant de partager un notebook, relancez-le entièrement, du début à la fin."):
            self.play(FadeIn(regles[1], shift=RIGHT * 0.2), run_time=1.2)
        with self.dire("Et tenez à jour la liste des bibliothèques, dans un fichier requirements point txt."):
            self.play(FadeIn(regles[2], shift=RIGHT * 0.2), run_time=1.2)

        self.conclure(
            ["Courbe, histogramme, nuage : selon la question.",
             "Un titre, des axes nommés, des unités.",
             "Graine fixée, notebook relancé, requirements.txt."],
            "À retenir : choisissez le graphique selon la question, et rendez des notebooks que n'importe qui peut relancer. "
            "Place au cours ! Bonne découverte.",
        )
