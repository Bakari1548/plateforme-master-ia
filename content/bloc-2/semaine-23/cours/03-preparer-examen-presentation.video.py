"""Vidéo d'introduction : préparer l'examen et la présentation (bloc 2, semaine 23, cours 3)."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def ouvrir(self, surtitre: str, intitule: str, phrase: str):
        """Titre trop long pour la largeur de l'écran : on le réduit au lieu de le couper."""
        with self.dire(phrase):
            haut = texte(surtitre, 24, DISCRET)
            grand = texte(intitule, 50)
            if grand.width > 12.4:
                grand.scale_to_fit_width(12.4)
            trait = Line(LEFT * 2.5, RIGHT * 2.5, color=ACCENT, stroke_width=4)
            ecran = VGroup(haut, grand, trait).arrange(DOWN, buff=0.35)
            self.play(FadeIn(haut, shift=UP * 0.2), Write(grand), run_time=1.6)
            self.play(FadeIn(trait), run_time=0.5)
        self.play(FadeOut(ecran), run_time=0.6)

    def construct(self):
        self.ouvrir(
            "Bloc 2 · Semaine 23 · Cours 3", "Préparer l’examen et la présentation",
            "Le bloc 2 touche à sa fin : deux épreuves vous attendent.",
        )

        # 1. Le fil rouge
        etapes = ["cadrer", "découper", "mesurer", "comparer", "régler", "interpréter", "rapporter"]
        chaine = VGroup(*[carte(texte(e, 22, ACCENT if i in (0, 6) else ENCRE), ACCENT if i in (0, 6) else DISCRET)
                          for i, e in enumerate(etapes)]).arrange(RIGHT, buff=0.35)
        chaine.scale_to_fit_width(12.4)
        idee = texte("un modèle ne vaut que par son évaluation honnête", 26, ORANGE).next_to(chaine, DOWN, buff=0.8)
        with self.dire("Les neuf semaines du bloc forment une seule chaîne : cadrer la décision, découper sans fuite, choisir la métrique, comparer, régler, interpréter, rapporter. Une idée les relie : un modèle ne vaut que par son évaluation honnête."):
            self.play(FadeIn(chaine, lag_ratio=0.15), run_time=1.6)
            self.play(FadeIn(idee), run_time=0.8)
        self.nettoyer()

        # 2. Les deux épreuves
        epreuves = VGroup(
            carte(VGroup(texte("examen du bloc", 26, ACCENT), texte("24 questions · 60 min", 20, DISCRET),
                         texte("seuil 70 % · 48 h pour retenter", 20, DISCRET)).arrange(DOWN, buff=0.12), ACCENT),
            carte(VGroup(texte("présentation du projet", 26, VERT), texte("6 diapositives · 10 min", 20, DISCRET),
                         texte("10 min de questions, sans notes", 20, DISCRET)).arrange(DOWN, buff=0.12), VERT),
        ).arrange(RIGHT, buff=0.8)
        with self.dire("L'examen : vingt-quatre questions tirées par thème, une heure, soixante-dix pour cent pour réussir. La présentation : six diapositives, dix minutes, puis dix minutes de questions, sans notes."):
            self.play(FadeIn(epreuves, lag_ratio=0.3), run_time=1.4)
        self.nettoyer()

        # 3. Les questions
        questions = VGroup(
            texte("« Pourquoi cette métrique ? »", 24, ENCRE),
            texte("« Comment savez-vous qu'il n'y a pas de fuite ? »", 24, ENCRE),
            texte("« Mieux qu'une règle simple ? De combien ? »", 24, ENCRE),
            texte("la réponse d'abord, un chiffre, la limite", 26, ACCENT),
        ).arrange(DOWN, buff=0.4)
        with self.dire("Certaines questions reviennent toujours. Une bonne réponse commence par la réponse, donne un chiffre, et reconnaît la limite. Je ne sais pas, voici comment je le vérifierais, vaut mieux qu'une invention."):
            self.play(FadeIn(questions, lag_ratio=0.3), run_time=1.6)

        self.conclure(
            ["Se tester, espacer, mélanger.",
             "L'examen : 24 questions, 70 %.",
             "Six diapositives, un message chacune.",
             "Répéter à voix haute, sans notes."],
            "À retenir : on défend bien ce qu'on a compris. Place au cours ! Bonne découverte.",
        )
