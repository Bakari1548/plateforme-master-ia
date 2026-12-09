"""Vidéo d'introduction : gradients de fonctions vectorielles (bloc 1, semaine 8, cours 3)."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


def bloc(lignes, colonnes, couleur, nom, cote=0.45):
    """Une matrice dessinée comme une grille de cases."""
    cases = VGroup(*[Square(cote, color=couleur, fill_color=couleur, fill_opacity=0.25, stroke_width=2)
                     for _ in range(lignes * colonnes)]).arrange_in_grid(lignes, colonnes, buff=0)
    etiquette = MathTex(nom, color=couleur, font_size=38).next_to(cases, UP, buff=0.2)
    taille = texte(f"{lignes} × {colonnes}", 22, DISCRET).next_to(cases, DOWN, buff=0.15)
    return VGroup(cases, etiquette, taille)


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 8 · Cours 3", "Gradients de fonctions\nvectorielles",
            "Un réseau a des matrices de poids immenses. Ce cours montre comment calculer tous les gradients d'un coup, avec des vecteurs et des matrices.",
        )

        # 1. Le gradient a la forme de la variable
        W = bloc(3, 4, ACCENT, "W", cote=0.6)
        G = bloc(3, 4, ORANGE, r"\frac{\partial L}{\partial W}", cote=0.6)
        paire = VGroup(W, G).arrange(RIGHT, buff=3.4).shift(UP * 0.6)
        egal = VGroup(texte("même forme", 26, ENCRE), DoubleArrow(LEFT * 1.1, RIGHT * 1.1, color=DISCRET, buff=0)).arrange(DOWN, buff=0.2)
        egal.move_to([paire.get_center()[0], W[0].get_center()[1], 0])
        pas = MathTex(r"W \leftarrow W - \eta\,\frac{\partial L}{\partial W}", color=ENCRE, font_size=44).to_edge(DOWN, buff=0.8)
        with self.dire("Première règle : le gradient a toujours la forme de la variable. Par rapport à une matrice de trois lignes et quatre colonnes, c'est une matrice de trois lignes et quatre colonnes."):
            self.play(FadeIn(W), run_time=1)
            self.play(FadeIn(G), FadeIn(egal), run_time=1.2)
        with self.dire("C'est logique : à chaque pas de descente, on soustrait l'un de l'autre. Et c'est un excellent moyen de vérifier une formule."):
            self.play(Write(pas), run_time=1.5)
        self.nettoyer()

        # 2. Les formules de base
        entete = VGroup(texte("une variable", 26, DISCRET), texte("des vecteurs", 26, DISCRET)).arrange(RIGHT, buff=3.2).shift(UP * 2.4)
        lignes = [
            (r"(a x)' = a", r"\nabla(\vec a^T \vec x) = \vec a"),
            (r"(x^2)' = 2x", r"\nabla \|\vec x\|^2 = 2\vec x"),
            (r"(a x^2)' = 2ax", r"\nabla(\vec x^T A \vec x) = 2A\vec x"),
        ]
        tableau_f = VGroup()
        for k, (g, d) in enumerate(lignes):
            gauche = MathTex(g, color=DISCRET, font_size=40).move_to([entete[0].get_x(), 1.3 - 1.15 * k, 0])
            droite = MathTex(d, color=ACCENT, font_size=40).move_to([entete[1].get_x(), 1.3 - 1.15 * k, 0])
            tableau_f.add(VGroup(gauche, fleche(gauche.get_right() + RIGHT * 0.2, droite.get_left() + LEFT * 0.2, DISCRET), droite))
        note = texte("pour A symétrique", 22, DISCRET).next_to(tableau_f[2][2], DOWN, buff=0.2)
        with self.dire("Ensuite, quelques formules de base. Elles ressemblent beaucoup à celles que vous connaissez pour une seule variable."):
            self.play(FadeIn(entete), run_time=0.8)
            self.play(LaggedStart(*[FadeIn(l) for l in tableau_f], lag_ratio=0.5), FadeIn(note), run_time=3)
        self.nettoyer()

        # 3. La passe arrière à travers W : la transposée
        x = bloc(4, 1, VERT, r"\vec x")
        Wm = bloc(3, 4, ACCENT, "W")
        u = bloc(3, 1, ORANGE, r"\vec u")
        haut = VGroup(x, Wm, u).arrange(RIGHT, buff=1.2).shift(UP * 1.9)
        f1 = fleche(x.get_right(), Wm.get_left(), DISCRET)
        f2 = fleche(Wm.get_right(), u.get_left(), DISCRET)
        avant = texte("passe avant : on multiplie par W", 26, ENCRE).next_to(haut, DOWN, buff=0.25)
        with self.dire("Voici la règle clé de la rétropropagation. Dans la passe avant, une couche multiplie le vecteur d'entrée par sa matrice de poids."):
            self.play(FadeIn(x), GrowArrow(f1), FadeIn(Wm), GrowArrow(f2), FadeIn(u), run_time=1.6)
            self.play(FadeIn(avant), run_time=0.8)
        gx = bloc(4, 1, VERT, r"\nabla_{\vec x} L")
        Wt = bloc(4, 3, ACCENT, "W^T")
        gu = bloc(3, 1, ORANGE, r"\nabla_{\vec u} L")
        bas = VGroup(gx, Wt, gu).arrange(RIGHT, buff=1.2).shift(DOWN * 1.5)
        b1 = fleche(gu.get_left(), Wt.get_right(), ORANGE)
        b2 = fleche(Wt.get_left(), gx.get_right(), ORANGE)
        arriere = texte("passe arrière : le gradient revient par la transposée", 26, ORANGE).next_to(bas, DOWN, buff=0.25)
        with self.dire("Dans la passe arrière, le gradient revient multiplié par la transposée. Les tailles le confirment : on repart de trois nombres, et on retrouve quatre."):
            self.play(FadeIn(gu), GrowArrow(b1), FadeIn(Wt), GrowArrow(b2), FadeIn(gx), run_time=2)
            self.play(FadeIn(arriere), run_time=0.8)
        self.nettoyer()

        # 4. Le gradient par rapport aux poids : un produit extérieur
        formule = MathTex(r"\frac{\partial L}{\partial W} = 2\,\vec r\,\vec x^T", color=ENCRE, font_size=52).to_edge(UP, buff=0.6)
        r = tableau([["1"], ["1"], ["1"]], taille=32, largeur=0.8, hauteur=0.7, couleur=ORANGE)
        xt = tableau([["1", "2"]], taille=32, largeur=0.8, hauteur=0.7, couleur=VERT)
        res = tableau([["2", "4"], ["2", "4"], ["2", "4"]], taille=32, largeur=0.8, hauteur=0.7, couleur=ACCENT)
        signe_x = MathTex(r"2\ \times", color=ENCRE, font_size=44)
        signe_eg = MathTex("=", color=ENCRE, font_size=48)
        produit = VGroup(signe_x, r, xt, signe_eg, res).arrange(RIGHT, buff=0.45).shift(DOWN * 0.3)
        xt.align_to(r, UP)
        noms = VGroup(texte("résidus r", 22, ORANGE).next_to(r, DOWN, buff=0.2), texte("entrée xᵀ", 22, VERT).next_to(xt, DOWN, buff=0.2),
                      texte("même forme que W", 22, ACCENT).next_to(res, DOWN, buff=0.2))
        with self.dire("Enfin, le gradient par rapport à une matrice de poids. C'est un produit extérieur : la colonne des résidus, fois la ligne des entrées."):
            self.play(Write(formule), run_time=1.5)
            self.play(FadeIn(produit), FadeIn(noms), run_time=1.5)
        sens = encadre(texte("l'entrée 2 a deux fois plus d'effet : gradient deux fois plus grand", 24, ENCRE)).to_edge(DOWN, buff=0.4)
        with self.dire("Les poids reliés à la plus grande entrée reçoivent le plus grand gradient : ce sont eux qui ont le plus d'effet sur l'erreur."):
            self.play(FadeIn(sens), run_time=1)

        self.conclure(
            ["Le gradient a la forme de la variable.",
             "∇‖x‖² = 2x, ∇(xᵀAx) = 2Ax pour A symétrique.",
             "Passe arrière à travers W : multiplier par Wᵀ.",
             "Par rapport aux poids : ∂L/∂W = 2 r xᵀ."],
            "À retenir : avec ces règles, on écrit la passe arrière d'une couche en deux lignes. Place au cours ! Bonne découverte.",
        )
