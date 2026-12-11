"""Vidéo d'introduction : les types d'apprentissage (bloc 2, semaine 15, cours 1)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 2 · Semaine 15 · Cours 1", "Les types\nd'apprentissage",
            "Bienvenue dans le bloc deux, consacré à l'apprentissage automatique. Première étape : savoir quel type de problème on résout.",
        )

        # 1. Programmer ou apprendre
        regles = VGroup(
            texte("si « gratuit » et « gagnez » : spam", 24, DISCRET),
            texte("sauf si l'expéditeur est connu…", 24, DISCRET),
            texte("sauf si « gratuit » est dans une facture…", 24, DISCRET),
        ).arrange(DOWN, buff=0.25, aligned_edge=LEFT).shift(UP * 1.6 + LEFT * 2.5)
        barre = Line(regles.get_corner(UL), regles.get_corner(DR), color=ROUGE, stroke_width=5)
        exemples = VGroup(*[enveloppe(VERT if i % 3 else ROUGE, 0.4) for i in range(12)]).arrange_in_grid(2, 6, buff=0.25).shift(DOWN * 0.9 + LEFT * 2.5)
        algo = encadre(texte("algorithme\nd'apprentissage", 24, ACCENT)).shift(DOWN * 0.9 + RIGHT * 1.6)
        regle = texte("règle apprise", 26, VERT).next_to(algo, RIGHT, buff=0.9)
        with self.dire("Pour filtrer les spams, on pourrait écrire des règles à la main. Très vite, elles se multiplient et se contredisent."):
            self.play(LaggedStart(*[FadeIn(r, shift=RIGHT * 0.2) for r in regles], lag_ratio=0.4), run_time=2)
            self.play(Create(barre), run_time=0.6)
        with self.dire("L'apprentissage automatique inverse la démarche : on montre des milliers d'exemples étiquetés, et l'algorithme apprend la règle lui-même."):
            self.play(FadeIn(exemples, lag_ratio=0.05), run_time=1.2)
            self.play(FadeIn(algo), GrowArrow(Arrow(exemples.get_right(), algo.get_left(), color=DISCRET, buff=0.2)), run_time=0.8)
            self.play(GrowArrow(Arrow(algo.get_right(), regle.get_left(), color=DISCRET, buff=0.15)), FadeIn(regle), run_time=0.8)
        self.nettoyer()

        # 2. Supervisé : régression et classification
        titre_s = texte("supervisé : des exemples avec leur réponse", 28, ENCRE).to_edge(UP, buff=0.5)
        rep_r = axes((0, 10, 2), (0, 10, 2), 4.5, 3.2).shift(LEFT * 3.2 + DOWN * 0.4)
        rng = np.random.default_rng(0)
        xs = rng.uniform(1, 9, 18)
        pts_r = VGroup(*[Dot(rep_r.c2p(x, 0.8 * x + 1 + rng.normal(0, 0.7)), radius=0.06, color=ACCENT) for x in xs])
        droite = rep_r.plot(lambda x: 0.8 * x + 1, x_range=[0.5, 9.5], color=ORANGE)
        nom_r = texte("régression : un nombre", 24, ORANGE).next_to(rep_r, DOWN, buff=0.25)
        rep_c = axes((0, 10, 2), (0, 10, 2), 4.5, 3.2).shift(RIGHT * 3.2 + DOWN * 0.4)
        pts_c = VGroup()
        for _ in range(24):
            x, y = rng.uniform(0.5, 9.5, 2)
            pts_c.add(Dot(rep_c.c2p(x, y), radius=0.07, color=VERT if y > x else ROUGE))
        frontiere = rep_c.plot(lambda x: x, x_range=[0.3, 9.7], color=DISCRET)
        nom_c = texte("classification : une catégorie", 24, VERT).next_to(rep_c, DOWN, buff=0.25)
        with self.dire("En apprentissage supervisé, chaque exemple vient avec sa réponse. Si la réponse est un nombre, comme un prix, c'est une régression."):
            self.play(FadeIn(titre_s), Create(rep_r), FadeIn(pts_r), run_time=1.2)
            self.play(Create(droite), FadeIn(nom_r), run_time=1)
        with self.dire("Si c'est une catégorie, comme spam ou non, c'est une classification."):
            self.play(Create(rep_c), FadeIn(pts_c), run_time=1)
            self.play(Create(frontiere), FadeIn(nom_c), run_time=1)
        self.nettoyer()

        # 3. Les autres familles
        familles = VGroup(
            VGroup(texte("non supervisé", 28, ACCENT), texte("des entrées seules : trouver des groupes", 22, ENCRE)).arrange(DOWN, buff=0.15),
            VGroup(texte("auto-supervisé", 28, ORANGE), texte("des réponses tirées des données : le mot suivant", 22, ENCRE)).arrange(DOWN, buff=0.15),
            VGroup(texte("par renforcement", 28, VERT), texte("des actions et des récompenses : jouer, piloter", 22, ENCRE)).arrange(DOWN, buff=0.15),
        ).arrange(DOWN, buff=0.6)
        with self.dire("Sans réponses, l'apprentissage non supervisé cherche une structure cachée, par exemple des groupes de clients. L'auto-supervisé fabrique ses réponses à partir des données : c'est ainsi qu'un modèle de langage apprend à prédire le mot suivant. Et l'apprentissage par renforcement apprend une stratégie à partir de récompenses."):
            self.play(LaggedStart(*[FadeIn(f, shift=UP * 0.2) for f in familles], lag_ratio=0.7), run_time=4)
        self.nettoyer()

        # 4. scikit-learn
        programme = code([
            "modele = KNeighborsClassifier(n_neighbors=5)",
            "modele.fit(X, y)",
            "modele.predict(X_nouveau)",
        ], 26).shift(UP * 0.4)
        etapes = VGroup(texte("1. créer", 24, ACCENT), texte("2. entraîner", 24, ACCENT), texte("3. prédire", 24, ACCENT)).arrange(RIGHT, buff=1.5).next_to(programme, DOWN, buff=0.6)
        with self.dire("Dans scikit-learn, tous les modèles s'utilisent de la même façon : on crée le modèle avec ses réglages, on l'entraîne avec fit, puis on prédit avec predict."):
            self.play(FadeIn(programme, shift=UP * 0.2), run_time=1)
            self.play(LaggedStart(*[FadeIn(e) for e in etapes], lag_ratio=0.4), run_time=1.5)

        self.conclure(
            ["Apprendre une règle à partir d'exemples.",
             "Supervisé : régression ou classification.",
             "Non supervisé, auto-supervisé, renforcement.",
             "scikit-learn : créer, fit, predict."],
            "À retenir : avant de choisir un algorithme, on identifie le type de problème. Place au cours ! Bonne découverte.",
        )
