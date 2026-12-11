"""Vidéo d'introduction : les données déséquilibrées (bloc 2, semaine 17, cours 5)."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 2 · Semaine 17 · Cours 5", "Les données déséquilibrées",
            "Fraudes, pannes, maladies rares : les cas à détecter sont souvent les plus rares.",
        )

        # 1. Le piège
        points = VGroup(*[Dot(radius=0.06, color=ORANGE if k in (13, 57) else DISCRET) for k in range(100)])
        points.arrange_in_grid(5, 20, buff=0.22).shift(UP * 1.4)
        legende = texte("2 % de fraudes (en orange)", 24, ORANGE).next_to(points, DOWN, buff=0.3)
        bilan = VGroup(
            texte("« jamais de fraude » : exactitude 97,8 %", 26, ENCRE),
            texte("régression logistique : 98,4 %… mais 60 fraudes sur 111 manquées", 26, ROUGE),
        ).arrange(DOWN, buff=0.3).shift(DOWN * 1.2)
        with self.dire("Sur des transactions qui comptent deux pour cent de fraudes, un modèle qui ne signale jamais rien a déjà presque quatre-vingt-dix-huit pour cent d'exactitude."):
            self.play(LaggedStart(*[FadeIn(d) for d in points], lag_ratio=0.01), run_time=1.2)
            self.play(FadeIn(legende), FadeIn(bilan[0]), run_time=0.8)
        with self.dire("Et une régression logistique entraînée sans précaution fait à peine mieux : elle laisse passer plus de la moitié des fraudes. Les fraudes pèsent trop peu dans sa perte."):
            self.play(FadeIn(bilan[1]), run_time=0.8)
        self.nettoyer()

        # 2. Mesurer autrement
        mesures = liste(["rappel, précision et F1 de la classe rare",
                         "exactitude équilibrée : moyenne des rappels",
                         "précision moyenne plutôt que AUC ROC",
                         "découpages toujours stratifiés"], 28)
        with self.dire("On oublie donc l'exactitude. On mesure la classe rare, avec le rappel, la précision et le F1, ou l'exactitude équilibrée. On préfère la précision moyenne à l'AUC. Et on stratifie tous les découpages."):
            self.play(FadeIn(mesures, lag_ratio=0.3), run_time=2)
        self.nettoyer()

        # 3. Trois remèdes
        remedes = VGroup(
            carte(VGroup(texte("pondérer", 28, ACCENT), texte("class_weight", 20, DISCRET), texte("rappel 0,90", 22, ENCRE)).arrange(DOWN, buff=0.15), ACCENT),
            carte(VGroup(texte("rééchantillonner", 28, VERT), texte("dupliquer, SMOTE", 20, DISCRET), texte("même effet", 22, ENCRE)).arrange(DOWN, buff=0.15), VERT),
            carte(VGroup(texte("déplacer le seuil", 28, ORANGE), texte("seuil 0,212", 20, DISCRET), texte("F1 0,56 → 0,67", 22, ENCRE)).arrange(DOWN, buff=0.15), ORANGE),
        ).arrange(RIGHT, buff=0.5).shift(UP * 0.6)
        piege = encadre(texte("rééchantillonner après le découpage, jamais avant", 26, ROUGE)).shift(DOWN * 1.9)
        with self.dire("Trois remèdes existent : pondérer les classes, rééchantillonner l'entraînement, ou simplement abaisser le seuil. Tous font détecter plus de fraudes, au prix de fausses alertes."):
            self.play(FadeIn(remedes, lag_ratio=0.3), run_time=1.5)
        with self.dire("Attention à la fuite : si l'on duplique les fraudes avant de découper, des copies se retrouvent dans le test, et le score devient faussement parfait."):
            self.play(FadeIn(piege), run_time=0.8)

        self.conclure(
            ["L'exactitude trompe : comparez au modèle idiot.",
             "Mesurez la classe rare.",
             "Pondérer, rééchantillonner, déplacer le seuil.",
             "Rééchantillonner l'entraînement seulement."],
            "À retenir : sur des classes déséquilibrées, l'important est la classe rare. Place au cours ! Bonne découverte.",
        )
