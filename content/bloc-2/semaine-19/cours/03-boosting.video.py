"""Vidéo d'introduction : le boosting (bloc 2, semaine 19, cours 3)."""

import sys
from pathlib import Path

import numpy as np
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.model_selection import train_test_split

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 2 · Semaine 19 · Cours 3", "Le boosting",
            "De petits arbres, entraînés l'un après l'autre, chacun corrigeant les erreurs des précédents.",
        )

        rng = np.random.default_rng(0)
        x = np.sort(rng.uniform(0, 6, 300))
        y = np.sin(x) + 0.3 * rng.normal(size=300)
        X_tr, X_te, y_tr, y_te = train_test_split(x.reshape(-1, 1), y, test_size=0.3, random_state=0)
        gb = GradientBoostingRegressor(learning_rate=0.1, n_estimators=200, max_depth=2, random_state=0).fit(X_tr, y_tr)
        grille = np.linspace(0, 6, 300).reshape(-1, 1)
        etapes = list(gb.staged_predict(grille))

        # 1. Ajuster les résidus
        idee = VGroup(
            texte("1. prédire la moyenne", 26, ENCRE),
            texte("2. calculer les résidus : y − prédiction", 26, ENCRE),
            texte("3. un petit arbre apprend les résidus", 26, ENCRE),
            texte("4. prédiction += η × arbre, et recommencer", 26, ACCENT),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.3)
        with self.dire("Le gradient boosting part d'une prédiction simple, la moyenne. Il calcule ce qu'elle n'explique pas, les résidus, et entraîne un petit arbre à les prédire. Puis il ajoute une fraction de cet arbre, et recommence."):
            self.play(FadeIn(idee, lag_ratio=0.4), run_time=2)
        lien = texte("le résidu est l'opposé du gradient : une descente de gradient sur les prédictions", 22, VERT).next_to(idee, DOWN, buff=0.5)
        with self.dire("Le résidu est exactement l'opposé du gradient de l'erreur quadratique : le boosting fait une descente de gradient, en déplaçant les prédictions."):
            self.play(FadeIn(lien), run_time=0.8)
        self.nettoyer()

        # 2. Les étapes
        rep = axes((0, 6, 1), (-2, 2, 1), 9, 4.2).shift(DOWN * 0.4)
        points = VGroup(*[Dot(rep.c2p(a, b), radius=0.03, color=DISCRET) for a, b in zip(X_tr[:, 0], y_tr)])
        with self.dire("Sur des données bruitées autour d'une sinusoïde, voici la prédiction après un seul arbre : presque plate."):
            self.play(Create(rep), FadeIn(points), run_time=1)
            courbe = VMobject(color=ROUGE, stroke_width=4).set_points_as_corners([rep.c2p(a, b) for a, b in zip(grille[:, 0], etapes[0])])
            etiquette = texte("1 arbre", 24, ROUGE).to_edge(UP, buff=0.5)
            self.play(Create(courbe), FadeIn(etiquette), run_time=1)
        for k, c in [(10, ORANGE), (100, ACCENT)]:
            nouvelle = VMobject(color=c, stroke_width=4).set_points_as_corners([rep.c2p(a, b) for a, b in zip(grille[:, 0], etapes[k - 1])])
            nouvelle_et = texte(f"{k} arbres", 24, c).to_edge(UP, buff=0.5)
            with self.dire(f"Après {'dix' if k == 10 else 'cent'} arbres, {'la forme générale apparaît' if k == 10 else 'la courbe suit bien la sinusoïde'}."):
                self.play(Transform(courbe, nouvelle), Transform(etiquette, nouvelle_et), run_time=1.2)
        self.nettoyer()

        # 3. Quand s'arrêter
        e_tr = [np.sqrt(np.mean((y_tr - p) ** 2)) for p in gb.staged_predict(X_tr)]
        e_te = [np.sqrt(np.mean((y_te - p) ** 2)) for p in gb.staged_predict(X_te)]
        rep2 = axes((0, 200, 50), (0, 0.8, 0.2), 8, 4).shift(DOWN * 0.3)
        c_tr = VMobject(color=VERT, stroke_width=4).set_points_as_corners([rep2.c2p(i + 1, v) for i, v in enumerate(e_tr)])
        c_te = VMobject(color=ORANGE, stroke_width=4).set_points_as_corners([rep2.c2p(i + 1, v) for i, v in enumerate(e_te)])
        k = int(np.argmin(e_te))
        point = Dot(rep2.c2p(k + 1, e_te[k]), color=ENCRE, radius=0.09)
        legende = VGroup(texte("entraînement", 22, VERT), texte("test", 22, ORANGE), texte(f"minimum : {k + 1} arbres", 22, ENCRE)).arrange(RIGHT, buff=0.6).to_edge(UP, buff=0.5)
        with self.dire("L'erreur d'entraînement baisse sans fin. L'erreur de test, elle, atteint son minimum vers quarante-sept arbres, puis remonte : contrairement aux forêts, le boosting surapprend avec trop d'arbres."):
            self.play(Create(rep2), run_time=0.6)
            self.play(Create(c_tr), Create(c_te), run_time=2)
            self.play(FadeIn(point), FadeIn(legende), run_time=0.6)
        conseil = texte("taux d'apprentissage 0,01 à 0,1, et arrêt précoce sur validation", 24, ACCENT).to_edge(DOWN, buff=0.4)
        with self.dire("On choisit donc un petit taux d'apprentissage, et l'on arrête l'ajout d'arbres quand l'erreur de validation cesse de baisser."):
            self.play(FadeIn(conseil), run_time=0.8)

        self.conclure(
            ["Des petits arbres, l'un après l'autre.",
             "Chaque arbre apprend les résidus.",
             "Réduit surtout le biais.",
             "Taux d'apprentissage et arrêt précoce."],
            "À retenir : corriger pas à pas, et savoir s'arrêter. Place au cours ! Bonne découverte.",
        )
