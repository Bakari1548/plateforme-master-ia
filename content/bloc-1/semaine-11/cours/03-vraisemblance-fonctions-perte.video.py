"""Vidéo d'introduction : de la vraisemblance aux fonctions de perte (bloc 1, semaine 11, cours 3)."""

import sys
from pathlib import Path


sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 11 · Cours 3", "De la vraisemblance\naux fonctions de perte",
            "Pourquoi l'erreur quadratique ? Pourquoi l'entropie croisée ? Ces fonctions de perte ne sont pas choisies au hasard : elles découlent du maximum de vraisemblance.",
        )

        # 1. Le principe
        chaine = VGroup(
            encadre(texte("hypothèse\nsur le bruit", 26, ENCRE)),
            encadre(texte("vraisemblance", 26, ENCRE)),
            encadre(texte("perte =\n− log-vraisemblance", 26, ACCENT)),
        ).arrange(RIGHT, buff=1.0)
        fleches = VGroup(*[Arrow(chaine[i].get_right(), chaine[i + 1].get_left(), color=DISCRET, buff=0.1) for i in range(2)])
        with self.dire("Le principe est toujours le même : on fait une hypothèse sur le bruit des données, on écrit la vraisemblance, et la perte à minimiser est l'opposé de la log-vraisemblance."):
            self.play(FadeIn(chaine[0]), run_time=0.7)
            self.play(GrowArrow(fleches[0]), FadeIn(chaine[1]), run_time=0.9)
            self.play(GrowArrow(fleches[1]), FadeIn(chaine[2]), run_time=0.9)
        self.nettoyer()

        # 2. Trois bruits, trois pertes
        lignes = [
            ("bruit normal", r"\sum (y_i - \hat y_i)^2", "erreur quadratique", ACCENT),
            ("bruit de Laplace", r"\sum |y_i - \hat y_i|", "erreur absolue", ORANGE),
            ("sortie de Bernoulli", r"-\sum y_i \log \hat p_i + (1-y_i)\log(1-\hat p_i)", "entropie croisée", VERT),
        ]
        tableau = VGroup()
        for hyp, formule, nom, couleur in lignes:
            ligne = VGroup(
                texte(hyp, 26, ENCRE),
                MathTex(formule, color=couleur, font_size=34),
                texte(nom, 24, couleur),
            )
            tableau.add(ligne)
        for ligne in tableau:
            ligne[0].move_to([-4.8, 0, 0])
            ligne[1].move_to([0.6, 0, 0])
            ligne[2].move_to([0.6, -0.5, 0])
        for i, ligne in enumerate(tableau):
            ligne.shift(UP * (2 - i * 1.8))
        with self.dire("Si le bruit suit une loi normale, on retrouve l'erreur quadratique : la régression linéaire classique."):
            self.play(FadeIn(tableau[0]), run_time=1)
        with self.dire("Avec un bruit de Laplace, aux queues plus épaisses, on obtient l'erreur absolue, bien moins sensible aux valeurs aberrantes."):
            self.play(FadeIn(tableau[1]), run_time=1)
        with self.dire("Et pour une sortie oui ou non, une loi de Bernoulli, on obtient l'entropie croisée : la perte de la régression logistique et des classifieurs."):
            self.play(FadeIn(tableau[2]), run_time=1)
        self.nettoyer()

        # 3. Moyenne contre médiane
        valeurs = [2, 3, 3, 4, 30]
        rep = axes((0, 32, 2), (0, 1, 1), 11, 0.01).shift(UP * 0.6)
        rep.y_axis.set_opacity(0)
        points = VGroup(*[Dot(rep.c2p(v, 0) + UP * (0.25 if v == 3 and i == 2 else 0), radius=0.1, color=ENCRE) for i, v in enumerate(valeurs)])
        titre_r = texte("revenus (k€) : 2, 3, 3, 4, 30", 28, ENCRE).to_edge(UP, buff=0.6)
        moyenne = VGroup(Line(rep.c2p(8.4, 0) + DOWN * 0.5, rep.c2p(8.4, 0) + UP * 0.8, color=ACCENT, stroke_width=4))
        moyenne.add(texte("moyenne 8,4\n(perte quadratique)", 22, ACCENT).next_to(moyenne[0], DOWN, buff=0.15))
        mediane = VGroup(Line(rep.c2p(3, 0) + DOWN * 0.5, rep.c2p(3, 0) + UP * 0.8, color=ORANGE, stroke_width=4))
        mediane.add(texte("médiane 3\n(perte absolue)", 22, ORANGE).next_to(mediane[0], UP, buff=0.15))
        with self.dire("Un exemple concret : cinq revenus, dont un très élevé. Quelle valeur unique les résume le mieux ?"):
            self.play(FadeIn(titre_r), Create(rep), run_time=1)
            self.play(LaggedStart(*[FadeIn(p, scale=0.5) for p in points], lag_ratio=0.2), run_time=1.2)
        with self.dire("La perte quadratique donne la moyenne, huit virgule quatre, tirée par la valeur extrême. La perte absolue donne la médiane, trois, qui reste au milieu du groupe."):
            self.play(FadeIn(moyenne), run_time=1)
            self.play(FadeIn(mediane), run_time=1)
        bilan = encadre(texte("choisir une perte, c'est choisir une hypothèse sur le bruit", 26, VERT)).to_edge(DOWN, buff=0.7)
        with self.dire("Choisir une perte, c'est donc choisir une hypothèse sur ses données."):
            self.play(FadeIn(bilan), run_time=1)

        self.conclure(
            ["Perte = − log-vraisemblance.",
             "Bruit normal → erreur quadratique.",
             "Bruit de Laplace → erreur absolue (robuste).",
             "Sortie oui/non → entropie croisée."],
            "À retenir : derrière chaque fonction de perte se cache une hypothèse probabiliste. Place au cours ! Bonne découverte.",
        )
