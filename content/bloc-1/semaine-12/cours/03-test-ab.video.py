"""Vidéo d'introduction : le test A/B (bloc 1, semaine 12, cours 3)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 12 · Cours 3", "Le test A/B",
            "Un nouveau bouton, un nouveau modèle : font-ils vraiment mieux ? La méthode de référence pour le savoir s'appelle le test A-B.",
        )

        # 1. La randomisation
        rng = np.random.default_rng(2)
        visiteurs = VGroup(*[Dot(radius=0.1, color=ENCRE) for _ in range(24)]).arrange_in_grid(3, 8, buff=0.3).shift(UP * 1.8)
        groupe_a = encadre(texte("version A", 26, DISCRET)).move_to([-3.5, -1.6, 0])
        groupe_b = encadre(texte("version B", 26, ACCENT)).move_to([3.5, -1.6, 0])
        with self.dire("Chaque visiteur est envoyé au hasard vers l'ancienne version ou la nouvelle. Grâce au hasard, les deux groupes se ressemblent en tout, sauf sur le changement testé."):
            self.play(FadeIn(visiteurs), FadeIn(groupe_a), FadeIn(groupe_b), run_time=1)
            animations = []
            for i, v in enumerate(visiteurs):
                cote = -1 if rng.random() < 0.5 else 1
                cible = np.array([3.5 * cote + rng.uniform(-1, 1), -0.5 + rng.uniform(-0.25, 0.25), 0])
                animations.append(v.animate.move_to(cible).set_color(DISCRET if cote < 0 else ACCENT))
            self.play(LaggedStart(*animations, lag_ratio=0.05), run_time=3)
        self.nettoyer()

        # 2. Les résultats et le test z
        tableau = VGroup(
            VGroup(texte("A", 28, DISCRET), texte("200 achats / 4 000", 26, ENCRE), texte("5,00 %", 28, DISCRET)).arrange(RIGHT, buff=0.8),
            VGroup(texte("B", 28, ACCENT), texte("250 achats / 4 000", 26, ENCRE), texte("6,25 %", 28, ACCENT)).arrange(RIGHT, buff=0.8),
        ).arrange(DOWN, buff=0.4).shift(UP * 2)
        calcul = VGroup(
            MathTex(r"z = \frac{\hat p_B - \hat p_A}{\text{ES}} \approx 2{,}43", color=ENCRE, font_size=42),
            texte("p-valeur ≈ 0,015 : significatif", 26, VERT),
        ).arrange(DOWN, buff=0.35).shift(DOWN * 0.2)
        ic = encadre(texte("gain : entre +0,24 et +2,26 points (IC à 95 %)", 28, ACCENT)).shift(DOWN * 2.3)
        with self.dire("Après une semaine, la version B convertit six virgule vingt-cinq pour cent des visiteurs, contre cinq pour cent pour A."):
            self.play(FadeIn(tableau), run_time=1.2)
        with self.dire("Le test z compare l'écart à son erreur standard : z vaut deux virgule quatre-trois, et la p-valeur zéro virgule zéro un cinq. La différence est significative."):
            self.play(Write(calcul[0]), run_time=1.3)
            self.play(FadeIn(calcul[1]), run_time=0.7)
        with self.dire("Mais le plus utile est l'intervalle de confiance du gain : entre zéro virgule deux et deux virgule trois points. C'est lui qu'il faut présenter à l'équipe."):
            self.play(FadeIn(ic), run_time=1)
        self.nettoyer()

        # 3. Taille d'échantillon
        formule = MathTex(r"n \approx \frac{16\,\bar p\,(1-\bar p)}{\delta^2}", color=ENCRE, font_size=54).shift(UP * 1.6)
        exemple = texte("de 5 % à 6 % : environ 8 300 visiteurs par version", 28, ACCENT).shift(UP * 0.0)
        quatre = texte("effet 2 fois plus petit → 4 fois plus de visiteurs", 26, ORANGE).shift(DOWN * 1.0)
        with self.dire("Le nombre de visiteurs se calcule avant de commencer. Pour détecter un passage de cinq à six pour cent, il en faut environ huit mille trois cents par version. Et un effet deux fois plus petit en demande quatre fois plus."):
            self.play(Write(formule), run_time=1.3)
            self.play(FadeIn(exemple), run_time=0.8)
            self.play(FadeIn(quatre), run_time=0.8)
        self.nettoyer()

        # 4. Le coup d'œil
        barres = VGroup(
            VGroup(Rectangle(width=1.4, height=0.05 * 16, color=VERT, fill_opacity=0.8), texte("regarder\nà la fin", 22, ENCRE)),
            VGroup(Rectangle(width=1.4, height=0.23 * 16, color=ROUGE, fill_opacity=0.8), texte("regarder\ntous les jours", 22, ENCRE)),
        )
        for i, b in enumerate(barres):
            b[0].move_to([-1.6 + i * 3.2, -2.2, 0], aligned_edge=DOWN)
            b[1].next_to(b[0], DOWN, buff=0.15)
        barres.shift(DOWN * 0.2)
        valeurs = VGroup(texte("5 %", 26, VERT).next_to(barres[0][0], UP, buff=0.1), texte("23 %", 26, ROUGE).next_to(barres[1][0], UP, buff=0.1))
        titre_c = texte("faux gagnants entre deux versions identiques", 26, ENCRE).to_edge(UP, buff=0.5)
        with self.dire("Dernier piège : regarder la p-valeur tous les jours et s'arrêter dès qu'elle passe sous cinq pour cent. Avec deux versions identiques, on déclare alors un faux gagnant près d'une fois sur quatre."):
            self.play(FadeIn(titre_c), run_time=0.6)
            self.play(*[GrowFromEdge(b[0], DOWN) for b in barres], *[FadeIn(b[1]) for b in barres], run_time=1.5)
            self.play(FadeIn(valeurs), run_time=0.6)

        self.conclure(
            ["Affecter les utilisateurs au hasard.",
             "Test z, puis intervalle de confiance du gain.",
             "Taille d'échantillon fixée avant le test.",
             "Ne pas s'arrêter dès que p < 0,05."],
            "À retenir : un test A-B se prépare avant de commencer, et ne s'interrompt pas au premier résultat. Place au cours ! Bonne découverte.",
        )
