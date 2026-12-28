"""Vidéo d'introduction : vecteurs et opérations (bloc 1, semaine 3, cours 1)."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403

U = 0.85


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 3 · Cours 1", "Vecteurs et opérations",
            "Bienvenue dans le bloc un, consacré à l'algèbre linéaire. On commence par l'objet de base de toute l'IA : le vecteur.",
        )

        # 1. Pour un modèle, tout est vecteur
        exemples = [
            ("un client", "(âge, revenu, achats)", "3 nombres", ACCENT),
            ("une image 28 × 28", "un nombre par pixel", "784 nombres", ORANGE),
            ("un mot", "un plongement", "quelques centaines de nombres", VERT),
        ]
        cartes = VGroup(*[
            carte(VGroup(texte(a, 28, c), texte(b, 22, DISCRET), texte(n, 26)).arrange(DOWN, buff=0.15), c)
            for a, b, n, c in exemples
        ]).arrange(RIGHT, buff=0.4)
        cartes.scale_to_fit_width(13)
        with self.dire(
            "Pour un modèle d'IA, tout est vecteur. Un client, décrit par son âge, son revenu et ses achats : trois nombres. "
            "Une petite image : sept cent quatre-vingt-quatre nombres. Et même un mot, représenté par quelques centaines de nombres."
        ):
            for c in cartes:
                self.play(FadeIn(c, shift=UP * 0.2), run_time=1.2)
        self.nettoyer()

        # 2. L'addition : bout à bout
        fond, plan = plans(U)
        u = vecteur(2, 1, VERT, U)
        v = vecteur(1, 3, ORANGE, U)
        noms = VGroup(MathTex(r"\vec u = (2, 1)", color=VERT).next_to(u.get_end(), DOWN + RIGHT, buff=0.1),
                      MathTex(r"\vec v = (1, 3)", color=ORANGE).next_to(v.get_end(), LEFT, buff=0.1))
        with self.dire("Première opération : additionner deux vecteurs. Voici u, et voici v."):
            self.play(FadeIn(fond), Create(plan), run_time=1)
            self.play(GrowArrow(u), GrowArrow(v), FadeIn(noms), run_time=1.5)
        v_deplace = Arrow(point(2, 1, U), point(3, 4, U), buff=0, color=ORANGE, stroke_width=6)
        somme = Arrow(ORIGIN, point(3, 4, U), buff=0, color=ACCENT, stroke_width=7)
        nom_somme = encadre(MathTex(r"\vec u + \vec v = (3, 4)", color=ACCENT)).next_to(somme.get_end(), RIGHT, buff=0.2)
        parallelogramme = Polygon(ORIGIN, point(2, 1, U), point(3, 4, U), point(1, 3, U), stroke_width=0, fill_color=ACCENT,
                                  fill_opacity=0.15)
        with self.dire("Pour les additionner, on les met bout à bout : la somme va de l'origine au bout du second."):
            self.play(TransformFromCopy(v, v_deplace), run_time=1.5)
            self.play(GrowArrow(somme), FadeIn(nom_somme), FadeIn(parallelogramme), run_time=1.5)
        calcul = encadre(MathTex(r"(2 + 1,\; 1 + 3) = (3, 4)", color=ENCRE)).to_corner(UL, buff=0.4)
        with self.dire("C'est la diagonale du parallélogramme. Et par le calcul, tout se fait composante par composante."):
            self.play(Indicate(parallelogramme, color=ACCENT, scale_factor=1.03), FadeIn(calcul), run_time=1.8)
        self.nettoyer()

        # 3. La multiplication par un nombre
        fond, plan = plans(U)
        droite = DashedLine(point(-4.5, -2.25, U), point(6.5, 3.25, U), color=DISCRET, stroke_width=2)
        u = vecteur(2, 1, VERT, U)
        multiples = [(2, ORANGE, r"2\vec u"), (0.5, ACCENT, r"0{,}5\,\vec u"), (-1, ROUGE, r"-\vec u")]
        with self.dire("Deuxième opération : multiplier un vecteur par un nombre."):
            self.play(FadeIn(fond), Create(plan), GrowArrow(u), run_time=1.2)
        with self.dire("On allonge la flèche, on la raccourcit, ou on la retourne si le nombre est négatif. Elle reste toujours sur la même droite."):
            self.play(Create(droite), run_time=0.8)
            for k, couleur, nom in multiples:
                fleche_k = vecteur(2 * k, k, couleur, U).set_stroke(width=5)
                etiquette = encadre(MathTex(nom, color=couleur), marge=0.06).next_to(fleche_k.get_end(), UP + LEFT, buff=0.1)
                self.play(TransformFromCopy(u, fleche_k), FadeIn(etiquette), run_time=1.2)
        espace = encadre(texte("addition + multiplication = un espace vectoriel", 28, ACCENT)).to_edge(DOWN, buff=0.5)
        with self.dire("Ces deux opérations, avec leurs règles de calcul habituelles, définissent un espace vectoriel : le cadre de tout le bloc."):
            self.play(FadeIn(espace, shift=UP * 0.2), run_time=1.2)

        self.conclure(
            ["Un vecteur : une liste de nombres, ou une flèche.",
             "Addition : bout à bout, composante par composante.",
             "Multiplier par un nombre : allonger, raccourcir, retourner."],
            "À retenir : on additionne des vecteurs bout à bout, et on les multiplie par un nombre en restant sur la même droite. "
            "Place au cours ! Bonne découverte.",
        )
