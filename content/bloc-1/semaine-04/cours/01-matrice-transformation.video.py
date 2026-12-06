"""Vidéo d'introduction : la matrice comme transformation (bloc 1, semaine 4, cours 1)."""

import sys
from pathlib import Path

import numpy as np
from manim import (
    DOWN,
    LEFT,
    ORIGIN,
    RIGHT,
    UL,
    UP,
    UR,
    ApplyMatrix,
    Create,
    Cross,
    Dot,
    FadeIn,
    FadeOut,
    Indicate,
    MathTex,
    Matrix,
    Polygon,
    ReplacementTransform,
    SurroundingRectangle,
    Transform,
    Vector,
    VGroup,
    Write,
)
from manim_voiceover import VoiceoverScene

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from style import (  # noqa: E402
    ACCENT,
    DISCRET,
    ENCRE,
    ORANGE,
    ROUGE,
    VERT,
    a_retenir,
    coin,
    effacer_tout,
    encadre,
    plans,
    texte,
    titre,
)
from voix import voix_kokoro  # noqa: E402

A = [[2, 1], [1, 1]]
U = 1.7  # une unité du plan = 1,7 unité à l'écran (scènes centrées sur e1 et e2)
U_LARGE = 1.1  # pour voir le vecteur (4, 3) en entier


def point(x, y, unite=U):
    return np.array([x, y, 0.0]) * unite


def matrice(valeurs, colonnes=(None, None)):
    m = Matrix(valeurs, h_buff=0.9, left_bracket="(", right_bracket=")",
               element_to_mobject_config={"color": ENCRE})
    for colonne, couleur in zip(m.get_columns(), colonnes):
        if couleur:
            colonne.set_color(couleur)
    return m


class Video(VoiceoverScene):
    def construct(self):
        self.set_speech_service(voix_kokoro())

        # 1. Titre
        with self.voiceover(
            "Bienvenue dans ce cours sur la matrice comme transformation. "
            "Voici l'idée du cours, en deux minutes."
        ):
            ecran = titre(self, "Bloc 1 · Semaine 4 · Cours 1", "La matrice comme transformation")
        self.play(FadeOut(ecran), run_time=0.6)

        # 2. Une machine à transformer des vecteurs
        fond, plan = plans(U_LARGE)
        with self.voiceover(
            "Jusqu'ici, une matrice était un tableau de nombres. "
            "Changeons de regard : une matrice est une machine."
        ):
            self.play(FadeIn(fond), Create(plan), run_time=2)
        calcul = MathTex(
            r"\begin{pmatrix} 2 & 1 \\ 1 & 1 \end{pmatrix}",
            r"\begin{pmatrix} 1 \\ 2 \end{pmatrix}",
            "=",
            r"\begin{pmatrix} 4 \\ 3 \end{pmatrix}",
            color=ENCRE,
        )
        calcul[1].set_color(ACCENT)
        calcul[3].set_color(ROUGE)
        boite = coin(encadre(calcul))
        x = Vector(point(1, 2, U_LARGE), color=ACCENT)
        etiquette_x = texte("(1, 2)", 26, ACCENT).next_to(x.get_end(), LEFT, buff=0.15)
        with self.voiceover("On lui donne un vecteur, ici un, deux."):
            self.play(FadeIn(boite[0]), Write(calcul[:2]), Create(x), FadeIn(etiquette_x), run_time=1.8)
        image = Vector(point(4, 3, U_LARGE), color=ROUGE)
        etiquette_image = texte("(4, 3)", 26, ROUGE).next_to(image.get_end(), UR, buff=0.1)
        with self.voiceover("Elle renvoie un autre vecteur : quatre, trois."):
            self.play(Write(calcul[2:]), run_time=0.8)
            self.play(ReplacementTransform(x.copy(), image), FadeIn(etiquette_image), run_time=1.4)

        # 3. Tout le plan à la fois
        with self.voiceover(
            "Et si on l'applique à tous les points du plan en même temps, "
            "elle déforme l'espace tout entier."
        ):
            self.play(FadeOut(etiquette_x), FadeOut(etiquette_image), FadeOut(image), run_time=0.4)
            self.play(ApplyMatrix(A, VGroup(plan, x)), run_time=3)
        self.play(FadeOut(boite), FadeOut(x), FadeOut(plan), FadeOut(fond), run_time=0.6)

        # 4. L'idée clé : les colonnes sont les images de e1 et e2
        fond, plan = plans(U)
        e1 = Vector(point(1, 0), color=VERT)
        e2 = Vector(point(0, 1), color=ORANGE)
        carre = Polygon(point(0, 0), point(1, 0), point(1, 1), point(0, 1),
                        stroke_color=ENCRE, stroke_width=2, fill_color=ACCENT, fill_opacity=0.35)
        nom_e1 = MathTex(r"\vec e_1", color=VERT).next_to(e1.get_end(), DOWN, buff=0.15)
        nom_e2 = MathTex(r"\vec e_2", color=ORANGE).next_to(e2.get_end(), LEFT, buff=0.15)
        with self.voiceover(
            "Voici l'idée clé du cours. Suivons seulement deux vecteurs : "
            "e un, en vert, et e deux, en orange."
        ):
            self.play(FadeIn(fond), Create(plan), run_time=1.2)
            self.play(FadeIn(carre), Create(e1), Create(e2), FadeIn(nom_e1), FadeIn(nom_e2), run_time=1.5)

        m = matrice(A)
        boite = coin(encadre(VGroup(MathTex("A =", color=ENCRE), m).arrange(RIGHT)))
        with self.voiceover("Appliquons la matrice. e un arrive en deux, un. e deux arrive en un, un."):
            self.play(FadeIn(boite), FadeOut(nom_e1), FadeOut(nom_e2), run_time=0.6)
            self.play(ApplyMatrix(A, VGroup(plan, carre, e1, e2)), run_time=3)
            arrivee_e1 = texte("(2, 1)", 26, VERT).next_to(e1.get_end(), RIGHT, buff=0.15)
            arrivee_e2 = texte("(1, 1)", 26, ORANGE).next_to(e2.get_end(), UL, buff=0.1)
            self.play(FadeIn(arrivee_e1), FadeIn(arrivee_e2), run_time=0.6)

        colonne_1, colonne_2 = m.get_columns()
        with self.voiceover(
            "Regardez la matrice : ce sont exactement ses deux colonnes. "
            "La première colonne est l'image de e un, la deuxième, l'image de e deux."
        ):
            self.play(colonne_1.animate.set_color(VERT), colonne_2.animate.set_color(ORANGE), run_time=0.8)
            self.play(Create(SurroundingRectangle(colonne_1, color=VERT, buff=0.12)),
                      Indicate(arrivee_e1, color=VERT), run_time=1.2)
            self.play(Create(SurroundingRectangle(colonne_2, color=ORANGE, buff=0.12)),
                      Indicate(arrivee_e2, color=ORANGE), run_time=1.2)

        coin_32 = texte("(3, 2)", 26, ENCRE).next_to(point(3, 2), UR, buff=0.1)
        with self.voiceover(
            "Et cela suffit pour tout le reste : le petit carré de départ devient ce parallélogramme, "
            "et chaque vecteur refait le même trajet, dans la nouvelle grille."
        ):
            self.play(carre.animate.set_fill(opacity=0.6), Indicate(carre, color=ACCENT, scale_factor=1.05),
                      run_time=1.5)
            self.play(FadeIn(coin_32), run_time=0.6)
        effacer_tout(self)

        # 5. Ce qui rend une transformation linéaire
        fond, plan = plans(U)
        origine = Dot(ORIGIN, color=ROUGE, radius=0.09)
        regles = VGroup(
            texte("✓  l'origine reste à sa place", 26),
            texte("✓  les droites restent des droites", 26),
            texte("✓  le quadrillage reste régulier", 26),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.2)
        boite = coin(encadre(regles))
        cisaillement = [[1, 1], [0, 1]]
        with self.voiceover(
            "Une transformation comme celle-ci est dite linéaire. L'origine reste à sa place, "
            "les droites restent des droites, et le quadrillage reste régulier."
        ):
            self.play(FadeIn(fond), Create(plan), FadeIn(origine), run_time=1.2)
            self.play(FadeIn(boite[0]), FadeIn(regles[0]), ApplyMatrix(cisaillement, plan), run_time=1.6)
            self.play(FadeIn(regles[1]), FadeIn(regles[2]), run_time=1)
            self.play(ApplyMatrix(np.linalg.inv(cisaillement), plan), run_time=1.4)

        non = encadre(texte("translation : pas linéaire", 28, ROUGE))
        non.to_corner(UR, buff=0.35)
        with self.voiceover(
            "À l'inverse, une translation, qui décale tout le plan, n'est pas linéaire : "
            "elle déplace l'origine."
        ):
            self.play(VGroup(plan, origine).animate.shift(RIGHT * U), run_time=1.8)
            self.play(FadeIn(non), Create(Cross(origine, stroke_color=ROUGE, scale_factor=2.5)), run_time=0.8)
        effacer_tout(self)

        # 6. Une galerie de transformations
        fond, plan = plans(U)
        methode = encadre(texte("Où vont e₁ et e₂ ?  →  on range les réponses en colonnes", 28))
        methode.to_edge(DOWN, buff=0.35)
        with self.voiceover(
            "Pour construire une matrice, on se demande seulement où vont e un et e deux, "
            "et on range les réponses en colonnes."
        ):
            self.play(FadeIn(fond), Create(plan), FadeIn(methode), run_time=1.5)

        galerie = [
            ("Un étirement : deux fois plus large, deux fois moins haut.", "étirement", [[2, 0], [0, 0.5]]),
            ("Une rotation d'un quart de tour.", "rotation de 90°", [[0, -1], [1, 0]]),
            ("Un cisaillement, qui penche le carré.", "cisaillement", [[1, 1], [0, 1]]),
            ("Et une projection, qui écrase tout le plan sur une droite.", "projection", [[1, 0], [0, 0]]),
        ]
        for phrase, nom, valeurs in galerie:
            plan_t = plans(U)[1]
            e1 = Vector(point(1, 0), color=VERT)
            e2 = Vector(point(0, 1), color=ORANGE)
            carre = Polygon(point(0, 0), point(1, 0), point(1, 1), point(0, 1),
                            stroke_color=ENCRE, stroke_width=2, fill_color=ACCENT, fill_opacity=0.35)
            affichees = [[f"{v:g}".replace(".", ",") for v in ligne] for ligne in valeurs]
            etiquette = coin(encadre(VGroup(texte(nom, 28), matrice(affichees, (VERT, ORANGE)))
                                     .arrange(DOWN, buff=0.25)))
            with self.voiceover(phrase):
                self.play(Transform(plan, plan_t), FadeIn(carre), FadeIn(e1), FadeIn(e2), FadeIn(etiquette),
                          run_time=0.5)
                self.play(ApplyMatrix(valeurs, VGroup(plan, carre, e1, e2)), run_time=1.8)
            self.play(FadeOut(carre), FadeOut(e1), FadeOut(e2), FadeOut(etiquette), run_time=0.4)
        effacer_tout(self)

        # 7. Le lien avec l'intelligence artificielle
        fond, plan = plans(U)
        rng = np.random.default_rng(4)
        diagonale, travers = np.array([1, 1]) / np.sqrt(2), np.array([-1, 1]) / np.sqrt(2)

        def nuage(centre, couleur):
            points = [centre + rng.uniform(-1.6, 1.6) * diagonale + rng.normal(0, 0.14) * travers
                      for _ in range(18)]
            return VGroup(*[Dot(point(*p), radius=0.06, color=couleur) for p in points])

        bleus, rouges = nuage(-0.35 * travers, ACCENT), nuage(0.35 * travers, ORANGE)
        couche = coin(encadre(VGroup(texte("une couche de réseau", 26, DISCRET),
                                     MathTex(r"\vec y = W \vec x", color=ENCRE))
                              .arrange(DOWN, buff=0.2)))
        with self.voiceover(
            "Pourquoi est-ce important en intelligence artificielle ? Une couche de réseau de neurones "
            "multiplie ses données par une matrice de poids."
        ):
            self.play(FadeIn(fond), Create(plan), run_time=1)
            self.play(FadeIn(couche), FadeIn(bleus, lag_ratio=0.05), FadeIn(rouges, lag_ratio=0.05), run_time=2)
        with self.voiceover(
            "Elle déforme l'espace des données, pour rendre les choses plus faciles à séparer."
        ):
            # les points se déplacent sans se déformer, le plan se déforme
            W = np.array([[2, -1], [-1, 2]])
            deplacements = [p.animate.move_to(point(*(W @ (p.get_center()[:2] / U)))) for p in [*bleus, *rouges]]
            self.play(ApplyMatrix(W, plan), *deplacements, run_time=3)
        effacer_tout(self)

        # 8. À retenir
        cadre = a_retenir([
            "Une matrice transforme tout le plan.",
            "Ses colonnes sont les images de e₁ et de e₂.",
            "Pour construire une matrice : où vont e₁ et e₂ ?",
        ])
        with self.voiceover(
            "À retenir : les colonnes d'une matrice sont les images de e un et de e deux. "
            "Maintenant, place au cours : répondez d'abord aux trois questions de rappel, "
            "puis lisez la suite. Bonne découverte !"
        ):
            self.play(FadeIn(cadre, shift=UP * 0.3), run_time=1.2)
        self.wait(0.8)
