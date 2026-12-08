"""Vidéo d'introduction : dérivées partielles et gradient (bloc 1, semaine 7, cours 2)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403

X = np.array([1.0, 2.0, 3.0, 4.0])
Y = np.array([2.0, 3.0, 5.0, 6.0])


def coupe(fonction, pente, couleur, nom_var, legende):
    """Un petit repère avec une coupe de la colline et sa tangente au point 1."""
    repere = axes((-2, 2, 1), (0, 9, 3), 4.6, 3.0)
    courbe = repere.plot(fonction, x_range=(-2, 2), color=couleur, stroke_width=4)
    point = Dot(repere.c2p(1, fonction(1)), color=ENCRE, radius=0.08)
    tangente = repere.plot(lambda t: fonction(1) + pente * (t - 1), x_range=(0.35, 1.6), color=ENCRE, stroke_width=3)
    nom = MathTex(nom_var, color=DISCRET, font_size=30).next_to(repere.x_axis, RIGHT, buff=0.1)
    titre_coupe = texte(legende, 24, couleur).next_to(repere, UP, buff=0.25)
    return VGroup(repere, courbe, nom, titre_coupe), point, tangente


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 7 · Cours 2", "Dérivées partielles\net gradient",
            "L'erreur d'un modèle dépend de tous ses paramètres à la fois. Ce cours montre comment mesurer l'effet de chacun.",
        )

        # 1. Une pente par direction
        colline = encadre(MathTex(r"f(x, y) = 9 - x^2 - 2y^2", color=ENCRE, font_size=42)).to_edge(UP, buff=0.35)
        position = texte("au point (1, 1), altitude 6", 24, DISCRET).next_to(colline, DOWN, buff=0.2)
        est, p_est, t_est = coupe(lambda t: 7 - t**2, -2, ORANGE, "x", "vers l'est : y reste égal à 1")
        nord, p_nord, t_nord = coupe(lambda t: 8 - 2 * t**2, -4, VERT, "y", "vers le nord : x reste égal à 1")
        VGroup(est, nord).arrange(RIGHT, buff=1.2).shift(DOWN * 0.45)
        p_est.move_to(est[0].c2p(1, 6))
        p_nord.move_to(nord[0].c2p(1, 6))
        t_est = est[0].plot(lambda t: 6 - 2 * (t - 1), x_range=(0.35, 1.6), color=ENCRE, stroke_width=3)
        t_nord = nord[0].plot(lambda t: 6 - 4 * (t - 1), x_range=(0.5, 1.5), color=ENCRE, stroke_width=3)
        with self.dire("Imaginez une colline. Au point un, un, quelle est la pente ? La question est incomplète : la pente dépend de la direction dans laquelle on marche."):
            self.play(FadeIn(colline), FadeIn(position), run_time=1.2)
        with self.dire("Vers l'est, on ne fait varier que x. On suit une courbe, dont la pente vaut moins deux."):
            self.play(FadeIn(est), run_time=1.2)
            self.play(FadeIn(p_est), Create(t_est), run_time=1)
        with self.dire("Vers le nord, on ne fait varier que y : la pente vaut moins quatre. Ce sont les deux dérivées partielles."):
            self.play(FadeIn(nord), run_time=1.2)
            self.play(FadeIn(p_nord), Create(t_nord), run_time=1)
        pentes = VGroup(MathTex(r"\frac{\partial f}{\partial x} = -2", color=ORANGE, font_size=40).next_to(est, DOWN, buff=0.15),
                        MathTex(r"\frac{\partial f}{\partial y} = -4", color=VERT, font_size=40).next_to(nord, DOWN, buff=0.15))
        with self.dire("Vers le nord, on descend deux fois plus vite que vers l'est."):
            self.play(FadeIn(pentes), run_time=1)
        self.nettoyer()

        # 2. La règle et le gradient
        fonction = MathTex(r"f(x, y) = x^3 + 2x", r"y^2", color=ENCRE, font_size=48).shift(UP * 2.2)
        regle = texte("on dérive par rapport à x, en traitant y comme une constante", 26, DISCRET).next_to(fonction, DOWN, buff=0.35)
        derivees = VGroup(
            MathTex(r"\frac{\partial f}{\partial x} = 3x^2 + 2y^2", color=ORANGE, font_size=44),
            MathTex(r"\frac{\partial f}{\partial y} = 4xy", color=VERT, font_size=44),
        ).arrange(RIGHT, buff=1.4).shift(DOWN * 0.1)
        gradient = encadre(MathTex(r"\nabla f(1, 2) = (11,\ 8)", color=ACCENT, font_size=52)).shift(DOWN * 2.0)
        with self.dire("Pour les calculer, c'est facile : on dérive par rapport à une variable, en traitant toutes les autres comme des constantes."):
            self.play(Write(fonction), run_time=1.5)
            self.play(FadeIn(regle), fonction[1].animate.set_color(DISCRET), run_time=1)
            self.play(Write(derivees[0]), run_time=1.2)
            self.play(Write(derivees[1]), run_time=1.2)
        with self.dire("Le gradient rassemble toutes les dérivées partielles dans un vecteur, avec une composante par variable."):
            self.play(FadeIn(gradient, scale=0.9), run_time=1.2)
        self.nettoyer()

        # 3. Le gradient d'une fonction d'erreur
        repere = axes((0, 5, 1), (0, 7, 1), 6.4, 5).shift(LEFT * 2.6 + DOWN * 0.3)
        points = VGroup(*[Dot(repere.c2p(x, y), color=ORANGE, radius=0.1) for x, y in zip(X, Y)])
        m, c = ValueTracker(1.0), ValueTracker(0.0)
        trait = always_redraw(lambda: repere.plot(lambda t: c.get_value() + m.get_value() * t, x_range=(0, 4.8), color=ACCENT, stroke_width=4))
        ecarts = always_redraw(lambda: VGroup(*[
            Line(repere.c2p(x, y), repere.c2p(x, c.get_value() + m.get_value() * x), color=ROUGE, stroke_width=3)
            for x, y in zip(X, Y)]))

        def panneau():
            e = c.get_value() + m.get_value() * X - Y
            L, gm, gc = np.mean(e**2), 2 * np.mean(e * X), 2 * np.mean(e)
            fmt = lambda v: f"{v:.2f}".replace(".", ",").replace("-0,00", "0,00")  # noqa: E731
            return encadre(VGroup(
                texte(f"m = {fmt(m.get_value())}   c = {fmt(c.get_value())}", 24, ACCENT),
                texte(f"erreur L = {fmt(L)}", 28, ROUGE),
                texte(f"gradient = ({fmt(gm)} ; {fmt(gc)})", 26, ENCRE),
            ).arrange(DOWN, buff=0.22)).move_to([3.9, 1.0, 0])

        lecture = always_redraw(panneau)
        with self.dire("Un vrai cas d'IA : les salaires de la semaine cinq, et la droite y égale x. Les variables de l'erreur sont maintenant les paramètres de la droite."):
            self.play(Create(repere), LaggedStart(*[FadeIn(p) for p in points], lag_ratio=0.2), run_time=1.6)
            self.play(Create(trait), FadeIn(ecarts), FadeIn(lecture), run_time=1.2)
        sens = encadre(texte("gradient négatif : augmenter m et c", 24, VERT)).move_to([3.9, -1.0, 0])
        with self.dire("Le gradient vaut moins huit virgule cinq et moins trois. Les deux sont négatifs : il faut augmenter la pente et l'ordonnée à l'origine."):
            self.play(FadeIn(sens), run_time=1)
        with self.dire("On fait un pas dans la direction opposée au gradient : l'erreur chute de deux virgule cinq à zéro virgule treize."):
            self.play(m.animate.set_value(1.425), c.animate.set_value(0.15), run_time=2)
        optimum = encadre(texte("gradient nul : les moindres carrés", 24, ACCENT)).move_to([3.9, -2.2, 0])
        with self.dire("Et au meilleur point, le gradient est nul : on retrouve exactement la droite des moindres carrés de la semaine cinq."):
            self.play(m.animate.set_value(1.4), c.animate.set_value(0.5), run_time=2)
            self.play(FadeIn(optimum), run_time=0.8)
        for mob in (trait, ecarts, lecture):
            mob.clear_updaters()

        self.conclure(
            ["∂f/∂x : la pente quand seule x bouge.",
             "On dérive en traitant les autres variables comme des constantes.",
             "Le gradient rassemble toutes les dérivées partielles.",
             "En IA, on dérive l'erreur par rapport aux paramètres."],
            "À retenir : le gradient dit comment chaque paramètre influence l'erreur. Place au cours ! Bonne découverte.",
        )
