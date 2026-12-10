"""Vidéo d'introduction : espérance et variance (bloc 1, semaine 9, cours 4)."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


def barres(repere, xs, ps, couleur, largeur=0.5):
    groupe = VGroup()
    for x, p in zip(xs, ps):
        bas, haut = repere.c2p(x, 0), repere.c2p(x, p)
        b = Rectangle(width=largeur, height=max(haut[1] - bas[1], 0.01), color=couleur, fill_opacity=0.75, stroke_width=1)
        b.move_to(bas, aligned_edge=DOWN)
        groupe.add(b)
    return groupe


def pivot(repere, x, couleur=ENCRE):
    return Triangle(color=couleur, fill_color=couleur, fill_opacity=1).scale(0.18).next_to(repere.c2p(x, 0), DOWN, buff=0.02)


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 9 · Cours 4", "Espérance et variance",
            "Entraîner un modèle, c'est rendre petite une espérance. Ce cours présente les deux nombres qui résument une loi.",
        )

        # 1. L'espérance comme point d'équilibre
        formule = MathTex(r"E[X] = \sum_x x\,P(X = x)", color=ENCRE, font_size=48).to_edge(UP, buff=0.5)
        rep = axes((0, 7, 1), (0, 0.6, 0.1), 7, 3.2).shift(DOWN * 0.6)
        noms = VGroup(*[Text(str(k), font=POLICE, font_size=20, color=DISCRET).next_to(rep.c2p(k, 0), DOWN, buff=0.55) for k in range(1, 7)])
        b = barres(rep, range(1, 7), [1 / 6] * 6, ACCENT, 0.6)
        tri = pivot(rep, 3.5)
        etiquette = texte("équilibre en 3,5", 24, ENCRE).next_to(tri, DOWN, buff=0.55)
        with self.dire("L'espérance est la moyenne des valeurs, chacune pondérée par sa probabilité. Pour un dé, elle vaut trois virgule cinq."):
            self.play(Write(formule), run_time=1.5)
            self.play(Create(rep), FadeIn(noms), LaggedStart(*[GrowFromEdge(x, DOWN) for x in b], lag_ratio=0.1), run_time=1.6)
        with self.dire("Imaginez des masses posées sur une règle : l'espérance est le point où la règle tient en équilibre."):
            self.play(FadeIn(tri, shift=UP * 0.2), FadeIn(etiquette), run_time=1)
        self.nettoyer()

        # 2. Le jeu de dé
        jeu = VGroup(
            texte("sur un 6 : on gagne 3 000 F", 28, VERT),
            texte("sinon : on perd 500 F", 28, ROUGE),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.3).shift(UP * 1.6)
        calcul = MathTex(r"E[G] = 3\,000 \times \tfrac{1}{6} - 500 \times \tfrac{5}{6} \approx +83 \text{ F}", color=ENCRE, font_size=44)
        risque = encadre(texte("mais on perd 5 parties sur 6 : écart-type ≈ 1 304 F", 26, ORANGE)).shift(DOWN * 1.6)
        with self.dire("Un jeu : on lance un dé. Sur un six, on gagne trois mille francs. Sinon, on perd cinq cents francs."):
            self.play(FadeIn(jeu), run_time=1.2)
        with self.dire("En moyenne, on gagne environ quatre-vingt-trois francs par partie : le jeu est favorable. Pourtant, on perd cinq parties sur six."):
            self.play(Write(calcul), run_time=1.6)
            self.play(FadeIn(risque), run_time=1)
        self.nettoyer()

        # 3. Même espérance, dispersions différentes
        rep1 = axes((0, 7, 1), (0, 0.55, 0.1), 5.6, 2.4).shift(LEFT * 3.4 + DOWN * 0.3)
        rep2 = axes((0, 7, 1), (0, 0.55, 0.1), 5.6, 2.4).shift(RIGHT * 3.4 + DOWN * 0.3)
        b1 = barres(rep1, range(1, 7), [1 / 6] * 6, ACCENT, 0.5)
        b2 = barres(rep2, [1, 6], [0.5, 0.5], ORANGE, 0.5)
        t1 = texte("dé ordinaire : σ ≈ 1,71", 26, ACCENT).next_to(rep1, UP, buff=0.3)
        t2 = texte("dé truqué (1 ou 6) : σ = 2,5", 26, ORANGE).next_to(rep2, UP, buff=0.3)
        p1, p2 = pivot(rep1, 3.5), pivot(rep2, 3.5)
        variance = MathTex(r"\text{Var}(X) = E\big[(X - \mu)^2\big], \quad \sigma = \sqrt{\text{Var}(X)}", color=ENCRE, font_size=40).to_edge(DOWN, buff=0.7)
        with self.dire("Mais deux lois de même espérance peuvent être très différentes. Un dé ordinaire, et un dé truqué qui ne donne que un ou six, ont tous deux une espérance de trois virgule cinq."):
            self.play(Create(rep1), Create(rep2), FadeIn(b1), FadeIn(b2), run_time=1.6)
            self.play(FadeIn(p1), FadeIn(p2), run_time=0.8)
        with self.dire("Ce qui les distingue, c'est la dispersion. On la mesure par la variance, la moyenne des carrés des écarts, et par sa racine, l'écart-type."):
            self.play(FadeIn(t1), FadeIn(t2), run_time=1)
            self.play(Write(variance), run_time=1.6)
        self.nettoyer()

        # 4. Moyenner réduit la variance
        regle = MathTex(r"\text{Var}\left(\frac{X_1 + \cdots + X_k}{k}\right) = \frac{\sigma^2}{k}", color=ENCRE, font_size=48).shift(UP * 1.6)
        condition = texte("si les Xᵢ sont indépendantes", 24, DISCRET).next_to(regle, DOWN, buff=0.3)
        largeurs = [4.0, 2.0, 1.0]
        noms_k = ["1 dé", "4 dés", "16 dés"]
        traits = VGroup()
        for i, (l, n) in enumerate(zip(largeurs, noms_k)):
            y = -0.6 - 0.8 * i
            traits.add(VGroup(Line(LEFT * l / 2 + UP * y, RIGHT * l / 2 + UP * y, color=VERT, stroke_width=10),
                              texte(n, 22, DISCRET).move_to([-4.2, y, 0])))
        ensembles = texte("c'est l'idée des ensembles de modèles", 26, ACCENT).to_edge(DOWN, buff=0.35)
        with self.dire("Une dernière idée, essentielle pour l'IA : en moyennant des variables indépendantes, la variance est divisée par leur nombre."):
            self.play(Write(regle), FadeIn(condition), run_time=1.8)
        with self.dire("L'étalement de la moyenne se resserre : divisé par deux avec quatre dés, par quatre avec seize. C'est pourquoi un ensemble de modèles est plus fiable qu'un modèle seul."):
            self.play(LaggedStart(*[FadeIn(t) for t in traits], lag_ratio=0.5), run_time=2)
            self.play(FadeIn(ensembles), run_time=0.8)

        self.conclure(
            ["Espérance : moyenne pondérée, point d'équilibre.",
             "E[X + Y] = E[X] + E[Y], toujours.",
             "Variance, écart-type : la dispersion.",
             "Moyenne de k variables indépendantes : variance ÷ k."],
            "À retenir : l'espérance dit ce qu'on obtient en moyenne, la variance dit à quel point on peut s'en écarter. Place au cours ! Bonne découverte.",
        )
