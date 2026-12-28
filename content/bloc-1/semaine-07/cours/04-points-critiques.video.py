"""Vidéo d'introduction : points critiques (bloc 1, semaine 7, cours 4)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


def profil(courbure_x, courbure_y, titre_cas, couleur):
    """Les deux coupes d'un point critique : selon x et selon y."""
    coupes = VGroup()
    for k, (a, nom) in enumerate([(courbure_x, "selon x"), (courbure_y, "selon y")]):
        repere = axes((-1.5, 1.5, 1), (-2.4, 2.4, 1), 2.6, 1.9)
        courbe = repere.plot(lambda t, a=a: a * t**2, x_range=(-1.5, 1.5), color=VERT if a > 0 else ROUGE, stroke_width=4)
        centre = Dot(repere.c2p(0, 0), color=couleur, radius=0.07)
        legende = texte(nom, 20, DISCRET).next_to(repere, DOWN, buff=0.1)
        coupes.add(VGroup(repere, courbe, centre, legende))
    coupes.arrange(DOWN, buff=0.35)
    entete = texte(titre_cas, 28, couleur).next_to(coupes, UP, buff=0.3)
    return VGroup(entete, coupes)


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 7 · Cours 4", "Points critiques",
            "La descente de gradient s'arrête quand le gradient est nul. Mais un terrain plat n'est pas forcément le fond d'une vallée.",
        )

        # 1. Une variable : creux ou bosse
        repere = axes((-2.5, 2.5, 1), (-3, 3, 1), 7, 5).shift(LEFT * 2 + DOWN * 0.2)
        courbe = repere.plot(lambda x: x**3 - 3 * x, x_range=(-2.1, 2.1), color=ENCRE, stroke_width=4)
        nom = MathTex(r"f(x) = x^3 - 3x", color=ENCRE, font_size=38).to_corner(UL, buff=0.35)
        tangentes = VGroup(*[Line(repere.c2p(a - 0.6, b), repere.c2p(a + 0.6, b), color=ORANGE, stroke_width=4)
                             for a, b in [(-1, 2), (1, -2)]])
        points = VGroup(Dot(repere.c2p(-1, 2), color=ROUGE, radius=0.1), Dot(repere.c2p(1, -2), color=VERT, radius=0.1))
        with self.dire("Avec une seule variable, un point critique est un point où la dérivée s'annule : la tangente y est horizontale."):
            self.play(Create(repere), Create(courbe), FadeIn(nom), run_time=1.6)
            self.play(Create(tangentes), FadeIn(points), run_time=1.2)
        etiquettes = VGroup(
            encadre(texte("f'' < 0 : maximum local", 24, ROUGE)).move_to([4.2, 1.6, 0]),
            encadre(texte("f'' > 0 : minimum local", 24, VERT)).move_to([4.2, 0.6, 0]),
        )
        with self.dire("C'est la dérivée seconde qui tranche : si la courbe tourne vers le bas, c'est une bosse ; si elle tourne vers le haut, un creux."):
            self.play(FadeIn(etiquettes[0]), run_time=0.8)
            self.play(FadeIn(etiquettes[1]), run_time=0.8)
        local = encadre(texte("mais f(−3) = −18 :\nle minimum n'est que local", 24, ORANGE)).move_to([4.2, -1.2, 0])
        with self.dire("Attention : ce creux n'est que local. Plus loin à gauche, la fonction descend beaucoup plus bas."):
            self.play(FadeIn(local), run_time=1)
        self.nettoyer()

        # 2. Deux variables : minimum, maximum ou col
        cas = VGroup(profil(1, 1, "minimum", VERT), profil(-1, -1, "maximum", ROUGE), profil(1, -1, "col", ORANGE))
        cas.arrange(RIGHT, buff=1.0).shift(DOWN * 0.2)
        with self.dire("Avec deux variables, le gradient est nul quand le terrain est plat dans toutes les directions. Il y a alors trois possibilités."):
            self.play(FadeIn(cas[0]), run_time=1.2)
        with self.dire("Au fond d'un bol, on remonte dans toutes les directions : c'est un minimum. Au sommet d'un dôme, on descend partout : c'est un maximum."):
            self.play(FadeIn(cas[1]), run_time=1.2)
        with self.dire("Et voici le cas nouveau : le col. Comme sur une selle de cheval, on remonte dans une direction et on descend dans l'autre."):
            self.play(FadeIn(cas[2]), run_time=1.2)
        self.nettoyer()

        # 3. Le test, et le lien avec les valeurs propres
        test = VGroup(
            MathTex(r"D = f_{xx}\,f_{yy} - f_{xy}^2", color=ACCENT, font_size=50),
            texte("D > 0 et f_xx > 0 : minimum      D > 0 et f_xx < 0 : maximum      D < 0 : col", 24, ENCRE),
        ).arrange(DOWN, buff=0.4).to_edge(UP, buff=0.5)
        f = lambda x, y: x**3 - 3 * x + y**2  # noqa: E731
        decalage = LEFT * 3.4 + DOWN * 1.25
        u = 1.3
        lignes = VGroup(*[
            ImplicitFunction(lambda x, y, c=c: f(x / u, y / u) - c, x_range=(-2.25 * u, 2.25 * u), y_range=(-1.5 * u, 1.5 * u),
                             color=ORANGE if c == 2 else DISCRET, stroke_width=3 if c == 2 else 2)
            for c in (-1.6, -1, 0, 2, 3.5)
        ]).shift(decalage)
        mini = Dot(point(1, 0, u) + decalage, color=VERT, radius=0.1)
        col = Dot(point(-1, 0, u) + decalage, color=ORANGE, radius=0.1)
        exemple = VGroup(
            MathTex(r"f(x, y) = x^3 - 3x + y^2", color=ENCRE, font_size=36),
            texte("en (1, 0) : D = 12 > 0 → minimum", 24, VERT),
            texte("en (−1, 0) : D = −12 < 0 → col", 24, ORANGE),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.3).move_to([3.4, -1.0, 0])
        with self.dire("Pour les distinguer, on combine les trois dérivées secondes dans un petit test."):
            self.play(Write(test[0]), run_time=1.5)
            self.play(FadeIn(test[1]), run_time=1)
        with self.dire("Sur cet exemple, il y a deux points critiques : un minimum, où les lignes de niveau se referment, et un col, où elles se croisent en X."):
            self.play(Create(lignes), FadeIn(mini), FadeIn(col), FadeIn(exemple[0]), run_time=2.5)
            self.play(FadeIn(exemple[1]), FadeIn(exemple[2]), run_time=1)
        lien = encadre(texte("D est le produit des valeurs propres de la hessienne (semaine 6)", 22, ACCENT)).to_edge(DOWN, buff=0.25)
        with self.dire("Ce test, c'est la lecture des valeurs propres de la semaine six : deux valeurs propres positives donnent un bol, des signes opposés donnent un col."):
            self.play(FadeIn(lien), run_time=1)
        self.nettoyer()

        # 4. Les paysages d'erreur de l'IA
        signes = VGroup(*[texte("+" if k % 3 else "−", 40, VERT if k % 3 else ROUGE) for k in range(10)]).arrange(RIGHT, buff=0.45)
        cadre = encadre(signes).shift(UP * 0.8)
        phrase = texte("10 directions : il faut que toutes remontent pour un minimum", 26, ENCRE).next_to(cadre, UP, buff=0.4)
        proba = MathTex(r"\left(\tfrac{1}{2}\right)^{10} \approx 0{,}001", color=ACCENT, font_size=48).next_to(cadre, DOWN, buff=0.5)
        conclusion = texte("en grande dimension, la plupart des points critiques sont des cols", 26, ORANGE).next_to(proba, DOWN, buff=0.5)
        with self.dire("Pour la régression linéaire, l'erreur est un bol : un seul minimum. Pour un réseau de neurones, c'est plus accidenté."):
            self.play(FadeIn(phrase), run_time=1)
        with self.dire("Un point critique a une courbure dans chaque direction. Pour être un minimum, il faut que toutes remontent. Avec dix directions, c'est rare."):
            self.play(FadeIn(cadre, lag_ratio=0.1), run_time=1.5)
            self.play(Write(proba), run_time=1.2)
        with self.dire("En très grande dimension, la plupart des points critiques sont donc des cols. Heureusement, on peut s'en échapper : il existe toujours une direction qui descend."):
            self.play(FadeIn(conclusion), run_time=1)

        self.conclure(
            ["Point critique : gradient nul.",
             "Minimum, maximum ou col : la courbure tranche.",
             "D = f_xx f_yy − f_xy² : les valeurs propres de la hessienne.",
             "Minimum local ≠ minimum global."],
            "À retenir : un gradient nul ne garantit pas le fond de la vallée. Place au cours ! Bonne découverte.",
        )
