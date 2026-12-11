"""Vidéo d'introduction : généralisation, sur- et sous-apprentissage (bloc 2, semaine 15, cours 2)."""

import sys
from pathlib import Path

import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 2 · Semaine 15 · Cours 2", "Généralisation,\nsur- et sous-apprentissage",
            "Un modèle qui réussit parfaitement sur ses exemples a-t-il vraiment appris ? C'est la question de la généralisation.",
        )

        # 1. L'élève qui apprend par cœur
        eleves = VGroup(
            VGroup(texte("examen blanc", 24, DISCRET), texte("20 / 20", 40, VERT)).arrange(DOWN, buff=0.15),
            VGroup(texte("vrai examen", 24, DISCRET), texte("8 / 20", 40, ROUGE)).arrange(DOWN, buff=0.15),
        ).arrange(RIGHT, buff=2.5).shift(UP * 1)
        lecon = texte("il a appris les réponses, pas la méthode", 28, ENCRE).shift(DOWN * 1)
        regle = encadre(texte("on évalue toujours sur des données jamais vues", 28, ACCENT)).shift(DOWN * 2.3)
        with self.dire("Pensez à un élève qui apprend par cœur les réponses d'un examen blanc. Il a vingt sur vingt, puis échoue au vrai examen."):
            self.play(FadeIn(eleves[0]), run_time=0.8)
            self.play(FadeIn(eleves[1]), run_time=0.8)
            self.play(FadeIn(lecon), run_time=0.8)
        with self.dire("Un modèle peut faire la même chose. On l'évalue donc toujours sur des données qu'il n'a jamais vues : c'est l'erreur de test."):
            self.play(FadeIn(regle), run_time=1)
        self.nettoyer()

        # 2. Trois polynômes
        rng = np.random.default_rng(0)
        x = rng.uniform(0, 1, 15)
        y = np.sin(2 * np.pi * x) + rng.normal(0, 0.3, 15)
        cas = [(1, "degré 1 : trop simple", ORANGE), (3, "degré 3 : juste", VERT), (9, "degré 9 : apprend le bruit", ROUGE)]
        panneaux = VGroup()
        for degre, nom, couleur in cas:
            rep = axes((0, 1, 0.5), (-2, 2, 1), 3.6, 3.0)
            m = make_pipeline(PolynomialFeatures(degre), LinearRegression()).fit(x.reshape(-1, 1), y)
            vraie = DashedVMobject(rep.plot(lambda t: np.sin(2 * np.pi * t), x_range=[0, 1], color=DISCRET), num_dashes=30)
            courbe = rep.plot(lambda t: float(np.clip(m.predict([[t]])[0], -2, 2)), x_range=[0.0, 0.94], color=couleur, stroke_width=4)
            pts = VGroup(*[Dot(rep.c2p(a, b), radius=0.05, color=ACCENT) for a, b in zip(x, y)])
            panneaux.add(VGroup(rep, vraie, pts, courbe, texte(nom, 20, couleur).next_to(rep, DOWN, buff=0.2)))
        panneaux.arrange(RIGHT, buff=0.45).shift(UP * 0.3)
        with self.dire("Quinze points mesurés sur une courbe inconnue, avec du bruit. Une droite est trop simple : elle ignore la forme des données. C'est le sous-apprentissage."):
            p = panneaux[0]
            self.play(Create(p[0]), Create(p[1]), FadeIn(p[2]), run_time=1)
            self.play(Create(p[3]), FadeIn(p[4]), run_time=1)
        with self.dire("Un polynôme de degré trois suit bien la vraie courbe."):
            p = panneaux[1]
            self.play(Create(p[0]), Create(p[1]), FadeIn(p[2]), Create(p[3]), FadeIn(p[4]), run_time=1.5)
        with self.dire("Un polynôme de degré neuf passe près de chaque point, mais ondule entre eux : il a appris le bruit. C'est le surapprentissage."):
            p = panneaux[2]
            self.play(Create(p[0]), Create(p[1]), FadeIn(p[2]), Create(p[3]), FadeIn(p[4]), run_time=1.5)
        self.nettoyer()

        # 3. Les deux courbes d'erreur
        rep = axes((0, 12, 2), (0, 1.2, 0.4), 8, 4).shift(DOWN * 0.3)
        xt = rng.uniform(0, 1, 1000)
        yt = np.sin(2 * np.pi * xt) + rng.normal(0, 0.3, 1000)
        e_tr, e_te = [], []
        for d in range(13):
            m = make_pipeline(PolynomialFeatures(d), LinearRegression()).fit(x.reshape(-1, 1), y)
            e_tr.append(np.sqrt(np.mean((m.predict(x.reshape(-1, 1)) - y) ** 2)))
            e_te.append(min(np.sqrt(np.mean((m.predict(xt.reshape(-1, 1)) - yt) ** 2)), 1.2))
        c_tr = VMobject(color=ACCENT, stroke_width=4).set_points_as_corners([rep.c2p(d, e) for d, e in enumerate(e_tr)])
        c_te = VMobject(color=ROUGE, stroke_width=4).set_points_as_corners([rep.c2p(d, e) for d, e in enumerate(e_te)])
        noms = VGroup(texte("erreur d'entraînement", 22, ACCENT), texte("erreur de test", 22, ROUGE)).arrange(DOWN, aligned_edge=LEFT).to_corner(UL, buff=0.6)
        nom_x = texte("complexité (degré)", 22, DISCRET).next_to(rep, DOWN, buff=0.2)
        with self.dire("Quand la complexité augmente, l'erreur d'entraînement baisse toujours. L'erreur de test, la seule qui compte, baisse puis remonte."):
            self.play(Create(rep), FadeIn(nom_x), run_time=0.8)
            self.play(Create(c_tr), FadeIn(noms[0]), run_time=1.5)
            self.play(Create(c_te), FadeIn(noms[1]), run_time=1.5)
        meilleur = Dot(rep.c2p(3, e_te[3]), color=VERT, radius=0.12)
        with self.dire("Le meilleur modèle est entre les deux, là où l'erreur de test est la plus basse."):
            self.play(FadeIn(meilleur), Indicate(meilleur, color=VERT), run_time=1.2)

        self.conclure(
            ["Seule l'erreur de test compte.",
             "Sous-apprentissage : erreurs toutes deux élevées.",
             "Surapprentissage : grand écart entraînement / test.",
             "Plus de données réduit le surapprentissage."],
            "À retenir : un bon modèle généralise, il n'apprend pas par cœur. Place au cours ! Bonne découverte.",
        )
