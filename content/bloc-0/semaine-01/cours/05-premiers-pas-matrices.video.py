"""Vidéo d'introduction : premiers pas avec les matrices (bloc 0, semaine 1, cours 5)."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


def matrice(valeurs, couleur=ENCRE):
    return Matrix(valeurs, left_bracket="(", right_bracket=")", h_buff=1.0,
                  element_to_mobject_config={"color": couleur})


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 0 · Semaine 1 · Cours 5", "Premiers pas avec les matrices",
            "Bienvenue dans vos premiers pas avec les matrices. En IA, elles sont partout : commençons par les bases.",
        )

        # 1. Un tableau de nombres
        notes = tableau([["", "Maths", "Physique", "Info"], ["Awa", 14, 12, 17], ["Moussa", 11, 15, 13]], 26, 1.7, 0.7)
        for case in [notes[0][0], *notes[0][1:], notes[1][0], notes[2][0]]:
            case[1].set_color(DISCRET)
        notes.shift(UP * 0.3)
        with self.dire(
            "Une matrice est un tableau de nombres rangés en lignes et en colonnes. "
            "Pensez à un tableau de notes : une ligne par élève, une colonne par matière."
        ):
            self.play(FadeIn(notes, shift=UP * 0.2), run_time=1.5)
        valeurs = VGroup(*[notes[i][j] for i in (1, 2) for j in (1, 2, 3)])
        taille = texte("2 lignes × 3 colonnes : une matrice 2 × 3", 30, ACCENT).next_to(notes, DOWN, buff=0.6)
        with self.dire("On décrit sa taille par le nombre de lignes, puis de colonnes : ici, deux par trois."):
            self.play(*[c[0].animate.set_stroke(ACCENT, 2.5) for c in valeurs], FadeIn(taille), run_time=1.5)
        case = SurroundingRectangle(notes[2][2], color=ORANGE, buff=0.02, stroke_width=4)
        repere = texte("ligne 2, colonne 2 : 15", 28, ORANGE).next_to(taille, DOWN, buff=0.35)
        with self.dire("Et pour désigner une case, on donne sa ligne, puis sa colonne."):
            self.play(Create(case), FadeIn(repere), run_time=1.2)
        self.nettoyer()

        # 2. Le produit : ligne fois colonne
        A, B = matrice([[1, 2], [3, 4]]), matrice([[5, 6], [7, 8]])
        C = matrice([["19", "22"], ["43", "50"]])
        egal = MathTex("=", color=ENCRE)
        produit = VGroup(A, B, egal, C).arrange(RIGHT, buff=0.35).shift(UP * 0.8)
        for element in C.get_entries():
            element.set_opacity(0)
        with self.dire("Le cœur du cours, c'est le produit de deux matrices. La règle peut surprendre, mais elle est toujours la même."):
            self.play(FadeIn(A), FadeIn(B), FadeIn(egal), FadeIn(C.get_brackets()), run_time=1.5)

        ligne = SurroundingRectangle(A.get_rows()[0], color=ACCENT, buff=0.1)
        colonne = SurroundingRectangle(B.get_columns()[0], color=VERT, buff=0.1)
        calcul = MathTex(r"1 \times 5", "+", r"2 \times 7", "=", "19", color=ENCRE).next_to(produit, DOWN, buff=0.8)
        calcul[0].set_color(ACCENT)
        calcul[2].set_color(VERT)
        with self.dire(
            "Pour remplir une case du résultat, on prend une ligne de la première matrice, et une colonne de la seconde. "
            "On multiplie leurs nombres deux à deux, puis on additionne : un fois cinq, plus deux fois sept, dix-neuf."
        ):
            self.play(Create(ligne), Create(colonne), run_time=1)
            self.play(Write(calcul[:3]), run_time=1.5)
            self.play(Write(calcul[3:]), C.get_entries()[0].animate.set_opacity(1), run_time=1)
        with self.dire("Et ainsi de suite, pour chaque case."):
            for k, (i, j) in enumerate([(0, 1), (1, 0), (1, 1)], start=1):
                self.play(ligne.animate.move_to(A.get_rows()[i]), colonne.animate.move_to(B.get_columns()[j]),
                          C.get_entries()[k].animate.set_opacity(1), run_time=0.7)
        self.nettoyer()

        # 3. Deux points d'attention
        tailles = MathTex(r"(m \times ", r"n", r") \cdot (", r"n", r" \times p) \;\to\; (m \times p)", color=ENCRE,
                          font_size=52)
        tailles[1].set_color(ORANGE)
        tailles[3].set_color(ORANGE)
        regle = texte("autant de colonnes à gauche que de lignes à droite", 26, ORANGE)
        bloc1 = VGroup(tailles, regle).arrange(DOWN, buff=0.3).shift(UP * 1.6)
        ordre = MathTex(r"AB = \begin{pmatrix} 19 & 22 \\ 43 & 50 \end{pmatrix} \quad \neq \quad "
                        r"BA = \begin{pmatrix} 23 & 34 \\ 31 & 46 \end{pmatrix}", color=ENCRE).shift(DOWN * 1.3)
        with self.dire(
            "Deux points d'attention. D'abord, le produit n'est possible que si la première matrice "
            "a autant de colonnes que la seconde a de lignes."
        ):
            self.play(Write(tailles), run_time=1.5)
            self.play(FadeIn(regle), run_time=0.8)
        with self.dire("Ensuite, l'ordre compte : en général, A fois B ne donne pas B fois A."):
            self.play(Write(ordre), run_time=2)
        self.nettoyer()

        # 4. En IA
        couche = VGroup(texte("une couche de réseau de neurones", 30, DISCRET),
                        MathTex(r"\text{sortie} = W \cdot \text{entrée}", color=ENCRE, font_size=56)).arrange(DOWN, buff=0.4)
        with self.dire("Pourquoi est-ce si important ? Parce qu'une couche de réseau de neurones, c'est justement un produit de matrices."):
            self.play(FadeIn(couche, shift=UP * 0.2), run_time=1.5)

        self.conclure(
            ["Une matrice m × n : m lignes, n colonnes.",
             "Une case du produit : ligne × colonne.",
             "Tailles compatibles, et l'ordre compte."],
            "À retenir : chaque case d'un produit, c'est une ligne fois une colonne, et l'ordre compte. "
            "Place au cours, et à ses questions de rappel. Bonne découverte !",
        )
