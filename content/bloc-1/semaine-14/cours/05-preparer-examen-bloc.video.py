"""Vidéo d'introduction : préparer l'examen du bloc (bloc 1, semaine 14, cours 5)."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 14 · Cours 5", "Préparer\nl'examen du bloc",
            "Douze semaines de mathématiques pour l'IA s'achèvent. Ce dernier cours vous aide à réviser et à réussir l'examen du bloc.",
        )

        # 1. La chaîne du bloc
        etapes = [
            ("Algèbre linéaire", "S3-6", ACCENT),
            ("Calcul différentiel", "S7-8", ACCENT),
            ("Probabilités", "S9-10", ORANGE),
            ("Statistique", "S11-12", ORANGE),
            ("Optimisation", "S13", VERT),
            ("Information", "S14", VERT),
        ]
        boites = VGroup()
        for nom, semaines, couleur in etapes:
            boites.add(encadre(VGroup(texte(nom, 22, couleur), texte(semaines, 18, DISCRET)).arrange(DOWN, buff=0.1)))
        boites.arrange_in_grid(2, 3, buff=(0.6, 0.6)).shift(UP * 0.6)
        idee = encadre(texte("entraîner un modèle = minimiser une perte\ncalculée sur des données incertaines", 26, ENCRE)).shift(DOWN * 2.3)
        with self.dire("Le bloc forme une chaîne : l'algèbre linéaire et le calcul différentiel, puis les probabilités et la statistique, enfin l'optimisation et la théorie de l'information."):
            self.play(LaggedStart(*[FadeIn(b, shift=UP * 0.2) for b in boites], lag_ratio=0.25), run_time=2.5)
        with self.dire("Tout converge vers une même idée : entraîner un modèle, c'est minimiser une perte calculée sur des données incertaines."):
            self.play(FadeIn(idee), run_time=1)
        self.nettoyer()

        # 2. L'examen
        infos = VGroup(
            texte("24 questions tirées par thème", 28, ENCRE),
            texte("60 minutes", 28, ENCRE),
            texte("seuil de réussite : 70 % (17 sur 24)", 28, VERT),
            texte("nouvelle tentative possible après 48 heures", 28, ENCRE),
            texte("réussite : le bloc 2 s'ouvre", 28, ACCENT),
        ).arrange(DOWN, buff=0.35, aligned_edge=LEFT)
        with self.dire("L'examen compte vingt-quatre questions tirées au hasard dans chaque thème, en soixante minutes. Il faut soixante-dix pour cent pour le réussir. En cas d'échec, on peut le repasser après quarante-huit heures, avec la liste des semaines à revoir. Sa réussite ouvre le bloc deux."):
            self.play(LaggedStart(*[FadeIn(i, shift=RIGHT * 0.2) for i in infos], lag_ratio=0.4), run_time=3)
        self.nettoyer()

        # 3. Réviser efficacement
        peu = VGroup(texte("marche peu", 28, ROUGE), liste(["relire ses notes", "surligner", "tout revoir la veille"], 24)).arrange(DOWN, buff=0.35, aligned_edge=LEFT)
        bien = VGroup(texte("marche", 28, VERT), liste(["se tester sans le cours", "espacer les séances", "mélanger les semaines", "expliquer à voix haute"], 24)).arrange(DOWN, buff=0.35, aligned_edge=LEFT)
        colonnes = VGroup(peu, bien).arrange(RIGHT, buff=2, aligned_edge=UP).shift(UP * 0.4)
        conseil = encadre(texte("refaites les quiz sans notes, puis retravaillez vos erreurs", 26, ACCENT)).shift(DOWN * 2.4)
        with self.dire("Pour réviser, relire ses notes donne une impression de maîtrise, mais marche peu."):
            self.play(FadeIn(peu), run_time=1)
        with self.dire("Ce qui marche : se tester sans regarder le cours, espacer les séances, mélanger les semaines, et expliquer à voix haute. Commencez par refaire les quiz sans notes, puis retravaillez vos erreurs."):
            self.play(FadeIn(bien), run_time=1.2)
            self.play(FadeIn(conseil), run_time=0.8)

        self.conclure(
            ["Le bloc : des données, une perte, une minimisation.",
             "Examen : 24 questions, 60 min, seuil 70 %.",
             "Se tester, espacer, mélanger.",
             "Fiche de synthèse écrite de mémoire."],
            "À retenir : on révise en se testant, pas en relisant. Bonne révision, et bonne chance pour l'examen !",
        )
