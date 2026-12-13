"""Vidéo d'introduction : le parcours et les outils (bloc 0, semaine 1, cours 1)."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403

BLOCS = [
    "Diagnostic et Python",
    "Maths pour l'IA",
    "Apprentissage automatique",
    "Deep learning",
    "Raisonnement probabiliste",
    "Modules avancés",
    "MLOps et projet final",
]


def fenetre_colab() -> VGroup:
    """Fenêtre de navigateur dessinée, avec une cellule de code et son résultat."""
    cadre = RoundedRectangle(corner_radius=0.15, width=5.6, height=3.4, stroke_color=DISCRET,
                             stroke_width=2, fill_color="#20232a", fill_opacity=1)
    barre = Rectangle(width=5.6, height=0.45, stroke_width=0, fill_color="#2b2f38", fill_opacity=1)
    barre.align_to(cadre, UP)
    points = VGroup(*[Dot(radius=0.06, color=c) for c in (ROUGE, ORANGE, VERT)]).arrange(RIGHT, buff=0.12)
    points.move_to(barre).align_to(barre, LEFT).shift(RIGHT * 0.25)
    adresse = texte("colab.research.google.com", 16, DISCRET).move_to(barre)
    cellule = code(["print(2 + 3)"], 22).scale(0.9).next_to(barre, DOWN, buff=0.5).align_to(cadre, LEFT).shift(RIGHT * 0.4)
    sortie = texte("5", 26, VERT).next_to(cellule, DOWN, buff=0.3).align_to(cellule, LEFT).shift(RIGHT * 0.3)
    return VGroup(cadre, barre, points, adresse, cellule, sortie)


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 0 · Semaine 1 · Cours 1", "Le parcours et vos outils",
            "Bienvenue dans le Parcours Master IA. En une minute : comment le parcours est construit, "
            "et ce qu'il vous faut pour coder.",
        )

        # 1. Les maths, mises en code
        notions = [("Vecteurs, matrices", "représenter les données", ACCENT),
                   ("Dérivées", "apprendre", VERT),
                   ("Probabilités", "gérer l'incertitude", ORANGE)]
        cartes = VGroup(*[
            carte(VGroup(texte(nom, 28, couleur), texte(role, 22, DISCRET)).arrange(DOWN, buff=0.15), couleur)
            for nom, role, couleur in notions
        ]).arrange(DOWN, buff=0.4).shift(LEFT * 3.2)
        modele = carte(texte("un modèle d'IA", 34), ENCRE, 0.5).shift(RIGHT * 3.4)
        fleches = VGroup(*[fleche(c.get_right(), modele.get_left(), c[0].get_stroke_color()) for c in cartes])
        with self.dire(
            "Un modèle d'intelligence artificielle, c'est d'abord des mathématiques mises en code. "
            "Des vecteurs et des matrices pour représenter les données. Des dérivées pour apprendre. "
            "Des probabilités pour gérer l'incertitude."
        ):
            self.play(FadeIn(modele), run_time=0.8)
            for c, f in zip(cartes, fleches):
                self.play(FadeIn(c, shift=RIGHT * 0.3), GrowArrow(f), run_time=1.2)
        with self.dire("C'est pour cela que le parcours commence par les maths et Python, avant les modèles eux-mêmes."):
            self.play(Indicate(cartes, color=ENCRE, scale_factor=1.03), run_time=1.5)
        self.nettoyer()

        # 2. Sept blocs, puis des semaines
        blocs = VGroup(*[
            carte(VGroup(texte(f"Bloc {i}", 20, ACCENT), texte(nom, 16)).arrange(DOWN, buff=0.1), DISCRET, 0.16)
            for i, nom in enumerate(BLOCS)
        ])
        for b in blocs:
            b[0].stretch_to_fit_width(3.3)
        blocs.arrange_in_grid(rows=2, buff=(0.2, 0.35)).to_edge(UP, buff=0.8)
        with self.dire("Le parcours compte sept blocs, des bases jusqu'au projet final."):
            self.play(LaggedStart(*[FadeIn(b, shift=UP * 0.2) for b in blocs], lag_ratio=0.12), run_time=2.5)

        etapes = VGroup(*[carte(texte(t, 24), c, 0.22) for t, c in
                          [("cours", ACCENT), ("exercices", ACCENT), ("TP", VERT), ("quiz ≥ 70 %", ORANGE)]])
        etapes.arrange(RIGHT, buff=0.7).to_edge(DOWN, buff=1.1)
        liens = VGroup(*[fleche(a.get_right(), b.get_left(), DISCRET, 3) for a, b in zip(etapes, etapes[1:])])
        semaine = texte("une semaine", 24, DISCRET).next_to(etapes, UP, buff=0.3)
        with self.dire(
            "Chaque bloc est découpé en semaines. Une semaine, ce sont quelques cours avec leurs exercices, "
            "un travail pratique, et un quiz à réussir avec au moins soixante-dix pour cent."
        ):
            self.play(blocs[0][0].animate.set_stroke(ACCENT, 3), FadeIn(semaine), run_time=0.8)
            for i, e in enumerate(etapes):
                self.play(FadeIn(e, shift=RIGHT * 0.2), *([GrowArrow(liens[i - 1])] if i else []), run_time=0.8)
        self.nettoyer()

        # 3. La méthode : se tester avant de lire
        question = carte(texte("?", 90, ORANGE), ORANGE, 0.5).shift(LEFT * 3.5)
        conseil = VGroup(
            texte("Avant de lire :", 30, DISCRET),
            texte("répondre de mémoire", 36),
            texte("aux questions de rappel", 36),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.2).shift(RIGHT * 1.2)
        with self.dire(
            "Un conseil de méthode : chaque cours commence par quelques questions de rappel. "
            "Répondez-y de mémoire, avant de lire la suite. C'est ce petit effort qui fait tenir les connaissances."
        ):
            self.play(FadeIn(question, scale=0.8), run_time=0.8)
            self.play(Write(conseil), run_time=2)
            self.play(Indicate(question, color=ORANGE), run_time=1)
        self.nettoyer()

        # 4. Les outils
        colab = fenetre_colab().scale(0.95).shift(LEFT * 3.5 + DOWN * 0.2)
        nom_colab = texte("Google Colab : rien à installer", 26, VERT).next_to(colab, UP, buff=0.3)
        local = code([
            "python3 -m venv .venv",
            "source .venv/bin/activate",
            "pip install numpy pandas matplotlib jupyter",
            "jupyter notebook",
        ], 20).scale_to_fit_width(6.2).shift(RIGHT * 3.4 + DOWN * 0.2)
        nom_local = texte("ou sur votre ordinateur", 26, ACCENT).next_to(local, UP, buff=0.3)
        with self.dire(
            "Pour coder, un navigateur suffit : Google Colab exécute du Python en ligne, gratuitement."
        ):
            self.play(FadeIn(colab, shift=UP * 0.2), FadeIn(nom_colab), run_time=1.5)
        with self.dire("Si vous préférez votre ordinateur, le cours vous donne les quatre commandes pour tout installer."):
            self.play(FadeIn(local, shift=UP * 0.2), FadeIn(nom_local), run_time=1.5)

        self.conclure(
            ["Sept blocs, découpés en semaines.",
             "Une semaine : cours, exercices, TP, quiz.",
             "Se tester avant de lire.",
             "Coder dans Colab, ou en local."],
            "À retenir : avancez semaine par semaine, et testez-vous avant de lire. "
            "Ouvrez maintenant Colab : votre premier code vous attend dans le cours. Bonne découverte !",
        )
