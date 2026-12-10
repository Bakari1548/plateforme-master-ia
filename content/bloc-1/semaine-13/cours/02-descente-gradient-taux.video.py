"""Vidéo d'introduction : descente de gradient et taux d'apprentissage (bloc 1, semaine 13, cours 2)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 13 · Cours 2", "Descente de gradient\net taux d'apprentissage",
            "L'algorithme qui entraîne presque tous les modèles a un réglage décisif : la longueur de ses pas. C'est le taux d'apprentissage.",
        )

        # 1. La règle
        regle = MathTex(r"w_{t+1} = w_t - \eta\,\nabla f(w_t)", color=ENCRE, font_size=56).shift(UP * 1)
        eta = texte("η : le taux d'apprentissage", 28, ACCENT).shift(DOWN * 0.6)
        with self.dire("La règle est simple : un petit pas dans la direction opposée au gradient. La longueur de ce pas est réglée par le taux d'apprentissage, êta."):
            self.play(Write(regle), run_time=1.5)
            self.play(FadeIn(eta), run_time=0.8)
        self.nettoyer()

        # 2. Trois taux sur la même parabole
        cas = [(0.01, -5.0, DISCRET, "η = 0,01 : trop petit"), (0.1, 5.0, ACCENT, "η = 0,1 : bien"), (1.1, 2.0, ROUGE, "η = 1,1 : trop grand")]
        panneaux = VGroup()
        for i, (e, depart, couleur, nom) in enumerate(cas):
            rep = axes((-7, 7, 7), (0, 50, 25), 3.6, 3.0)
            rep.y_axis.set_opacity(0)
            par = rep.plot(lambda w: w**2, x_range=[-7, 7], color=DISCRET, stroke_width=2)
            ws = [depart]
            for _ in range(12 if e < 1 else 5):
                ws.append(ws[-1] * (1 - 2 * e))
            pts = VGroup(*[Dot(rep.c2p(w, w**2), radius=0.06, color=couleur) for w in ws])
            traits = VGroup(*[Line(pts[k].get_center(), pts[k + 1].get_center(), color=couleur, stroke_width=2) for k in range(len(ws) - 1)])
            titre_p = texte(nom, 22, couleur).next_to(rep, DOWN, buff=0.25)
            panneaux.add(VGroup(rep, par, traits, pts, titre_p))
        panneaux.arrange(RIGHT, buff=0.5).shift(DOWN * 0.2)
        with self.dire("Comparons trois taux sur la même parabole. Trop petit, on avance à peine. Bien choisi, on descend régulièrement vers le minimum."):
            for p in panneaux[:2]:
                self.play(FadeIn(p[0]), FadeIn(p[1]), FadeIn(p[4]), run_time=0.5)
                self.play(LaggedStart(*[FadeIn(d) for d in p[3]], lag_ratio=0.15), Create(p[2]), run_time=1.6)
        with self.dire("Trop grand, on saute par-dessus le minimum, de plus en plus loin : la perte explose."):
            p = panneaux[2]
            self.play(FadeIn(p[0]), FadeIn(p[1]), FadeIn(p[4]), run_time=0.5)
            self.play(LaggedStart(*[FadeIn(d) for d in p[3]], lag_ratio=0.3), Create(p[2]), run_time=2)
        borne = encadre(MathTex(r"\eta < \frac{2}{L} \quad (L : \text{courbure maximale})", color=ENCRE, font_size=40)).to_edge(UP, buff=0.4)
        with self.dire("La règle générale : le pas doit rester sous deux divisé par la courbure maximale de la fonction."):
            self.play(FadeIn(borne), run_time=1)
        self.nettoyer()

        # 3. La vallée allongée
        ellipses = VGroup(*[Ellipse(width=2 * r * 3.2, height=2 * r * 3.2 / 3.16, color=DISCRET, stroke_width=1.5) for r in (0.3, 0.6, 0.9, 1.25)]).shift(DOWN * 0.3)
        pts = [np.array([3.3, 0.55, 0])]
        for _ in range(14):
            x, y, _ = pts[-1]
            pts.append(np.array([x * 0.82, -y * 0.8, 0]))
        zig = VMobject(color=ORANGE, stroke_width=3).set_points_as_corners([p + DOWN * 0.3 for p in pts])
        nom = texte("vallée allongée : la descente zigzague", 26, ORANGE).to_edge(UP, buff=0.5)
        with self.dire("Dans une vallée allongée, le pas est limité par la direction la plus pentue. Alors on rebondit d'un bord à l'autre, et on avance lentement dans la direction plate."):
            self.play(Create(ellipses), FadeIn(nom), run_time=1)
            self.play(Create(zig), run_time=2.5)
        self.nettoyer()

        # 4. Standardiser
        lignes = VGroup(
            VGroup(texte("surface brute (20 à 200 m²)", 26, ROUGE), texte("10 000 étapes : toujours loin", 26, ROUGE)).arrange(DOWN, buff=0.2),
            VGroup(texte("surface standardisée", 26, VERT), texte("23 étapes : solution exacte", 26, VERT)).arrange(DOWN, buff=0.2),
        ).arrange(DOWN, buff=0.8).shift(UP * 0.3)
        conseil = encadre(texte("standardiser les variables avant d'entraîner", 28, ACCENT)).shift(DOWN * 2.2)
        with self.dire("C'est exactement ce qui arrive quand les variables ont des échelles très différentes. Pour prédire un prix à partir d'une surface brute, dix mille étapes ne suffisent pas. Avec la surface standardisée, vingt-trois étapes suffisent."):
            self.play(FadeIn(lignes[0]), run_time=1)
            self.play(FadeIn(lignes[1]), run_time=1)
            self.play(FadeIn(conseil), run_time=0.8)

        self.conclure(
            ["w ← w − η ∇f(w).",
             "Trop petit : lent ; trop grand : divergence.",
             "Vallée allongée : zigzag.",
             "Standardiser accélère énormément."],
            "À retenir : quand un entraînement échoue, regardez d'abord le taux d'apprentissage et l'échelle des variables. Place au cours ! Bonne découverte.",
        )
