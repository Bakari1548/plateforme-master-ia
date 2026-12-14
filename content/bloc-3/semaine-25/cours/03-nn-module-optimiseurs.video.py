"""Vidéo d'introduction : nn.Module et optimiseurs (bloc 3, semaine 25, cours 3)."""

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
            "Bloc 3 · Semaine 25 · Cours 3", "nn.Module et optimiseurs",
            "Tous les modèles PyTorch sont des nn.Module.",
        )

        # 1. Le modèle
        code = VGroup(
            texte("nn.Sequential(", 26, ENCRE),
            texte("    nn.Linear(64, 32), nn.ReLU(),", 26, ENCRE),
            texte("    nn.Linear(32, 10))", 26, ENCRE),
            texte("2 410 paramètres · sortie : des logits", 24, ACCENT),
        ).arrange(DOWN, buff=0.3, aligned_edge=LEFT)
        with self.dire("Le réseau des chiffres tient en trois lignes : deux couches linéaires et une activation. Deux mille quatre cent dix paramètres. Il renvoie des logits : la perte d'entropie croisée applique elle-même la softmax."):
            self.play(FadeIn(code, lag_ratio=0.3), run_time=1.6)
        self.nettoyer()

        # 2. Le pas en cinq lignes
        pas = VGroup(*[texte(t, 26, c) for t, c in [
            ("1. optimiseur.zero_grad()", ROUGE), ("2. logits = modele(x)", ENCRE), ("3. perte = perte_fn(logits, y)", ENCRE),
            ("4. perte.backward()", ACCENT), ("5. optimiseur.step()", VERT)]]).arrange(DOWN, buff=0.3, aligned_edge=LEFT)
        with self.dire("Le pas d'entraînement tient en cinq lignes, dans cet ordre : remettre les gradients à zéro, propagation avant, perte, rétropropagation, mise à jour."):
            self.play(FadeIn(pas, lag_ratio=0.25), run_time=1.8)
        self.nettoyer()

        # 3. Les optimiseurs
        lignes = tableau([["optimiseur", "époque 5", "époque 30"], ["SGD, 0,1", "86,1 %", "96,3 %"],
                          ["Adam, 0,001", "87,0 %", "95,7 %"], ["Adam, 0,01", "94,8 %", "96,7 %"]],
                         taille=24, largeur=3.2, hauteur=0.65).shift(UP * 0.5)
        message = texte("le taux d'apprentissage compte plus que l'optimiseur", 26, ORANGE).to_edge(DOWN, buff=1.0)
        with self.dire("SGD, momentum, Adam : avec le bon taux d'apprentissage, tous arrivent au même niveau. Adam au taux par défaut est même ici le plus lent. Le taux compte plus que le choix de l'optimiseur."):
            self.play(FadeIn(lignes), run_time=1.2)
            self.play(FadeIn(message), run_time=0.8)

        self.conclure(
            ["Un modèle : __init__ et forward.",
             "nn.Linear range ses poids en (sorties, entrées).",
             "CrossEntropyLoss prend des logits.",
             "zero_grad, avant, perte, backward, step."],
            "À retenir : cinq lignes, dans le bon ordre. Place au cours ! Bonne découverte.",
        )
