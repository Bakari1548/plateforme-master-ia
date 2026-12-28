"""Vidéo d'introduction : estimation MAP et régularisation (bloc 1, semaine 11, cours 4)."""

import sys
from pathlib import Path


sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 11 · Cours 4", "Estimation MAP\net régularisation",
            "Dernier cours de la semaine : que faire quand on a peu de données ? On ajoute une connaissance préalable, et on découvre au passage d'où vient la régularisation.",
        )

        # 1. Le problème des petits échantillons
        cas = texte("3 visiteurs, 3 clics", 30, ENCRE).shift(UP * 2)
        mv = MathTex(r"\hat p_{\text{MV}} = \frac{3}{3} = 1", color=ROUGE, font_size=46).next_to(cas, DOWN, buff=0.5)
        doute = texte("100 % de clics ? personne n'y croit", 26, ROUGE).next_to(mv, DOWN, buff=0.4)
        with self.dire("Trois visiteurs, trois clics. Le maximum de vraisemblance annonce une probabilité de clic de cent pour cent. Personne n'y croit."):
            self.play(FadeIn(cas), run_time=0.8)
            self.play(Write(mv), run_time=1)
            self.play(FadeIn(doute), run_time=0.8)
        laplace = MathTex(r"\hat p = \frac{k+1}{n+2} = \frac{4}{5} = 0{,}8", color=VERT, font_size=46).shift(DOWN * 1.6)
        nom_l = texte("lissage de Laplace : un clic et un non-clic imaginaires", 24, VERT).next_to(laplace, DOWN, buff=0.35)
        with self.dire("Le lissage de Laplace ajoute un clic et un non-clic imaginaires. On obtient zéro virgule huit : plus raisonnable."):
            self.play(Write(laplace), run_time=1.2)
            self.play(FadeIn(nom_l), run_time=0.8)
        self.nettoyer()

        # 2. La formule MAP
        bayes = MathTex(r"\underbrace{p(\theta \mid x)}_{\text{a posteriori}} \propto \underbrace{p(x \mid \theta)}_{\text{vraisemblance}} \times \underbrace{p(\theta)}_{\text{a priori}}", color=ENCRE, font_size=42).shift(UP * 1.5)
        logmap = MathTex(r"\hat\theta_{\text{MAP}} = \arg\min \big[ -\log p(x\mid\theta) - \log p(\theta) \big]", color=ACCENT, font_size=40).shift(DOWN * 0.3)
        lecture = texte("perte habituelle  +  pénalité venue de l'a priori", 26, VERT).shift(DOWN * 1.8)
        with self.dire("C'est un cas de l'estimation par maximum a posteriori. Avec la formule de Bayes, on combine la vraisemblance avec une loi a priori sur le paramètre."):
            self.play(Write(bayes), run_time=2)
        with self.dire("En passant au logarithme, on minimise la perte habituelle plus un terme supplémentaire, venu de l'a priori. Ce terme, c'est une pénalité."):
            self.play(Write(logmap), run_time=1.5)
            self.play(FadeIn(lecture), run_time=0.8)
        self.nettoyer()

        # 3. Ridge et lasso
        gauche = VGroup(
            texte("a priori normal", 26, ACCENT),
            MathTex(r"+\lambda \sum w_j^2", color=ACCENT, font_size=42),
            texte("ridge : poids rétrécis", 24, ENCRE),
        ).arrange(DOWN, buff=0.35).move_to([-3.3, 1.3, 0])
        droite = VGroup(
            texte("a priori de Laplace", 26, ORANGE),
            MathTex(r"+\lambda \sum |w_j|", color=ORANGE, font_size=42),
            texte("lasso : poids mis à zéro", 24, ENCRE),
        ).arrange(DOWN, buff=0.35).move_to([3.3, 1.3, 0])
        with self.dire("Un a priori normal sur les poids donne la pénalité ridge, qui les rétrécit tous. Un a priori de Laplace donne le lasso, qui en met certains exactement à zéro."):
            self.play(FadeIn(gauche), run_time=1)
            self.play(FadeIn(droite), run_time=1)

        noms = ["age", "sex", "bmi", "bp", "s1", "s2", "s3", "s4", "s5", "s6"]
        gardes = {"bmi", "bp", "s3", "s5"}
        barres = VGroup()
        for i, n in enumerate(noms):
            garde = n in gardes
            b = Rectangle(width=0.8, height=0.55, color=VERT if garde else DISCRET,
                          fill_opacity=0.8 if garde else 0.15, stroke_width=1.5)
            b.add(texte(n, 20, ENCRE if garde else DISCRET).move_to(b))
            barres.add(b)
        barres.arrange(RIGHT, buff=0.12).shift(DOWN * 1.4)
        legende = texte("diabetes, lasso α = 10 : 4 variables sur 10 survivent", 24, VERT).next_to(barres, DOWN, buff=0.35)
        with self.dire("Sur les données diabetes, un lasso bien réglé ne garde que quatre variables sur dix : une sélection automatique."):
            self.play(FadeIn(barres), run_time=1)
            self.play(FadeIn(legende), run_time=0.8)
        self.nettoyer()

        # 4. Lambda
        lam = MathTex(r"\lambda = \frac{\sigma^2}{\tau^2}", color=ENCRE, font_size=52).shift(UP * 1)
        explic = liste(["σ² : le bruit des données", "τ² : la confiance dans l'a priori", "beaucoup de données → l'a priori compte peu"], 26).shift(DOWN * 1.2)
        with self.dire("Et le coefficient lambda n'est pas magique : c'est le rapport entre le bruit des données et la largeur de l'a priori. Plus on a de données, moins l'a priori pèse."):
            self.play(Write(lam), run_time=1.2)
            self.play(LaggedStart(*[FadeIn(l, shift=RIGHT * 0.2) for l in explic], lag_ratio=0.4), run_time=2)

        self.conclure(
            ["MAP = vraisemblance × a priori.",
             "−log a priori = terme de pénalité.",
             "A priori normal → ridge ; Laplace → lasso.",
             "λ = bruit / confiance dans l'a priori."],
            "À retenir : régulariser, c'est ajouter une croyance préalable sur les paramètres. Place au cours ! Bonne découverte.",
        )
