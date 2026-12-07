"""Vidéo d'introduction : indépendance linéaire (bloc 1, semaine 3, cours 3)."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403

U = 0.8


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 3 · Cours 3", "Indépendance linéaire",
            "Bienvenue dans ce cours sur l'indépendance linéaire. Derrière ce nom se cache une question simple : "
            "une information est-elle en double ?",
        )

        # 1. Une colonne en double
        prix = tableau([["prix (€)", "prix (F CFA)"], [100, "65 596"], [250, "163 989"], [80, "52 477"]], 26, 2.6, 0.65)
        for case in prix[0]:
            case[1].set_color(DISCRET)
        prix.shift(LEFT * 2.5)
        fois = VGroup(*[Arrow(prix[i][0].get_right() + UP * 0.12, prix[i][1].get_left() + UP * 0.12, buff=0.05,
                              color=ORANGE, stroke_width=3).set_opacity(0) for i in range(1, 4)])
        regle = VGroup(texte("× 655,957", 30, ORANGE), texte("toujours le même nombre", 24, DISCRET),
                       texte("aucune information nouvelle", 28, ROUGE)).arrange(DOWN, buff=0.25).move_to([4, 0, 0])
        with self.dire(
            "Imaginez un jeu de données immobilier qui donne le prix de chaque bien en euros, et aussi en francs CFA."
        ):
            self.play(FadeIn(prix, shift=UP * 0.2), run_time=1.5)
        with self.dire(
            "La deuxième colonne vaut toujours la première, multipliée par le même nombre. Elle n'apporte rien de nouveau : "
            "ces colonnes sont linéairement dépendantes, et cette redondance rend une régression instable."
        ):
            self.play(FadeIn(regle[0]), FadeIn(regle[1]), run_time=1.2)
            for i in range(1, 4):
                self.play(Indicate(prix[i][1][1], color=ORANGE), run_time=0.6)
            self.play(FadeIn(regle[2]), run_time=0.8)
        self.nettoyer()

        # 2. Libre ou liée
        gauche = VGroup(*plans(0.6)).shift(LEFT * 3.5)
        droite = VGroup(*plans(0.6)).shift(RIGHT * 3.5)
        cache = Rectangle(width=0.5, height=8, fill_color=FOND, fill_opacity=1, stroke_width=0)
        og, od = gauche.get_center(), droite.get_center()
        libre = VGroup(Arrow(og, og + point(2, 1, 0.6), buff=0, color=VERT, stroke_width=6),
                       Arrow(og, og + point(-1, 2, 0.6), buff=0, color=ORANGE, stroke_width=6))
        liee = VGroup(Arrow(od, od + point(1, 2, 0.6), buff=0, color=VERT, stroke_width=6),
                      Arrow(od, od + point(2, 4, 0.6), buff=0, color=ORANGE, stroke_width=4))
        titres = VGroup(encadre(texte("libre : deux directions vraiment différentes", 24, VERT)).move_to([-3.5, 3.3, 0]),
                        encadre(texte("liée : l'un s'écrit avec l'autre", 24, ORANGE)).move_to([3.5, 3.3, 0]))
        with self.dire(
            "Une famille de vecteurs est libre quand chaque vecteur apporte une direction vraiment nouvelle. "
            "Elle est liée quand l'un d'eux peut s'écrire avec les autres : ici, le second est le double du premier."
        ):
            self.play(FadeIn(gauche), FadeIn(droite), FadeIn(cache), run_time=1)
            self.play(GrowArrow(libre[0]), GrowArrow(libre[1]), FadeIn(titres[0]), run_time=1.5)
            self.play(GrowArrow(liee[0]), GrowArrow(liee[1]), FadeIn(titres[1]), run_time=1.5)
        self.nettoyer()

        # 3. La définition précise, et des repères rapides
        definition = VGroup(
            texte("libre :", 28, ACCENT),
            MathTex(r"a\,\vec u + b\,\vec v = \vec 0 \;\Longrightarrow\; a = b = 0", color=ENCRE, font_size=50),
        ).arrange(RIGHT, buff=0.4).shift(UP * 1.8)
        reperes = liste(["deux vecteurs liés ⟺ alignés",
                         "une famille qui contient le vecteur nul est liée",
                         "dans le plan, trois vecteurs sont toujours liés"], 28).shift(DOWN * 0.6)
        with self.dire(
            "La définition précise : la seule façon de combiner des vecteurs libres pour obtenir le vecteur nul, "
            "c'est de prendre tous les coefficients égaux à zéro."
        ):
            self.play(Write(definition), run_time=2.5)
        with self.dire(
            "Quelques repères : deux vecteurs sont liés quand ils sont alignés. Une famille qui contient le vecteur nul est liée. "
            "Et dans le plan, trois vecteurs sont forcément liés."
        ):
            self.play(LaggedStart(*[FadeIn(r, shift=RIGHT * 0.2) for r in reperes], lag_ratio=0.5), run_time=3)
        self.nettoyer()

        # 4. En code : le rang
        rang = code(["M = np.array([u, v, w]).T",
                     "np.linalg.matrix_rank(M)   # 2 directions pour 3 vecteurs",
                     "# libre  ⟺  rang = nombre de vecteurs"], 26)
        with self.dire(
            "Pour une grande famille, on utilise NumPy : on calcule le rang de la matrice formée par les vecteurs. "
            "La famille est libre si ce rang est égal au nombre de vecteurs."
        ):
            self.play(FadeIn(rang, shift=UP * 0.2), run_time=1.5)

        self.conclure(
            ["Liée : un vecteur s'écrit avec les autres.",
             "Libre : chacun apporte une direction nouvelle.",
             "En code : libre ⟺ rang = nombre de vecteurs."],
            "À retenir : une famille liée contient une information en double, et le rang permet de le vérifier. "
            "Place au cours ! Bonne découverte.",
        )
