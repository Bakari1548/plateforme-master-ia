"""Vidéo d'introduction : variables aléatoires discrètes (bloc 1, semaine 9, cours 2)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403

COULEURS = [ROUGE, ORANGE, "#e6c84a", VERT, "#4ab8c8", ACCENT, "#b07cf0", ACCENT, "#4ab8c8", VERT, "#e6c84a", ORANGE, ROUGE]


def barres(repere, xs, ps, couleur, largeur=0.5):
    groupe = VGroup()
    for x, p in zip(xs, ps):
        bas, haut = repere.c2p(x, 0), repere.c2p(x, p)
        b = Rectangle(width=largeur, height=max(haut[1] - bas[1], 0.01), color=couleur, fill_opacity=0.75, stroke_width=1)
        b.move_to(bas, aligned_edge=DOWN)
        groupe.add(b)
    return groupe


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 9 · Cours 2", "Variables aléatoires\ndiscrètes",
            "En IA, on manipule des quantités incertaines : un nombre de clics, l'étiquette d'une image, le mot suivant. Voici l'outil qui transforme le hasard en nombres.",
        )

        # 1. Les 36 couples, colorés selon la somme
        cases = VGroup()
        for rouge in range(1, 7):
            for bleu in range(1, 7):
                s = rouge + bleu
                c = Square(0.62, color=COULEURS[s], fill_color=COULEURS[s], fill_opacity=0.35, stroke_width=2)
                c.add(Text(str(s), font=POLICE, font_size=22, color=ENCRE))
                cases.add(c)
        cases.arrange_in_grid(6, 6, buff=0.06).shift(LEFT * 3.4 + DOWN * 0.2)
        haut = texte("dé bleu →", 22, DISCRET).next_to(cases, UP, buff=0.2)
        gauche = texte("dé rouge ↓", 22, DISCRET).next_to(cases, LEFT, buff=0.2).rotate(PI / 2)
        definition = encadre(VGroup(
            texte("S = la somme des deux dés", 26, ENCRE),
            texte("un nombre qui dépend du hasard :", 24, DISCRET),
            texte("une variable aléatoire", 28, ACCENT),
        ).arrange(DOWN, buff=0.2)).move_to([3.3, 1.2, 0])
        with self.dire("On lance deux dés, et on regarde leur somme. Avant le lancer, on ne connaît pas sa valeur. Chacun des trente-six couples donne une somme : c'est une variable aléatoire."):
            self.play(FadeIn(cases, lag_ratio=0.02), FadeIn(haut), FadeIn(gauche), run_time=2)
            self.play(FadeIn(definition), run_time=1)
        diagonale = VGroup(*[cases[6 * r + (5 - r)] for r in range(6)])
        sept = encadre(texte("S = 7 : 6 cas sur 36", 26, ACCENT)).move_to([3.3, -1.0, 0])
        with self.dire("La somme sept apparaît six fois, sur une diagonale. C'est la plus fréquente."):
            self.play(*[c.animate.set_stroke(ENCRE, width=5) for c in diagonale], FadeIn(sept), run_time=1.2)
        self.nettoyer()

        # 2. La loi et la fonction de répartition
        ks = np.arange(2, 13)
        ps = np.minimum(ks - 1, 13 - ks) / 36
        rep_loi = axes((1, 13, 1), (0, 0.2, 0.05), 5.6, 3.6).shift(LEFT * 3.3 + DOWN * 0.4)
        b = barres(rep_loi, ks, ps, ACCENT, 0.3)
        titre_loi = texte("la loi : P(S = k)", 26, ACCENT).next_to(rep_loi, UP, buff=0.2)
        rep_F = axes((1, 13, 1), (0, 1, 0.25), 5.6, 3.6).shift(RIGHT * 3.3 + DOWN * 0.4)
        F = np.cumsum(ps)
        marches = VGroup()
        for i, k in enumerate(ks):
            fin = ks[i + 1] if i + 1 < len(ks) else 13
            marches.add(Line(rep_F.c2p(k, F[i]), rep_F.c2p(fin, F[i]), color=ORANGE, stroke_width=4))
        titre_F = texte("la fonction de répartition : P(S ≤ x)", 26, ORANGE).next_to(rep_F, UP, buff=0.2)
        noms_k = VGroup(*[Text(str(k), font=POLICE, font_size=18, color=DISCRET).next_to(rep_loi.c2p(k, 0), DOWN, buff=0.1) for k in (2, 7, 12)])
        with self.dire("La liste des probabilités de chaque valeur s'appelle la loi de la variable. Pour la somme de deux dés, elle forme un triangle."):
            self.play(Create(rep_loi), FadeIn(titre_loi), FadeIn(noms_k), run_time=1)
            self.play(LaggedStart(*[GrowFromEdge(x, DOWN) for x in b], lag_ratio=0.1), run_time=2)
        with self.dire("En cumulant ces probabilités, on obtient la fonction de répartition : un escalier qui monte de zéro à un."):
            self.play(Create(rep_F), FadeIn(titre_F), run_time=1)
            self.play(LaggedStart(*[Create(m) for m in marches], lag_ratio=0.15), run_time=2.2)
        self.nettoyer()

        # 3. La sortie d'un classifieur
        classes = ["chat", "chien", "oiseau"]
        probas = [0.7, 0.2, 0.1]
        rep = axes((0, 4, 1), (0, 1, 0.25), 6, 3.8).shift(LEFT * 2 + DOWN * 0.5)
        b = barres(rep, [1, 2, 3], probas, VERT, 0.9)
        noms = VGroup(*[texte(c, 24, DISCRET).next_to(rep.c2p(i + 1, 0), DOWN, buff=0.15) for i, c in enumerate(classes)])
        valeurs = VGroup(*[texte(f"{p:.1f}".replace(".", ","), 24, ENCRE).next_to(b[i], UP, buff=0.1) for i, p in enumerate(probas)])
        image = carte(texte("une image", 26, ENCRE), DISCRET).to_edge(UP, buff=0.5).shift(LEFT * 2)
        explication = encadre(VGroup(
            texte("chaque nombre entre 0 et 1", 24, ENCRE),
            texte("leur somme vaut 1", 24, ENCRE),
            texte("c'est une loi !", 28, VERT),
        ).arrange(DOWN, buff=0.2)).move_to([4.3, 0.3, 0])
        with self.dire("Le lien avec l'IA : un classifieur d'images ne répond pas simplement chat. Il donne une probabilité pour chaque classe."):
            self.play(FadeIn(image), Create(rep), FadeIn(noms), run_time=1.2)
            self.play(LaggedStart(*[GrowFromEdge(x, DOWN) for x in b], lag_ratio=0.3), FadeIn(valeurs), run_time=1.6)
        with self.dire("Chaque nombre est entre zéro et un, et leur somme vaut un : c'est la loi d'une variable aléatoire. Un modèle de langage fait de même, avec un mot par valeur."):
            self.play(FadeIn(explication), run_time=1.2)

        self.conclure(
            ["Variable aléatoire : un nombre qui dépend du hasard.",
             "Sa loi : P(X = x) pour chaque valeur, de somme 1.",
             "Fonction de répartition : un escalier de 0 à 1.",
             "Loi jointe, marginales, indépendance."],
            "À retenir : une variable aléatoire se décrit entièrement par sa loi. Place au cours ! Bonne découverte.",
        )
