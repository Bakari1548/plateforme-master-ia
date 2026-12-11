"""Vidéo d'introduction : le compromis biais-variance (bloc 2, semaine 15, cours 3)."""

import sys
from pathlib import Path

import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


def faisceau(rep, degre, couleur):
    rng = np.random.default_rng(3)
    courbes = VGroup()
    for _ in range(15):
        x = rng.uniform(0, 1, 30)
        y = np.sin(2 * np.pi * x) + rng.normal(0, 0.3, 30)
        m = make_pipeline(PolynomialFeatures(degre), LinearRegression()).fit(x.reshape(-1, 1), y)
        courbes.add(rep.plot(lambda t: float(np.clip(m.predict([[t]])[0], -2, 2)), x_range=[0.05, 0.95], color=couleur, stroke_width=1.5, stroke_opacity=0.7))
    return courbes


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 2 · Semaine 15 · Cours 3", "Le compromis\nbiais-variance",
            "Pourquoi le meilleur modèle n'est-il ni le plus simple, ni le plus complexe ? Réponse : le compromis biais-variance.",
        )

        # 1. Deux tireurs
        def cible(centre):
            return VGroup(*[Circle(radius=r, color=DISCRET, stroke_width=1.5).move_to(centre) for r in (1.2, 0.8, 0.4)], Dot(centre, radius=0.1, color=ENCRE))

        gauche, droite = np.array([-3.2, 0.6, 0]), np.array([3.2, 0.6, 0])
        rng = np.random.default_rng(1)
        tirs_b = VGroup(*[Dot(gauche + np.array([0.65 + rng.normal(0, 0.1), 0.5 + rng.normal(0, 0.1), 0]), radius=0.06, color=ORANGE) for _ in range(10)])
        tirs_v = VGroup(*[Dot(droite + np.array([rng.normal(0, 0.5), rng.normal(0, 0.5), 0]), radius=0.06, color=ROUGE) for _ in range(10)])
        noms = VGroup(
            texte("biais : viseur mal réglé", 24, ORANGE).next_to(cible(gauche), DOWN, buff=0.3),
            texte("variance : main qui tremble", 24, ROUGE).next_to(cible(droite), DOWN, buff=0.3),
        )
        with self.dire("Un modèle entraîné dépend de son échantillon. Recommençons l'entraînement sur de nombreux échantillons. Premier défaut possible, le biais : le modèle se trompe toujours dans le même sens, comme un tireur au viseur mal réglé."):
            self.play(FadeIn(cible(gauche)), run_time=0.6)
            self.play(LaggedStart(*[FadeIn(t, scale=0.5) for t in tirs_b], lag_ratio=0.1), FadeIn(noms[0]), run_time=1.5)
        with self.dire("Second défaut, la variance : d'un échantillon à l'autre, le modèle change beaucoup, comme un tireur dont la main tremble."):
            self.play(FadeIn(cible(droite)), run_time=0.6)
            self.play(LaggedStart(*[FadeIn(t, scale=0.5) for t in tirs_v], lag_ratio=0.1), FadeIn(noms[1]), run_time=1.5)
        self.nettoyer()

        # 2. Les faisceaux de courbes
        reps = VGroup(axes((0, 1, 0.5), (-2, 2, 1), 5, 3.4), axes((0, 1, 0.5), (-2, 2, 1), 5, 3.4)).arrange(RIGHT, buff=0.9).shift(UP * 0.2)
        vraies = VGroup(*[DashedVMobject(r.plot(lambda t: np.sin(2 * np.pi * t), x_range=[0, 1], color=ENCRE, stroke_width=3), num_dashes=30) for r in reps])
        f1, f7 = faisceau(reps[0], 1, ORANGE), faisceau(reps[1], 7, ACCENT)
        legendes = VGroup(
            texte("degré 1 : stable, mais faux", 22, ORANGE).next_to(reps[0], DOWN, buff=0.3),
            texte("degré 7 : juste, mais instable", 22, ACCENT).next_to(reps[1], DOWN, buff=0.3),
        )
        with self.dire("Voici quinze droites ajustées sur quinze échantillons. Elles se ressemblent toutes, mais aucune ne suit la courbe : beaucoup de biais."):
            self.play(Create(reps[0]), Create(vraies[0]), run_time=0.8)
            self.play(LaggedStart(*[Create(c) for c in f1], lag_ratio=0.1), FadeIn(legendes[0]), run_time=2)
        with self.dire("Quinze polynômes de degré sept suivent la courbe en moyenne, mais partent dans tous les sens : beaucoup de variance."):
            self.play(Create(reps[1]), Create(vraies[1]), run_time=0.8)
            self.play(LaggedStart(*[Create(c) for c in f7], lag_ratio=0.1), FadeIn(legendes[1]), run_time=2)
        self.nettoyer()

        # 3. La décomposition et le U
        formule = MathTex(r"\text{erreur} = \text{biais}^2 + \text{variance} + \sigma^2", color=ENCRE, font_size=46).to_edge(UP, buff=0.5)
        rep = axes((0, 8, 1), (0, 0.8, 0.2), 7, 3.6).shift(DOWN * 0.6)
        b2 = [0.547, 0.151, 0.146, 0.003, 0.003, 0.0, 0.001, 0.002, 0.004]
        var = [0.018, 0.02, 0.04, 0.013, 0.018, 0.026, 0.348, 0.394, 0.984]
        def ligne(vals, couleur, largeur=3):
            return VMobject(color=couleur, stroke_width=largeur).set_points_as_corners([rep.c2p(i, min(v, 0.8)) for i, v in enumerate(vals)])
        c_b, c_v = ligne(b2, ORANGE), ligne(var, ACCENT)
        c_t = ligne([a + b + 0.09 for a, b in zip(b2, var)], ROUGE, 5)
        noms = VGroup(texte("biais²", 22, ORANGE), texte("variance", 22, ACCENT), texte("erreur totale", 22, ROUGE)).arrange(DOWN, aligned_edge=LEFT).next_to(rep, RIGHT, buff=0.3)
        nom_x = texte("complexité (degré)", 22, DISCRET).next_to(rep, DOWN, buff=0.2)
        with self.dire("L'erreur de prédiction se décompose en trois termes : le biais au carré, la variance, et le bruit, que personne ne peut éliminer."):
            self.play(Write(formule), run_time=1.5)
        with self.dire("Quand la complexité augmente, le biais chute, la variance monte. Le meilleur modèle minimise leur somme."):
            self.play(Create(rep), FadeIn(nom_x), run_time=0.8)
            self.play(Create(c_b), Create(c_v), FadeIn(noms[:2]), run_time=1.5)
            self.play(Create(c_t), FadeIn(noms[2]), run_time=1.2)

        self.conclure(
            ["Biais : erreur systématique (sous-apprentissage).",
             "Variance : instabilité (surapprentissage).",
             "Erreur = biais² + variance + bruit.",
             "Données et moyennes réduisent la variance."],
            "À retenir : on cherche la plus petite somme du biais et de la variance. Place au cours ! Bonne découverte.",
        )
