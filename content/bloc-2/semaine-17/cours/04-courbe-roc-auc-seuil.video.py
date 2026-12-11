"""Vidéo d'introduction : courbe ROC, AUC et choix du seuil (bloc 2, semaine 17, cours 4)."""

import sys
from pathlib import Path

import numpy as np
from sklearn.datasets import load_breast_cancer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_curve
from sklearn.model_selection import train_test_split

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 2 · Semaine 17 · Cours 4", "Courbe ROC, AUC et choix du seuil",
            "Un classifieur donne une probabilité ; c'est nous qui décidons à partir de quand on agit.",
        )

        donnees = load_breast_cancer(as_frame=True)
        X, y = donnees.data[["mean radius", "mean texture"]], 1 - donnees.target
        X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)
        p = LogisticRegression().fit(X_tr, y_tr).predict_proba(X_te)[:, 1]
        fa, vp, _ = roc_curve(y_te, p)
        yv = np.asarray(y_te)

        # 1. Le seuil est un choix
        lignes = tableau([["seuil", "détectées", "fausses alertes"], ["0,9", "32 / 53", "0"], ["0,5", "45 / 53", "3"], ["0,1", "52 / 53", "31"]],
                         taille=24, largeur=2.7, hauteur=0.7)
        titre_t = texte("tumeurs malignes du test, selon le seuil", 24, DISCRET).next_to(lignes, UP, buff=0.3)
        with self.dire("Sur les tumeurs du sein, le même modèle peut ne rater presque aucun cancer, ou ne déclencher aucune fausse alerte. Tout dépend du seuil."):
            self.play(FadeIn(titre_t), FadeIn(lignes), run_time=1.2)
        self.nettoyer()

        # 2. La courbe ROC
        rep = axes((0, 1, 0.5), (0, 1, 0.5), 4.6, 4.6).shift(LEFT * 2.6 + DOWN * 0.3)
        diag = DashedLine(rep.c2p(0, 0), rep.c2p(1, 1), color=DISCRET, stroke_width=2)
        courbe = VMobject(color=ACCENT, stroke_width=4).set_points_as_corners([rep.c2p(a, b) for a, b in zip(fa, vp)])
        nx = texte("fausses alertes", 20, DISCRET).next_to(rep, DOWN, buff=0.2)
        ny = texte("détections", 20, DISCRET).rotate(PI / 2).next_to(rep, LEFT, buff=0.2)
        with self.dire("En faisant varier le seuil, chaque valeur donne un point : en abscisse, le taux de fausses alertes, en ordonnée, la part des positifs détectés. Ces points forment la courbe ROC."):
            self.play(Create(rep), FadeIn(nx), FadeIn(ny), Create(diag), run_time=1)
            self.play(Create(courbe), run_time=2)
        points = VGroup()
        for s in (0.9, 0.5, 0.1):
            pred = p >= s
            points.add(Dot(rep.c2p(pred[yv == 0].mean(), pred[yv == 1].mean()), color=ORANGE, radius=0.08))
        explications = VGroup(
            texte("diagonale : le hasard", 24, DISCRET),
            texte("coin en haut à gauche : parfait", 24, VERT),
            texte("AUC = aire sous la courbe = 0,969", 26, ACCENT),
            texte("= P(un positif est mieux classé", 22, ENCRE),
            texte("qu'un négatif)", 22, ENCRE),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.25).shift(RIGHT * 3.2)
        with self.dire("La diagonale, c'est le hasard ; le coin en haut à gauche, la perfection. L'aire sous la courbe, l'AUC, vaut ici zéro virgule quatre-vingt-dix-sept : c'est la probabilité qu'une tumeur maligne reçoive un score plus élevé qu'une tumeur bénigne."):
            self.play(FadeIn(points), run_time=0.6)
            self.play(FadeIn(explications, lag_ratio=0.3), run_time=1.8)
        self.nettoyer()

        # 3. Choisir le seuil par le coût
        cout = MathTex(r"\text{coût} = 10 \times \text{FN} + 1 \times \text{FP}", color=ENCRE, font_size=44).shift(UP * 1.6)
        comparaison = VGroup(
            texte("seuil 0,5 : 8 cancers manqués, 3 fausses alertes → coût 83", 26, ROUGE),
            texte("seuil 0,14 : 1 cancer manqué, 23 fausses alertes → coût 33", 26, VERT),
        ).arrange(DOWN, buff=0.35)
        prudence = encadre(texte("seuil choisi par validation croisée sur l'entraînement", 24, ORANGE)).shift(DOWN * 1.8)
        with self.dire("Si un cancer manqué coûte dix fois plus qu'un examen inutile, le meilleur seuil tombe à zéro virgule quatorze. Sur le test, le coût est divisé par deux et demi, sans toucher au modèle."):
            self.play(Write(cout), run_time=1.2)
            self.play(FadeIn(comparaison, lag_ratio=0.4), run_time=1.4)
        with self.dire("Et comme tout hyperparamètre, ce seuil se choisit sur l'entraînement, jamais sur le test."):
            self.play(FadeIn(prudence), run_time=0.8)

        self.conclure(
            ["Seuil bas : plus de détections et d'alertes.",
             "ROC : tous les compromis d'un coup.",
             "AUC : qualité du classement.",
             "Seuil choisi selon le coût, sans fuite."],
            "À retenir : évaluez le modèle avec l'AUC, puis réglez le seuil selon le coût. Place au cours ! Bonne découverte.",
        )
