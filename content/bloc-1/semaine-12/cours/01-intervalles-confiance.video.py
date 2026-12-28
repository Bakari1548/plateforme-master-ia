"""Vidéo d'introduction : intervalles de confiance (bloc 1, semaine 12, cours 1)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 12 · Cours 1", "Intervalles\nde confiance",
            "Bienvenue dans la semaine douze. Son objectif : savoir si un résultat est significatif ou dû au hasard. Premier outil : l'intervalle de confiance.",
        )

        # 1. Deux modèles, deux scores
        deux = VGroup(
            encadre(VGroup(texte("votre modèle", 26, ENCRE), texte("87 %", 44, ACCENT)).arrange(DOWN, buff=0.2)),
            encadre(VGroup(texte("modèle du collègue", 26, ENCRE), texte("85 %", 44, ORANGE)).arrange(DOWN, buff=0.2)),
        ).arrange(RIGHT, buff=1.4).shift(UP * 1)
        question = texte("sur 200 exemples de test : le vôtre est-il vraiment meilleur ?", 26, DISCRET).shift(DOWN * 1.2)
        with self.dire("Votre modèle obtient quatre-vingt-sept pour cent de précision, celui de votre collègue quatre-vingt-cinq. Sur deux cents exemples, le vôtre est-il vraiment meilleur ?"):
            self.play(FadeIn(deux, shift=UP * 0.2), run_time=1.2)
            self.play(FadeIn(question), run_time=0.8)
        reponse = texte("impossible à dire sans marge d'erreur", 28, ROUGE).shift(DOWN * 2.2)
        with self.dire("Sans marge d'erreur, impossible de le dire : avec un autre jeu de test, les scores auraient changé."):
            self.play(FadeIn(reponse), run_time=1)
        self.nettoyer()

        # 2. La formule
        formule = MathTex(r"\bar x \pm 1{,}96\,\frac{s}{\sqrt{n}}", color=ENCRE, font_size=60).shift(UP * 1.6)
        es = VGroup(
            MathTex(r"\frac{s}{\sqrt n}", color=ACCENT, font_size=44),
            texte("erreur standard : l'incertitude sur la moyenne", 24, ACCENT),
        ).arrange(RIGHT, buff=0.4).shift(DOWN * 0.2)
        exemple = texte("36 visites, x̄ = 2,4 s, s = 0,6 s   →   2,4 ± 0,2 s", 28, VERT).shift(DOWN * 1.8)
        with self.dire("D'après le théorème central limite, la moyenne fluctue autour de la vraie valeur avec un écart-type égal à s sur racine de n : l'erreur standard."):
            self.play(Write(formule), run_time=1.5)
            self.play(FadeIn(es), run_time=1)
        with self.dire("L'intervalle à quatre-vingt-quinze pour cent s'étend sur un virgule quatre-vingt-seize erreur standard de chaque côté. Pour trente-six visites, on obtient deux virgule quatre secondes, plus ou moins zéro virgule deux."):
            self.play(FadeIn(exemple), run_time=1)
        self.nettoyer()

        # 3. Cent intervalles
        rng = np.random.default_rng(4)
        vraie = Line(UP * 3.2, DOWN * 2.6, color=ORANGE, stroke_width=4)
        nom = texte("vraie moyenne", 22, ORANGE).next_to(vraie, UP, buff=0.1)
        segments = VGroup()
        manques = 0
        for i in range(40):
            x = rng.normal(10, 2, 30)
            m, h = x.mean(), 2.045 * x.std(ddof=1) / np.sqrt(30)
            ok = m - h < 10 < m + h
            manques += not ok
            y = 2.9 - i * 0.137
            segments.add(Line([(m - h - 10) * 3, y, 0], [(m + h - 10) * 3, y, 0], color=ACCENT if ok else ROUGE, stroke_width=3 if ok else 5))
        legende = texte(f"{40 - manques} intervalles sur 40 contiennent la vraie moyenne", 24, ENCRE).to_edge(DOWN, buff=0.4)
        with self.dire("Que signifie quatre-vingt-quinze pour cent ? Imaginons quarante échantillons différents, et leurs quarante intervalles."):
            self.play(Create(vraie), FadeIn(nom), run_time=0.8)
            self.play(LaggedStart(*[Create(s) for s in segments], lag_ratio=0.08), run_time=4)
        with self.dire("La plupart contiennent la vraie moyenne ; quelques-uns, en rouge, la manquent. Quatre-vingt-quinze pour cent décrit la méthode : on ne sait jamais si son propre intervalle fait partie des bons."):
            self.play(FadeIn(legende), run_time=1)
            self.play(*[Indicate(s, color=ROUGE) for s in segments if s.get_color() == ManimColor(ROUGE)], run_time=1.5)
        self.nettoyer()

        # 4. La largeur
        lignes = VGroup(
            VGroup(texte("n = 100", 26, ENCRE), Line(LEFT * 2, RIGHT * 2, color=ACCENT, stroke_width=8)).arrange(RIGHT, buff=0.6),
            VGroup(texte("n = 400", 26, ENCRE), Line(LEFT * 1, RIGHT * 1, color=ACCENT, stroke_width=8)).arrange(RIGHT, buff=0.6),
            VGroup(texte("n = 1 600", 26, ENCRE), Line(LEFT * 0.5, RIGHT * 0.5, color=ACCENT, stroke_width=8)).arrange(RIGHT, buff=0.6),
        ).arrange(DOWN, buff=0.6, aligned_edge=LEFT).shift(UP * 0.6)
        regle = encadre(texte("4 fois plus de données → marge 2 fois plus petite", 28, VERT)).shift(DOWN * 2)
        with self.dire("Enfin, la largeur diminue comme un sur racine de n. Pour diviser la marge d'erreur par deux, il faut quatre fois plus de données."):
            self.play(LaggedStart(*[FadeIn(l) for l in lignes], lag_ratio=0.5), run_time=2)
            self.play(FadeIn(regle), run_time=1)

        self.conclure(
            ["Erreur standard : s / √n.",
             "Intervalle à 95 % : x̄ ± 1,96 s / √n.",
             "95 % qualifie la méthode, pas un intervalle.",
             "Petit échantillon : quantile de Student."],
            "À retenir : un score sans intervalle de confiance ne permet pas de conclure. Place au cours ! Bonne découverte.",
        )
