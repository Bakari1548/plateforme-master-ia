"""Vidéo d'introduction : rang, noyau et image (bloc 1, semaine 4, cours 5)."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403

U = 0.6
A = [[1, 2], [2, 4]]


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 4 · Cours 5", "Rang, noyau et image",
            "Ce dernier cours de la semaine réunit tout ce que vous avez appris avec trois notions : l'image, le noyau et le rang.",
        )

        # 1. Ce que la matrice écrase, et ce qu'elle produit
        fond, plan = plans(U)
        noyau = Line(point(-8, 4, U), point(8, -4, U), color=ROUGE, stroke_width=5)
        nom_noyau = encadre(texte("noyau : x + 2y = 0", 24, ROUGE)).move_to(point(6.5, -4.4, U))
        u = vecteur(1, 0, VERT, U)
        v = vecteur(0, 1, ORANGE, U)
        w = vecteur(-2, 1, ROUGE, U)
        matrice = encadre(MathTex(r"A = \begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}", color=ENCRE)).to_corner(UL, buff=0.4)
        with self.dire(
            "Prenons cette matrice. Le noyau, c'est l'ensemble des vecteurs qu'elle écrase sur le vecteur nul : "
            "ici, toute cette droite rouge."
        ):
            self.play(FadeIn(fond), Create(plan), FadeIn(matrice), run_time=1.2)
            self.play(Create(noyau), FadeIn(nom_noyau), run_time=1.2)
            self.play(GrowArrow(u), GrowArrow(v), GrowArrow(w), run_time=1)
        with self.dire("Appliquons la matrice. Le vecteur posé sur le noyau disparaît, et tous les autres tombent sur une même droite."):
            self.play(FadeOut(nom_noyau), ApplyMatrix(A, VGroup(plan, noyau, u, v, w)), run_time=3)
        nom_image = encadre(texte("image : la droite y = 2x", 24, ACCENT)).to_corner(UR, buff=0.4)
        with self.dire(
            "Cette droite, c'est l'image : tout ce que la matrice peut produire, l'espace engendré par ses colonnes. "
            "Le plan entier s'est réduit à une droite."
        ):
            self.play(FadeIn(nom_image), Indicate(VGroup(u, v), color=ACCENT), run_time=1.5)
        self.nettoyer()

        # 2. Le rang et le théorème du rang
        rang = VGroup(texte("rang = dimension de l'image", 30, ACCENT),
                      texte("= nombre de colonnes vraiment indépendantes", 26, DISCRET)).arrange(DOWN, buff=0.2).shift(UP * 2)
        theoreme = MathTex(r"\text{rang}", "+", r"\dim(\text{noyau})", "=", r"\text{nombre de colonnes}",
                           color=ENCRE, font_size=48)
        theoreme[0].set_color(ACCENT)
        theoreme[2].set_color(ROUGE)
        exemple = MathTex("1", "+", "1", "=", "2", color=ENCRE, font_size=48).next_to(theoreme, DOWN, buff=0.4)
        exemple[0].set_color(ACCENT)
        exemple[2].set_color(ROUGE)
        phrase = texte("Ce qui n'est pas dans l'image a été écrasé dans le noyau.", 26, DISCRET).next_to(exemple, DOWN, buff=0.6)
        with self.dire("Le rang, c'est la dimension de l'image : le nombre de colonnes vraiment indépendantes."):
            self.play(FadeIn(rang), run_time=1.2)
        with self.dire(
            "Les deux sont reliés par le théorème du rang : le rang plus la dimension du noyau donnent le nombre de colonnes. "
            "Ici, un plus un égale deux."
        ):
            self.play(Write(theoreme), run_time=2)
            self.play(Write(exemple), FadeIn(phrase), run_time=1.5)
        self.nettoyer()

        # 3. Le lien avec les systèmes, puis avec l'IA
        systemes = VGroup(
            texte("A x = b a une solution  ⟺  b est dans l'image", 28),
            texte("toutes les solutions : une solution + le noyau", 28),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.3).to_edge(UP, buff=0.7)
        with self.dire("Le lien avec les systèmes : il y a une solution quand le second membre est dans l'image, et le noyau dit combien il y en a."):
            self.play(LaggedStart(*[FadeIn(s, shift=RIGHT * 0.2) for s in systemes], lag_ratio=0.5), run_time=2)
        w_grand = Rectangle(width=2.6, height=2.6, stroke_color=ENCRE, fill_color=ACCENT, fill_opacity=0.25)
        b_fin = Rectangle(width=0.35, height=2.6, stroke_color=ORANGE, fill_color=ORANGE, fill_opacity=0.5)
        a_fin = Rectangle(width=2.6, height=0.35, stroke_color=ORANGE, fill_color=ORANGE, fill_opacity=0.5)
        lora = VGroup(w_grand, MathTex("+", color=ENCRE), b_fin, MathTex(r"\times", color=ENCRE), a_fin).arrange(RIGHT, buff=0.35)
        lora.shift(DOWN * 1.2)
        noms_lora = VGroup(texte("poids W", 22).next_to(w_grand, DOWN, buff=0.2),
                           texte("correction de rang très faible (LoRA)", 22, ORANGE).next_to(VGroup(b_fin, a_fin), DOWN, buff=0.2))
        with self.dire(
            "En IA, le rang est partout. Une technique très utilisée pour adapter les grands modèles de langage, LoRA, "
            "ajoute aux poids une correction de rang très faible, peu coûteuse à apprendre."
        ):
            self.play(FadeIn(w_grand), FadeIn(noms_lora[0]), run_time=1)
            self.play(FadeIn(lora[1]), FadeIn(b_fin), FadeIn(lora[3]), FadeIn(a_fin), FadeIn(noms_lora[1]), run_time=1.5)

        self.conclure(
            ["Image : tout ce que la matrice produit.",
             "Noyau : tout ce qu'elle écrase sur 0.",
             "rang + dim(noyau) = nombre de colonnes."],
            "À retenir : l'image dit ce qu'une matrice produit, le noyau ce qu'elle écrase, et le rang relie les deux. "
            "Place au cours ! Bonne découverte.",
        )
