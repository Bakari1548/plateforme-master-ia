"""Vidéo d'introduction : le bootstrap (bloc 1, semaine 12, cours 4)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


def jeton(valeur, couleur=ENCRE):
    carre = RoundedRectangle(corner_radius=0.08, width=0.7, height=0.6, color=couleur, stroke_width=2)
    return VGroup(carre, texte(str(valeur), 24, couleur).move_to(carre))


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 12 · Cours 4", "Le bootstrap",
            "Comment obtenir l'intervalle de confiance d'une médiane, ou d'un score F1, quand aucune formule n'existe ? Avec une idée étonnamment simple : le bootstrap.",
        )

        # 1. Les données
        delais = [2, 3, 3, 4, 4, 5, 5, 6, 7, 9, 14, 21]
        donnees = VGroup(*[jeton(v) for v in delais]).arrange(RIGHT, buff=0.15).shift(UP * 2.4)
        nom = texte("12 délais de livraison (jours) : médiane 5", 26, DISCRET).next_to(donnees, DOWN, buff=0.3)
        with self.dire("Voici douze délais de livraison. Leur médiane vaut cinq jours. Mais avec d'autres commandes, elle aurait été différente : de combien ?"):
            self.play(LaggedStart(*[FadeIn(j, scale=0.6) for j in donnees], lag_ratio=0.08), run_time=1.5)
            self.play(FadeIn(nom), run_time=0.6)

        # 2. Un rééchantillonnage
        rng = np.random.default_rng(1)
        tirage = rng.integers(0, 12, 12)
        idee = texte("faire comme si l'échantillon était la population : tirer 12 valeurs avec remise", 24, ACCENT).shift(UP * 0.6)
        copie = VGroup(*[jeton(delais[i], ACCENT) for i in tirage]).arrange(RIGHT, buff=0.15).shift(DOWN * 0.6)
        with self.dire("L'idée du bootstrap : faire comme si l'échantillon était la population. On tire douze valeurs dans nos propres données, avec remise."):
            self.play(FadeIn(idee), run_time=0.8)
            animations = [TransformFromCopy(donnees[i], copie[j]) for j, i in enumerate(tirage)]
            self.play(LaggedStart(*animations, lag_ratio=0.15), run_time=3)
        med = np.median([delais[i] for i in tirage])
        res = texte(f"médiane de ce tirage : {med:g}".replace(".", ","), 26, ACCENT).next_to(copie, DOWN, buff=0.35)
        remarque = texte("certaines valeurs reviennent deux fois, d'autres manquent", 22, DISCRET).next_to(res, DOWN, buff=0.25)
        with self.dire("Certaines valeurs apparaissent deux fois, d'autres pas du tout. On calcule la médiane de ce nouvel échantillon, puis on recommence dix mille fois."):
            self.play(FadeIn(res), FadeIn(remarque), run_time=1)
        self.nettoyer()

        # 3. L'histogramme des médianes
        d = np.array(delais)
        meds = np.median(d[np.random.default_rng(42).integers(0, 12, size=(10_000, 12))], axis=1)
        valeurs, effectifs = np.unique(meds, return_counts=True)
        rep = axes((2, 15, 1), (0, 3000, 1000), 10, 4).shift(DOWN * 0.3)
        barres = VGroup()
        for v, e in zip(valeurs, effectifs):
            hauteur = rep.c2p(0, e)[1] - rep.c2p(0, 0)[1]
            barres.add(Rectangle(width=0.32, height=max(hauteur, 0.01), stroke_width=0, fill_color=ACCENT, fill_opacity=0.9).move_to(rep.c2p(v, 0), aligned_edge=DOWN))
        nom_x = texte("10 000 médianes bootstrap (jours)", 22, DISCRET).next_to(rep, DOWN, buff=0.2)
        with self.dire("Les dix mille médianes forment un histogramme. Sa dispersion imite la variabilité de la médiane d'un échantillon à l'autre."):
            self.play(Create(rep), FadeIn(nom_x), run_time=1)
            self.play(LaggedStart(*[GrowFromEdge(b, DOWN) for b in barres], lag_ratio=0.05), run_time=2)
        bornes = VGroup(*[DashedLine(rep.c2p(v, 0), rep.c2p(v, 3000), color=ORANGE) for v in (3.5, 8)])
        ic = encadre(texte("intervalle à 95 % : [3,5 ; 8] jours", 28, ORANGE)).move_to(rep.c2p(11.5, 2200))
        with self.dire("Il suffit de prendre ses percentiles deux virgule cinq et quatre-vingt-dix-sept virgule cinq : l'intervalle va de trois virgule cinq à huit jours. Il est dissymétrique, comme les données."):
            self.play(Create(bornes), FadeIn(ic), run_time=1.2)
        self.nettoyer()

        # 4. Usages et règle d'or
        usages = liste(["une médiane, un score F1, une AUC…", "l'écart entre deux modèles (bootstrap apparié)", "aucune hypothèse sur la loi des données"], 28).shift(UP * 0.8)
        regle = encadre(texte("rééchantillonner l'unité tirée au hasard", 28, VERT)).shift(DOWN * 1.6)
        with self.dire("La méthode fonctionne pour n'importe quelle statistique, sans hypothèse sur la loi des données. Une seule règle d'or : rééchantillonner l'unité qui a été tirée au hasard, par exemple les exemples de test quand on compare deux modèles."):
            self.play(LaggedStart(*[FadeIn(u, shift=RIGHT * 0.2) for u in usages], lag_ratio=0.5), run_time=2.2)
            self.play(FadeIn(regle), run_time=0.8)

        self.conclure(
            ["Tirer n valeurs avec remise, recalculer, répéter.",
             "Écart-type des résultats : erreur standard.",
             "Percentiles 2,5 et 97,5 : intervalle à 95 %.",
             "Marche pour toute statistique."],
            "À retenir : avec le bootstrap, chacun de vos scores peut avoir son intervalle de confiance. Place au cours ! Bonne découverte.",
        )
