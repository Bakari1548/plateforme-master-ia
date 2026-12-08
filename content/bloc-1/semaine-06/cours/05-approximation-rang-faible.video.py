"""Vidéo d'introduction : approximation de rang faible (bloc 1, semaine 6, cours 5)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


def paysage(n=120):
    """La même image synthétique que dans le cours (ciel, soleil, collines)."""
    y, x = np.mgrid[0:n, 0:n] / n
    img = 0.25 + 0.5 * y
    img[(x - 0.7) ** 2 + (y - 0.28) ** 2 < 0.012] = 0.95
    colline = y > 0.62 + 0.08 * np.sin(6 * x)
    img[colline] = 0.15 + 0.1 * x[colline]
    return img


def image(tableau, hauteur=3.2):
    pixels = (np.clip(tableau, 0, 1) * 255).astype(np.uint8)
    rendu = ImageMobject(pixels).set_height(hauteur)
    rendu.set_resampling_algorithm(RESAMPLING_ALGORITHMS["nearest"])
    return rendu


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 6 · Cours 5", "Approximation de rang faible",
            "Ce dernier cours conclut le bloc d'algèbre linéaire avec deux applications majeures : la compression, et la réduction de dimension.",
        )

        # 1. Garder les premières couches
        idee = VGroup(
            MathTex(r"A = ", r"\sigma_1\vec u_1\vec v_1^T", r"+ \cdots +", r"\sigma_k\vec u_k\vec v_k^T", r"+ \cdots", color=ENCRE, font_size=48),
            texte("on garde les k premières couches, on jette les autres", 28, ACCENT),
            texte("la meilleure approximation possible (Eckart-Young)", 26, DISCRET),
        ).arrange(DOWN, buff=0.5)
        idee[0][1:4].set_color(VERT)
        with self.dire("La SVD écrit une matrice comme une somme de couches, de la plus importante à la moins importante. L'idée : on garde les premières, et on jette les autres."):
            self.play(Write(idee[0]), run_time=2)
            self.play(FadeIn(idee[1]), run_time=1)
        with self.dire("Un théorème garantit que c'est la meilleure approximation possible."):
            self.play(FadeIn(idee[2]), run_time=1)
        self.nettoyer()

        # 2. Compresser une image
        img = paysage()
        U, s, Vt = np.linalg.svd(img)
        cadres = Group()
        for k, nom in [(None, "originale\n14 400 nombres"), (1, "rang 1\n241 nombres"), (5, "rang 5\n1 205 nombres"), (20, "rang 20\n4 820 nombres")]:
            rendu = img if k is None else U[:, :k] @ np.diag(s[:k]) @ Vt[:k]
            cadres.add(Group(image(rendu), texte(nom, 22, ENCRE if k is None else ACCENT)).arrange(DOWN, buff=0.25))
        cadres.arrange(RIGHT, buff=0.35).shift(UP * 0.2)
        with self.dire("Appliquons-le à une image : une matrice de cent vingt sur cent vingt pixels."):
            self.play(FadeIn(cadres[0]), run_time=1)
        with self.dire("Avec une seule couche, on ne voit qu'un dégradé de lumière."):
            self.play(FadeIn(cadres[1]), run_time=1)
        with self.dire("Avec cinq couches, le soleil et les collines apparaissent, pour moins d'un dixième de la place."):
            self.play(FadeIn(cadres[2]), run_time=1)
        with self.dire("Avec vingt couches, l'image est presque parfaite, pour un tiers de la place."):
            self.play(FadeIn(cadres[3]), run_time=1)
        self.nettoyer()

        # 3. L'ACP : réduire la dimension
        fond, plan = plans(0.8)
        rng = np.random.default_rng(6)
        d = np.array([0.693, 0.721])
        n = np.array([-0.721, 0.693])
        coords = [(t, rng.normal(0, 0.35)) for t in rng.normal(0, 2.2, 40)]
        points = VGroup(*[Dot(point(*(t * d + e * n), 0.8), radius=0.06, color=ORANGE) for t, e in coords])
        droite = Line(point(*(-6 * d), 0.8), point(*(6 * d), 0.8), color=VERT, stroke_width=4)
        etapes = encadre(VGroup(texte("ACP", 30, ACCENT), texte("1. centrer les données", 24), texte("2. SVD", 24),
                                texte("3. projeter sur les premières composantes", 24)).arrange(DOWN, aligned_edge=LEFT, buff=0.15)).to_corner(UL, buff=0.4)
        with self.dire(
            "La même idée, appliquée à un tableau de données, s'appelle l'analyse en composantes principales. On centre les données, on calcule la SVD…"
        ):
            self.play(FadeIn(fond), Create(plan), FadeIn(etapes), LaggedStart(*[FadeIn(p) for p in points], lag_ratio=0.02), run_time=2.5)
            self.play(Create(droite), run_time=1)
        projetes = VGroup(*[Dot(point(*(t * d), 0.8), radius=0.06, color=VERT) for t, _ in coords])
        part = encadre(texte("une seule direction : 98 % de l'information", 26, VERT)).to_corner(DR, buff=0.4)
        with self.dire("et l'on projette sur la première composante : deux variables deviennent une seule, en gardant presque toute l'information."):
            self.play(*[Transform(p, q) for p, q in zip(points, projetes)], run_time=2)
            self.play(FadeIn(part), run_time=1)

        self.conclure(
            ["Rang k : garder les k premières couches de la SVD.",
             "Erreur : seulement les valeurs singulières jetées.",
             "ACP : centrer, SVD, projeter.",
             "Garder 90 à 95 % de la variance, ou 2 pour dessiner."],
            "À retenir : les premières valeurs singulières contiennent l'essentiel, et l'ACP s'en sert pour réduire la dimension. "
            "C'est la fin du bloc d'algèbre linéaire, bravo ! Place au cours.",
        )
