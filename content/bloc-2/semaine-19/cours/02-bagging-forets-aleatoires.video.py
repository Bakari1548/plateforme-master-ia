"""Vidéo d'introduction : bagging et forêts aléatoires (bloc 2, semaine 19, cours 2)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 2 · Semaine 19 · Cours 2", "Bagging et forêts aléatoires",
            "Un arbre seul est instable. Et si l'on en faisait voter des centaines ?",
        )

        # 1. Moyenner réduit la variance
        formule = MathTex(r"\mathrm{Var}(\text{moyenne}) = \rho\,\sigma^2 + \frac{1 - \rho}{B}\,\sigma^2", color=ENCRE, font_size=46).shift(UP * 2)
        notes = VGroup(
            texte("B : nombre d'arbres   ·   ρ : corrélation entre arbres", 24, DISCRET),
            texte("pour bien moyenner : des arbres nombreux et peu corrélés", 26, ACCENT),
        ).arrange(DOWN, buff=0.3).shift(UP * 0.4)
        with self.dire("Moyenner des estimations bruitées réduit leur variance. Mais si les modèles sont corrélés, une partie de la variance reste, quel que soit leur nombre."):
            self.play(Write(formule), run_time=1.6)
            self.play(FadeIn(notes, lag_ratio=0.4), run_time=1)
        self.nettoyer()

        # 2. Bagging puis forêt
        rng = np.random.default_rng(3)
        donnees = VGroup(*[Square(0.28, fill_color=ACCENT if k % 3 else ORANGE, fill_opacity=0.9, stroke_width=0) for k in range(10)]).arrange(RIGHT, buff=0.08).shift(UP * 2.4)
        titre_d = texte("données d'entraînement", 22, DISCRET).next_to(donnees, UP, buff=0.15)
        echantillons = VGroup()
        for j in range(3):
            idx = rng.integers(0, 10, 10)
            ech = VGroup(*[donnees[i].copy() for i in idx]).arrange(RIGHT, buff=0.05).scale(0.7)
            arbre = texte("arbre " + str(j + 1), 20, ENCRE)
            echantillons.add(VGroup(ech, arbre).arrange(DOWN, buff=0.2))
        echantillons.arrange(RIGHT, buff=0.7).shift(UP * 0.4)
        vote = carte(texte("vote (ou moyenne) de tous les arbres", 24, VERT), VERT).shift(DOWN * 1.2)
        with self.dire("Le bagging tire des échantillons bootstrap, avec remise : chaque arbre voit environ soixante-trois pour cent d'exemples distincts. On entraîne un arbre profond sur chacun, puis on les fait voter."):
            self.play(FadeIn(titre_d), FadeIn(donnees), run_time=0.6)
            self.play(LaggedStart(*[TransformFromCopy(donnees, e[0]) for e in echantillons], lag_ratio=0.3), FadeIn(VGroup(*[e[1] for e in echantillons])), run_time=1.8)
            self.play(FadeIn(vote), run_time=0.6)
        foret = texte("forêt aléatoire : à chaque question, seulement √d variables tirées au hasard", 24, ORANGE).shift(DOWN * 2.4)
        with self.dire("La forêt aléatoire ajoute un second hasard : à chaque question, l'arbre ne choisit que parmi quelques variables tirées au sort. Les arbres sont plus variés, et leur vote est meilleur."):
            self.play(FadeIn(foret), run_time=0.8)
        self.nettoyer()

        # 3. Résultats
        lignes = tableau([["modèle", "validation croisée"], ["un arbre", "0,918"], ["bagging", "0,948"], ["forêt aléatoire", "0,958"]],
                         taille=24, largeur=3.6, hauteur=0.65).shift(UP * 1.2)
        atouts = VGroup(
            texte("erreur hors sac : une validation gratuite (0,958)", 24, ACCENT),
            texte("plus d'arbres ne fait pas surapprendre", 24, VERT),
        ).arrange(DOWN, buff=0.3).shift(DOWN * 1.6)
        with self.dire("Sur les tumeurs du sein, la forêt dépasse nettement l'arbre seul en validation croisée."):
            self.play(FadeIn(lignes), run_time=1)
        with self.dire("Chaque arbre laisse de côté un tiers des exemples : en les faisant prédire par les arbres qui ne les ont pas vus, on obtient une validation gratuite. Et ajouter des arbres ne fait jamais surapprendre."):
            self.play(FadeIn(atouts, lag_ratio=0.3), run_time=1.2)

        self.conclure(
            ["Moyenner réduit la variance.",
             "Bagging : arbres sur échantillons bootstrap.",
             "Forêt : variables tirées à chaque nœud.",
             "Erreur hors sac et importance des variables."],
            "À retenir : la sagesse des foules, appliquée aux arbres. Place au cours ! Bonne découverte.",
        )
