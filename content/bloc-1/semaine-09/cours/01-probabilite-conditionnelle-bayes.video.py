"""Vidéo d'introduction : probabilité conditionnelle et théorème de Bayes (bloc 1, semaine 9, cours 1)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 9 · Cours 1", "Probabilité conditionnelle\net théorème de Bayes",
            "Bienvenue dans la semaine neuf, consacrée aux probabilités. On commence par un outil qui change la façon de penser : le théorème de Bayes.",
        )

        # 1. La question
        donnees = VGroup(
            texte("une maladie touche 2 % de la population", 28, ENCRE),
            texte("le test détecte 90 % des malades", 28, ENCRE),
            texte("il est positif chez 5 % des personnes saines", 28, ENCRE),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.3).shift(UP * 1.4)
        question = encadre(texte("votre test est positif : êtes-vous malade ?", 30, ACCENT)).shift(DOWN * 0.7)
        intuition = texte("intuition : 90 % ?", 30, ROUGE).shift(DOWN * 2.2)
        barre = Line(intuition.get_left(), intuition.get_right(), color=ROUGE, stroke_width=4)
        with self.dire("Imaginez un test de dépistage. La maladie touche deux pour cent de la population, le test détecte quatre-vingt-dix pour cent des malades, et se trompe chez cinq pour cent des personnes saines."):
            self.play(LaggedStart(*[FadeIn(d) for d in donnees], lag_ratio=0.5), run_time=2.5)
        with self.dire("Votre test est positif. Quelle est la probabilité que vous soyez malade ? Beaucoup répondent quatre-vingt-dix pour cent. C'est faux."):
            self.play(FadeIn(question), run_time=1)
            self.play(FadeIn(intuition), run_time=0.8)
            self.play(Create(barre), run_time=0.6)
        self.nettoyer()

        # 2. Mille personnes
        rng = np.random.default_rng(3)
        colonnes, lignes = 50, 20
        points = VGroup(*[Dot(radius=0.05, color=DISCRET) for _ in range(1000)]).arrange_in_grid(lignes, colonnes, buff=0.17)
        points.shift(UP * 0.2)
        ordre = rng.permutation(1000)
        malades, faux = ordre[:20], ordre[20:69]
        titre_grille = texte("1 000 personnes", 28, ENCRE).to_edge(UP, buff=0.35)
        with self.dire("Pensons plutôt en effectifs. Voici mille personnes."):
            self.play(FadeIn(titre_grille), FadeIn(points, lag_ratio=0.002), run_time=2)
        compte_m = texte("20 malades", 26, ROUGE).to_edge(DOWN, buff=0.9).shift(LEFT * 4)
        with self.dire("Deux pour cent sont malades : vingt personnes."):
            self.play(*[points[i].animate.set_color(ROUGE).scale(1.6) for i in malades], FadeIn(compte_m), run_time=1.5)
        cercles_vp = VGroup(*[Circle(radius=0.11, color=ENCRE, stroke_width=2.5).move_to(points[i]) for i in malades[:18]])
        cercles_fp = VGroup(*[Circle(radius=0.11, color=ORANGE, stroke_width=2.5).move_to(points[i]) for i in faux])
        compte_vp = texte("18 malades positifs", 26, ENCRE).to_edge(DOWN, buff=0.9)
        compte_fp = texte("49 faux positifs", 26, ORANGE).to_edge(DOWN, buff=0.9).shift(RIGHT * 4)
        with self.dire("Le test en détecte dix-huit."):
            self.play(Create(cercles_vp), FadeIn(compte_vp), run_time=1.5)
        with self.dire("Mais parmi les neuf cent quatre-vingts personnes saines, cinq pour cent sont aussi positives : quarante-neuf faux positifs."):
            self.play(Create(cercles_fp), FadeIn(compte_fp), run_time=2)
        resultat = encadre(MathTex(r"P(\text{malade} \mid +) = \frac{18}{18 + 49} \approx 27\,\%", color=ACCENT, font_size=40)).to_edge(DOWN, buff=0.2)
        with self.dire("Sur soixante-sept tests positifs, seulement dix-huit sont des malades : environ vingt-sept pour cent. Les faux positifs l'emportent, parce que les personnes saines sont très nombreuses."):
            self.play(FadeOut(compte_m), FadeOut(compte_vp), FadeOut(compte_fp), FadeIn(resultat), run_time=1.2)
        self.nettoyer()

        # 3. Le théorème
        formule = MathTex(r"P(M \mid +)", "=", r"\frac{P(M)\;P(+ \mid M)}{P(+)}", color=ENCRE, font_size=60).shift(UP * 0.8)
        formule[0].set_color(VERT)
        apriori = texte("a priori : avant le test", 24, ORANGE)
        vrais = texte("vraisemblance : l'indice si l'hypothèse est vraie", 24, ACCENT)
        aposteriori = texte("a posteriori : après le test", 24, VERT)
        noms = VGroup(apriori, vrais, aposteriori).arrange(DOWN, aligned_edge=LEFT, buff=0.25).shift(DOWN * 1.8)
        with self.dire("Le théorème de Bayes fait ce calcul en une formule. Il renverse la probabilité : de l'indice sachant la cause, vers la cause sachant l'indice."):
            self.play(Write(formule), run_time=2)
        with self.dire("La probabilité a priori, multipliée par la vraisemblance, donne, après division, la probabilité a posteriori."):
            self.play(LaggedStart(FadeIn(apriori), FadeIn(vrais), FadeIn(aposteriori), lag_ratio=0.5), run_time=2)
        self.nettoyer()

        # 4. Mettre à jour sa croyance
        valeurs = [("avant", 0.02), ("1 test +", 0.269), ("2 tests +", 0.869)]
        repere = axes((0, 3.7, 1), (0, 1, 0.25), 6.5, 4.2).shift(DOWN * 0.3)
        barres = VGroup()
        etiquettes = VGroup()
        for i, (nom, v) in enumerate(valeurs):
            bas = repere.c2p(i + 1, 0)
            haut = repere.c2p(i + 1, v)
            b = Rectangle(width=1.2, height=max(haut[1] - bas[1], 0.02), color=VERT, fill_opacity=0.7, stroke_width=1)
            b.move_to(bas, aligned_edge=DOWN)
            barres.add(b)
            etiquettes.add(VGroup(texte(nom, 24, DISCRET).next_to(bas, DOWN, buff=0.2),
                                  texte(f"{round(100 * v)} %", 26, ENCRE).next_to(b, UP, buff=0.12)))
        legende = texte("probabilité d'être malade", 26, ENCRE).to_edge(UP, buff=0.5)
        with self.dire("Enfin, chaque nouvelle donnée met à jour la croyance. Avant le test, deux pour cent. Après un test positif, vingt-sept pour cent."):
            self.play(FadeIn(legende), Create(repere), run_time=1)
            self.play(GrowFromEdge(barres[0], DOWN), FadeIn(etiquettes[0]), run_time=0.8)
            self.play(GrowFromEdge(barres[1], DOWN), FadeIn(etiquettes[1]), run_time=0.8)
        with self.dire("Après un second test positif, en partant de vingt-sept pour cent, on arrive à quatre-vingt-sept pour cent. L'a posteriori d'aujourd'hui devient l'a priori de demain."):
            self.play(GrowFromEdge(barres[2], DOWN), FadeIn(etiquettes[2]), run_time=1)

        self.conclure(
            ["Arbre : on multiplie le long des branches.",
             "Probabilités totales : on additionne les chemins.",
             "Bayes : a priori × vraisemblance → a posteriori.",
             "Pensez en effectifs : 1 000 personnes."],
            "À retenir : la probabilité de l'indice sachant la cause n'est pas celle de la cause sachant l'indice. Place au cours ! Bonne découverte.",
        )
