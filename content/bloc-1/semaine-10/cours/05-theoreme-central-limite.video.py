"""Vidéo d'introduction : le théorème central limite (bloc 1, semaine 10, cours 5)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403

XMAX = 3.5


def histogramme(repere, valeurs, nb=50, couleur=ACCENT):
    hauteurs, bords = np.histogram(valeurs, bins=nb, range=(0, XMAX), density=True)
    groupe = VGroup()
    for h, a, b in zip(hauteurs, bords[:-1], bords[1:]):
        h = min(h, 2.3)
        bas_g, haut_d = repere.c2p(a, 0), repere.c2p(b, h)
        groupe.add(Rectangle(width=haut_d[0] - bas_g[0], height=max(haut_d[1] - bas_g[1], 0.005), color=couleur,
                             fill_opacity=0.45, stroke_width=0.5).move_to(bas_g, aligned_edge=DL))
    return groupe


def cloche(repere, n):
    s = 1 / np.sqrt(n)
    return repere.plot(lambda x: min(np.exp(-((x - 1) ** 2) / (2 * s * s)) / (s * np.sqrt(2 * np.pi)), 2.3),
                       x_range=(0, XMAX), color=ORANGE, stroke_width=4)


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 10 · Cours 5", "Le théorème central limite",
            "Dernier cours de la semaine, et peut-être le résultat le plus étonnant des probabilités.",
        )

        # 1. Des moyennes d'exponentielles qui deviennent une cloche
        rep = axes((0, XMAX, 0.5), (0, 2.4, 0.5), 9, 4.6).shift(DOWN * 0.5 + LEFT * 0.8)
        rng = np.random.default_rng(0)
        titre = texte("moyenne de n valeurs d'une loi exponentielle", 26, ENCRE).to_edge(UP, buff=0.35)
        histo = None
        courbe = None
        etiquette = None
        textes = {1: "On part d'une loi très dissymétrique : la loi exponentielle. Son histogramme ne ressemble pas du tout à une cloche.",
                  2: "Prenons la moyenne de deux valeurs : c'est encore dissymétrique.",
                  5: "La moyenne de cinq valeurs se rapproche de la cloche.",
                  30: "Et la moyenne de trente valeurs colle presque parfaitement à la loi normale."}
        for n in (1, 2, 5, 30):
            m = rng.exponential(size=(60_000, n)).mean(axis=1)
            h, c = histogramme(rep, m), cloche(rep, n)
            e = encadre(texte(f"n = {n}", 32, ENCRE)).move_to([4.6, 1.4, 0])
            with self.dire(textes[n]):
                if histo is None:
                    self.play(FadeIn(titre), Create(rep), run_time=0.8)
                    self.play(FadeIn(h), Create(c), FadeIn(e), run_time=1.5)
                    histo, courbe, etiquette = h, c, e
                else:
                    self.play(ReplacementTransform(histo, h), ReplacementTransform(courbe, c), ReplacementTransform(etiquette, e), run_time=1.8)
                    histo, courbe, etiquette = h, c, e
        enonce = encadre(MathTex(r"\bar{X}_n \approx \mathcal{N}\!\left(\mu,\ \frac{\sigma^2}{n}\right)", color=ACCENT, font_size=40)).move_to([4.6, 0, 0])
        quelle = texte("quelle que soit\nla loi de départ", 24, VERT).next_to(enonce, DOWN, buff=0.3)
        with self.dire("C'est le théorème central limite : la moyenne de nombreuses variables indépendantes suit approximativement une loi normale, quelle que soit leur loi de départ."):
            self.play(FadeIn(enonce), FadeIn(quelle), run_time=1.5)
        self.nettoyer()

        # 2. Un intervalle de confiance
        formule = MathTex(r"\bar{x} \pm 1{,}96\,\frac{s}{\sqrt{n}}", color=ENCRE, font_size=60).shift(UP * 1.6)
        nom = texte("intervalle de confiance à 95 %", 28, ACCENT).next_to(formule, DOWN, buff=0.3)
        exemple = VGroup(
            texte("442 patients : indice de masse corporelle moyen 26,38", 26, ENCRE),
            texte("erreur type : 4,42 / √442 ≈ 0,21", 26, DISCRET),
            texte("intervalle : 26,38 ± 0,41", 28, VERT),
        ).arrange(DOWN, buff=0.25).shift(DOWN * 1.2)
        with self.dire("Conséquence directe : on peut donner une marge d'erreur à une moyenne. C'est l'intervalle de confiance : la moyenne, plus ou moins un virgule quatre-vingt-seize erreur type."):
            self.play(Write(formule), FadeIn(nom), run_time=1.8)
        with self.dire("Pour l'indice de masse corporelle de quatre cent quarante-deux patients, la moyenne est connue à quatre dixièmes près."):
            self.play(LaggedStart(*[FadeIn(e) for e in exemple], lag_ratio=0.5), run_time=2)
        sondage = encadre(texte("pour une proportion à ± 2 points : environ 2 400 personnes", 24, ORANGE)).to_edge(DOWN, buff=0.3)
        with self.dire("C'est aussi pourquoi un sondage interroge environ deux mille personnes."):
            self.play(FadeIn(sondage), run_time=1)
        self.nettoyer()

        # 3. Pourquoi la loi normale est partout
        somme = texte("une somme de nombreux petits effets indépendants", 30, ENCRE).shift(UP * 1.8)
        exemples = VGroup(texte("la taille : des centaines de gènes, l'alimentation…", 24, DISCRET),
                          texte("une erreur de mesure : de multiples petites perturbations", 24, DISCRET),
                          texte("le bruit d'un capteur", 24, DISCRET)).arrange(DOWN, aligned_edge=LEFT, buff=0.25).shift(UP * 0.2)
        limites = encadre(VGroup(texte("mais pas toujours :", 24, ROUGE),
                                 texte("effets qui se multiplient, dépendances, valeurs extrêmes fréquentes", 22, ENCRE)).arrange(DOWN, buff=0.2)).shift(DOWN * 2)
        with self.dire("Voilà pourquoi la loi normale est partout : beaucoup de grandeurs sont la somme de nombreux petits effets indépendants."):
            self.play(FadeIn(somme), run_time=1)
            self.play(LaggedStart(*[FadeIn(e) for e in exemples], lag_ratio=0.5), run_time=2)
        with self.dire("Mais pas toujours : des effets qui se multiplient, qui dépendent les uns des autres, ou des valeurs extrêmes trop fréquentes font exception. Vérifiez toujours."):
            self.play(FadeIn(limites), run_time=1.2)

        self.conclure(
            ["La moyenne de n variables indépendantes ≈ normale.",
             "Quelle que soit la loi de départ ; erreur type σ / √n.",
             "Intervalle de confiance à 95 % : x̄ ± 1,96 s / √n.",
             "La loi normale est partout… mais vérifiez."],
            "À retenir : le théorème central limite transforme une moyenne en une affirmation chiffrée, avec sa marge. C'est la fin de la semaine dix. Place au cours ! Bonne découverte.",
        )
