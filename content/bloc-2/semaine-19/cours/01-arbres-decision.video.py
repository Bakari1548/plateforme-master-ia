"""Vidéo d'introduction : les arbres de décision (bloc 2, semaine 19, cours 1)."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 2 · Semaine 19 · Cours 1", "Les arbres de décision",
            "Une suite de questions simples pour décider : voici l'arbre de décision, brique de base des meilleurs modèles tabulaires.",
        )

        # 1. Un arbre
        racine = carte(texte("concavités moyennes ≤ 0,049 ?", 22, ENCRE), DISCRET).shift(UP * 2.4)
        gauche = carte(texte("rayon maximal ≤ 16,8 ?", 22, ENCRE), DISCRET).shift(LEFT * 3.3 + UP * 0.6)
        droite = carte(texte("concavité maximale ≤ 0,22 ?", 22, ENCRE), DISCRET).shift(RIGHT * 3.3 + UP * 0.6)
        feuilles = VGroup(
            carte(VGroup(texte("bénigne", 22, ACCENT), texte("243 B · 4 M", 18, DISCRET)).arrange(DOWN, buff=0.1), ACCENT).shift(LEFT * 5 + DOWN * 1.4),
            carte(VGroup(texte("maligne", 22, ORANGE), texte("7 B · 11 M", 18, DISCRET)).arrange(DOWN, buff=0.1), ORANGE).shift(LEFT * 1.7 + DOWN * 1.4),
            carte(VGroup(texte("bénigne", 22, ACCENT), texte("9 B · 2 M", 18, DISCRET)).arrange(DOWN, buff=0.1), ACCENT).shift(RIGHT * 1.7 + DOWN * 1.4),
            carte(VGroup(texte("maligne", 22, ORANGE), texte("8 B · 142 M", 18, DISCRET)).arrange(DOWN, buff=0.1), ORANGE).shift(RIGHT * 5 + DOWN * 1.4),
        )
        liens = VGroup(
            fleche(racine.get_bottom(), gauche.get_top(), DISCRET, 3), fleche(racine.get_bottom(), droite.get_top(), DISCRET, 3),
            fleche(gauche.get_bottom(), feuilles[0].get_top(), DISCRET, 3), fleche(gauche.get_bottom(), feuilles[1].get_top(), DISCRET, 3),
            fleche(droite.get_bottom(), feuilles[2].get_top(), DISCRET, 3), fleche(droite.get_bottom(), feuilles[3].get_top(), DISCRET, 3),
        )
        score = texte("3 questions, 4 feuilles : 92,3 % de tumeurs bien classées", 24, VERT).shift(DOWN * 2.9)
        with self.dire("Un arbre pose une question sur une variable : les concavités de la tumeur dépassent-elles tel seuil ? Selon la réponse, on descend à gauche ou à droite."):
            self.play(FadeIn(racine), run_time=0.6)
            self.play(Create(liens[:2]), FadeIn(gauche), FadeIn(droite), run_time=1)
        with self.dire("Après une deuxième question, on arrive à une feuille, qui prédit la classe majoritaire de ses exemples d'entraînement. Trois questions suffisent ici à bien classer plus de neuf tumeurs sur dix."):
            self.play(Create(liens[2:]), FadeIn(feuilles, lag_ratio=0.2), run_time=1.4)
            self.play(FadeIn(score), run_time=0.6)
        self.nettoyer()

        # 2. Choisir la question
        gini = MathTex(r"G = 1 - \sum_k p_k^2", color=ENCRE, font_size=48).shift(UP * 2.2)
        sens = texte("0 : groupe pur   ·   0,5 : moitié-moitié", 24, DISCRET).next_to(gini, DOWN, buff=0.3)
        calcul = VGroup(
            texte("racine : 426 tumeurs, 159 malignes → G = 0,468", 26, ENCRE),
            texte("gauche : 265 tumeurs, 15 malignes → G = 0,107", 26, ACCENT),
            texte("droite : 161 tumeurs, 144 malignes → G = 0,189", 26, ORANGE),
            texte("gain = 0,468 − 0,138 = 0,330 : la meilleure question", 26, VERT),
        ).arrange(DOWN, buff=0.3).shift(DOWN * 0.9)
        with self.dire("Pour choisir chaque question, l'arbre essaie toutes les variables et tous les seuils, et garde celle qui rend les deux groupes les plus purs. On mesure l'impureté avec l'indice de Gini."):
            self.play(Write(gini), FadeIn(sens), run_time=1.4)
        with self.dire("À la racine, la question sur les concavités fait passer l'impureté de zéro virgule quarante-sept à zéro virgule quatorze, en moyenne pondérée. C'est le plus grand gain possible."):
            self.play(FadeIn(calcul, lag_ratio=0.3), run_time=2)
        self.nettoyer()

        # 3. Profondeur et instabilité
        lignes = tableau([["profondeur", "1", "2", "3", "5", "∞"], ["entraînement", "0,93", "0,95", "0,97", "0,99", "1,00"], ["validation", "0,90", "0,92", "0,93", "0,92", "0,92"]],
                         taille=22, largeur=2.2, hauteur=0.6).shift(UP * 1.3)
        bilan = VGroup(
            texte("trop profond : l'arbre apprend par cœur", 24, ROUGE),
            texte("instable : un petit changement de données change tout l'arbre", 24, ORANGE),
            texte("→ les ensembles d'arbres corrigent ce défaut", 24, VERT),
        ).arrange(DOWN, buff=0.28).shift(DOWN * 1.5)
        with self.dire("Sans limite, l'arbre découpe jusqu'à classer parfaitement l'entraînement, et il surapprend. On règle sa profondeur par validation croisée."):
            self.play(FadeIn(lignes), run_time=1)
        with self.dire("Surtout, un arbre est instable : changez quelques données, et toute sa structure peut changer. Les méthodes d'ensemble des cours suivants corrigent justement ce défaut."):
            self.play(FadeIn(bilan, lag_ratio=0.3), run_time=1.5)

        self.conclure(
            ["Une suite de questions sur une variable.",
             "Découpage choisi par baisse d'impureté.",
             "Profondeur réglée par validation croisée.",
             "Lisible, mais instable."],
            "À retenir : un modèle lisible, la brique des forêts et du boosting. Place au cours ! Bonne découverte.",
        )
