"""Vidéo d'introduction : le test de diagnostic (bloc 0, semaine 1, cours 2)."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403

DOMAINES = ["Analyse", "Plusieurs variables", "Algèbre linéaire", "Probabilités", "Statistiques"]
# Un exemple de résultat : 1 = réponse juste, 0 = fausse
RESULTATS = [[1, 1, 1, 1, 1], [1, 1, 0, 1, 0], [1, 1, 1, 1, 1], [1, 0, 0, 1, 0], [0, 1, 0, 0, 0]]
ETIQUETTES = {"Maîtrisé": VERT, "À revoir": ORANGE, "À apprendre": ROUGE}


def etiquette(score: int) -> str:
    return "Maîtrisé" if score == 5 else "À revoir" if score >= 3 else "À apprendre"


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 0 · Semaine 1 · Cours 2", "Le test de diagnostic",
            "Ce cours présente le test de diagnostic. Ce n'est pas un examen : c'est une photographie de ce que vous savez déjà.",
        )

        # 1. Cinq domaines, cinq questions chacun
        lignes = VGroup()
        for nom in DOMAINES:
            pastilles = VGroup(*[Circle(radius=0.17, stroke_color=DISCRET, stroke_width=2) for _ in range(5)])
            pastilles.arrange(RIGHT, buff=0.22)
            lignes.add(VGroup(texte(nom, 28), pastilles))
        for ligne in lignes:
            ligne[1].next_to(ligne[0], RIGHT, buff=0.5)
        lignes.arrange(DOWN, aligned_edge=LEFT, buff=0.35).shift(LEFT * 1.5)
        for ligne in lignes:
            ligne[1].set_x(1.6)
        with self.dire(
            "Le test couvre les cinq domaines de maths dont le parcours a besoin, avec cinq questions par domaine : "
            "analyse, fonctions de plusieurs variables, algèbre linéaire, probabilités et statistiques."
        ):
            for ligne in lignes:
                self.play(FadeIn(ligne[0], shift=RIGHT * 0.2), FadeIn(ligne[1]), run_time=0.7)

        regles = liste(["une seule fois", "sans aide", "on peut le reprendre plus tard"], 24, DISCRET)
        regles.to_corner(UR, buff=0.5)
        with self.dire(
            "Il se passe une seule fois, et sans aide. Si vous cherchez les réponses, le résultat ne dira plus rien de vous. "
            "Et si vous êtes interrompu, vous le reprenez là où vous l'avez laissé."
        ):
            self.play(LaggedStart(*[FadeIn(r, shift=LEFT * 0.2) for r in regles], lag_ratio=0.4), run_time=2.5)
        self.play(FadeOut(regles), run_time=0.4)

        # 2. Le résultat, domaine par domaine
        with self.dire("Voici un exemple de résultat. Chaque pastille est une question : verte si la réponse est juste."):
            for ligne, resultats in zip(lignes, RESULTATS):
                self.play(*[p.animate.set_fill(VERT if r else ROUGE, opacity=0.85).set_stroke(VERT if r else ROUGE)
                            for p, r in zip(ligne[1], resultats)], run_time=0.5)

        badges = VGroup()
        for ligne, resultats in zip(lignes, RESULTATS):
            nom = etiquette(sum(resultats))
            badge = carte(texte(nom, 22, ETIQUETTES[nom]), ETIQUETTES[nom], 0.12).next_to(ligne[1], RIGHT, buff=0.5)
            badges.add(badge)
        with self.dire(
            "Chaque domaine reçoit alors une étiquette. Maîtrisé : vous pourrez survoler les semaines correspondantes. "
            "À revoir : vous les suivrez normalement. À apprendre : la notion est nouvelle, prévoyez plus de temps."
        ):
            for b in badges:
                self.play(FadeIn(b, shift=LEFT * 0.2), run_time=0.6)
        self.nettoyer()

        # 3. Un plan de révision
        plan = VGroup(
            texte("Votre plan de révision", 32, ACCENT),
            liste(["Plusieurs variables : cours 6", "Probabilités : cours 7", "Statistiques : cours 8 (tous les exercices)"], 26),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.4)
        conseil = texte("Un résultat faible n'est pas un échec : il dit où mettre votre énergie.", 26, DISCRET)
        conseil.to_edge(DOWN, buff=0.8)
        with self.dire(
            "Le cours vous aide ensuite à en tirer un plan de révision : vous savez où mettre votre énergie. "
            "Et retenez-le : un résultat faible n'est pas un échec."
        ):
            self.play(FadeIn(plan, shift=UP * 0.2), run_time=1.5)
            self.play(FadeIn(conseil), run_time=1)

        self.conclure(
            ["Cinq domaines, cinq questions chacun.",
             "Une seule fois, sans aide.",
             "Maîtrisé, à revoir, à apprendre :",
             "un plan de révision sur mesure."],
            "À retenir : répondez honnêtement, le test sert à vous faire gagner du temps. Bon test !",
        )
