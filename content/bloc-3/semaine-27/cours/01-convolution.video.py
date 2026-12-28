"""Vidéo d'introduction : la convolution (bloc 3, semaine 27, cours 1)."""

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
            "Bloc 3 · Semaine 27 · Cours 1", "La convolution",
            "Cette semaine, on traite des images avec les réseaux convolutifs.",
        )

        # 1. Le calcul
        calcul = VGroup(
            MathTex(r"\begin{pmatrix} 0&0&0&0&0\\ 0&1&1&1&0\\ 0&1&1&1&0\\ 0&1&1&1&0\\ 0&0&0&0&0 \end{pmatrix}", color=ENCRE),
            MathTex(r"\star", color=DISCRET),
            MathTex(r"\begin{pmatrix} -1&0&1\\ -1&0&1\\ -1&0&1 \end{pmatrix}", color=ACCENT),
            MathTex(r"=", color=DISCRET),
            MathTex(r"\begin{pmatrix} 2&0&-2\\ 3&0&-3\\ 2&0&-2 \end{pmatrix}", color=VERT),
        ).arrange(RIGHT, buff=0.35).scale(0.85).shift(UP * 0.5)
        note = texte("un filtre qui glisse : un produit scalaire par position", 24, DISCRET).to_edge(DOWN, buff=1.0)
        with self.dire("On fait glisser un petit filtre sur l'image, et l'on calcule à chaque position un produit scalaire. Ce filtre répond positivement sur le bord gauche du carré, négativement sur le bord droit : c'est un détecteur de bords."):
            self.play(FadeIn(calcul, lag_ratio=0.2), run_time=1.8)
            self.play(FadeIn(note), run_time=0.6)
        self.nettoyer()

        # 2. Taille et paramètres
        regles = VGroup(
            MathTex(r"\text{sortie} = \left\lfloor \frac{n + 2p - k}{s} \right\rfloor + 1", color=ENCRE),
            texte("Conv2d(3, 16, 3) : 448 paramètres", 26, ACCENT),
            texte("quelle que soit la taille de l'image", 24, DISCRET),
        ).arrange(DOWN, buff=0.5)
        with self.dire("La taille de sortie dépend du filtre, du remplissage et du pas. Et une couche de seize filtres sur une image en couleur n'a que quatre cent quarante-huit paramètres, quelle que soit la taille de l'image."):
            self.play(FadeIn(regles, lag_ratio=0.3), run_time=1.6)
        self.nettoyer()

        # 3. Pourquoi
        raisons = VGroup(
            texte("connexions locales", 28, ENCRE),
            texte("poids partagés", 28, ENCRE),
            texte("équivariance par translation", 28, ENCRE),
            texte("les filtres sont appris", 28, VERT),
        ).arrange(DOWN, buff=0.4)
        with self.dire("Connexions locales, poids partagés, et un motif reconnu partout dans l'image : voilà pourquoi la convolution convient aux images. Et, dans un réseau, les filtres ne sont pas choisis : ils sont appris."):
            self.play(FadeIn(raisons, lag_ratio=0.3), run_time=1.5)

        self.conclure(
            ["Un filtre glisse ; un produit scalaire par position.",
             "Sortie : (n + 2p − k)/s + 1.",
             "Paramètres indépendants de la taille de l'image.",
             "Local, partagé, appris."],
            "À retenir : la convolution est l'outil naturel des images. Place au cours ! Bonne découverte.",
        )
