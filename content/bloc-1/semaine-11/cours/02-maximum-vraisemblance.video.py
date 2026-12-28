"""Vidéo d'introduction : le maximum de vraisemblance (bloc 1, semaine 11, cours 2)."""

import sys
from pathlib import Path


sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


def code_indente(lignes, taille=22):
    """Comme code(), mais en gardant l'indentation (Text supprime les espaces de début de ligne)."""
    bloc_code = code([ligne.lstrip(" ") for ligne in lignes], taille)
    largeur_car = Text("x", font=MONO, font_size=taille).width * 1.0
    for rendu, ligne in zip(bloc_code[1], lignes):
        rendu.shift(RIGHT * largeur_car * (len(ligne) - len(ligne.lstrip(" "))))
    cadre = bloc_code[0]
    cadre.stretch_to_fit_width(bloc_code[1].width + 0.7).move_to(bloc_code[1])
    return bloc_code


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 11 · Cours 2", "Le maximum\nde vraisemblance",
            "Comment choisir les paramètres d'un modèle à partir des données ? La réponse la plus utilisée en apprentissage automatique s'appelle le maximum de vraisemblance.",
        )

        # 1. Les données : 7 clics sur 20
        cases = VGroup(*[
            Square(0.5, color=VERT if i in (1, 4, 6, 9, 13, 15, 18) else DISCRET,
                   fill_opacity=0.8 if i in (1, 4, 6, 9, 13, 15, 18) else 0.15, stroke_width=1.5)
            for i in range(20)
        ]).arrange_in_grid(2, 10, buff=0.12).shift(UP * 1.4)
        legende = texte("20 visiteurs, 7 clics", 28, ENCRE).next_to(cases, DOWN, buff=0.35)
        question = texte("quelle probabilité de clic p rend ces données les plus plausibles ?", 26, ACCENT).shift(DOWN * 0.9)
        with self.dire("Prenons une bannière publicitaire : vingt visiteurs, sept clics. On cherche la probabilité de clic p."):
            self.play(LaggedStart(*[FadeIn(c, scale=0.6) for c in cases], lag_ratio=0.06), run_time=2)
            self.play(FadeIn(legende), run_time=0.6)
        with self.dire("L'idée : pour chaque valeur possible de p, on calcule la probabilité d'observer exactement ces données. Et on garde la valeur qui la rend la plus grande."):
            self.play(FadeIn(question), run_time=1)
        formule = MathTex(r"L(p) = p^{7}\,(1-p)^{13}", color=ENCRE, font_size=46).shift(DOWN * 2.2)
        with self.dire("Cette probabilité, vue comme une fonction de p, s'appelle la vraisemblance."):
            self.play(Write(formule), run_time=1.5)
        self.nettoyer()

        # 2. La courbe de vraisemblance
        rep = axes((0, 1, 0.1), (0, 1.1, 0.5), 8, 4).shift(DOWN * 0.4 + LEFT * 0.5)
        lmax = 0.35**7 * 0.65**13
        courbe = rep.plot(lambda p: (p**7 * (1 - p) ** 13) / lmax, x_range=[0.001, 0.999], color=ACCENT, stroke_width=4)
        nom_x = texte("p", 26, DISCRET).next_to(rep.x_axis, RIGHT, buff=0.2)
        nom_y = texte("vraisemblance (relative)", 22, DISCRET).next_to(rep, UP, buff=0.1).align_to(rep, LEFT)
        curseur = ValueTracker(0.1)
        point = always_redraw(lambda: Dot(rep.c2p(curseur.get_value(), (curseur.get_value()**7 * (1 - curseur.get_value()) ** 13) / lmax), radius=0.1, color=ORANGE))
        lecture = always_redraw(lambda: texte(f"p = {curseur.get_value():.2f}".replace(".", ","), 26, ORANGE).next_to(rep, RIGHT, buff=0.3).shift(UP * 1.2))
        with self.dire("Traçons-la. Pour p égale zéro virgule un, les données sont peu plausibles. En avançant, la courbe monte."):
            self.play(Create(rep), FadeIn(nom_x), FadeIn(nom_y), run_time=1)
            self.play(Create(courbe), run_time=1.5)
            self.add(point, lecture)
            self.play(curseur.animate.set_value(0.6), run_time=2.5)
        sommet = DashedLine(rep.c2p(0.35, 0), rep.c2p(0.35, 1), color=VERT)
        resultat = encadre(MathTex(r"\hat p = \frac{7}{20} = 0{,}35", color=VERT, font_size=40)).next_to(rep, RIGHT, buff=0.3).shift(DOWN * 0.5)
        with self.dire("Le sommet est atteint en zéro virgule trente-cinq : exactement la proportion observée, sept sur vingt. Rassurant !"):
            self.play(curseur.animate.set_value(0.35), run_time=1.5)
            self.play(Create(sommet), FadeIn(resultat), run_time=1)
        self.nettoyer()

        # 3. Le logarithme
        etapes = VGroup(
            MathTex(r"L(\theta) = \prod_{i} f(x_i \mid \theta)", color=ENCRE, font_size=44),
            MathTex(r"\log L(\theta) = \sum_{i} \log f(x_i \mid \theta)", color=ACCENT, font_size=44),
        ).arrange(DOWN, buff=0.9).shift(UP * 0.8)
        fleche = Arrow(etapes[0].get_bottom(), etapes[1].get_top(), color=DISCRET, buff=0.15)
        raisons = liste(["un produit devient une somme", "plus de nombres minuscules", "même maximum (log croissant)"], 26).shift(DOWN * 2)
        with self.dire("Avec beaucoup de données indépendantes, la vraisemblance est un produit de nombreux petits nombres. On passe donc au logarithme."):
            self.play(Write(etapes[0]), run_time=1.2)
            self.play(GrowArrow(fleche), Write(etapes[1]), run_time=1.5)
        with self.dire("Le produit devient une somme, les calculs restent stables, et le maximum est au même endroit."):
            self.play(LaggedStart(*[FadeIn(l, shift=RIGHT * 0.2) for l in raisons], lag_ratio=0.4), run_time=2)
        self.nettoyer()

        # 4. Poisson et résolution numérique
        titre_p = texte("appels par heure : 2, 4, 3, 1, 5", 28, ENCRE).to_edge(UP, buff=0.6)
        poisson = MathTex(r"\hat\lambda = \bar x = 3", color=VERT, font_size=46).next_to(titre_p, DOWN, buff=0.5)
        with self.dire("Même recette pour une loi de Poisson. Pour ces nombres d'appels par heure, le maximum de vraisemblance donne la moyenne : trois."):
            self.play(FadeIn(titre_p), run_time=0.8)
            self.play(Write(poisson), run_time=1.2)
        programme = code_indente([
            "from scipy.optimize import minimize",
            "def nll(params):",
            "    mu, sigma = params",
            "    return -norm.logpdf(x, mu, sigma).sum()",
            "minimize(nll, x0=[90, 10]).x   # [94.65, 13.82]",
        ], 22).shift(DOWN * 1.4)
        with self.dire("Quand il n'existe pas de formule, on minimise numériquement l'opposé de la log-vraisemblance. C'est exactement ce que font les bibliothèques quand elles entraînent un modèle."):
            self.play(FadeIn(programme, shift=UP * 0.2), run_time=1.2)

        self.conclure(
            ["Vraisemblance : probabilité des données selon θ.",
             "On choisit θ qui la maximise.",
             "On maximise la log-vraisemblance (une somme).",
             "Sans formule : minimiser −log L numériquement."],
            "À retenir : entraîner un modèle, c'est très souvent maximiser une vraisemblance. Place au cours ! Bonne découverte.",
        )
