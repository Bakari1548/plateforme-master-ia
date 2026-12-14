"""Vidéo d'introduction : rédiger un rapport technique (bloc 2, semaine 23, cours 2)."""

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
            "Bloc 2 · Semaine 23 · Cours 2", "Rédiger un rapport technique",
            "Un modèle que personne ne comprend n'est pas utilisé.",
        )

        # 1. La pyramide inversée
        sections = ["résumé pour décideur", "question et contexte", "données, provenance, licence", "méthode",
                    "résultats et incertitude", "limites et risques", "recommandations", "annexes : reproduire"]
        largeurs = [7.6, 7.0, 6.4, 5.8, 5.2, 4.6, 4.0, 3.4]
        couleurs = [ACCENT, ENCRE, ENCRE, DISCRET, DISCRET, ORANGE, VERT, DISCRET]
        blocs = VGroup(*[
            VGroup(RoundedRectangle(width=l, height=0.5, corner_radius=0.08, color=c, stroke_width=2),
                   texte(s, 20, c))
            for s, l, c in zip(sections, largeurs, couleurs)
        ]).arrange(DOWN, buff=0.1)
        with self.dire("Un rapport suit une pyramide inversée : le résumé pour décideur d'abord, puis la question, les données et leur licence, la méthode, les résultats, les limites, les recommandations, et enfin de quoi tout refaire."):
            self.play(FadeIn(blocs, lag_ratio=0.15), run_time=2.0)
        self.nettoyer()

        # 2. Le résumé
        resume = VGroup(
            texte("visiter 20 % des points", 26, ENCRE),
            texte("→ 34 % des pannes, contre 20 % au hasard", 26, ACCENT),
            texte("1,7 fois plus de pannes, mêmes visites", 26, VERT),
            texte("limite : inutile à Kailahun", 24, ROUGE),
        ).arrange(DOWN, buff=0.35)
        with self.dire("Le résumé dit la question, le gain comparé à une référence, dans des mots que tout le monde comprend, et la limite principale. Pas de nom d'algorithme, pas de jargon."):
            self.play(FadeIn(resume, lag_ratio=0.3), run_time=1.6)
        self.nettoyer()

        # 3. Les règles d'écriture
        regles = VGroup(
            texte("0,4213 → 0,42 (de 0,38 à 0,46 selon le pli)", 24, ENCRE),
            texte("« entraîne » → « est associé à »", 24, ORANGE),
            texte("« des limites » → « inutile à Kailahun »", 24, ROUGE),
            texte("CC BY-SA : citer, signaler, partager à l'identique", 24, VERT),
        ).arrange(DOWN, buff=0.4)
        with self.dire("Chaque chiffre vient avec sa référence et son incertitude. On remplace les phrases causales par des associations, les limites vagues par des limites précises. Et l'on respecte la licence des données."):
            self.play(FadeIn(regles, lag_ratio=0.3), run_time=1.6)

        self.conclure(
            ["La conclusion d'abord.",
             "Un gain comparé à une référence.",
             "Incertitude, limites précises, bons verbes.",
             "Licence, fiches et reproductibilité."],
            "À retenir : un rapport dit ce que le modèle sait faire, et ce qu'il ne sait pas faire. Place au cours ! Bonne découverte.",
        )
