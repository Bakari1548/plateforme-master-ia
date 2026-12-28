"""Vidéo d'introduction : sous-espaces vectoriels (bloc 1, semaine 3, cours 5)."""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403

U = 0.8


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 3 · Cours 5", "Sous-espaces vectoriels",
            "Dernier cours de la semaine : les sous-espaces vectoriels, des espaces plus petits rangés à l'intérieur d'un grand.",
        )

        # 1. Des données qui occupent peu de place
        fond, plan = plans(U)
        rng = np.random.default_rng(5)
        direction = np.array([2, 1]) / np.sqrt(5)
        normale = np.array([-1, 2]) / np.sqrt(5)
        nuage = VGroup(*[Dot(point(*(t * direction + rng.normal(0, 0.18) * normale), U), radius=0.06, color=ORANGE)
                         for t in rng.uniform(-6, 6, 45)])
        droite = Line(point(*(-7 * direction), U), point(*(7 * direction), U), color=ACCENT, stroke_width=4)
        legende = encadre(texte("des données de dimension 2, presque sur une droite", 24)).to_corner(UL, buff=0.4)
        with self.dire(
            "Les données réelles occupent souvent une petite partie de l'espace où elles vivent. "
            "Ces points sont dans le plan, mais ils se concentrent près d'une droite."
        ):
            self.play(FadeIn(fond), Create(plan), run_time=1)
            self.play(LaggedStart(*[FadeIn(d, scale=0.5) for d in nuage], lag_ratio=0.03), FadeIn(legende), run_time=2)
            self.play(Create(droite), run_time=1)
        reduire = encadre(texte("trouver ce sous-espace = réduire la dimension", 26, ACCENT)).to_edge(DOWN, buff=0.5)
        with self.dire("Des photos de visages, avec des milliers de pixels, font pareil. Trouver ce sous-espace, c'est réduire la dimension sans perdre l'essentiel."):
            self.play(FadeIn(reduire, shift=UP * 0.2), run_time=1)
        self.nettoyer()

        # 2. Trois règles, et le réflexe du vecteur nul
        regles = VGroup(
            texte("1. il contient le vecteur nul", 28),
            texte("2. stable par addition", 28),
            texte("3. stable par multiplication par un nombre", 28),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.3).to_corner(UL, buff=0.5)
        with self.dire(
            "Un sous-espace doit respecter trois règles. Il contient le vecteur nul. Si on additionne deux de ses vecteurs, on reste dedans. "
            "Et si on multiplie un de ses vecteurs par un nombre, on reste dedans aussi."
        ):
            self.play(LaggedStart(*[FadeIn(r, shift=RIGHT * 0.2) for r in regles], lag_ratio=0.6), run_time=3.5)
        repere = axes((-3, 3, 1), (-3, 4, 1), 5.2, 5.2).shift(RIGHT * 3.2 + DOWN * 0.5)
        oui = repere.plot(lambda x: 2 * x, x_range=(-1.5, 1.9), color=VERT, stroke_width=4)
        non = repere.plot(lambda x: 2 * x + 1, x_range=(-2, 1.4), color=ROUGE, stroke_width=4)
        noms = VGroup(MathTex("y = 2x", color=VERT).next_to(repere.c2p(1.9, 3.8), RIGHT, buff=0.1),
                      MathTex("y = 2x + 1", color=ROUGE).next_to(repere.c2p(-2, -3), RIGHT, buff=0.3))
        origine = Dot(repere.c2p(0, 0), color=ENCRE, radius=0.08)
        verdicts = VGroup(texte("passe par l'origine : sous-espace", 24, VERT),
                          texte("ne passe pas par l'origine : non", 24, ROUGE)).arrange(DOWN, aligned_edge=LEFT, buff=0.2)
        verdicts.next_to(regles, DOWN, buff=0.8).align_to(regles, LEFT)
        with self.dire(
            "La droite y égale deux x passe par l'origine : c'est un sous-espace. La droite parallèle, décalée d'un cran, "
            "ne passe pas par l'origine : elle n'en est pas un."
        ):
            self.play(Create(repere), FadeIn(origine), run_time=1)
            self.play(Create(oui), FadeIn(noms[0]), FadeIn(verdicts[0]), run_time=1.5)
            self.play(Create(non), FadeIn(noms[1]), FadeIn(verdicts[1]), run_time=1.5)
        reflexe = encadre(texte("Réflexe : vérifier d'abord le vecteur nul.", 28, ORANGE)).to_edge(DOWN, buff=0.4)
        with self.dire("D'où un réflexe précieux : pour montrer qu'un ensemble n'est pas un sous-espace, vérifiez d'abord s'il contient le vecteur nul."):
            self.play(Indicate(origine, color=ORANGE, scale_factor=2.5), FadeIn(reflexe), run_time=1.5)
        self.nettoyer()

        # 3. Trouver une base à partir d'une équation
        etapes = VGroup(
            MathTex(r"F = \{(x, y, z) : x + y + z = 0\}"),
            MathTex(r"z = -x - y"),
            MathTex(r"(x, y, -x-y) = x\,(1, 0, -1) + y\,(0, 1, -1)"),
            MathTex(r"\text{base : } (1, 0, -1),\ (0, 1, -1) \qquad \dim F = 2"),
        ).set_color(ENCRE).arrange(DOWN, aligned_edge=LEFT, buff=0.4)
        etapes[3].set_color(VERT)
        with self.dire(
            "Le cours vous apprend ensuite à trouver une base d'un sous-espace défini par une équation : "
            "on exprime une variable en fonction des autres, et la base apparaît d'elle-même. Ici, un plan, de dimension deux."
        ):
            for e in etapes:
                self.play(Write(e), run_time=1.2)

        self.conclure(
            ["Sous-espace : contient 0, stable par + et par ×.",
             "Une droite ou un plan qui passe par l'origine.",
             "Pour dire non : un seul contre-exemple suffit."],
            "À retenir : un sous-espace passe toujours par l'origine, et une équation suffit pour en trouver une base. "
            "Place au cours ! Bonne découverte.",
        )
