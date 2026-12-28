"""Vidéo d'introduction : base et dimension (bloc 1, semaine 3, cours 4)."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403

U = 0.65
BASE = [[1, 1], [1, -1]]  # colonnes : u = (1, 1), v = (1, −1)


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 3 · Cours 4", "Base et dimension",
            "Ce cours réunit deux idées des cours précédents pour en construire une nouvelle : la base. Et avec elle, la dimension.",
        )

        # 1. Une base : libre et génératrice
        qualites = VGroup(
            carte(VGroup(texte("libre", 34, VERT), texte("aucun vecteur en double", 24, DISCRET)).arrange(DOWN, buff=0.15), VERT),
            MathTex("+", color=ENCRE, font_size=60),
            carte(VGroup(texte("génératrice", 34, ORANGE), texte("on atteint tout l'espace", 24, DISCRET)).arrange(DOWN, buff=0.15), ORANGE),
            MathTex("=", color=ENCRE, font_size=60),
            carte(texte("une base", 40, ACCENT), ACCENT, 0.45),
        ).arrange(RIGHT, buff=0.4)
        qualites.scale_to_fit_width(13)
        unique = texte("Chaque vecteur s'écrit d'une seule façon : ses coordonnées.", 28).next_to(qualites, DOWN, buff=0.8)
        with self.dire(
            "Une base, c'est une famille qui a deux qualités. Elle est libre : aucun vecteur en double. "
            "Et elle est génératrice : en les combinant, on atteint tout l'espace."
        ):
            self.play(FadeIn(qualites[0]), run_time=1)
            self.play(FadeIn(qualites[1]), FadeIn(qualites[2]), run_time=1)
            self.play(FadeIn(qualites[3]), FadeIn(qualites[4], scale=0.9), run_time=1)
        with self.dire("Avec une base, chaque vecteur s'écrit d'une seule façon. Les coefficients s'appellent ses coordonnées."):
            self.play(FadeIn(unique), run_time=1)
        self.nettoyer()

        # 2. Changer de base : même point, autre adresse
        fond, plan = plans(U)
        w = Dot(point(5, 4, U), color=ROUGE, radius=0.11)
        nom_w = encadre(MathTex(r"w = (5, 4)", color=ROUGE), marge=0.06).next_to(w, UP, buff=0.15)
        with self.dire("Prenons le point w, de coordonnées cinq, quatre dans la grille habituelle."):
            self.play(FadeIn(fond), Create(plan), run_time=1)
            self.play(FadeIn(w, scale=1.5), FadeIn(nom_w), run_time=0.8)
        u = vecteur(1, 1, VERT, U)
        v = vecteur(1, -1, ORANGE, U)
        with self.dire("Changeons de base : deux nouveaux vecteurs, u égale un, un, et v égale un, moins un, forment une grille inclinée."):
            self.play(ApplyMatrix(BASE, plan), run_time=2.5)
            self.play(GrowArrow(u), GrowArrow(v), run_time=0.8)
        trajet = VGroup(Arrow(ORIGIN, point(4.5, 4.5, U), buff=0, color=VERT, stroke_width=5),
                        Arrow(point(4.5, 4.5, U), point(5, 4, U), buff=0, color=ORANGE, stroke_width=5))
        nouvelles = encadre(MathTex(r"w = 4{,}5\,\vec u + 0{,}5\,\vec v", color=ENCRE)).to_corner(UL, buff=0.4)
        resoudre = encadre(code(["np.linalg.solve(B, w)   # [4.5 0.5]"], 22)).to_corner(DL, buff=0.4)
        with self.dire(
            "Le point n'a pas bougé : seule sa description change. Dans la nouvelle base, w s'écrit quatre virgule cinq fois u, "
            "plus zéro virgule cinq fois v. En code, une ligne suffit."
        ):
            self.play(GrowArrow(trajet[0]), run_time=1.2)
            self.play(GrowArrow(trajet[1]), FadeIn(nouvelles), run_time=1)
            self.play(FadeIn(resoudre), run_time=0.8)
        self.nettoyer()

        # 3. La dimension
        dimensions = VGroup(
            VGroup(texte("le plan", 30), texte("dimension 2", 30, ACCENT)).arrange(RIGHT, buff=0.6),
            VGroup(texte("l'espace", 30), texte("dimension 3", 30, ACCENT)).arrange(RIGHT, buff=0.6),
            VGroup(texte("une image 28 × 28", 30), texte("dimension 784", 30, ORANGE)).arrange(RIGHT, buff=0.6),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.4).shift(UP * 0.8)
        regle = texte("Toutes les bases d'un espace ont le même nombre de vecteurs : la dimension.", 23, DISCRET)
        regle.next_to(dimensions, UP, buff=0.6)
        acp = encadre(texte("Idée clé de l'IA : changer de base pour que quelques coordonnées suffisent (ACP).", 24, VERT))
        acp.to_edge(DOWN, buff=0.6)
        with self.dire(
            "Toutes les bases d'un même espace ont le même nombre de vecteurs : c'est la dimension. "
            "Le plan est de dimension deux, l'espace de dimension trois."
        ):
            self.play(FadeIn(regle), run_time=1)
            self.play(FadeIn(dimensions[0]), FadeIn(dimensions[1]), run_time=1.2)
        with self.dire(
            "En IA, c'est le nombre de caractéristiques : sept cent quatre-vingt-quatre pour une petite image. Quand elle est trop grande, "
            "on change de base pour que quelques coordonnées suffisent : c'est l'analyse en composantes principales."
        ):
            self.play(FadeIn(dimensions[2]), run_time=1)
            self.play(FadeIn(acp, shift=UP * 0.2), run_time=1.2)

        self.conclure(
            ["Base = libre + génératrice.",
             "Coordonnées : uniques dans une base donnée.",
             "Changer de base change la description, pas le vecteur.",
             "Dimension = nombre de vecteurs d'une base."],
            "À retenir : une base donne à chaque vecteur une adresse unique, et la dimension compte ses vecteurs. "
            "Place au cours ! Bonne découverte.",
        )
