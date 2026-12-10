"""Vidéo d'introduction : l'inférence bayésienne (bloc 1, semaine 12, cours 5)."""

import sys
from pathlib import Path

from scipy import stats

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 12 · Cours 5", "L'inférence\nbayésienne",
            "Dernier cours de la semaine : une autre façon de raisonner sur l'incertitude, qui répond directement aux questions qu'on se pose. C'est l'inférence bayésienne.",
        )

        # 1. Le principe
        formule = MathTex(r"\underbrace{f(p \mid \text{données})}_{\text{a posteriori}} \;\propto\; \underbrace{L(p)}_{\text{vraisemblance}} \times \underbrace{f(p)}_{\text{a priori}}", color=ENCRE, font_size=44).shift(UP * 1.2)
        idee = texte("le paramètre inconnu est décrit par une loi de probabilité", 26, ACCENT).shift(DOWN * 0.8)
        with self.dire("En bayésien, le paramètre inconnu, par exemple un taux de clic, est décrit par une loi de probabilité. On part d'un a priori, on le combine avec la vraisemblance des données, et on obtient l'a posteriori."):
            self.play(Write(formule), run_time=2)
            self.play(FadeIn(idee), run_time=0.8)
        self.nettoyer()

        # 2. Les trois courbes
        rep = axes((0, 0.7, 0.1), (0, 15, 5), 9, 4.2).shift(DOWN * 0.5 + LEFT * 0.6)
        nom_x = texte("taux de clic p", 22, DISCRET).next_to(rep, DOWN, buff=0.2)
        a_priori = rep.plot(lambda p: stats.beta.pdf(p, 2, 38), x_range=[0.002, 0.7], color=DISCRET, stroke_width=3)
        vrais = rep.plot(lambda p: stats.beta.pdf(p, 8, 14), x_range=[0.002, 0.7], color=ORANGE, stroke_width=3)
        post = rep.plot(lambda p: stats.beta.pdf(p, 9, 51), x_range=[0.002, 0.7], color=ACCENT, stroke_width=5)
        legendes = VGroup(
            texte("a priori : ~5 % d'habitude", 22, DISCRET),
            texte("données : 7 clics sur 20", 22, ORANGE),
            texte("a posteriori : ~15 %", 22, ACCENT),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.25).to_corner(UR, buff=0.6)
        with self.dire("Prenons une bannière. L'expérience passée dit qu'une bannière fait environ cinq pour cent de clics : c'est l'a priori."):
            self.play(Create(rep), FadeIn(nom_x), run_time=0.8)
            self.play(Create(a_priori), FadeIn(legendes[0]), run_time=1.2)
        with self.dire("Les données montrent sept clics sur vingt affichages : la vraisemblance est centrée sur trente-cinq pour cent."):
            self.play(Create(vrais), FadeIn(legendes[1]), run_time=1.2)
        with self.dire("L'a posteriori se place entre les deux, autour de quinze pour cent. Avec si peu d'affichages, l'expérience passée pèse encore lourd."):
            self.play(Create(post), FadeIn(legendes[2]), run_time=1.5)
        self.nettoyer()

        # 3. Le calcul bêta-binomial
        regle = MathTex(r"\text{Beta}(a, b) \;\longrightarrow\; \text{Beta}(a + k,\; b + n - k)", color=ENCRE, font_size=46).shift(UP * 1.6)
        lecture = texte("on ajoute les succès à a, les échecs à b", 26, ACCENT).shift(UP * 0.5)
        exemple = MathTex(r"\text{Beta}(2, 38) \;\xrightarrow{\;7 \text{ sur } 20\;}\; \text{Beta}(9, 51), \quad \text{moyenne } \tfrac{9}{60} = 0{,}15", color=VERT, font_size=40).shift(DOWN * 0.8)
        with self.dire("Avec la loi bêta, le calcul est un jeu d'enfant : on ajoute les succès observés au premier paramètre, et les échecs au second."):
            self.play(Write(regle), run_time=1.5)
            self.play(FadeIn(lecture), run_time=0.8)
        with self.dire("Bêta deux, trente-huit devient bêta neuf, cinquante et un, de moyenne zéro virgule quinze."):
            self.play(Write(exemple), run_time=1.5)
        self.nettoyer()

        # 4. Les réponses directes
        reponses = VGroup(
            encadre(texte("« 95 % de chances que p soit entre 0,18 et 0,57 »", 26, ACCENT)),
            encadre(texte("« 99 % de chances que la version B soit meilleure »", 26, VERT)),
        ).arrange(DOWN, buff=0.6).shift(UP * 0.3)
        nuance = texte("l'a priori compte avec peu de données, et s'efface avec beaucoup", 24, DISCRET).shift(DOWN * 2)
        with self.dire("L'approche bayésienne répond directement aux questions qu'on se pose : quatre-vingt-quinze pour cent de chances que le taux soit dans cet intervalle, quatre-vingt-dix-neuf pour cent de chances que la version B soit meilleure."):
            self.play(LaggedStart(*[FadeIn(r, shift=UP * 0.2) for r in reponses], lag_ratio=0.6), run_time=2)
        with self.dire("Et plus les données s'accumulent, moins l'a priori compte."):
            self.play(FadeIn(nuance), run_time=0.8)

        self.conclure(
            ["A posteriori ∝ vraisemblance × a priori.",
             "Beta(a, b) → Beta(a + k, b + n − k).",
             "Intervalle de crédibilité : lecture directe.",
             "On peut calculer P(B meilleur que A)."],
            "À retenir : en bayésien, on met à jour ses croyances avec les données. Place au cours ! Bonne découverte.",
        )
