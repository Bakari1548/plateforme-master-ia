"""Vidéo d'introduction : interpréter un modèle et se méfier des causes (bloc 2, semaine 21, cours 3)."""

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
            "Bloc 2 · Semaine 21 · Cours 3", "Interpréter un modèle et se méfier des causes",
            "Votre modèle prédit bien. Mais que fait-il, au juste ? Et que peut-on en conclure ?",
        )

        # 1. Trois outils
        outils = VGroup(
            carte(VGroup(texte("importance par permutation", 22, ACCENT), texte("ce que le modèle utilise", 18, DISCRET)).arrange(DOWN, buff=0.12), ACCENT),
            carte(VGroup(texte("dépendance partielle", 22, ORANGE), texte("l'effet moyen d'une variable", 18, DISCRET)).arrange(DOWN, buff=0.12), ORANGE),
            carte(VGroup(texte("valeurs de Shapley", 22, VERT), texte("pourquoi cette prédiction", 18, DISCRET)).arrange(DOWN, buff=0.12), VERT),
        ).arrange(RIGHT, buff=0.35).shift(UP * 1.2)
        exemple = VGroup(texte("une annonce du quartier Q20 : base 131 519 FCFA", 24, ENCRE),
                         texte("× 1,58 pour le quartier, × 1,13 pour la surface…", 24, VERT)).arrange(DOWN, buff=0.2).shift(DOWN * 1.2)
        with self.dire("Trois outils : l'importance par permutation dit ce que le modèle utilise ; la dépendance partielle montre l'effet moyen d'une variable ; les valeurs de Shapley expliquent une prédiction, variable par variable."):
            self.play(FadeIn(outils, lag_ratio=0.3), run_time=1.4)
        with self.dire("Pour cette annonce, le quartier multiplie le loyer prédit par un virgule cinquante-huit."):
            self.play(FadeIn(exemple), run_time=0.8)
        self.nettoyer()

        # 2. Confusion
        q = carte(texte("quartier cher", 24, ENCRE), DISCRET).shift(UP * 1.6)
        g = carte(texte("gardien", 24, ENCRE), DISCRET).shift(DOWN * 0.6 + LEFT * 3)
        l = carte(texte("loyer", 24, ENCRE), DISCRET).shift(DOWN * 0.6 + RIGHT * 3)
        f1 = Arrow(q.get_bottom(), g.get_top(), color=ENCRE, buff=0.1)
        f2 = Arrow(q.get_bottom(), l.get_top(), color=ENCRE, buff=0.1)
        faux = DashedLine(g.get_right(), l.get_left(), color=ROUGE)
        chiffres = texte("+48 % en apparence ; −2 % à quartier égal", 24, ROUGE).next_to(faux, DOWN, buff=0.5)
        with self.dire("Mais ces outils décrivent le modèle, pas le monde. Dans nos données, les immeubles avec gardien sont quarante-huit pour cent plus chers. Le gardien n'y est pour rien : les quartiers chers ont plus souvent un gardien, et des loyers plus élevés. À quartier égal, l'effet disparaît."):
            self.play(FadeIn(q), FadeIn(g), FadeIn(l), run_time=0.8)
            self.play(GrowArrow(f1), GrowArrow(f2), run_time=0.8)
            self.play(Create(faux), FadeIn(chiffres), run_time=1)
        self.nettoyer()

        # 3. Conséquence
        lignes = VGroup(
            texte("nombre de photos : prédit très bien le loyer", 26, ENCRE),
            texte("mais c'est le loyer qui cause les photos", 26, ROUGE),
            texte("pour conclure à une cause : une expérience randomisée", 26, ACCENT),
        ).arrange(DOWN, buff=0.4)
        with self.dire("Autre piège : le nombre de photos de l'annonce prédit très bien le loyer, parce que les agences photographient davantage les biens chers. Ajouter des photos ne changera pas le loyer. Pour conclure à une cause, il faut une expérience randomisée, ou une analyse causale explicite."):
            self.play(FadeIn(lignes, lag_ratio=0.4), run_time=1.6)

        self.conclure(
            ["Global : permutation, dépendance partielle.",
             "Local : valeurs de Shapley.",
             "Variables corrélées : prudence.",
             "Expliquer le modèle n'est pas expliquer le monde."],
            "À retenir : un modèle prédit des associations, pas les effets d'une action. Place au cours ! Bonne découverte.",
        )
