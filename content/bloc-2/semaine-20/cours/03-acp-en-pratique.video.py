"""Vidéo d'introduction : l'ACP en pratique (bloc 2, semaine 20, cours 3)."""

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
            "Bloc 2 · Semaine 20 · Cours 3", "L’ACP en pratique",
            "Vous connaissez la théorie de l'ACP. Voyons comment s'en servir, et quand s'en méfier.",
        )

        # 1. Combien de composantes ?
        ax = Axes(x_range=[0, 64, 8], y_range=[0, 1, 0.2], x_length=8, y_length=4.2, tips=False,
                  axis_config={"color": DISCRET}).shift(LEFT * 1.2 + DOWN * 0.4)
        noms = VGroup(texte("composantes", 20, DISCRET).next_to(ax, DOWN, buff=0.2),
                      texte("variance cumulée", 20, DISCRET).rotate(PI / 2).next_to(ax, LEFT, buff=0.2))
        mesures = [(0, 0), (1, 0.149), (2, 0.285), (3, 0.405), (5, 0.546), (8, 0.675), (10, 0.739), (13, 0.803),
                   (16, 0.85), (21, 0.904), (28, 0.95), (35, 0.976), (41, 0.99), (50, 1.0), (64, 1.0)]
        courbe = VMobject(color=ACCENT, stroke_width=5).set_points_smoothly([ax.c2p(k, v) for k, v in mesures])
        reperes = VGroup()
        for k, v, nom in [(13, 0.803, "80 % : 13"), (21, 0.904, "90 % : 21"), (28, 0.95, "95 % : 28")]:
            reperes.add(VGroup(Dot(ax.c2p(k, v), color=ORANGE, radius=0.08),
                               DashedLine(ax.c2p(k, 0), ax.c2p(k, v), color=ORANGE, stroke_width=2)))
        legende = VGroup(*[texte(t, 24, ORANGE) for t in ["80 % : 13", "90 % : 21", "95 % : 28"]]).arrange(DOWN, aligned_edge=LEFT, buff=0.25).next_to(ax, RIGHT, buff=0.4)
        titre_c = texte("chiffres manuscrits : 64 pixels", 26, ENCRE).to_edge(UP, buff=0.4)
        with self.dire("Sur les images de chiffres, soixante-quatre pixels, la variance cumulée monte vite : treize composantes pour quatre-vingts pour cent, vingt et une pour quatre-vingt-dix."):
            self.play(FadeIn(titre_c), Create(ax), FadeIn(noms), run_time=1)
            self.play(Create(courbe), run_time=1.6)
            self.play(FadeIn(reperes), FadeIn(legende, lag_ratio=0.3), run_time=1)
        with self.dire("Mais le bon nombre dépend de l'usage : décrire, compresser, ou prédire."):
            self.wait(0.5)
        self.nettoyer()

        # 2. Standardiser et débruiter
        regles = VGroup(
            texte("unités différentes : standardiser", 28, ENCRE),
            texte("même unité, comme des pixels : ne pas standardiser", 28, ENCRE),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.3).shift(UP * 1.5)
        debruit = VGroup(
            carte(VGroup(texte("image bruitée", 24, ROUGE), texte("erreur 3,98", 24, ENCRE)).arrange(DOWN, buff=0.12), ROUGE),
            carte(VGroup(texte("après projection sur 13 composantes", 24, VERT), texte("erreur 2,65", 24, ENCRE)).arrange(DOWN, buff=0.12), VERT),
        ).arrange(RIGHT, buff=1.0).shift(DOWN * 1.2)
        fl = Arrow(debruit[0].get_right(), debruit[1].get_left(), color=DISCRET, buff=0.1)
        with self.dire("Standardisez des variables d'unités différentes, pas des pixels."):
            self.play(FadeIn(regles, lag_ratio=0.3), run_time=1)
        with self.dire("Et comme l'ACP jette les directions de faible variance, où vit surtout le bruit, elle débruite : l'erreur d'une image bruitée passe de trois virgule quatre-vingt-dix-huit à deux virgule soixante-cinq."):
            self.play(FadeIn(debruit[0]), run_time=0.6)
            self.play(GrowArrow(fl), FadeIn(debruit[1]), run_time=1)
        self.nettoyer()

        # 3. Dans un pipeline
        lignes = tableau([["composantes", "10", "20", "40", "64"], ["ACP + 5 voisins", "0,972", "0,983", "0,984", "0,983"],
                          ["ACP + logistique", "0,878", "0,941", "0,966", "0,970"]], taille=22, largeur=2.6, hauteur=0.65).shift(UP * 0.8)
        message = texte("l'ACP ne regarde pas les étiquettes : validez le pipeline complet", 24, ACCENT).to_edge(DOWN, buff=1.0)
        with self.dire("Avant un modèle supervisé, placez l'ACP dans un pipeline. Pour les plus proches voisins, vingt composantes valent les soixante-quatre pixels. Pour la régression logistique, l'ACP fait perdre de l'exactitude."):
            self.play(FadeIn(lignes), run_time=1.2)
        with self.dire("Elle ne regarde pas les étiquettes, et peut jeter une direction utile. Seule la validation croisée tranche."):
            self.play(FadeIn(message), run_time=0.8)

        self.conclure(
            ["Le nombre de composantes dépend de l'usage.",
             "Standardiser selon les unités.",
             "Jeter les dernières composantes débruite.",
             "Dans un pipeline, validé par la tâche."],
            "À retenir : l'ACP est un outil, pas un réflexe. Place au cours ! Bonne découverte.",
        )
