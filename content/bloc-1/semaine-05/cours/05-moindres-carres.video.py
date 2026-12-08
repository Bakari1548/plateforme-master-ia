"""Vidéo d'introduction : les moindres carrés (bloc 1, semaine 5, cours 5)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403

X = np.array([1.0, 2.0, 3.0, 4.0])
Y = np.array([2.0, 3.0, 5.0, 6.0])


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 5 · Cours 5", "Les moindres carrés",
            "Ce dernier cours de la semaine est un moment important : vous allez construire votre premier modèle d'apprentissage, la régression linéaire.",
        )

        # 1. Des points presque alignés
        repere = axes((0, 5, 1), (0, 7, 1), 7.5, 5.4).shift(LEFT * 1.6 + DOWN * 0.3)
        noms_axes = VGroup(texte("expérience (années)", 20, DISCRET).next_to(repere.x_axis, DOWN, buff=0.3),
                           texte("salaire", 20, DISCRET).next_to(repere.y_axis, UP, buff=0.15))
        points = VGroup(*[Dot(repere.c2p(x, y), color=ORANGE, radius=0.11) for x, y in zip(X, Y)])
        with self.dire("Le point de départ : quatre employés, leurs années d'expérience et leur salaire. Ils sont presque alignés, mais pas tout à fait."):
            self.play(Create(repere), FadeIn(noms_axes), run_time=1.5)
            self.play(LaggedStart(*[FadeIn(p, scale=0.5) for p in points], lag_ratio=0.25), run_time=1.5)
        aucune = encadre(texte("aucune droite ne passe par les 4 points", 24, ROUGE)).to_corner(UR, buff=0.4)
        with self.dire("Aucune droite ne passe par les quatre points : le système d'équations n'a pas de solution. C'est presque toujours le cas avec des données réelles."):
            self.play(FadeIn(aucune), run_time=1)

        # 2. Chercher la plus petite somme des carrés
        c, m = ValueTracker(2.5), ValueTracker(0.5)

        def droite():
            fin = min(5.0, (7 - c.get_value()) / m.get_value())  # la droite reste dans le repère
            return repere.plot(lambda x: c.get_value() + m.get_value() * x, x_range=(0, fin), color=ACCENT, stroke_width=4)

        def residus():
            return VGroup(*[Line(repere.c2p(x, y), repere.c2p(x, c.get_value() + m.get_value() * x), color=ROUGE, stroke_width=4)
                            for x, y in zip(X, Y)])

        def score():
            s = float(((Y - (c.get_value() + m.get_value() * X)) ** 2).sum())
            return encadre(VGroup(texte("somme des carrés des résidus", 22, DISCRET),
                                  texte(f"{s:.2f}".replace(".", ","), 40, ROUGE)).arrange(DOWN, buff=0.15)).move_to([4.7, 0.6, 0])

        trait, ecarts, lecture = always_redraw(droite), always_redraw(residus), always_redraw(score)
        with self.dire("Pour une droite donnée, chaque point a un résidu : l'écart vertical entre la valeur observée et la valeur prédite."):
            self.play(FadeOut(aucune), Create(trait), run_time=1)
            self.play(FadeIn(ecarts), FadeIn(lecture), run_time=1)
        with self.dire("La méthode des moindres carrés choisit la droite qui rend la somme des carrés des résidus la plus petite possible."):
            self.play(c.animate.set_value(1.5), m.animate.set_value(1.0), run_time=2)
            self.play(c.animate.set_value(0.0), m.animate.set_value(1.7), run_time=1.6)
            self.play(c.animate.set_value(0.5), m.animate.set_value(1.4), run_time=1.6)
        meilleure = encadre(MathTex(r"y = 0{,}5 + 1{,}4\,x", color=ACCENT, font_size=48)).next_to(lecture, DOWN, buff=0.4)
        with self.dire("La meilleure droite : zéro virgule cinq plus un virgule quatre x. Chaque année d'expérience ajoute en moyenne cent quarante mille francs."):
            self.play(FadeIn(meilleure), run_time=1)
        for mob in (trait, ecarts, lecture):
            mob.clear_updaters()
        self.nettoyer()

        # 3. C'est une projection
        etapes = VGroup(
            texte("le vecteur des salaires observés", 28, ORANGE),
            texte("projeté sur les prédictions possibles", 28, ACCENT),
            MathTex(r"A^TA\,\hat x = A^T\vec y", color=ENCRE, font_size=60),
            MathTex(r"\begin{pmatrix} 4 & 10 \\ 10 & 30 \end{pmatrix}\hat x = \begin{pmatrix} 16 \\ 47 \end{pmatrix}"
                    r"\;\Rightarrow\; \hat x = \begin{pmatrix} 0{,}5 \\ 1{,}4 \end{pmatrix}", color=ENCRE, font_size=40),
        ).arrange(DOWN, buff=0.45)
        with self.dire(
            "Et voici la belle surprise : cette droite est une projection. On projette le vecteur des salaires sur l'ensemble des prédictions possibles, "
            "avec les équations normales du cours précédent."
        ):
            self.play(FadeIn(etapes[0]), run_time=0.8)
            self.play(FadeIn(etapes[1]), run_time=0.8)
            self.play(Write(etapes[2]), run_time=1.5)
            self.play(Write(etapes[3]), run_time=2)
        self.nettoyer()

        # 4. NumPy, et la limite des moindres carrés
        numpy = code(["A = np.column_stack([np.ones(4), x])", "np.linalg.lstsq(A, y, rcond=None)[0]   # [0.5 1.4]"], 24).to_edge(UP, buff=0.6)
        repere = axes((0, 5, 1), (0, 13, 2), 6, 3.8).to_edge(DOWN, buff=0.4).shift(LEFT * 1.5)
        y_aberrant = np.array([2.0, 3.0, 5.0, 12.0])
        pts = VGroup(*[Dot(repere.c2p(x, y), color=ROUGE if y > 10 else ORANGE, radius=0.09) for x, y in zip(X, y_aberrant)])
        avant = repere.plot(lambda x: 0.5 + 1.4 * x, x_range=(0, 5), color=ACCENT, stroke_width=3)
        apres = repere.plot(lambda x: -2.5 + 3.2 * x, x_range=(0.8, 4.7), color=ROUGE, stroke_width=4)
        alerte = VGroup(texte("une valeur aberrante :", 24, DISCRET), texte("pente 1,4 → 3,2", 30, ROUGE)).arrange(DOWN, buff=0.15)
        alerte.next_to(repere, RIGHT, buff=0.6)
        with self.dire("Vous calculerez tout cela avec NumPy, en une ligne."):
            self.play(FadeIn(numpy, shift=UP * 0.2), run_time=1)
        with self.dire("Et vous verrez la limite de la méthode : une seule valeur aberrante suffit à tirer toute la droite."):
            self.play(Create(repere), FadeIn(pts), Create(avant), run_time=1.5)
            self.play(Transform(avant, apres), FadeIn(alerte), run_time=1.5)

        self.conclure(
            ["Données réelles : pas de solution exacte.",
             "Moindres carrés : plus petite somme des carrés des résidus.",
             "C'est une projection : AᵀA x̂ = Aᵀy.",
             "Attention aux valeurs aberrantes."],
            "À retenir : la régression linéaire projette les observations sur les prédictions possibles. "
            "Place au cours, et à votre premier modèle ! Bonne découverte.",
        )
