"""Vidéo d'introduction : la règle de la chaîne à plusieurs variables (bloc 1, semaine 8, cours 2)."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


def bulle(contenu, couleur=ENCRE, taille=38):
    return carte(MathTex(contenu, color=couleur, font_size=taille), couleur)


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 8 · Cours 2", "La règle de la chaîne\nà plusieurs variables",
            "Un réseau de neurones est une longue composition, et l'erreur vient tout au bout. Comment dépend-elle des poids de la première couche ?",
        )

        # 1. Deux chemins
        t = bulle("t", VERT).move_to(LEFT * 4.5 + UP * 0.6)
        x = bulle("x = t", ENCRE).move_to(LEFT * 1 + UP * 1.9)
        y = bulle("y = t^2", ENCRE).move_to(LEFT * 1 + DOWN * 0.7)
        T = bulle("T = x^2 y", ORANGE).move_to(RIGHT * 2.8 + UP * 0.6)
        chemins = VGroup(fleche(t.get_right(), x.get_left(), DISCRET), fleche(t.get_right(), y.get_left(), DISCRET),
                         fleche(x.get_right(), T.get_left(), DISCRET), fleche(y.get_right(), T.get_left(), DISCRET))
        with self.dire("Une fourmi marche sur une plaque chauffée. Le temps agit sur la température par deux chemins : à travers x, et à travers y."):
            self.play(FadeIn(t), run_time=0.6)
            self.play(GrowArrow(chemins[0]), GrowArrow(chemins[1]), FadeIn(x), FadeIn(y), run_time=1.2)
            self.play(GrowArrow(chemins[2]), GrowArrow(chemins[3]), FadeIn(T), run_time=1.2)
        formule = MathTex(r"\frac{dT}{dt} = ", r"\frac{\partial T}{\partial x}\frac{dx}{dt}", "+", r"\frac{\partial T}{\partial y}\frac{dy}{dt}",
                          color=ENCRE, font_size=44).to_edge(DOWN, buff=0.9)
        formule[1].set_color(ACCENT)
        formule[3].set_color(VERT)
        with self.dire("On multiplie les dérivées le long de chaque chemin, puis on additionne les chemins."):
            self.play(chemins[0].animate.set_color(ACCENT), chemins[2].animate.set_color(ACCENT), run_time=0.6)
            self.play(Write(formule[0]), Write(formule[1]), run_time=1.2)
            self.play(chemins[1].animate.set_color(VERT), chemins[3].animate.set_color(VERT), run_time=0.6)
            self.play(Write(formule[2]), Write(formule[3]), run_time=1.2)
        verif = encadre(texte("en t = 1 : 2 × 1 + 1 × 2 = 4", 26, ENCRE)).to_edge(DOWN, buff=0.15)
        with self.dire("À l'instant un, on trouve quatre."):
            self.play(formule.animate.shift(UP * 0.35), FadeIn(verif), run_time=1)
        self.nettoyer()

        # 2. La forme matricielle
        produit = MathTex(r"J_{\vec f \circ \vec g}", "=", r"J_{\vec f}", r"\times", r"J_{\vec g}", color=ENCRE, font_size=60).shift(UP * 1.8)
        produit[0].set_color(ACCENT)
        produit[2].set_color(ORANGE)
        produit[4].set_color(VERT)
        tailles = VGroup(
            Rectangle(width=2.0, height=1.0, color=ACCENT, fill_opacity=0.25),
            MathTex("=", color=ENCRE, font_size=48),
            Rectangle(width=1.4, height=1.0, color=ORANGE, fill_opacity=0.25),
            MathTex(r"\times", color=ENCRE, font_size=48),
            Rectangle(width=2.0, height=1.4, color=VERT, fill_opacity=0.25),
        ).arrange(RIGHT, buff=0.4).shift(DOWN * 0.6)
        etiquettes = VGroup(texte("m × n", 24, ACCENT).next_to(tailles[0], DOWN, buff=0.2),
                            texte("m × k", 24, ORANGE).next_to(tailles[2], DOWN, buff=0.2),
                            texte("k × n", 24, VERT).next_to(tailles[4], DOWN, buff=0.2))
        rappel = texte("composer, c'est multiplier les jacobiennes (comme les matrices en semaine 4)", 24, DISCRET).to_edge(DOWN, buff=0.5)
        with self.dire("Avec des matrices, cela s'écrit en une ligne : la jacobienne d'une composée est le produit des jacobiennes."):
            self.play(Write(produit), run_time=1.6)
        with self.dire("Les tailles s'emboîtent toutes seules, comme pour composer des transformations en semaine quatre."):
            self.play(FadeIn(tailles), FadeIn(etiquettes), run_time=1.4)
            self.play(FadeIn(rappel), run_time=0.8)
        self.nettoyer()

        # 3. Le graphe de calcul et la rétropropagation
        noms = [r"w_1 x", r"\sigma", r"w_2\,h", r"(\hat y - y)^2"]
        noeuds = VGroup(*[bulle(n, ENCRE, 44) for n in noms]).arrange(RIGHT, buff=1.7).shift(UP * 0.4 + RIGHT * 0.5)
        entree = MathTex("x = 1", color=DISCRET, font_size=36).next_to(noeuds[0], LEFT, buff=0.6)
        liens = VGroup(*[fleche(noeuds[i].get_right(), noeuds[i + 1].get_left(), DISCRET) for i in range(3)])
        valeurs = VGroup(*[MathTex(v, color=ENCRE, font_size=34).next_to(liens[i], UP, buff=0.15)
                           for i, v in enumerate(["0{,}5", "0{,}6225", "1{,}2449"])])
        perte = MathTex(r"L = 0{,}06", color=ENCRE, font_size=36).next_to(noeuds[3], DOWN, buff=0.35)
        gradients = VGroup(*[MathTex(g, color=ORANGE, font_size=34).next_to(liens[i], DOWN, buff=0.15)
                             for i, g in enumerate(["0{,}2302", "0{,}9797", "0{,}4898"])])
        avant = texte("passe avant : les valeurs →", 26, ENCRE).to_edge(UP, buff=0.6)
        arriere = texte("← passe arrière : les gradients", 26, ORANGE).to_edge(DOWN, buff=1.6)
        with self.dire("On dessine le calcul comme un graphe. Pendant la passe avant, on calcule les valeurs de gauche à droite, et on les garde en mémoire."):
            self.play(FadeIn(noeuds), FadeIn(entree), *[GrowArrow(l) for l in liens], run_time=1.4)
            self.play(FadeIn(avant), LaggedStart(*[FadeIn(v, shift=RIGHT * 0.3) for v in valeurs], lag_ratio=0.5), run_time=2)
            self.play(FadeIn(perte), run_time=0.6)
        with self.dire("Pendant la passe arrière, les gradients reviennent de droite à gauche. Chaque nœud multiplie le gradient qu'il reçoit par sa propre dérivée."):
            self.play(FadeIn(arriere), LaggedStart(*[FadeIn(gradients[i], shift=LEFT * 0.3) for i in (2, 1, 0)], lag_ratio=0.6), run_time=2.5)
        resultat = encadre(MathTex(r"\frac{\partial L}{\partial w_1} = 0{,}2302 \qquad \frac{\partial L}{\partial w_2} = 0{,}3049", color=ACCENT, font_size=36)).to_edge(DOWN, buff=0.3)
        with self.dire("On obtient ainsi les gradients de tous les poids. C'est la rétropropagation."):
            self.play(FadeIn(resultat), run_time=1)
        self.nettoyer()

        # 4. L'évanouissement du gradient
        titre_v = texte("chaque sigmoïde multiplie le gradient par au plus 0,25", 28, ENCRE).to_edge(UP, buff=0.7)
        barres = VGroup()
        for k in range(6):
            h = 4.0 * 0.25**k
            barre = Rectangle(width=0.8, height=max(h, 0.02), color=ORANGE, fill_opacity=0.7, stroke_width=1)
            barres.add(barre)
        barres.arrange(RIGHT, buff=0.6, aligned_edge=DOWN).shift(DOWN * 0.3 + LEFT * 1.5)
        legendes = VGroup(*[texte(str(k), 24, DISCRET).next_to(b, DOWN, buff=0.2) for k, b in enumerate(barres)])
        legendes.add(texte("nombre de couches traversées", 22, DISCRET).next_to(barres, DOWN, buff=0.7))
        dix = encadre(texte("10 couches : moins d'un millionième", 26, ROUGE)).move_to([3.6, 1.6, 0])
        with self.dire("Un dernier point. La dérivée de la sigmoïde ne dépasse jamais un quart. Chaque couche divise donc le gradient par au moins quatre."):
            self.play(FadeIn(titre_v), run_time=0.8)
            self.play(LaggedStart(*[GrowFromEdge(b, DOWN) for b in barres], lag_ratio=0.3), FadeIn(legendes), run_time=2.5)
        with self.dire("Dans un réseau profond, le gradient s'évanouit, et les premières couches n'apprennent plus."):
            self.play(FadeIn(dix), run_time=1)

        self.conclure(
            ["Plusieurs chemins : on additionne les produits.",
             "J de la composée = produit des jacobiennes.",
             "Rétropropagation : valeurs vers l'avant, gradients vers l'arrière.",
             "Avec des sigmoïdes, le gradient s'évanouit."],
            "À retenir : la rétropropagation, c'est la règle de la chaîne appliquée de la fin vers le début. Place au cours ! Bonne découverte.",
        )
