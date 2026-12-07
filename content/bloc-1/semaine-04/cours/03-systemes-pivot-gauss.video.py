"""Vidéo d'introduction : systèmes linéaires et pivot de Gauss (bloc 1, semaine 4, cours 3)."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


def augmentee(lignes, couleurs=None):
    corps = r" \\ ".join(" & ".join(str(v) for v in ligne[:3]) + f" & {ligne[3]}" for ligne in lignes)
    m = MathTex(r"\left(\begin{array}{ccc|c} " + corps + r" \end{array}\right)", color=ENCRE, font_size=52)
    return m


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 4 · Cours 3", "Systèmes et pivot de Gauss",
            "Ce cours porte sur les systèmes linéaires, et sur la méthode pour les résoudre : le pivot de Gauss.",
        )

        # 1. Les trois cas possibles
        cas = [
            ("une solution", VERT, [lambda x: 2 - x, lambda x: x], ["x + y = 2", "y = x"]),
            ("aucune solution", ROUGE, [lambda x: 2 - x, lambda x: 2.5 - x], ["x + y = 2", "2x + 2y = 5"]),
            ("une infinité", ORANGE, [lambda x: 2 - x, lambda x: 2 - x], ["x + y = 2", "3x + 3y = 6"]),
        ]
        panneaux = VGroup()
        for nom, couleur, fonctions, equations in cas:
            repere = axes((-1, 3, 1), (-1, 3, 1), 3.4, 3.4)
            traits = VGroup(repere.plot(fonctions[0], x_range=(-0.8, 2.8), color=ACCENT, stroke_width=4),
                            repere.plot(fonctions[1], x_range=(-0.6, 2.8), color=couleur,
                                        stroke_width=8 if nom == "une infinité" else 4))
            if nom == "une infinité":
                traits[1].set_stroke(opacity=0.5)
            entete = VGroup(texte(nom, 26, couleur),
                            texte("  ·  ".join(equations), 18, DISCRET)).arrange(DOWN, buff=0.12).next_to(repere, UP, buff=0.2)
            extra = Dot(repere.c2p(1, 1), color=VERT, radius=0.09) if nom == "une solution" else VGroup()
            panneaux.add(VGroup(repere, traits, entete, extra))
        panneaux.arrange(RIGHT, buff=0.7).shift(DOWN * 0.2)
        with self.dire(
            "Pourquoi est-ce important ? La régression linéaire, la première méthode d'apprentissage que vous coderez, revient à résoudre un système. "
            "Avec deux inconnues, chaque équation est une droite, et la solution est leur point commun."
        ):
            self.play(Create(panneaux[0][0]), Create(panneaux[0][1]), FadeIn(panneaux[0][2]), run_time=1.5)
            self.play(FadeIn(panneaux[0][3], scale=1.5), run_time=0.6)
        with self.dire("Deux droites parallèles ne se rencontrent jamais : aucune solution. Deux équations qui décrivent la même droite : une infinité."):
            for p in panneaux[1:]:
                self.play(Create(p[0]), Create(p[1]), FadeIn(p[2]), run_time=1.3)
        jamais = encadre(texte("Il n'y a jamais exactement deux solutions.", 26, DISCRET)).to_edge(DOWN, buff=0.3)
        with self.dire("Il n'y a jamais exactement deux solutions."):
            self.play(FadeIn(jamais), run_time=0.8)
        self.nettoyer()

        # 2. Le pivot de Gauss
        gestes = liste(["échanger deux lignes", "multiplier une ligne par un nombre non nul",
                        "ajouter à une ligne un multiple d'une autre"], 24, DISCRET).to_corner(UL, buff=0.5)
        systeme = MathTex(r"\begin{cases} x + y + z = 6 \\ 2x + y - z = 1 \\ x - y + 2z = 5 \end{cases}", color=ENCRE)
        systeme.move_to([3.6, 2.2, 0]).scale(0.85)
        m0 = augmentee([[1, 1, 1, 6], [2, 1, -1, 1], [1, -1, 2, 5]]).shift(DOWN * 0.6 + LEFT * 2.2)
        with self.dire(
            "Le pivot de Gauss, maintenant. On s'autorise trois gestes : échanger deux lignes, multiplier une ligne par un nombre non nul, "
            "et ajouter à une ligne un multiple d'une autre."
        ):
            self.play(LaggedStart(*[FadeIn(g, shift=RIGHT * 0.2) for g in gestes], lag_ratio=0.5), FadeIn(systeme), run_time=3)
            self.play(Write(m0), run_time=1.2)
        m1 = augmentee([[1, 1, 1, 6], [0, -1, -3, -11], [0, -2, 1, -1]]).move_to(m0)
        op1 = texte("L₂ ← L₂ − 2L₁    L₃ ← L₃ − L₁", 26, ORANGE).next_to(m0, DOWN, buff=0.5)
        with self.dire("On utilise le premier coefficient comme pivot, pour faire apparaître des zéros en dessous."):
            self.play(FadeIn(op1), run_time=0.8)
            self.play(TransformMatchingTex(m0, m1), run_time=1.5)
        m2 = augmentee([[1, 1, 1, 6], [0, -1, -3, -11], [0, 0, 7, 21]]).move_to(m1)
        op2 = texte("L₃ ← L₃ − 2L₂", 26, ORANGE).move_to(op1)
        with self.dire("Puis on recommence avec la ligne suivante. On obtient une forme en escalier."):
            self.play(Transform(op1, op2), run_time=0.5)
            self.play(TransformMatchingTex(m1, m2), run_time=1.5)
        remontee = VGroup(MathTex("7z = 21", r"\Rightarrow z = 3"), MathTex(r"-y - 9 = -11", r"\Rightarrow y = 2"),
                          MathTex(r"x + 2 + 3 = 6", r"\Rightarrow x = 1")).set_color(ENCRE)
        remontee.arrange(DOWN, aligned_edge=LEFT, buff=0.3).next_to(m0, RIGHT, buff=1.0)
        for r in remontee:
            r[1].set_color(VERT)
        with self.dire("Il ne reste qu'à remonter : z égale trois, puis y égale deux, puis x égale un."):
            for r in remontee:
                self.play(Write(r), run_time=1)
        self.nettoyer()

        # 3. Le code, et le réflexe de vérification
        code_gauss = code(["x = gauss(A, b)            # votre propre pivot", "np.linalg.solve(A, b)      # [1. 2. 3.]",
                           "np.allclose(A @ x, b)      # True : on vérifie !"], 26)
        with self.dire(
            "Pour finir, vous coderez vous-même le pivot de Gauss, et vous le comparerez à la fonction solve de NumPy. "
            "Gardez ce réflexe : vérifiez toujours la solution dans le système de départ."
        ):
            self.play(FadeIn(code_gauss, shift=UP * 0.2), run_time=1.5)
            self.play(Indicate(code_gauss[1][2], color=VERT, scale_factor=1.04), run_time=1)

        self.conclure(
            ["Une solution, aucune, ou une infinité.",
             "Pivot de Gauss : forme en escalier, puis remontée.",
             "Toujours vérifier la solution."],
            "À retenir : le pivot de Gauss met un système en escalier, et on vérifie toujours la solution trouvée. "
            "Place au cours ! Bonne découverte.",
        )
