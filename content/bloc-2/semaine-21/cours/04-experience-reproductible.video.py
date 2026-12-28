"""Vidéo d'introduction : une expérience reproductible (bloc 2, semaine 21, cours 4)."""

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
            "Bloc 2 · Semaine 21 · Cours 4", "Une expérience reproductible",
            "« Ça marchait hier. » Comment éviter cette phrase ?",
        )

        # 1. Quatre sources
        sources = VGroup(*[
            carte(VGroup(texte(t, 24, c), texte(s, 18, DISCRET)).arrange(DOWN, buff=0.1), c)
            for t, s, c in [("le hasard", "fixer les graines", ACCENT), ("les données", "noter leur empreinte", ORANGE),
                            ("le code", "commit Git, tout rejouer", VERT), ("l'environnement", "figer les versions", ROUGE)]
        ]).arrange_in_grid(2, 2, buff=0.5)
        with self.dire("Un résultat peut changer pour quatre raisons : le hasard, les données, le code et l'environnement. À chacune sa parade : fixer les graines, noter l'empreinte des données, le commit Git, et les versions exactes des bibliothèques."):
            self.play(FadeIn(sources, lag_ratio=0.25), run_time=1.6)
        self.nettoyer()

        # 2. Graines appariées
        hgb = [24726, 26413, 25997, 25673, 24745, 24863, 23691, 24423, 22810, 25685]
        rid = [25818, 26830, 28234, 27738, 27521, 25961, 25686, 25317, 23934, 28064]
        ax = Axes(x_range=[0, 1, 1], y_range=[22000, 29000, 2000], x_length=4, y_length=4.4, tips=False,
                  axis_config={"color": DISCRET, "include_ticks": False}).shift(LEFT * 2.4 + DOWN * 0.3)
        segs = VGroup(*[VGroup(Line(ax.c2p(0, a), ax.c2p(1, b), color=ACCENT, stroke_width=3),
                               Dot(ax.c2p(0, a), radius=0.06, color=VERT), Dot(ax.c2p(1, b), radius=0.06, color=ORANGE))
                        for a, b in zip(hgb, rid)])
        noms = VGroup(texte("boosting", 20, VERT).next_to(ax.c2p(0, 22000), DOWN, buff=0.2),
                      texte("Ridge", 20, ORANGE).next_to(ax.c2p(1, 22000), DOWN, buff=0.2))
        texte_d = VGroup(
            texte("10 graines de découpage", 24, ENCRE),
            texte("erreur : de 22 810 à 28 234 FCFA", 22, DISCRET),
            texte("mais la Ridge perd 10 fois sur 10", 22, ACCENT),
            texte("écart moyen : 1 608 FCFA", 22, ACCENT),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.25).shift(RIGHT * 2.8)
        with self.dire("Même reproductible, un résultat dépend de la graine du découpage. Sur dix graines, l'erreur varie plus que l'écart entre deux modèles. Mais en comparant les modèles sur les mêmes découpages, la Ridge perd à chaque fois."):
            self.play(Create(ax), FadeIn(noms), run_time=0.8)
            self.play(LaggedStart(*[Create(s) for s in segs], lag_ratio=0.15), run_time=2)
            self.play(FadeIn(texte_d, lag_ratio=0.3), run_time=1.2)
        self.nettoyer()

        # 3. Journal
        journal = VGroup(
            texte("une ligne par expérience :", 26, ENCRE),
            texte("date · configuration · graines · résultats", 22, DISCRET),
            texte("empreinte des données · commit · versions", 22, DISCRET),
        ).arrange(DOWN, buff=0.3).shift(UP * 0.8)
        sauve = texte("sauvegarder le pipeline complet, avec la version de scikit-learn", 24, ACCENT).to_edge(DOWN, buff=1.2)
        with self.dire("Enfin, tenez un journal : une ligne par expérience, avec tout ce qu'il faut pour la refaire. Et sauvegardez le pipeline complet, préparation comprise."):
            self.play(FadeIn(journal, lag_ratio=0.3), run_time=1.2)
            self.play(FadeIn(sauve), run_time=0.8)

        self.conclure(
            ["Graines, empreinte, commit, versions.",
             "Rejouer le notebook de bout en bout.",
             "Moyenne et variabilité, jamais un seul nombre.",
             "Comparer sur les mêmes découpages."],
            "À retenir : un résultat qu'on ne sait pas refaire ne vaut rien. Place au cours ! Bonne découverte.",
        )
