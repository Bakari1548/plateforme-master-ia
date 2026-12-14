"""Vidéo d'introduction : analyser les erreurs et interpréter (bloc 2, semaine 23, cours 1)."""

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
            "Bloc 2 · Semaine 23 · Cours 1", "Analyser les erreurs et interpréter",
            "Un score global cache toujours des disparités.",
        )

        # 1. Par district
        lignes = tableau([["district", "ROC-AUC", "part visitée"], ["Kailahun", "0,51", "34 %"],
                          ["Kono", "0,62", "5 %"], ["Kambia", "0,64", "46 %"], ["Bo", "0,70", "26 %"]],
                         taille=24, largeur=3.0, hauteur=0.62).shift(UP * 0.6)
        message = texte("presque au hasard à Kailahun", 26, ROUGE).to_edge(DOWN, buff=1.0)
        with self.dire("District par district, le modèle classe presque au hasard à Kailahun. Et il envoie près de la moitié des équipes à Kambia, presque personne à Kono."):
            self.play(FadeIn(lignes), run_time=1.2)
            self.play(FadeIn(message), run_time=0.8)
        self.nettoyer()

        # 2. Pannes manquées et interprétation
        cartes = VGroup(
            carte(VGroup(texte("pannes trouvées", 24, VERT), texte("profils atypiques", 20, DISCRET)).arrange(DOWN, buff=0.1), VERT),
            carte(VGroup(texte("pannes manquées", 24, ROUGE), texte("pompes ordinaires", 20, DISCRET)).arrange(DOWN, buff=0.1), ROUGE),
        ).arrange(RIGHT, buff=0.8).shift(UP * 0.8)
        suite = VGroup(
            texte("la chefferie servait à mémoriser", 24, ENCRE),
            texte("sans position : PR-AUC 0,409 → 0,421", 24, ACCENT),
        ).arrange(DOWN, buff=0.3).next_to(cartes, DOWN, buff=0.7)
        with self.dire("Le modèle trouve les pannes atypiques et manque les pompes ordinaires, que rien dans l'inventaire ne distingue. L'interprétation montre qu'il mémorisait les chefferies : sans les variables de position, il fait un peu mieux."):
            self.play(FadeIn(cartes, lag_ratio=0.3), run_time=1.2)
            self.play(FadeIn(suite, lag_ratio=0.3), run_time=1.2)
        self.nettoyer()

        # 3. Association ou effet
        effets = tableau([["méthode", "effet estimé"], ["comparaison brute", "−16,0 points"],
                          ["ajusté sans richesse", "−13,9 points"], ["ajusté avec richesse", "−4,0 points"],
                          ["effet vrai", "−3,6 points"]], taille=24, largeur=3.8, hauteur=0.62).shift(UP * 0.4)
        note = texte("jeu SYNTHÉTIQUE : on connaît la vérité", 24, ORANGE).to_edge(DOWN, buff=0.9)
        with self.dire("Sur un jeu synthétique, l'eau améliorée réduit le retard de croissance de trois virgule six points. La comparaison brute en trouve seize : la richesse explique l'essentiel. Seul l'ajustement sur ce facteur de confusion s'approche de la vérité."):
            self.play(FadeIn(effets), run_time=1.2)
            self.play(FadeIn(note), run_time=0.8)

        self.conclure(
            ["Erreurs par sous-groupes.",
             "Décrire les erreurs coûteuses.",
             "Interpréter pour améliorer.",
             "Association n'est pas effet ; l'équité se décide."],
            "À retenir : un bon modèle se comprend avant de se déployer. Place au cours ! Bonne découverte.",
        )
