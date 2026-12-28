"""Vidéo d'introduction : les k plus proches voisins (bloc 2, semaine 18, cours 1)."""

import sys
from pathlib import Path


sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 2 · Semaine 18 · Cours 1", "Les k plus proches voisins",
            "Pour décider, regarder les exemples qui ressemblent le plus : voici les k plus proches voisins.",
        )

        # 1. Le principe
        rep = axes((0, 6, 1), (0, 5, 1), 6, 5).shift(LEFT * 2.6 + DOWN * 0.2)
        points = [((1, 1), 0), ((2, 1), 0), ((4, 3), 1), ((5, 4), 1), ((1, 3), 0), ((4, 2), 1)]
        couleurs = {0: ACCENT, 1: ORANGE}
        nuage = VGroup(*[Dot(rep.c2p(*p), color=couleurs[c], radius=0.11) for p, c in points])
        q = Dot(rep.c2p(3, 2), color=ENCRE, radius=0.12)
        nom_q = texte("?", 28, ENCRE).next_to(q, UP, buff=0.12)
        with self.dire("Voici six exemples de deux classes, et un nouveau point à classer. On calcule sa distance à chacun des exemples."):
            self.play(Create(rep), FadeIn(nuage), run_time=1)
            self.play(FadeIn(q), FadeIn(nom_q), run_time=0.6)
        resultats = VGroup()
        for k, rayon, classe, couleur in [(1, 1.0, "classe orange", ORANGE), (3, 1.414, "classe orange", ORANGE), (5, 2.236, "classe bleue", ACCENT)]:
            cercle = Circle(radius=rayon * rep.x_length / 6 + 0.06, color=couleur, stroke_width=2.5).move_to(q)
            ligne = texte(f"k = {k} : {classe}", 26, couleur)
            resultats.add(ligne)
            resultats.arrange(DOWN, aligned_edge=LEFT, buff=0.35).move_to(RIGHT * 3.6)
            with self.dire(f"Avec {['un seul voisin', 'trois voisins', 'cinq voisins'][[1, 3, 5].index(k)]}, la majorité donne la {classe}."):
                self.play(Create(cercle), FadeIn(ligne), run_time=0.9)
                self.play(FadeOut(cercle), run_time=0.3)
        with self.dire("La prédiction dépend donc du nombre de voisins : c'est le réglage principal de la méthode."):
            self.play(Indicate(resultats), run_time=1)
        self.nettoyer()

        # 2. Choisir k et standardiser
        k_cartes = VGroup(
            carte(VGroup(texte("k petit", 28, ROUGE), texte("frontière découpée : variance", 22, DISCRET)).arrange(DOWN, buff=0.15), ROUGE),
            carte(VGroup(texte("k grand", 28, ORANGE), texte("frontière trop lisse : biais", 22, DISCRET)).arrange(DOWN, buff=0.15), ORANGE),
        ).arrange(RIGHT, buff=0.8).shift(UP * 1.6)
        choix = texte("k choisi par validation croisée : 22 sur les vins", 26, VERT).shift(UP * 0.2)
        with self.dire("Avec peu de voisins, la frontière suit chaque point, bruit compris. Avec beaucoup, elle devient trop lisse. On choisit k par validation croisée."):
            self.play(FadeIn(k_cartes, lag_ratio=0.3), run_time=1.2)
            self.play(FadeIn(choix), run_time=0.7)
        echelle = VGroup(
            texte("alcool : de 11 à 15   ·   proline : de 278 à 1 680", 24, DISCRET),
            texte("sans standardisation : 72 %   →   avec : 96 %", 28, ACCENT),
        ).arrange(DOWN, buff=0.3).shift(DOWN * 1.8)
        with self.dire("Et comme la distance additionne les écarts, une variable mesurée en grandes unités écrase les autres. Sur les vins, standardiser fait passer l'exactitude de soixante-douze à quatre-vingt-seize pour cent."):
            self.play(FadeIn(echelle, lag_ratio=0.4), run_time=1.4)
        self.nettoyer()

        # 3. Le fléau de la dimension
        dims = [2, 10, 100, 1000]
        rapports = [0.007, 0.22, 0.72, 0.90]
        rep2 = axes((0, 4, 1), (0, 1, 0.5), 7, 3.6).shift(DOWN * 0.6)
        barres = VGroup(*[Rectangle(width=0.9, height=max(r * 3.6, 0.03), fill_color=ACCENT, fill_opacity=0.85, stroke_width=0)
                          .move_to(rep2.c2p(i + 0.5, r / 2)) for i, r in enumerate(rapports)])
        noms = VGroup(*[texte(f"dim. {d}", 20, DISCRET).next_to(rep2.c2p(i + 0.5, 0), DOWN, buff=0.15) for i, d in enumerate(dims)])
        titre_b = texte("distance du plus proche / distance du plus lointain", 24, ENCRE).to_edge(UP, buff=0.5)
        with self.dire("Dernière limite : en grande dimension, tous les points finissent à peu près à la même distance. En dimension mille, le plus proche voisin est presque aussi loin que le plus lointain. Proche ne veut plus rien dire."):
            self.play(FadeIn(titre_b), Create(rep2), FadeIn(noms), run_time=1)
            self.play(LaggedStart(*[GrowFromEdge(b, DOWN) for b in barres], lag_ratio=0.3), run_time=2)

        self.conclure(
            ["Prédire comme la majorité des k voisins.",
             "k règle le biais et la variance.",
             "Standardiser les unités différentes.",
             "Attention aux grandes dimensions."],
            "À retenir : tout repose sur la distance. Place au cours ! Bonne découverte.",
        )
