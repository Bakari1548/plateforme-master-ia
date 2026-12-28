"""Vidéo d'introduction : le classifieur bayésien naïf (bloc 2, semaine 18, cours 2)."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 2 · Semaine 18 · Cours 2", "Le classifieur bayésien naïf",
            "La formule de Bayes, une hypothèse audacieuse, et l'on obtient l'un des plus anciens filtres antispam.",
        )

        # 1. La formule
        bayes = MathTex(r"P(c \mid x_1, \dots, x_d) \ \propto\ P(c)\ \times\ P(x_1, \dots, x_d \mid c)", color=ENCRE, font_size=40).shift(UP * 1.6)
        naif = MathTex(r"P(x_1, \dots, x_d \mid c) = P(x_1 \mid c) \times \dots \times P(x_d \mid c)", color=ACCENT, font_size=40).shift(UP * 0.2)
        hyp = texte("hypothèse naïve : variables indépendantes sachant la classe", 24, ACCENT).next_to(naif, DOWN, buff=0.3)
        with self.dire("La formule de Bayes donne la probabilité d'une classe à partir de sa fréquence et de la vraisemblance des observations."):
            self.play(Write(bayes), run_time=1.6)
        with self.dire("L'hypothèse naïve découpe cette vraisemblance en un produit, une probabilité par variable. Il suffit alors de compter."):
            self.play(Write(naif), run_time=1.6)
            self.play(FadeIn(hyp), run_time=0.6)
        self.nettoyer()

        # 2. Le calcul sur les SMS
        msg = encadre(texte("« cliquez vite »", 32, ENCRE)).shift(UP * 2.2)
        spam = texte("spam :  5/12 × 4/79 × 3/79  ≈  8,0 × 10⁻⁴", 28, ORANGE).shift(UP * 0.8)
        normal = texte("normal :  7/12 × 1/89 × 2/89  ≈  1,5 × 10⁻⁴", 28, ACCENT).shift(DOWN * 0.1)
        resultat = carte(texte("P(spam | message) ≈ 0,845", 30, VERT), VERT).shift(DOWN * 1.5)
        with self.dire("Sur douze SMS, on compte les mots de chaque classe. Pour le message cliquez vite, on multiplie la fréquence des spams par la probabilité de chaque mot dans les spams, et de même pour les messages normaux."):
            self.play(FadeIn(msg), run_time=0.6)
            self.play(FadeIn(spam), run_time=0.8)
            self.play(FadeIn(normal), run_time=0.8)
        with self.dire("En normalisant, on trouve une probabilité de spam de quatre-vingt-quatre pour cent."):
            self.play(FadeIn(resultat), run_time=0.8)
        lissage = texte("+1 à chaque compte : aucun mot ne rend une classe impossible", 24, DISCRET).shift(DOWN * 2.7)
        with self.dire("Le un ajouté à chaque compte, c'est le lissage de Laplace : sans lui, un mot jamais vu dans une classe rendrait cette classe impossible."):
            self.play(FadeIn(lissage), run_time=0.8)
        self.nettoyer()

        # 3. Forces et faiblesses
        cartes = VGroup(
            carte(VGroup(texte("forces", 28, VERT), texte("rapide, frugal", 22, ENCRE), texte("peu d'exemples, beaucoup de mots", 22, ENCRE)).arrange(DOWN, buff=0.15), VERT),
            carte(VGroup(texte("faiblesse", 28, ROUGE), texte("probabilités trop sûres", 22, ENCRE), texte("94 % au-delà de 0,99 ou en deçà de 0,01", 22, ENCRE)).arrange(DOWN, buff=0.15), ROUGE),
        ).arrange(RIGHT, buff=0.7)
        with self.dire("Le modèle est rapide et marche avec peu d'exemples et des milliers de mots. Mais quand les variables sont corrélées, il compte plusieurs fois la même preuve : ses probabilités sont beaucoup trop tranchées."):
            self.play(FadeIn(cartes, lag_ratio=0.3), run_time=1.4)

        self.conclure(
            ["Bayes + indépendance sachant la classe.",
             "On compte, on lisse, on multiplie.",
             "Idéal pour les textes.",
             "Probabilités mal calibrées."],
            "À retenir : un modèle naïf, mais redoutablement pratique. Place au cours ! Bonne découverte.",
        )
