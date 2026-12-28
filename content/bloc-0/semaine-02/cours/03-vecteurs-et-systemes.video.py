"""Vidéo d'introduction : vecteurs, matrices et systèmes avec NumPy (bloc 0, semaine 2, cours 3)."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403

U = 0.75


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 0 · Semaine 2 · Cours 3", "Vecteurs, matrices et systèmes",
            "Ce cours met des images sur des mots que vous croiserez partout : vecteur, norme, produit scalaire, système. "
            "Le bloc un reprendra tout en détail.",
        )

        # 1. Deux regards sur un vecteur, et sa norme
        fond, plan = plans(U)
        groupe_plan = VGroup(fond, plan).shift(LEFT * 3)
        origine = plan.get_center()
        v = Arrow(origine, origine + point(3, 4, U), buff=0, color=ACCENT, stroke_width=6)
        nom_v = MathTex(r"\vec v = (3, 4)", color=ACCENT).next_to(v.get_end(), RIGHT, buff=0.15)
        fiche = carte(VGroup(texte("une personne", 24, DISCRET), texte("taille : 3", 26), texte("poids : 4", 26))
                      .arrange(DOWN, aligned_edge=LEFT, buff=0.15), ORANGE).move_to([4.2, 1.2, 0])
        with self.dire("Un vecteur se voit de deux façons : comme une flèche, avec une direction et une longueur…"):
            self.play(FadeIn(groupe_plan), run_time=1)
            self.play(GrowArrow(v), FadeIn(nom_v), run_time=1.2)
        with self.dire("ou comme une fiche de données : par exemple la taille et le poids d'une personne."):
            self.play(FadeIn(fiche, shift=LEFT * 0.2), run_time=1.2)
        cote_x = Line(origine, origine + point(3, 0, U), color=DISCRET, stroke_width=3)
        cote_y = Line(origine + point(3, 0, U), origine + point(3, 4, U), color=DISCRET, stroke_width=3)
        norme = encadre(MathTex(r"\|\vec v\| = \sqrt{3^2 + 4^2} = 5", color=ENCRE)).move_to([4.2, -1.4, 0])
        with self.dire("La norme, c'est la longueur de la flèche. Avec Pythagore : racine de trois au carré plus quatre au carré, cinq."):
            self.play(Create(cote_x), Create(cote_y), run_time=1)
            self.play(FadeIn(norme[0]), Write(norme[1]), run_time=1.5)
        distance = encadre(texte("norme d'une différence = distance", 24, VERT)).next_to(norme, DOWN, buff=0.3)
        with self.dire("Et la norme d'une différence de deux vecteurs, c'est la distance entre eux : de quoi dire si deux exemples se ressemblent."):
            self.play(FadeIn(distance), run_time=1)
        self.nettoyer()

        # 2. Produit scalaire, et le piège * contre @
        scalaire = MathTex(r"(1, 2, 3) \cdot (4, -5, 6)", r"= 4 - 10 + 18", r"= 12", color=ENCRE).shift(UP * 2)
        scalaire[2].set_color(VERT)
        explication = texte("on multiplie deux à deux, puis on additionne", 24, DISCRET).next_to(scalaire, DOWN, buff=0.3)
        with self.dire("Le produit scalaire : on multiplie les composantes deux à deux, et on additionne. Il est nul quand deux vecteurs sont perpendiculaires."):
            self.play(Write(scalaire), run_time=2)
            self.play(FadeIn(explication), run_time=0.8)
        etoile = code(["A * B   # case par case"], 28)
        arobase = code(["A @ B   # vrai produit matriciel"], 28)
        piege = VGroup(etoile, arobase).arrange(DOWN, buff=0.35, aligned_edge=LEFT).shift(DOWN * 1.2)
        attention = texte("Les confondre donne un résultat faux, souvent sans erreur.", 24, ORANGE).next_to(piege, DOWN, buff=0.4)
        with self.dire("Attention au piège classique de NumPy : l'étoile multiplie case par case, l'arobase fait le vrai produit matriciel."):
            self.play(FadeIn(etoile, shift=UP * 0.2), run_time=0.8)
            self.play(FadeIn(arobase, shift=UP * 0.2), run_time=0.8)
            self.play(FadeIn(attention), run_time=0.8)
        self.nettoyer()

        # 3. Un système : deux droites qui se croisent
        repere = axes((-1, 4, 1), (-2, 6, 1), 5.5, 5.5).shift(LEFT * 3.2)
        d1 = repere.plot(lambda x: 5 - 2 * x, x_range=(-0.5, 3.5), color=ACCENT, stroke_width=4)
        d2 = repere.plot(lambda x: x - 1, x_range=(-0.8, 3.8), color=ORANGE, stroke_width=4)
        systeme = MathTex(r"\begin{cases} 2x + y = 5 \\ x - y = 1 \end{cases}", color=ENCRE).move_to([3.2, 2, 0])
        with self.dire("Enfin, un système de deux équations à deux inconnues. Chaque équation est une droite."):
            self.play(Write(systeme), Create(repere), run_time=1.5)
            self.play(Create(d1), Create(d2), run_time=1.5)
        solution = Dot(repere.c2p(2, 1), color=VERT, radius=0.1)
        nom_solution = texte("(2, 1)", 26, VERT).next_to(solution, RIGHT, buff=0.15)
        resolution = code(["np.linalg.solve(A, b)   # [2. 1.]"], 24).move_to([3.2, -0.5, 0])
        conseil = texte("plus fiable que de calculer l'inverse", 22, DISCRET).next_to(resolution, DOWN, buff=0.3)
        with self.dire(
            "La solution est leur point commun : x égale deux, y égale un. Vous la trouverez à la main, "
            "puis avec la fonction solve de NumPy, préférable au calcul de l'inverse."
        ):
            self.play(FadeIn(solution, scale=1.5), FadeIn(nom_solution), run_time=1)
            self.play(FadeIn(resolution, shift=UP * 0.2), FadeIn(conseil), run_time=1.2)

        self.conclure(
            ["Un vecteur : une flèche, ou une fiche de données.",
             "Norme = longueur ; norme d'une différence = distance.",
             "* case par case, @ produit matriciel.",
             "Un système : des droites qui se croisent."],
            "À retenir : une norme mesure une longueur, et un système se résout avec solve. "
            "Place au cours ! Bonne découverte.",
        )
