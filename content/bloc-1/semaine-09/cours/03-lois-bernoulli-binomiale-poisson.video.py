"""Vidéo d'introduction : lois de Bernoulli, binomiale et de Poisson (bloc 1, semaine 9, cours 3)."""

import sys
from math import comb, exp, factorial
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


def binomiale(n, p):
    return [comb(n, k) * p**k * (1 - p) ** (n - k) for k in range(n + 1)]


def poisson(lam, kmax):
    return [lam**k * exp(-lam) / factorial(k) for k in range(kmax + 1)]


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 9 · Cours 3", "Lois de Bernoulli,\nbinomiale et de Poisson",
            "La plupart des situations ressemblent à quelques modèles bien connus. Ce cours en présente trois.",
        )

        # 1. Bernoulli
        rep = axes((-0.6, 1.6, 1), (0, 1, 0.25), 4, 3.6).shift(LEFT * 3.8 + DOWN * 0.4)
        b = barres(rep, [0, 1], [0.7, 0.3], ACCENT, 0.7)
        noms = VGroup(texte("0 : pas de clic", 20, DISCRET).next_to(rep.c2p(0, 0), DOWN, buff=0.15),
                      texte("1 : clic", 20, DISCRET).next_to(rep.c2p(1, 0), DOWN, buff=0.15))
        titre_b = texte("Bernoulli : un seul essai", 28, ACCENT).next_to(rep, UP, buff=0.3)
        formule_b = MathTex(r"P(X = 1) = p", color=ENCRE, font_size=40).move_to([2.5, 1.0, 0])
        exemple_b = texte("un client clique avec p = 0,3", 26, DISCRET).next_to(formule_b, DOWN, buff=0.3)
        with self.dire("La loi de Bernoulli décrit un seul essai, avec deux issues. Un client clique sur une publicité, ou pas."):
            self.play(Create(rep), FadeIn(titre_b), run_time=1)
            self.play(GrowFromEdge(b[0], DOWN), GrowFromEdge(b[1], DOWN), FadeIn(noms), FadeIn(formule_b), FadeIn(exemple_b), run_time=1.5)
        self.nettoyer()

        # 2. Binomiale
        rep = axes((-0.5, 10.5, 1), (0, 0.3, 0.1), 6.4, 3.8).shift(LEFT * 3 + DOWN * 0.5)
        ps = binomiale(10, 0.3)
        b = barres(rep, range(11), ps, ACCENT, 0.4)
        noms = VGroup(*[Text(str(k), font=POLICE, font_size=18, color=DISCRET).next_to(rep.c2p(k, 0), DOWN, buff=0.1) for k in range(11)])
        titre_bi = texte("binomiale : le nombre de clics parmi 10 clients", 28, ACCENT).to_edge(UP, buff=0.4)
        formule = MathTex(r"P(X = k) = \binom{n}{k}\,p^k\,(1-p)^{n-k}", color=ENCRE, font_size=40).move_to([3.6, 1.2, 0])
        lecture = VGroup(texte("une suite précise :", 22, DISCRET), MathTex(r"p^k (1-p)^{n-k}", color=ORANGE, font_size=34),
                         texte("le nombre de suites :", 22, DISCRET), MathTex(r"\binom{n}{k}", color=VERT, font_size=34)).arrange(DOWN, buff=0.15).move_to([3.6, -1.0, 0])
        with self.dire("La loi binomiale compte le nombre de succès quand on répète le même essai, de façon indépendante. Ici, combien de clients cliquent parmi dix."):
            self.play(FadeIn(titre_bi), Create(rep), FadeIn(noms), run_time=1)
            self.play(LaggedStart(*[GrowFromEdge(x, DOWN) for x in b], lag_ratio=0.1), run_time=2)
        with self.dire("Sa formule combine la probabilité d'une suite précise de succès et d'échecs, et le nombre de façons de placer les succès."):
            self.play(Write(formule), run_time=1.5)
            self.play(FadeIn(lecture), run_time=1.2)
        self.nettoyer()

        # 3. Poisson, et la binomiale qui s'en approche
        rep = axes((-0.5, 10.5, 1), (0, 0.3, 0.1), 7, 4).shift(LEFT * 2.4 + DOWN * 0.5)
        b = barres(rep, range(11), poisson(3, 10), VERT, 0.45)
        noms = VGroup(*[Text(str(k), font=POLICE, font_size=18, color=DISCRET).next_to(rep.c2p(k, 0), DOWN, buff=0.1) for k in range(11)])
        titre_p = texte("Poisson : des événements rares, en moyenne λ = 3", 28, VERT).to_edge(UP, buff=0.4)
        formule_p = MathTex(r"P(X = k) = \frac{\lambda^k e^{-\lambda}}{k!}", color=ENCRE, font_size=42).move_to([4.4, 1.4, 0])
        exemples = VGroup(texte("messages par heure", 22, DISCRET), texte("requêtes par minute", 22, DISCRET),
                          texte("accidents par semaine", 22, DISCRET)).arrange(DOWN, aligned_edge=LEFT, buff=0.15).move_to([4.4, 0, 0])
        with self.dire("La loi de Poisson compte des événements rares qui arrivent au hasard : des messages, des requêtes, des accidents. Elle n'a besoin que du nombre moyen d'événements."):
            self.play(FadeIn(titre_p), Create(rep), FadeIn(noms), run_time=1)
            self.play(LaggedStart(*[GrowFromEdge(x, DOWN) for x in b], lag_ratio=0.1), FadeIn(formule_p), FadeIn(exemples), run_time=2)
        pts = VGroup(*[Dot(rep.c2p(k, binomiale(1000, 0.003)[k]), color=ORANGE, radius=0.08) for k in range(11)])
        approx = encadre(texte("points : binomiale\nn = 1 000, p = 0,003", 22, ORANGE)).move_to([4.4, -1.7, 0])
        with self.dire("Et quand on a beaucoup d'essais, avec une très petite probabilité, la binomiale devient presque identique à la loi de Poisson."):
            self.play(LaggedStart(*[FadeIn(p, scale=0.5) for p in pts], lag_ratio=0.1), FadeIn(approx), run_time=2)
        self.nettoyer()

        # 4. La précision d'un modèle est aléatoire
        phrase = texte("un modèle à 90 % de précision, testé sur 1 000 images", 28, ENCRE).to_edge(UP, buff=0.7)
        intervalle = encadre(VGroup(
            texte("nombre d'images bien classées : binomiale", 26, ACCENT),
            texte("dans 95 % des cas : entre 881 et 918", 28, ENCRE),
            texte("précision mesurée : de 88,1 % à 91,8 %", 28, ORANGE),
        ).arrange(DOWN, buff=0.3))
        conclusion = texte("un petit écart entre deux modèles ne prouve rien", 26, ROUGE).to_edge(DOWN, buff=0.8)
        with self.dire("Une conséquence très concrète : la précision mesurée d'un modèle suit une loi binomiale. Elle varie d'un jeu de test à l'autre."):
            self.play(FadeIn(phrase), run_time=1)
            self.play(FadeIn(intervalle), run_time=1.5)
        with self.dire("Un petit écart de précision entre deux modèles peut donc venir du seul hasard."):
            self.play(FadeIn(conclusion), run_time=1)

        self.conclure(
            ["Bernoulli : un essai, succès avec probabilité p.",
             "Binomiale : nombre de succès en n essais indépendants.",
             "Poisson : événements rares, de moyenne λ.",
             "n grand, p petit : binomiale ≈ Poisson(np)."],
            "À retenir : reconnaître la bonne loi donne d'un coup toutes ses probabilités. Place au cours ! Bonne découverte.",
        )
