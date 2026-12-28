"""Vidéo d'introduction : produit scalaire et angle (bloc 1, semaine 5, cours 1)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403

U = 1.0


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 5 · Cours 1", "Produit scalaire et angle",
            "Bienvenue dans la semaine cinq. On commence par l'opération la plus répétée en intelligence artificielle : le produit scalaire.",
        )

        # 1. Le calcul
        calcul = MathTex(r"(1, 2, 3) \cdot (4, -5, 6)", "=", r"1 \times 4", "+", r"2 \times (-5)", "+", r"3 \times 6",
                         "=", "12", color=ENCRE, font_size=46).shift(UP * 1)
        calcul[8].set_color(VERT)
        norme = MathTex(r"\vec a \cdot \vec a = \|\vec a\|^2", color=ACCENT, font_size=46).next_to(calcul, DOWN, buff=0.9)
        with self.dire("Le calcul est simple : on multiplie les composantes deux à deux, puis on additionne. Le résultat est un seul nombre."):
            self.play(Write(calcul[0]), run_time=1)
            self.play(Write(calcul[1:7]), run_time=2)
            self.play(Write(calcul[7:]), run_time=0.8)
        with self.dire("Et le produit scalaire d'un vecteur avec lui-même donne le carré de sa longueur."):
            self.play(FadeIn(norme, shift=UP * 0.2), run_time=1)
        self.nettoyer()

        # 2. Le signe suit l'angle
        fond, plan = plans(U)
        a = np.array([3.0, 0.0])
        angle = ValueTracker(30 * DEGREES)
        fleche_a = Arrow(ORIGIN, point(*a, U), buff=0, color=ACCENT, stroke_width=6)
        nom_a = MathTex(r"\vec a", color=ACCENT).next_to(fleche_a.get_end(), DOWN, buff=0.15)

        def b():
            t = angle.get_value()
            return np.array([2.5 * np.cos(t), 2.5 * np.sin(t)])

        fleche_b = always_redraw(lambda: Arrow(ORIGIN, point(*b(), U), buff=0, color=ORANGE, stroke_width=6))
        arc = always_redraw(lambda: Arc(radius=0.7, start_angle=0, angle=angle.get_value(), color=VERT, stroke_width=3))

        def lecture():
            valeur = float(a @ b())
            couleur = VERT if valeur > 0.05 else ROUGE if valeur < -0.05 else ORANGE
            texte_valeur = f"{valeur:+.1f}".replace(".", ",").replace("-", "−")
            signe = "positif" if valeur > 0.05 else "négatif" if valeur < -0.05 else "nul : angle droit"
            return encadre(VGroup(
                MathTex(r"\vec a \cdot \vec b = \|\vec a\|\,\|\vec b\|\cos\theta", color=ENCRE, font_size=36),
                texte(f"{texte_valeur}   {signe}", 30, couleur),
            ).arrange(DOWN, buff=0.2)).to_corner(UL, buff=0.4)

        panneau = always_redraw(lecture)
        with self.dire(
            "Ce nombre a aussi un sens géométrique : c'est le produit des deux longueurs, multiplié par le cosinus de l'angle entre les vecteurs."
        ):
            self.play(FadeIn(fond), Create(plan), run_time=1)
            self.play(GrowArrow(fleche_a), FadeIn(nom_a), FadeIn(fleche_b), FadeIn(arc), FadeIn(panneau), run_time=1.5)
        with self.dire("Son signe dit donc si les vecteurs vont dans le même sens. Angle aigu : positif."):
            self.play(angle.animate.set_value(60 * DEGREES), run_time=2)
        with self.dire("Angle droit : zéro. Deux vecteurs sont perpendiculaires exactement quand leur produit scalaire est nul."):
            self.play(angle.animate.set_value(90 * DEGREES), run_time=2)
            self.wait(1)
        with self.dire("Angle obtus : négatif."):
            self.play(angle.animate.set_value(150 * DEGREES), run_time=2)
        for m in (fleche_b, arc, panneau):
            m.clear_updaters()
        self.nettoyer()

        # 3. La similarité cosinus
        mots = [("roi", "(0,9 ; 0,8 ; 0,1)", ACCENT), ("reine", "(0,85 ; 0,75 ; 0,2)", ACCENT), ("banane", "(0,1 ; 0,2 ; 0,9)", ORANGE)]
        cartes = VGroup(*[carte(VGroup(texte(m, 30, c), texte(v, 20, DISCRET)).arrange(DOWN, buff=0.12), c)
                          for m, v, c in mots]).arrange(RIGHT, buff=0.8).shift(UP * 1.2)
        formule = MathTex(r"\text{sim}(\vec a, \vec b) = \frac{\vec a \cdot \vec b}{\|\vec a\|\,\|\vec b\|} = \cos\theta",
                          color=ENCRE, font_size=44).shift(DOWN * 0.6)
        resultats = VGroup(texte("roi · reine : 0,996", 28, VERT), texte("roi · banane : 0,303", 28, ORANGE))
        resultats.arrange(RIGHT, buff=1.2).to_edge(DOWN, buff=0.6)
        with self.dire(
            "En IA, on s'en sert pour comparer des objets : c'est la similarité cosinus. Elle oublie les longueurs, et ne garde que la direction."
        ):
            self.play(LaggedStart(*[FadeIn(c, shift=UP * 0.2) for c in cartes], lag_ratio=0.3), run_time=1.5)
            self.play(Write(formule), run_time=1.5)
        with self.dire("Roi et reine pointent presque dans la même direction : leur similarité est proche de un. Roi et banane, beaucoup moins."):
            self.play(FadeIn(resultats[0]), run_time=1)
            self.play(FadeIn(resultats[1]), run_time=1)
        self.nettoyer()

        # 4. Un neurone
        neurone = VGroup(texte("un neurone", 28, DISCRET),
                         MathTex(r"z = \vec w \cdot \vec x + b", color=ENCRE, font_size=60)).arrange(DOWN, buff=0.4)
        with self.dire("Enfin, un neurone artificiel calcule justement un produit scalaire, entre ses poids et ses entrées."):
            self.play(FadeIn(neurone, shift=UP * 0.2), run_time=1.5)

        self.conclure(
            ["a · b : multiplier deux à deux, puis additionner.",
             "a · b = ‖a‖ ‖b‖ cos θ : le signe suit l'angle.",
             "Perpendiculaires ⟺ produit scalaire nul.",
             "Similarité cosinus : comparer des directions."],
            "À retenir : le produit scalaire mesure si deux vecteurs vont dans le même sens. Place au cours ! Bonne découverte.",
        )
