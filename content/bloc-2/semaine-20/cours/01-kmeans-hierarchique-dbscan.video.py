"""Vidéo d'introduction : K-means, clustering hiérarchique et DBSCAN (bloc 2, semaine 20, cours 1)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def ouvrir(self, surtitre: str, intitule: str, phrase: str):
        """Titre trop long pour la largeur de l'écran : on le réduit au lieu de le couper."""
        with self.dire(phrase):
            haut = texte(surtitre, 24, DISCRET)
            grand = texte(intitule, 50)
            if grand.width > 12.4:
                grand.scale_to_fit_width(12.4)
            trait = Line(LEFT * 2.5, RIGHT * 2.5, color=ACCENT, stroke_width=4)
            ecran = VGroup(haut, grand, trait).arrange(DOWN, buff=0.35)
            self.play(FadeIn(haut, shift=UP * 0.2), Write(grand), run_time=1.6)
            self.play(FadeIn(trait), run_time=0.5)
        self.play(FadeOut(ecran), run_time=0.6)

    def construct(self):
        self.ouvrir(
            "Bloc 2 · Semaine 20 · Cours 1", "K-means, clustering hiérarchique et DBSCAN",
            "Des données sans étiquettes : peut-on y trouver des groupes ?",
        )

        # 1. L'algorithme des K-means, pas à pas
        rng = np.random.default_rng(4)
        vrais = np.array([[-2.6, 0.9], [2.4, 1.2], [0.0, -1.6]])
        pts = np.vstack([c + 0.55 * rng.normal(size=(18, 2)) for c in vrais])
        couleurs = [ACCENT, ORANGE, VERT]
        cadre = Rectangle(width=7.4, height=4.8, stroke_color=DISCRET, stroke_width=1).shift(UP * 0.1)
        def pos(p):
            return 0.85 * np.array([p[0], p[1], 0]) + UP * 0.1
        nuage = VGroup(*[Dot(pos(p), radius=0.07, color=DISCRET) for p in pts])
        centres = np.array([[-1.0, -1.8], [-0.4, -1.4], [0.3, -2.0]])
        croix = VGroup(*[Cross(scale_factor=0.16, stroke_color=c, stroke_width=6).move_to(pos(m)) for m, c in zip(centres, couleurs)])
        etape = texte("départ : trois centres au hasard", 26, ENCRE).to_edge(UP, buff=0.4)
        with self.dire("Les K-means fixent un nombre de groupes, ici trois, et placent trois centres au hasard."):
            self.play(FadeIn(cadre), FadeIn(nuage, lag_ratio=0.02), run_time=1.2)
            self.play(FadeIn(croix), FadeIn(etape), run_time=0.8)
        for it in range(3):
            lab = np.argmin(((pts[:, None, :] - centres[None]) ** 2).sum(-1), axis=1)
            nouveau = texte(f"itération {it + 1} : affecter, puis recalculer les centres", 26, ENCRE).to_edge(UP, buff=0.4)
            centres = np.array([pts[lab == k].mean(0) for k in range(3)])
            phrase = (
                "Chaque point rejoint le centre le plus proche, puis chaque centre devient la moyenne de ses points."
                if it == 0 else ("On recommence." if it == 1 else "Les groupes ne bougent plus : l'algorithme s'arrête.")
            )
            with self.dire(phrase):
                self.play(Transform(etape, nouveau),
                          *[nuage[i].animate.set_color(couleurs[lab[i]]) for i in range(len(pts))], run_time=1.0)
                self.play(*[croix[k].animate.move_to(pos(centres[k])) for k in range(3)], run_time=1.0)
        cible = MathTex(r"J = \sum_k \sum_{i \in C_k} \lVert \vec x_i - \vec\mu_k \rVert^2", color=ENCRE, font_size=36).to_edge(DOWN, buff=0.25)
        with self.dire("Chaque étape fait baisser l'inertie intra-groupe. Mais le résultat dépend du départ : on relance plusieurs fois."):
            self.play(Write(cible), run_time=1.2)
        self.nettoyer()

        # 2. Choisir K
        lignes = tableau([["K", "inertie", "silhouette"], ["2", "1 659", "0,268"], ["3", "1 278", "0,285"],
                          ["4", "1 181", "0,246"], ["5", "1 110", "0,203"]], taille=24, largeur=2.4, hauteur=0.6).shift(UP * 0.6)
        note = texte("vins standardisés : la silhouette désigne 3 groupes, les 3 cépages", 24, ACCENT).to_edge(DOWN, buff=0.8)
        with self.dire("Pour choisir le nombre de groupes, on regarde où l'inertie cesse de baisser vite, et où la silhouette est la plus haute. Sur les vins, les deux désignent trois groupes : les trois cépages, retrouvés sans étiquettes."):
            self.play(FadeIn(lignes), run_time=1)
            self.play(FadeIn(note), run_time=0.8)
        self.nettoyer()

        # 3. Hiérarchique et DBSCAN
        methodes = VGroup(
            carte(VGroup(texte("hiérarchique", 26, ACCENT), texte("fusions successives", 20, DISCRET), texte("lues sur un dendrogramme", 20, DISCRET)).arrange(DOWN, buff=0.12), ACCENT),
            carte(VGroup(texte("DBSCAN", 26, VERT), texte("groupes = régions denses", 20, DISCRET), texte("+ points de bruit", 20, DISCRET)).arrange(DOWN, buff=0.12), VERT),
        ).arrange(RIGHT, buff=0.8).shift(UP * 1.2)
        lunes = tableau([["deux lunes", "Rand ajusté"], ["K-means", "0,23"], ["Ward", "0,30"], ["DBSCAN (ε = 0,2)", "1,00"]],
                        taille=24, largeur=3.4, hauteur=0.6).shift(DOWN * 1.6)
        with self.dire("Le clustering hiérarchique fusionne pas à pas les groupes les plus proches. DBSCAN, lui, définit un groupe comme une région dense, et classe les points isolés comme du bruit."):
            self.play(FadeIn(methodes, lag_ratio=0.3), run_time=1.2)
        with self.dire("Sur deux croissants imbriqués, les K-means coupent tout droit. DBSCAN suit la forme et les sépare parfaitement."):
            self.play(FadeIn(lunes), run_time=1)

        self.conclure(
            ["Standardiser, puis regrouper sans étiquettes.",
             "K-means : affecter, recalculer, relancer.",
             "Choisir K : coude et silhouette.",
             "DBSCAN : densité, formes libres, bruit."],
            "À retenir : chaque méthode a sa notion de groupe. Place au cours ! Bonne découverte.",
        )
