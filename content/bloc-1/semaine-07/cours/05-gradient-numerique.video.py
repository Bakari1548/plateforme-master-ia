"""Vidéo d'introduction : le gradient numérique (bloc 1, semaine 7, cours 5)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


def virgule(v, chiffres=3):
    return f"{v:.{chiffres}f}".replace(".", ",")


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 7 · Cours 5", "Le gradient numérique",
            "Dernier cours de la semaine, et un outil très concret : le gradient numérique, qui sert à vérifier les gradients.",
        )

        # 1. La pente d'une corde
        repere = axes((1, 3.2, 0.5), (0, 30, 5), 6.4, 5.2).shift(LEFT * 2.6 + DOWN * 0.2)
        courbe = repere.plot(lambda x: x**3, x_range=(1, 3.1), color=ENCRE, stroke_width=4)
        nom = MathTex(r"f(x) = x^3, \quad f'(2) = 12", color=ENCRE, font_size=36).to_corner(UL, buff=0.35)
        h = ValueTracker(1.0)

        def corde():
            a, b = 2, 2 + h.get_value()
            pente = (b**3 - a**3) / (b - a)
            gauche, droite = max(1.05, 2 - 8 / pente), 2 + 22 / pente
            return VGroup(
                repere.plot(lambda x: 8 + pente * (x - 2), x_range=(gauche, max(gauche + 0.1, min(droite, 3.15))), color=ORANGE, stroke_width=3),
                Dot(repere.c2p(a, 8), color=ENCRE, radius=0.07), Dot(repere.c2p(b, b**3), color=ORANGE, radius=0.08))

        def lecture():
            v = h.get_value()
            pente = ((2 + v) ** 3 - 8) / v
            return encadre(VGroup(
                MathTex(r"\frac{f(2 + h) - f(2)}{h}", color=ORANGE, font_size=40),
                texte(f"h = {virgule(v, 2)}   →   {virgule(pente, 2)}", 28, ENCRE),
            ).arrange(DOWN, buff=0.25)).move_to([3.9, 1.6, 0])

        trait, panneau = always_redraw(corde), always_redraw(lecture)
        with self.dire("L'idée : revenir à la définition de la dérivée, sans passer à la limite. On calcule la fonction en deux points proches, et on divise par l'écart."):
            self.play(Create(repere), Create(courbe), FadeIn(nom), run_time=1.5)
            self.play(Create(trait), FadeIn(panneau), run_time=1)
        with self.dire("Plus l'écart h est petit, plus on se rapproche de la vraie dérivée, douze. On n'a besoin d'aucune formule."):
            self.play(h.animate.set_value(0.1), run_time=3, rate_func=smooth)
        for mob in (trait, panneau):
            mob.clear_updaters()
        centree = encadre(VGroup(
            MathTex(r"\frac{f(2 + h) - f(2 - h)}{2h}", color=VERT, font_size=40),
            texte("h = 0,10   →   12,01", 28, ENCRE),
        ).arrange(DOWN, buff=0.25)).move_to([3.9, -0.9, 0])
        with self.dire("Taylor montre qu'il vaut mieux regarder des deux côtés du point : c'est la différence centrée. Avec le même écart, elle est soixante fois plus précise."):
            self.play(FadeIn(centree), run_time=1.2)
        self.nettoyer()

        # 2. L'erreur en V
        ks = np.arange(1, 15, 0.25)
        hs = 10.0**-ks
        f = lambda x: x**3  # noqa: E731
        avant = np.log10(np.maximum(np.abs((f(2 + hs) - f(2)) / hs - 12), 1e-13))
        centre = np.log10(np.maximum(np.abs((f(2 + hs) - f(2 - hs)) / (2 * hs) - 12), 1e-13))
        repere = axes((0, 15, 2), (0, 13, 2), 9, 4.6).shift(DOWN * 0.5 + LEFT * 0.5)
        reperes_h = VGroup(*[MathTex(f"10^{{-{k}}}", color=DISCRET, font_size=24).next_to(repere.c2p(k, 0), DOWN, buff=0.15)
                             for k in (1, 5, 8, 12)])
        nom_x = texte("pas h, de plus en plus petit →", 20, DISCRET).next_to(repere.x_axis, DOWN, buff=0.55)
        nom_y = texte("erreur (échelle log)", 20, DISCRET).next_to(repere.y_axis, UP, buff=0.1)
        courbe_avant = VMobject(color=ORANGE, stroke_width=4).set_points_as_corners([repere.c2p(k, e + 12) for k, e in zip(ks, avant)])
        courbe_centre = VMobject(color=VERT, stroke_width=4).set_points_as_corners([repere.c2p(k, e + 12) for k, e in zip(ks, centre)])
        legende = VGroup(texte("différence avant", 22, ORANGE), texte("différence centrée", 22, VERT)).arrange(DOWN, aligned_edge=LEFT).to_corner(UR, buff=0.4)
        with self.dire("Mais attention, un écart trop petit est aussi une mauvaise idée. L'ordinateur ne garde qu'environ seize chiffres."):
            self.play(Create(repere), FadeIn(reperes_h), FadeIn(nom_x), FadeIn(nom_y), FadeIn(legende), run_time=1.6)
        with self.dire("En soustrayant deux nombres presque égaux, on perd presque tous les chiffres justes. L'erreur dessine un V : elle baisse, puis remonte."):
            self.play(Create(courbe_avant), Create(courbe_centre), run_time=3.5, rate_func=linear)
        meilleur = Dot(repere.c2p(5, float(centre[16]) + 12), color=VERT, radius=0.1)
        reglage = encadre(texte("le bon réglage : h ≈ 0,00001", 24, VERT)).next_to(meilleur, DOWN, buff=0.25)
        with self.dire("Pour la différence centrée, le meilleur réglage est autour d'un cent-millième."):
            self.play(FadeIn(meilleur, scale=0.5), FadeIn(reglage), run_time=1)
        self.nettoyer()

        # 3. Une variable à la fois, et le contrôle de gradient
        parametres = tableau([["θ₁", "θ₂", "θ₃", "…", "θₙ"]], taille=30, largeur=1.0, hauteur=0.75).shift(UP * 2.2)
        explication = texte("on bouge une seule variable de ± h, puis la suivante…", 24, DISCRET).next_to(parametres, DOWN, buff=0.3)
        cout = encadre(texte("2 calculs de l'erreur par paramètre : 1 million de paramètres → 2 millions de calculs", 22, ROUGE)).next_to(explication, DOWN, buff=0.35)
        with self.dire("Pour une fonction de plusieurs variables, on bouge une variable à la fois. C'est simple, mais lent : deux calculs de l'erreur par paramètre."):
            self.play(FadeIn(parametres), FadeIn(explication), run_time=1)
            for j in (0, 1, 2, 4):
                cadre = parametres[0][j][0]
                self.play(cadre.animate.set_fill(ACCENT, opacity=0.5), run_time=0.35)
                self.play(cadre.animate.set_fill(FOND, opacity=1), run_time=0.25)
            self.play(FadeIn(cout), run_time=0.8)
        controle = VGroup(
            VGroup(texte("formule", 24, DISCRET), MathTex(r"(-8{,}5;\ -3)", color=ENCRE, font_size=36),
                   texte("numérique", 24, DISCRET), MathTex(r"(-8{,}5;\ -3)", color=ENCRE, font_size=36),
                   texte("✓ écart relatif ≈ 10⁻¹²", 26, VERT)).arrange(DOWN, buff=0.18),
            VGroup(texte("formule (facteur 2 oublié)", 24, DISCRET), MathTex(r"(-4{,}25;\ -1{,}5)", color=ENCRE, font_size=36),
                   texte("numérique", 24, DISCRET), MathTex(r"(-8{,}5;\ -3)", color=ENCRE, font_size=36),
                   texte("✗ écart relatif ≈ 0,33", 26, ROUGE)).arrange(DOWN, buff=0.18),
        ).arrange(RIGHT, buff=1.6).to_edge(DOWN, buff=0.35)
        with self.dire("Son vrai rôle, c'est le contrôle de gradient : on compare la formule et le calcul numérique. S'ils sont d'accord, la formule est juste."):
            self.play(FadeIn(controle[0]), run_time=1.2)
        with self.dire("S'ils diffèrent, la formule est fausse. Un facteur deux oublié est détecté immédiatement."):
            self.play(FadeIn(controle[1]), run_time=1.2)

        self.conclure(
            ["Différence avant : erreur proportionnelle à h.",
             "Différence centrée : erreur en h², avec h ≈ 0,00001.",
             "Gradient numérique : trop lent pour entraîner.",
             "Son rôle : vérifier une formule de gradient."],
            "À retenir : le gradient numérique ne sert pas à entraîner, mais à vérifier. C'est la fin de la semaine sept. Place au cours ! Bonne découverte.",
        )
