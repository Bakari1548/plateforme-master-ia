"""Vidéo d'introduction : t-SNE et UMAP (bloc 2, semaine 20, cours 4)."""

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
            "Bloc 2 · Semaine 20 · Cours 4", "t-SNE et UMAP",
            "Comment dessiner en deux dimensions des données qui en ont soixante-quatre ?",
        )

        # 1. Préserver les voisinages
        idee = VGroup(
            texte("ACP : préserver les grandes distances", 28, DISCRET),
            texte("t-SNE, UMAP : préserver les voisins proches", 28, ACCENT),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.35).shift(UP * 1.6)
        rng = np.random.default_rng(2)
        centre = Dot(ORIGIN, radius=0.1, color=ORANGE)
        voisins = VGroup(*[Dot(0.7 * rng.normal(size=3) * np.array([1, 1, 0]), radius=0.07, color=ORANGE) for _ in range(6)])
        loin = VGroup(*[Dot(np.array([x, y, 0]), radius=0.07, color=DISCRET) for x, y in [(-3, -0.8), (3.2, 0.4), (2.6, -1.4), (-2.4, 1.0)]])
        cercle = Circle(radius=1.4, color=ORANGE, stroke_width=2)
        groupe = VGroup(cercle, centre, voisins, loin).shift(DOWN * 1.3)
        with self.dire("L'ACP préserve les grandes distances. t-SNE et UMAP font un autre choix : chaque point doit garder ses voisins proches. Les distances entre points éloignés, elles, sont sacrifiées."):
            self.play(FadeIn(idee, lag_ratio=0.4), run_time=1.2)
            self.play(FadeIn(groupe), run_time=1)
        self.nettoyer()

        # 2. Gaussienne contre Student
        ax = Axes(x_range=[0, 4, 1], y_range=[0, 1.05, 0.5], x_length=7, y_length=3.6, tips=False,
                  axis_config={"color": DISCRET}).shift(DOWN * 0.5 + LEFT * 2.2)
        g = ax.plot(lambda d: np.exp(-d * d), x_range=[0, 4, 0.02], color=DISCRET, stroke_width=4)
        t = ax.plot(lambda d: 1 / (1 + d * d), x_range=[0, 4, 0.02], color=ACCENT, stroke_width=4)
        noms = VGroup(texte("gaussienne (données)", 22, DISCRET), texte("Student (carte) : queues lourdes", 22, ACCENT)).arrange(DOWN, aligned_edge=LEFT, buff=0.15).next_to(ax, UP, buff=0.2)
        cout = MathTex(r"C = \sum_{i \neq j} p_{ij} \log \frac{p_{ij}}{q_{ij}}", color=ENCRE, font_size=38).next_to(ax, RIGHT, buff=0.6).shift(UP * 0.6)
        with self.dire("t-SNE mesure les similarités avec une gaussienne dans les données, dont la largeur est fixée par la perplexité, et avec une loi de Student dans la carte. Ses queues lourdes laissent de la place aux points modérément éloignés."):
            self.play(Create(ax), run_time=0.8)
            self.play(Create(g), Create(t), FadeIn(noms), run_time=1.6)
        with self.dire("Puis il déplace les points de la carte pour rapprocher les deux, en minimisant une divergence de Kullback-Leibler. UMAP part, lui, du graphe des plus proches voisins, et va plus vite."):
            self.play(Write(cout), run_time=1.2)
        self.nettoyer()

        # 3. Résultats et pièges
        lignes = tableau([["chiffres, carte 2D", "fiabilité", "5 voisins"], ["ACP", "0,830", "0,603"],
                          ["t-SNE", "0,993", "0,976"], ["UMAP", "0,989", "0,977"]], taille=24, largeur=3.3, hauteur=0.6).shift(UP * 1.3)
        pieges = VGroup(
            texte("la taille des groupes ne veut rien dire", 24, ROUGE),
            texte("les distances entre groupes non plus", 24, ROUGE),
            texte("une carte illustre des groupes, elle ne les prouve pas", 24, ROUGE),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.22).shift(DOWN * 1.6)
        with self.dire("Sur les chiffres, t-SNE et UMAP gardent presque tous les voisinages en deux dimensions. L'ACP en est loin."):
            self.play(FadeIn(lignes), run_time=1.2)
        with self.dire("Mais attention à la lecture : la taille d'un groupe et les distances entre groupes ne sont pas fiables. Et une carte peut montrer des îlots dans du simple bruit."):
            self.play(FadeIn(pieges, lag_ratio=0.3), run_time=1.4)

        self.conclure(
            ["Préserver les voisinages, pas les distances.",
             "t-SNE : perplexité, Student, divergence KL.",
             "UMAP : graphe de voisins, plus rapide.",
             "Tailles et distances entre groupes : pièges."],
            "À retenir : de belles cartes, à lire avec prudence. Place au cours ! Bonne découverte.",
        )
