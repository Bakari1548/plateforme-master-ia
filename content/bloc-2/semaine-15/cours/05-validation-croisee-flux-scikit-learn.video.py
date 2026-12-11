"""Vidéo d'introduction : validation croisée et flux scikit-learn (bloc 2, semaine 15, cours 5)."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 2 · Semaine 15 · Cours 5", "Validation croisée\net flux scikit-learn",
            "Dernier cours de la semaine : une méthode de travail complète, avec les outils de scikit-learn.",
        )

        # 1. La validation croisée
        scores = ["0,956", "0,967", "0,989", "0,956", "0,978"]
        lignes = VGroup()
        for tour in range(5):
            blocs = VGroup(*[Rectangle(width=1.1, height=0.55, stroke_width=0, fill_color=ORANGE if p == tour else ACCENT, fill_opacity=0.85) for p in range(5)]).arrange(RIGHT, buff=0.08)
            lignes.add(VGroup(texte(f"tour {tour + 1}", 22, DISCRET), blocs, texte(f"score {scores[tour]}", 22, ENCRE)).arrange(RIGHT, buff=0.4))
        lignes.arrange(DOWN, buff=0.22).shift(UP * 0.5)
        moyenne = texte("moyenne 0,969 ± 0,013", 28, VERT).next_to(lignes, DOWN, buff=0.4)
        with self.dire("Un seul ensemble de validation gaspille des données, et son score dépend du hasard. La validation croisée découpe les données en cinq parts."):
            self.play(FadeIn(lignes[0]), run_time=1)
        with self.dire("On entraîne cinq fois, en gardant chaque fois une part différente pour valider. Chaque exemple sert une fois à valider."):
            self.play(LaggedStart(*[FadeIn(l) for l in lignes[1:]], lag_ratio=0.4), run_time=2.5)
        with self.dire("On rapporte la moyenne des cinq scores, et leur écart-type, qui montre combien le score dépend du découpage."):
            self.play(FadeIn(moyenne), run_time=0.8)
        self.nettoyer()

        # 2. Le pipeline
        etapes = VGroup(
            encadre(texte("remplir les\nvaleurs manquantes", 22, ENCRE)),
            encadre(texte("standardiser", 22, ENCRE)),
            encadre(texte("modèle", 22, ACCENT)),
        ).arrange(RIGHT, buff=0.8).shift(UP * 0.8)
        fleches = VGroup(*[Arrow(etapes[i].get_right(), etapes[i + 1].get_left(), color=DISCRET, buff=0.1) for i in range(2)])
        cadre = SurroundingRectangle(etapes, color=VERT, buff=0.3)
        nom = texte("un pipeline : un seul objet, réentraîné sur chaque pli", 26, VERT).next_to(cadre, DOWN, buff=0.4)
        sans_fuite = texte("la préparation ne voit jamais les données de validation", 24, ENCRE).next_to(nom, DOWN, buff=0.3)
        with self.dire("La préparation des données fait partie du modèle. Un pipeline enchaîne les étapes de préparation et le modèle en un seul objet."):
            self.play(LaggedStart(*[FadeIn(e) for e in etapes], lag_ratio=0.3), Create(fleches), run_time=1.5)
            self.play(Create(cadre), FadeIn(nom), run_time=1)
        with self.dire("Réentraîné sur chaque pli, il garantit que la préparation ne voit jamais les données de validation : plus de fuite."):
            self.play(FadeIn(sans_fuite), run_time=0.8)
        self.nettoyer()

        # 3. GridSearchCV
        valeurs_c = ["0,01", "0,1", "1", "10", "100"]
        scores_c = [0.947, 0.971, 0.969, 0.956, 0.952]
        barres = VGroup()
        for i, (c, s) in enumerate(zip(valeurs_c, scores_c)):
            h = (s - 0.93) * 60
            rect = Rectangle(width=1.0, height=h, stroke_width=0, fill_color=VERT if i == 1 else ACCENT, fill_opacity=0.85).move_to([-4 + i * 2, -2.2, 0], aligned_edge=DOWN)
            barres.add(VGroup(rect, texte(f"C = {c}", 22, ENCRE).next_to(rect, DOWN, buff=0.15), texte(f"{s:.3f}".replace(".", ","), 22, ENCRE).next_to(rect, UP, buff=0.1)))
        titre_g = texte("GridSearchCV : chaque réglage évalué par validation croisée", 26, ENCRE).to_edge(UP, buff=0.5)
        test = encadre(texte("puis le test, une seule fois : 0,965", 26, ORANGE)).next_to(titre_g, DOWN, buff=0.4)
        with self.dire("Pour régler un hyperparamètre, on évalue chaque valeur candidate par validation croisée, et l'on garde la meilleure."):
            self.play(FadeIn(titre_g), run_time=0.8)
            self.play(LaggedStart(*[FadeIn(b, shift=UP * 0.2) for b in barres], lag_ratio=0.3), run_time=2)
        with self.dire("Le modèle retenu est alors évalué une seule fois sur le test. C'est ce score qu'on rapporte."):
            self.play(FadeIn(test), run_time=0.8)

        self.conclure(
            ["Validation croisée : k entraînements, k scores.",
             "Pipeline : préparation + modèle, sans fuite.",
             "GridSearchCV : régler par validation croisée.",
             "Test final, une seule fois."],
            "À retenir : découper, pipeline, valider et régler, puis tester une seule fois. Place au cours ! Bonne découverte.",
        )
