"""Vidéo d'introduction : calcul vectorisé et broadcasting (bloc 0, semaine 2, cours 2)."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 0 · Semaine 2 · Cours 2", "Calcul vectorisé et broadcasting",
            "Ce cours poursuit avec NumPy : calculer sur des tableaux entiers, même quand leurs formes diffèrent.",
        )

        # 1. Case par case
        a = tableau([[1, 2, 3]], 30, 1.0, 0.8)
        b = tableau([[10, 20, 30]], 30, 1.0, 0.8)
        c = tableau([[11, 22, 33]], 30, 1.0, 0.8, VERT)
        plus, egal = MathTex("+", color=ENCRE), MathTex("=", color=ENCRE)
        operation = VGroup(a, plus, b, egal, c).arrange(RIGHT, buff=0.4).shift(UP * 1.2)
        with self.dire("Première idée : les opérations s'appliquent case par case. Chaque case s'additionne avec sa voisine."):
            self.play(FadeIn(a), FadeIn(plus), FadeIn(b), FadeIn(egal), run_time=1)
            for j in range(3):
                self.play(Indicate(a[0][j][1], color=ACCENT), Indicate(b[0][j][1], color=ACCENT),
                          FadeIn(c[0][j], shift=LEFT * 0.2), run_time=0.7)
        fonctions = code(["np.sqrt(x)   np.exp(x)", "x.sum()   x.mean()   x.std()   x.argmax()"], 24).shift(DOWN * 1.4)
        with self.dire("Et les fonctions, racine carrée, exponentielle, somme ou moyenne, s'appliquent au tableau entier, d'un seul coup."):
            self.play(FadeIn(fonctions, shift=UP * 0.2), run_time=1.2)
        self.nettoyer()

        # 2. Le broadcasting
        matrice = tableau([[1, 2, 3], [4, 5, 6]], 30, 1.1, 0.8)
        ligne = tableau([[100, 200, 300]], 30, 1.1, 0.8, ORANGE)
        resultat = tableau([[101, 202, 303], [104, 205, 306]], 30, 1.1, 0.8, VERT)
        plus, egal = MathTex("+", color=ENCRE), MathTex("=", color=ENCRE)
        groupe = VGroup(matrice, plus, ligne, egal, resultat).arrange(RIGHT, buff=0.35).shift(UP * 0.8)
        ligne.align_to(matrice, UP)
        formes = VGroup(texte("(2, 3)", 24, DISCRET).next_to(matrice, DOWN, buff=0.3),
                        texte("(3,)", 24, DISCRET).next_to(ligne, UP, buff=0.3))
        with self.dire(
            "Deuxième idée, la plus importante : le broadcasting. Que se passe-t-il si on ajoute une simple ligne "
            "de trois nombres à un tableau de deux lignes ?"
        ):
            self.play(FadeIn(matrice), FadeIn(plus), FadeIn(ligne), FadeIn(formes), run_time=1.5)
        copie = ligne.copy().next_to(ligne, DOWN, buff=0)
        copie.set_opacity(0.45)
        for case in copie[0]:
            case[0].set_stroke(ORANGE, opacity=0.8)
            case[0].set(stroke_width=2)
        with self.dire("NumPy recopie la ligne sur chaque ligne du tableau, sans que vous ayez à le faire."):
            self.play(TransformFromCopy(ligne, copie), run_time=1.5)
            self.play(FadeIn(egal), FadeIn(resultat, shift=LEFT * 0.2), run_time=1.2)
        self.nettoyer()

        # 3. La règle de compatibilité
        regle = VGroup(
            texte("On compare les formes en partant de la droite :", 26),
            texte("deux dimensions vont ensemble si elles sont égales, ou si l'une vaut 1.", 26),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.2).to_edge(UP, buff=0.8)
        exemples = VGroup(
            VGroup(texte("(2, 3)  et  (3,)", 30), texte("compatibles", 28, VERT)).arrange(RIGHT, buff=0.8),
            VGroup(texte("(2, 3)  et  (2, 1)", 30), texte("compatibles", 28, VERT)).arrange(RIGHT, buff=0.8),
            VGroup(texte("(2, 3)  et  (2,)", 30), texte("erreur", 28, ROUGE)).arrange(RIGHT, buff=0.8),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.4).shift(DOWN * 0.6)
        with self.dire(
            "Pour savoir si deux formes sont compatibles, une règle simple : on compare les dimensions en partant de la droite. "
            "Elles vont ensemble si elles sont égales, ou si l'une vaut un."
        ):
            self.play(FadeIn(regle), run_time=1.5)
            for ex in exemples:
                self.play(FadeIn(ex, shift=RIGHT * 0.2), run_time=0.9)
        self.nettoyer()

        # 4. En IA : standardiser en une ligne
        standard = code(["# chaque colonne : moyenne 0, écart-type 1",
                         "X_std = (X - X.mean(axis=0)) / X.std(axis=0)"], 28)
        avant = texte("Avant d'entraîner un modèle, on standardise les données.", 28, DISCRET).next_to(standard, UP, buff=0.6)
        with self.dire(
            "En IA, avant d'entraîner un modèle, on standardise souvent les données : on retire la moyenne de chaque colonne, "
            "et on divise par son écart-type. Grâce au broadcasting, une seule ligne suffit."
        ):
            self.play(FadeIn(avant), run_time=0.8)
            self.play(FadeIn(standard, shift=UP * 0.2), run_time=1.5)

        self.conclure(
            ["Les opérations se font case par case.",
             "Le broadcasting recopie ce qui manque.",
             "Formes comparées depuis la droite : égales, ou 1."],
            "À retenir : prévoyez la forme du résultat, et laissez NumPy faire le reste, sans boucle. "
            "Place au cours ! Bonne découverte.",
        )
