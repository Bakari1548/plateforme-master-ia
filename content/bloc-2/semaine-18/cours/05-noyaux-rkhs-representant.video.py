"""Vidéo d'introduction : noyaux, RKHS et théorème du représentant (bloc 2, semaine 18, cours 5)."""

import sys
from pathlib import Path

import numpy as np
from sklearn.kernel_ridge import KernelRidge
from sklearn.model_selection import train_test_split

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
            "Bloc 2 · Semaine 18 · Cours 5", "Noyaux, RKHS et théorème du représentant",
            "Quelles fonctions sont de vrais noyaux, et pourquoi un problème en dimension infinie a-t-il une solution simple ?",
        )

        # 1. Qu'est-ce qu'un noyau ?
        definition = VGroup(
            texte("K est un noyau si toutes ses matrices de Gram", 26, ENCRE),
            texte("sont semi-définies positives", 26, ENCRE),
        ).arrange(DOWN, buff=0.15).to_edge(UP, buff=0.7)
        equivalence = MathTex(r"\Longleftrightarrow \quad K(\vec x, \vec z) = \varphi(\vec x) \cdot \varphi(\vec z)", color=ACCENT, font_size=42).next_to(definition, DOWN, buff=0.5)
        exemples = VGroup(
            texte("gaussien, polynomial, linéaire : oui", 24, VERT),
            texte("sommes, produits, exponentielles de noyaux : oui", 24, VERT),
            texte("−(x − z)², tanh : non (valeurs propres négatives)", 24, ROUGE),
        ).arrange(DOWN, buff=0.3).shift(DOWN * 1.4)
        with self.dire("Un noyau est une fonction symétrique dont toutes les matrices de Gram sont semi-définies positives. C'est exactement un produit scalaire après un plongement."):
            self.play(FadeIn(definition), run_time=0.8)
            self.play(Write(equivalence), run_time=1.2)
        with self.dire("On peut combiner des noyaux pour en fabriquer d'autres. Mais certaines fonctions séduisantes n'en sont pas : leurs matrices ont des valeurs propres négatives."):
            self.play(FadeIn(exemples, lag_ratio=0.3), run_time=1.5)
        self.nettoyer()

        # 2. Le RKHS et le représentant
        rkhs = VGroup(
            MathTex(r"f(\cdot) = \sum_i \alpha_i K(\vec x_i, \cdot)", color=ENCRE, font_size=42),
            MathTex(r"f(\vec x) = \langle f, K(\vec x, \cdot) \rangle", color=ACCENT, font_size=42),
            MathTex(r"\|f\|^2 = \vec\alpha^{\,T} \mathbf{K}\, \vec\alpha", color=ENCRE, font_size=42),
        ).arrange(DOWN, buff=0.4).shift(UP * 1)
        noms = VGroup(texte("des sommes de bosses", 22, DISCRET), texte("propriété reproduisante", 22, ACCENT), texte("la norme mesure la complexité", 22, DISCRET))
        for n, r in zip(noms, rkhs):
            n.next_to(r, RIGHT, buff=0.5)
        VGroup(rkhs, noms).move_to(UP * 1)
        representant = carte(texte("théorème du représentant : f* = Σᵢ αᵢ K(xᵢ, ·), sur les seuls exemples", 24, VERT), VERT).shift(DOWN * 2)
        with self.dire("À un noyau, on associe un espace de fonctions : des sommes de bosses centrées sur des points. Évaluer une fonction revient à faire un produit scalaire, et sa norme mesure sa complexité."):
            self.play(LaggedStart(*[FadeIn(VGroup(r, n)) for r, n in zip(rkhs, noms)], lag_ratio=0.4), run_time=2.2)
        with self.dire("Le théorème du représentant dit que la solution d'un problème régularisé n'utilise que les bosses centrées sur les exemples d'entraînement : la dimension infinie disparaît."):
            self.play(FadeIn(representant), run_time=0.8)
        self.nettoyer()

        # 3. La régression ridge à noyau
        rng = np.random.default_rng(0)
        x = np.sort(rng.uniform(0, 6, 300))
        y = np.sin(x) + 0.3 * rng.normal(size=300)
        X_tr, _, y_tr, _ = train_test_split(x.reshape(-1, 1), y, test_size=0.3, random_state=0)
        m = KernelRidge(kernel="rbf", gamma=1, alpha=0.1).fit(X_tr, y_tr)
        rep = axes((0, 6, 1), (-2, 2, 1), 7.5, 3.6).shift(DOWN * 0.8)
        points = VGroup(*[Dot(rep.c2p(a, b), radius=0.03, color=DISCRET) for a, b in zip(X_tr[:, 0], y_tr)])
        grille = np.linspace(0, 6, 200)
        courbe = VMobject(color=ACCENT, stroke_width=4).set_points_as_corners([rep.c2p(a, b) for a, b in zip(grille, m.predict(grille.reshape(-1, 1)))])
        formule = MathTex(r"\vec\alpha = (\mathbf{K} + \lambda I)^{-1} \vec y", color=ENCRE, font_size=44).to_edge(UP, buff=0.6)
        score = texte("RMSE de test : 0,323, proche du bruit 0,3", 24, VERT).next_to(formule, DOWN, buff=0.25)
        with self.dire("Avec une perte quadratique, la solution est explicite : c'est la régression ridge à noyau. Sur des données bruitées autour d'une sinusoïde, elle retrouve la courbe presque parfaitement."):
            self.play(Write(formule), Create(rep), FadeIn(points), run_time=1.4)
            self.play(Create(courbe), FadeIn(score), run_time=1.6)

        self.conclure(
            ["Noyau : Gram semi-définie positive.",
             "RKHS : sommes de bosses, norme = complexité.",
             "Représentant : f* = Σ αᵢ K(xᵢ, ·).",
             "Ridge à noyau : α = (K + λI)⁻¹ y."],
            "À retenir : la dimension infinie se ramène à n inconnues. Place au cours ! Bonne découverte.",
        )
