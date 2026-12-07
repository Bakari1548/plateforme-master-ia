"""Vidéo d'introduction : les tableaux NumPy (bloc 0, semaine 2, cours 1)."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403

NOTES = [[12, 15, 9], [14, 11, 16]]


def boite(valeur, couleur=ACCENT, cote=0.7):
    cadre = Square(side_length=cote, stroke_color=couleur, stroke_width=2.5, fill_color=couleur, fill_opacity=0.15)
    return VGroup(cadre, texte(str(valeur), 24).move_to(cadre))


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 0 · Semaine 2 · Cours 1", "Les tableaux NumPy",
            "Bienvenue dans la semaine Python scientifique. Vous savez déjà programmer : "
            "vous allez apprendre une autre façon de calculer, et tout commence par le tableau NumPy.",
        )

        # 1. Liste Python contre tableau NumPy
        titre_liste = texte("liste Python", 28, ORANGE).move_to([-3.5, 2.6, 0])
        titre_tableau = texte("tableau NumPy", 28, VERT).move_to([3.5, 2.6, 0])
        positions = [(-5.4, 1.6), (-3.2, 0.9), (-4.6, -0.1), (-2.2, -0.8), (-5.0, -1.5), (-2.9, 2.0)]
        elements = ["3", "'a'", "2.5", "[1]", "7", "None"]
        liste_python = VGroup(*[boite(e, ORANGE).move_to([x, y, 0]) for e, (x, y) in zip(elements, positions)])
        tableau_np = VGroup(*[boite(v, VERT) for v in [3, 1, 4, 1, 5, 9]]).arrange(RIGHT, buff=0).move_to([3.5, 0.2, 0])
        legendes = VGroup(
            texte("de tout, dispersé en mémoire", 22, DISCRET).next_to(liste_python, DOWN, buff=0.4).set_x(-3.7),
            texte("un seul type, côte à côte", 22, DISCRET).next_to(tableau_np, DOWN, buff=0.4),
        )
        with self.dire(
            "Une liste Python peut contenir n'importe quoi, rangé n'importe où en mémoire : c'est souple, mais lent. "
            "Un tableau NumPy ne contient que des valeurs du même type, côte à côte."
        ):
            self.play(FadeIn(titre_liste), LaggedStart(*[FadeIn(b, scale=0.8) for b in liste_python], lag_ratio=0.15),
                      run_time=2)
            self.play(FadeIn(legendes[0]), run_time=0.5)
            self.play(FadeIn(titre_tableau), LaggedStart(*[FadeIn(b, shift=LEFT * 0.2) for b in tableau_np], lag_ratio=0.1),
                      FadeIn(legendes[1]), run_time=2)
        vitesse = encadre(texte("× 50 à 100 plus rapide", 34, VERT)).next_to(legendes[1], DOWN, buff=0.6)
        regle = texte("Règle d'or : pas de boucle sur les éléments d'un tableau.", 28, ACCENT).to_edge(DOWN, buff=0.35)
        with self.dire(
            "Résultat : un calcul sur un million de nombres va cinquante à cent fois plus vite. "
            "D'où la règle d'or de la semaine : pas de boucle sur les éléments d'un tableau."
        ):
            self.play(FadeIn(vitesse, scale=0.9), run_time=1)
            self.play(Write(regle), run_time=1.5)
        self.nettoyer()

        # 2. La forme et les axes
        grille = tableau(NOTES, 30, 1.5, 0.8)
        matieres = VGroup(*[texte(m, 22, DISCRET).next_to(grille[0][j], UP, buff=0.15)
                            for j, m in enumerate(["maths", "physique", "info"])])
        eleves = VGroup(*[texte(e, 22, DISCRET).next_to(grille[i][0], LEFT, buff=0.2)
                          for i, e in enumerate(["Awa", "Moussa"])])
        bloc = VGroup(grille, matieres, eleves).shift(LEFT * 1.5 + UP * 0.6)
        forme = code(["notes.shape   # (2, 3)"], 26).to_corner(UR, buff=0.6)
        with self.dire("Un tableau a une forme : ici, deux lignes et trois colonnes. Deux élèves, trois matières."):
            self.play(FadeIn(bloc, shift=UP * 0.2), FadeIn(forme), run_time=1.5)

        bas = Arrow(grille.get_bottom() + DOWN * 0.1, grille.get_bottom() + DOWN * 1.0, color=VERT, buff=0)
        par_colonne = VGroup(*[texte(v, 26, VERT).move_to(grille[1][j]).shift(DOWN * 1.55)
                               for j, v in enumerate(["13", "13", "12,5"])])
        axe0 = texte("axis=0 : pour chaque colonne", 24, VERT).next_to(par_colonne, DOWN, buff=0.3)
        with self.dire(
            "Le point qui piège le plus souvent : les axes. Avec l'axe zéro, on descend les lignes : "
            "on obtient un résultat pour chaque colonne, la moyenne de chaque matière."
        ):
            self.play(GrowArrow(bas), run_time=0.8)
            self.play(FadeIn(par_colonne), FadeIn(axe0), run_time=1.2)
        droite = Arrow(grille.get_right() + RIGHT * 0.1, grille.get_right() + RIGHT * 1.0, color=ORANGE, buff=0)
        par_ligne = VGroup(*[texte(v, 26, ORANGE).move_to(grille[i][2]).shift(RIGHT * 2.0)
                             for i, v in enumerate(["12", "13,67"])])
        axe1 = texte("axis=1 : pour chaque ligne", 24, ORANGE).next_to(par_ligne, RIGHT, buff=0.4)
        with self.dire("Avec l'axe un, on parcourt les colonnes : un résultat pour chaque ligne, la moyenne de chaque élève."):
            self.play(GrowArrow(droite), run_time=0.8)
            self.play(FadeIn(par_ligne), FadeIn(axe1), run_time=1.2)
        self.nettoyer()

        # 3. Sélectionner avec un masque
        valeurs = [12, 15, 9, 14, 11, 16]
        ligne = VGroup(*[boite(v, ACCENT, 0.9) for v in valeurs]).arrange(RIGHT, buff=0.1).shift(UP * 0.8)
        filtre = code(["notes[notes > 12]"], 30).next_to(ligne, UP, buff=0.6)
        masque = VGroup(*[texte("vrai" if v > 12 else "faux", 20, VERT if v > 12 else DISCRET).next_to(b, DOWN, buff=0.2)
                          for v, b in zip(valeurs, ligne)])
        garde = VGroup(*[boite(v, VERT, 0.9) for v in valeurs if v > 12]).arrange(RIGHT, buff=0.1).shift(DOWN * 1.8)
        with self.dire(
            "Enfin, vous apprendrez à sélectionner : par position, par tranche, ou avec un masque, "
            "c'est-à-dire une condition, comme : les notes supérieures à douze."
        ):
            self.play(FadeIn(ligne), FadeIn(filtre), run_time=1.2)
            self.play(LaggedStart(*[FadeIn(m) for m in masque], lag_ratio=0.1), run_time=1.2)
            self.play(*[b[0].animate.set_opacity(0.15) for v, b in zip(valeurs, ligne) if v <= 12], run_time=0.6)
            self.play(TransformFromCopy(VGroup(*[b for v, b in zip(valeurs, ligne) if v > 12]), garde), run_time=1.2)

        self.conclure(
            ["Un tableau : un seul type, côte à côte, très rapide.",
             "axis=0 : par colonne ; axis=1 : par ligne.",
             "Un masque filtre selon une condition."],
            "À retenir : avec NumPy, on calcule sur des tableaux entiers, sans boucle. "
            "Place au cours, et à ses questions de rappel. Bonne découverte !",
        )
