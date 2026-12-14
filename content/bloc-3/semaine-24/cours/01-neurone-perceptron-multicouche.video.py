"""Vidéo d'introduction : du neurone au perceptron multicouche (bloc 3, semaine 24, cours 1)."""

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
            "Bloc 3 · Semaine 24 · Cours 1", "Du neurone au perceptron multicouche",
            "Bienvenue dans le bloc 3 : tout commence par le neurone artificiel.",
        )

        # 1. Le neurone
        formule = MathTex(r"a = f(w \cdot x + b)", color=ENCRE).scale(1.4).shift(UP * 1.2)
        notes = VGroup(
            texte("combinaison linéaire, puis activation", 26, DISCRET),
            texte("avec la sigmoïde : la régression logistique", 26, ACCENT),
        ).arrange(DOWN, buff=0.35).next_to(formule, DOWN, buff=0.8)
        with self.dire("Un neurone calcule une combinaison linéaire de ses entrées, puis applique une activation. Avec la sigmoïde, c'est la régression logistique du bloc 2."):
            self.play(Write(formule), run_time=1.2)
            self.play(FadeIn(notes, lag_ratio=0.3), run_time=1.0)
        self.nettoyer()

        # 2. Le XOR
        axes = Axes(x_range=[-0.5, 1.5, 1], y_range=[-0.5, 1.5, 1], x_length=4, y_length=4,
                    axis_config={"color": DISCRET}).shift(LEFT * 3)
        points = VGroup(*[Dot(axes.c2p(a, b), radius=0.14, color=(ORANGE if a != b else ACCENT))
                          for a, b in [(0, 0), (0, 1), (1, 0), (1, 1)]])
        texte_xor = VGroup(
            texte("XOR : aucune droite", 28, ROUGE),
            texte("ne sépare les couleurs", 28, ROUGE),
            texte("une couche cachée", 28, VERT),
            texte("transforme l'espace", 28, VERT),
        ).arrange(DOWN, buff=0.3).shift(RIGHT * 3)
        with self.dire("Mais un seul neurone trace une frontière droite. Pour le ou exclusif, aucune droite ne sépare les deux classes. Une couche cachée transforme l'espace, et le problème devient séparable."):
            self.play(Create(axes), FadeIn(points), run_time=1.2)
            self.play(FadeIn(texte_xor, lag_ratio=0.3), run_time=1.4)
        self.nettoyer()

        # 3. Le réseau des chiffres
        couches = VGroup(
            carte(VGroup(texte("64", 30, ENCRE), texte("pixels", 20, DISCRET)).arrange(DOWN, buff=0.1), DISCRET),
            carte(VGroup(texte("32", 30, ACCENT), texte("ReLU", 20, DISCRET)).arrange(DOWN, buff=0.1), ACCENT),
            carte(VGroup(texte("10", 30, VERT), texte("softmax", 20, DISCRET)).arrange(DOWN, buff=0.1), VERT),
        ).arrange(RIGHT, buff=1.2).shift(UP * 0.5)
        fleches = VGroup(*[Arrow(couches[i].get_right(), couches[i + 1].get_left(), color=DISCRET, buff=0.1)
                           for i in range(2)])
        compte = texte("2 410 paramètres", 28, ORANGE).next_to(couches, DOWN, buff=0.8)
        with self.dire("Notre réseau de la semaine reconnaît des chiffres manuscrits : soixante-quatre pixels, trente-deux neurones cachés, dix sorties. Deux mille quatre cent dix paramètres."):
            self.play(FadeIn(couches, lag_ratio=0.3), Create(fleches), run_time=1.4)
            self.play(FadeIn(compte), run_time=0.6)

        self.conclure(
            ["Neurone : linéaire, puis activation.",
             "Un neurone seul : frontière droite.",
             "La couche cachée transforme l'espace.",
             "Sans activation, la profondeur ne sert à rien."],
            "À retenir : un réseau de neurones empile des couches simples. Place au cours ! Bonne découverte.",
        )
