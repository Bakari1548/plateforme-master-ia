"""Vidéo d'introduction : cadrer un problème et choisir une métrique (bloc 2, semaine 22, cours 1)."""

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
            "Bloc 2 · Semaine 22 · Cours 1", "Cadrer un problème et choisir une métrique",
            "Place au projet du bloc : des données réelles, et une vraie décision à éclairer.",
        )

        # 1. Le contexte
        contexte = VGroup(
            texte("Sierra Leone : 18 014 points d'eau recensés en 2016", 28, ENCRE),
            texte("27,2 % sans eau le jour du relevé", 28, ROUGE),
            texte("Water Point Data Exchange, via HDX · licence CC BY-SA", 22, DISCRET),
        ).arrange(DOWN, buff=0.4).shift(UP * 0.6)
        with self.dire("Notre projet porte sur les points d'eau de la Sierra Leone : forages, puits, bornes-fontaines. Dans l'inventaire national de 2016, plus d'un sur quatre ne donnait pas d'eau le jour du relevé. Les données sont publiques, sous licence ouverte."):
            self.play(FadeIn(contexte, lag_ratio=0.4), run_time=1.6)
        self.nettoyer()

        # 2. Six questions
        questions = VGroup(*[
            texte(t, 24, ENCRE) for t in [
                "1. Quelle décision ?  visiter 20 % des points",
                "2. Quelle unité ?  un point d'eau",
                "3. Quelle cible ?  pas d'eau le jour du relevé",
                "4. Quand prédit-on ?  avant la visite",
                "5. Quelles données ?  l'inventaire de 2016",
                "6. Quel succès ?  plus de pannes trouvées qu'au hasard",
            ]
        ]).arrange(DOWN, aligned_edge=LEFT, buff=0.25)
        with self.dire("Pour transformer une question vague en problème d'apprentissage, on répond à six questions. La quatrième est décisive : on prédit avant la visite, donc on n'utilise que ce que l'inventaire connaît déjà."):
            self.play(FadeIn(questions, lag_ratio=0.15), run_time=2)
        self.nettoyer()

        # 3. La métrique
        metr = VGroup(
            texte("exactitude : 72,8 % en disant toujours « ça marche »", 24, ROUGE),
            texte("rappel et précision à 20 % de visites", 26, ACCENT),
            texte("au hasard : 20 % des pannes trouvées, 27,2 % de visites utiles", 22, DISCRET),
            texte("PR-AUC pour comparer, à côté de la référence 0,272", 26, ACCENT),
        ).arrange(DOWN, buff=0.35)
        with self.dire("L'exactitude est trompeuse : en disant toujours que le point fonctionne, on a raison près de trois fois sur quatre, sans trouver une seule panne. La décision fixe la métrique : combien de pannes trouve-t-on en visitant vingt pour cent des points ?"):
            self.play(FadeIn(metr, lag_ratio=0.3), run_time=1.8)
        self.nettoyer()

        # 4. Évaluer comme on utilisera
        schemas = VGroup(*[
            carte(VGroup(texte(t, 22, c), texte(s, 18, DISCRET)).arrange(DOWN, buff=0.1), c)
            for t, s, c in [("aléatoire", "mêmes zones", DISCRET), ("par chefferie", "zones nouvelles", ACCENT),
                            ("autre relevé", "autre année, autre ONG", ORANGE)]
        ]).arrange(RIGHT, buff=0.4)
        with self.dire("Enfin, l'évaluation doit imiter l'usage. Si le modèle doit servir dans des chefferies nouvelles, on valide par chefferie, et pas au hasard."):
            self.play(FadeIn(schemas, lag_ratio=0.3), run_time=1.4)

        self.conclure(
            ["Décision, unité, cible, moment, données, succès.",
             "Seulement ce qu'on sait avant la visite.",
             "La décision fixe la métrique.",
             "Évaluer comme on utilisera le modèle."],
            "À retenir : un bon cadrage évite des semaines de travail inutile. Place au cours ! Bonne découverte.",
        )
