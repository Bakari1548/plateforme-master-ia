"""Vidéo d'introduction : inverse et déterminant (bloc 1, semaine 4, cours 4)."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403

U = 0.85
A = [[3, 1], [1, 2]]  # déterminant 5
B = [[1, 2], [2, 4]]  # déterminant 0
R = [[0, -1], [1, 0]]


def carre_unite(unite=U):
    return Polygon(ORIGIN, point(1, 0, unite), point(1, 1, unite), point(0, 1, unite), stroke_color=ENCRE,
                   stroke_width=2.5, fill_color=ACCENT, fill_opacity=0.45)


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 4 · Cours 4", "Inverse et déterminant",
            "Bienvenue dans ce cours sur l'inverse et le déterminant d'une matrice. Deux notions liées par une même question : "
            "peut-on revenir en arrière ?",
        )

        # 1. Défaire une transformation
        fond, plan = plans(U)
        carre = carre_unite()
        etiquette = encadre(texte("rotation d'un quart de tour", 26, ACCENT)).to_corner(UL, buff=0.4)
        with self.dire("Une matrice transforme le plan. Son inverse, c'est la transformation qui défait ce qu'elle a fait."):
            self.play(FadeIn(fond), Create(plan), FadeIn(carre), run_time=1.2)
            self.play(FadeIn(etiquette), ApplyMatrix(R, VGroup(plan, carre)), run_time=2)
        retour = encadre(texte("l'inverse : un quart de tour dans l'autre sens", 26, VERT)).to_corner(UL, buff=0.4)
        with self.dire("Si une matrice fait tourner le plan d'un quart de tour, son inverse le fait tourner dans l'autre sens."):
            self.play(Transform(etiquette, retour), ApplyMatrix([[0, 1], [-1, 0]], VGroup(plan, carre)), run_time=2)
        ecrase = encadre(texte("une matrice qui écrase le plan sur une droite", 26, ROUGE)).to_corner(UL, buff=0.4)
        with self.dire(
            "Mais certaines matrices écrasent le plan sur une droite. Plusieurs points différents arrivent au même endroit : "
            "impossible de retrouver le départ. Ces matrices n'ont pas d'inverse."
        ):
            self.play(Transform(etiquette, ecrase), run_time=0.6)
            self.play(ApplyMatrix(B, VGroup(plan, carre)), run_time=2.5)
        self.nettoyer()

        # 2. Le déterminant : un facteur d'aire
        positions = [LEFT * 4.6, ORIGIN, RIGHT * 4.6]
        panneaux, formes = VGroup(), VGroup()
        noms = [("départ : aire 1", ENCRE), ("A : aire 5", VERT), ("B : aire 0", ROUGE)]
        for centre, (nom, couleur) in zip(positions, noms):
            repere = NumberPlane(x_range=(-1, 5), y_range=(-1, 7), x_length=3.0, y_length=4.0,
                                 background_line_style={"stroke_color": DISCRET, "stroke_opacity": 0.25, "stroke_width": 1},
                                 axis_config={"stroke_color": DISCRET, "stroke_width": 1.5}).move_to(centre + DOWN * 0.5)
            forme = Polygon(*[repere.c2p(x, y) for x, y in [(0, 0), (1, 0), (1, 1), (0, 1)]], stroke_color=ENCRE,
                            stroke_width=2.5, fill_color=couleur, fill_opacity=0.45)
            panneaux.add(VGroup(repere, texte(nom, 26, couleur).next_to(repere, UP, buff=0.25)))
            formes.add(forme)
        with self.dire("Comment le savoir sans dessin ? Grâce au déterminant : un nombre qui mesure de combien la transformation multiplie les aires."):
            self.play(FadeIn(panneaux), FadeIn(formes), run_time=1.5)
        cibles = [None, [(0, 0), (3, 1), (4, 3), (1, 2)], [(0, 0), (1, 2), (3, 6), (2, 4)]]
        with self.dire("Le carré de départ a une aire de un. Avec la première matrice, il devient un parallélogramme d'aire cinq. Avec la seconde, il est écrasé : aire zéro."):
            for k in (1, 2):
                repere = panneaux[k][0]
                nouvelle = Polygon(*[repere.c2p(x, y) for x, y in cibles[k]], stroke_color=ENCRE, stroke_width=2.5,
                                   fill_color=noms[k][1], fill_opacity=0.45)
                self.play(Transform(formes[k], nouvelle), run_time=1.8)
        regle = encadre(texte("inversible  ⟺  déterminant ≠ 0", 34, ACCENT)).to_edge(DOWN, buff=0.4)
        with self.dire(
            "Un déterminant nul signifie que l'espace est écrasé, et son signe dit si le plan a été retourné, comme dans un miroir. "
            "D'où la règle centrale : une matrice est inversible exactement quand son déterminant n'est pas nul."
        ):
            self.play(FadeIn(regle, scale=0.9), run_time=1.2)
        self.nettoyer()

        # 3. Les formules, et le bon réflexe en code
        formules = VGroup(
            MathTex(r"\det \begin{pmatrix} a & b \\ c & d \end{pmatrix} = ad - bc", color=ENCRE),
            MathTex(r"A^{-1} = \frac{1}{ad - bc} \begin{pmatrix} d & -b \\ -c & a \end{pmatrix}", color=ENCRE),
        ).arrange(DOWN, buff=0.5).shift(UP * 1)
        reflexe = code(["np.linalg.solve(A, b)    # plutôt que inv(A) @ b"], 26).next_to(formules, DOWN, buff=0.6)
        with self.dire(
            "Vous apprendrez à calculer le déterminant d'une matrice deux par deux, puis trois par trois, et l'inverse avec une formule. "
            "Et pourquoi, sur ordinateur, on préfère résoudre avec solve plutôt que de calculer l'inverse."
        ):
            self.play(Write(formules[0]), run_time=1.5)
            self.play(Write(formules[1]), run_time=1.5)
            self.play(FadeIn(reflexe, shift=UP * 0.2), run_time=1)

        self.conclure(
            ["L'inverse défait la transformation.",
             "Le déterminant multiplie les aires.",
             "Inversible ⟺ déterminant ≠ 0."],
            "À retenir : une matrice qui écrase l'espace perd de l'information, et son déterminant est nul. "
            "Place au cours ! Bonne découverte.",
        )
