"""Vidéo d'introduction : probabilités, les bases (bloc 0, semaine 1, cours 7).

Une vidéo presque sans formules : un téléphone, des dés, des e-mails.
Images : voir 07-probabilites-les-bases.images.md.
"""

import sys
from pathlib import Path

import numpy as np
from manim import (
    DOWN,
    LEFT,
    RIGHT,
    UP,
    Circle,
    Create,
    DecimalNumber,
    Dot,
    FadeIn,
    FadeOut,
    Indicate,
    Intersection,
    LaggedStart,
    Line,
    MathTex,
    RoundedRectangle,
    SurroundingRectangle,
    Transform,
    VGroup,
    Write,
)
from manim_voiceover import VoiceoverScene

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from style import (  # noqa: E402
    ACCENT,
    DISCRET,
    ENCRE,
    FOND,
    ORANGE,
    ROUGE,
    VERT,
    a_retenir,
    dossier_medias,
    effacer_tout,
    encadre,
    enveloppe,
    illustration,
    texte,
    titre,
)
from voix import voix_kokoro  # noqa: E402

MEDIAS = dossier_medias(__file__)


def telephone() -> VGroup:
    """Téléphone dessiné, utilisé tant que la photo boite-mail.jpg n'est pas fournie."""
    corps = RoundedRectangle(corner_radius=0.35, width=2.6, height=5, stroke_color=ENCRE,
                             stroke_width=3, fill_color="#22252c", fill_opacity=1)
    lignes = VGroup()
    for i in range(6):
        ligne = VGroup(
            Dot(radius=0.12, color=DISCRET),
            RoundedRectangle(corner_radius=0.05, width=1.5, height=0.12, stroke_width=0,
                             fill_color=DISCRET, fill_opacity=0.5),
        ).arrange(RIGHT, buff=0.15)
        lignes.add(ligne)
    lignes.arrange(DOWN, buff=0.38).move_to(corps).shift(DOWN * 0.3)
    return VGroup(corps, lignes)


def de(valeur: int, cote: float = 0.9, couleur: str = ENCRE) -> VGroup:
    face = RoundedRectangle(corner_radius=0.12, width=cote, height=cote, stroke_color=couleur,
                            stroke_width=3, fill_color=FOND, fill_opacity=1)
    positions = {
        1: [(0, 0)], 2: [(-1, 1), (1, -1)], 3: [(-1, 1), (0, 0), (1, -1)],
        4: [(-1, 1), (1, 1), (-1, -1), (1, -1)], 5: [(-1, 1), (1, 1), (0, 0), (-1, -1), (1, -1)],
        6: [(-1, 1), (1, 1), (-1, 0), (1, 0), (-1, -1), (1, -1)],
    }[valeur]
    points = VGroup(*[Dot(face.get_center() + np.array([x, y, 0]) * cote * 0.27, radius=cote * 0.08,
                          color=couleur) for x, y in positions])
    return VGroup(face, points)


class Video(VoiceoverScene):
    def construct(self):
        self.set_speech_service(voix_kokoro())

        # 1. Titre
        with self.voiceover("Bienvenue dans ce rappel sur les probabilités. Voici l'essentiel, en deux minutes."):
            ecran = titre(self, "Bloc 0 · Semaine 1 · Cours 7", "Probabilités : les bases")
        self.play(FadeOut(ecran), run_time=0.6)

        # 2. L'incertitude au quotidien
        image = illustration(MEDIAS / "boite-mail.jpg", hauteur=8, repli=telephone().shift(RIGHT * 3))
        alerte = encadre(VGroup(texte("Spam probable", 30, ORANGE), texte("97 %", 56, ORANGE, weight="BOLD"))
                         .arrange(DOWN, buff=0.15), marge=0.3).shift(LEFT * 3.2)
        with self.voiceover(
            "Un modèle d'intelligence artificielle ne donne presque jamais une certitude. "
            "Votre messagerie ne dit pas : ce message est un spam. Elle dit : spam, à quatre-vingt-dix-sept pour cent."
        ):
            self.play(FadeIn(image), run_time=1.2)
            self.play(image.animate.scale(1.06), FadeIn(alerte, shift=RIGHT * 0.3), run_time=3)
        with self.voiceover("Les probabilités sont la langue de cette incertitude."):
            self.play(Indicate(alerte, color=ORANGE), run_time=1.2)
        effacer_tout(self)

        # 3. Cas favorables sur cas possibles
        des = VGroup(*[de(v, 1.1) for v in range(1, 7)]).arrange(RIGHT, buff=0.35).shift(UP * 0.6)
        with self.voiceover(
            "Commençons par le cas le plus simple. Quand tous les résultats ont la même chance, "
            "comme les six faces d'un dé,"
        ):
            self.play(LaggedStart(*[FadeIn(d, shift=UP * 0.2) for d in des], lag_ratio=0.15), run_time=2)
        formule = VGroup(texte("cas favorables", 30, ORANGE), texte("cas possibles", 30, ENCRE))
        barre = Line(LEFT, RIGHT, stroke_color=ENCRE, stroke_width=3).set_width(formule.width + 0.3)
        fraction = VGroup(formule[0], barre, formule[1]).arrange(DOWN, buff=0.15).shift(DOWN * 1.6 + LEFT * 1.5)
        resultat = MathTex(r"= \frac{1}{6}", color=ENCRE, font_size=60).next_to(fraction, RIGHT, buff=0.5)
        with self.voiceover(
            "une probabilité, c'est le nombre de cas favorables, divisé par le nombre de cas possibles. "
            "La chance d'obtenir un six est donc de un sur six."
        ):
            self.play(FadeIn(fraction), run_time=1)
            self.play(des[5][0].animate.set_stroke(ORANGE, 5), des[5][1].animate.set_color(ORANGE), run_time=0.8)
            self.play(Write(resultat), run_time=1)
        effacer_tout(self)

        # 4. Le complémentaire et la réunion
        a = Circle(radius=1.5, color=ACCENT, fill_opacity=0.25).shift(LEFT * 0.9)
        b = Circle(radius=1.5, color=VERT, fill_opacity=0.25).shift(RIGHT * 0.9)
        noms = VGroup(texte("A", 34, ACCENT).next_to(a, UP), texte("B", 34, VERT).next_to(b, UP))
        commun = Intersection(a, b, color=ORANGE, fill_opacity=0.7, stroke_width=0)
        with self.voiceover(
            "Deux règles vous serviront tout le temps. La probabilité qu'un événement n'arrive pas, "
            "c'est un, moins la probabilité qu'il arrive."
        ):
            regle1 = texte("ne pas arriver  =  1 − arriver", 34).to_edge(UP, buff=0.8)
            self.play(Write(regle1), run_time=1.5)
        with self.voiceover(
            "Et pour la probabilité de A ou B, on additionne les deux, "
            "puis on retire la partie commune, qu'on a comptée deux fois."
        ):
            self.play(Create(a), Create(b), FadeIn(noms), run_time=1.5)
            self.play(FadeIn(commun), Indicate(commun, color=ORANGE), run_time=1.5)
        effacer_tout(self)

        # 5. La probabilité conditionnelle : le filtre anti-spam
        rng = np.random.default_rng(7)
        ordre = rng.permutation(100)
        spams, normaux = ordre[:30], ordre[30:]
        gratuit = set(spams[:24]) | set(normaux[:7])
        mails = VGroup(*[enveloppe(ENCRE, 0.38) for _ in range(100)]).arrange_in_grid(10, 10, buff=(0.16, 0.14))
        mails.scale(1.35).shift(LEFT * 2.6)
        legende = VGroup(
            VGroup(enveloppe(ENCRE, 0.38), texte("e-mail normal", 24)).arrange(RIGHT, buff=0.2),
            VGroup(enveloppe(ORANGE, 0.38), texte("spam", 24)).arrange(RIGHT, buff=0.2),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.25).to_edge(RIGHT, buff=0.9).shift(UP * 2.2)

        with self.voiceover(
            "Voici maintenant l'idée la plus importante du cours. Prenons cent e-mails reçus. Trente sont des spams."
        ):
            self.play(LaggedStart(*[FadeIn(m) for m in mails], lag_ratio=0.01), run_time=2)
            self.play(*[mails[i].animate.set_color(ORANGE) for i in spams], FadeIn(legende), run_time=1.2)

        compteur_titre = texte("chance que ce soit un spam", 24, DISCRET)
        valeur = DecimalNumber(30, num_decimal_places=0, unit=r"\%", color=ORANGE, font_size=72)
        compteur = VGroup(compteur_titre, valeur).arrange(DOWN, buff=0.2).to_edge(RIGHT, buff=1).shift(DOWN * 0.5)
        with self.voiceover("Sans autre information, un e-mail a donc trente pour cent de chances d'être un spam."):
            self.play(FadeIn(compteur), run_time=1)

        cadres = VGroup(*[SurroundingRectangle(mails[i], color=ACCENT, buff=0.04, stroke_width=3)
                          for i in sorted(gratuit)])
        with self.voiceover(
            "Mais on apprend que l'e-mail contient le mot « gratuit ». Trente et un e-mails le contiennent. "
            "On ne regarde plus qu'eux."
        ):
            self.play(LaggedStart(*[Create(c) for c in cadres], lag_ratio=0.03), run_time=2)
            self.play(*[mails[i].animate.set_opacity(0.15) for i in range(100) if i not in gratuit], run_time=1)
        with self.voiceover(
            "Parmi eux, vingt-quatre sont des spams. La chance passe de trente à environ soixante-dix-sept pour cent. "
            "Savoir que le mot est présent change tout."
        ):
            self.play(valeur.animate.set_value(77), run_time=2.5)
            self.play(Indicate(valeur, color=ORANGE, scale_factor=1.15), run_time=1)
        sachant = encadre(texte("probabilité sachant une information", 28, ACCENT)).to_edge(DOWN, buff=0.35)
        with self.voiceover(
            "C'est la probabilité conditionnelle : on se restreint aux cas où l'information est vraie. "
            "Un filtre anti-spam fonctionne exactement ainsi."
        ):
            self.play(FadeIn(sachant, shift=UP * 0.2), run_time=1)
        effacer_tout(self)

        # 6. L'indépendance
        de_gauche, de_droite = de(3, 1.3), de(5, 1.3)
        paire = VGroup(de_gauche, de_droite).arrange(RIGHT, buff=1.5).shift(UP * 0.4)
        independants = texte("indépendants : l'un ne dit rien de l'autre", 30, VERT).next_to(paire, DOWN, buff=0.8)
        lies = texte("« spam » et « gratuit » : liés", 30, ORANGE).next_to(independants, DOWN, buff=0.35)
        with self.voiceover(
            "Enfin, deux événements sont indépendants quand l'un ne change rien à l'autre, "
            "comme deux dés lancés séparément."
        ):
            self.play(FadeIn(paire), run_time=0.8)
            for valeur_g, valeur_d in [(6, 2), (1, 4), (4, 6)]:
                self.play(Transform(de_gauche, de(valeur_g, 1.3).move_to(de_gauche)),
                          Transform(de_droite, de(valeur_d, 1.3).move_to(de_droite)), run_time=0.45)
            self.play(FadeIn(independants), run_time=0.8)
        with self.voiceover("À l'inverse, spam et gratuit ne sont pas indépendants, vous venez de le voir."):
            self.play(FadeIn(lies), run_time=0.8)
        effacer_tout(self)

        # 7. À retenir
        cadre = a_retenir([
            "Probabilité = cas favorables ÷ cas possibles.",
            "Ne pas arriver = 1 − arriver.",
            "Une information restreint les cas possibles :",
            "c'est la probabilité conditionnelle.",
        ])
        with self.voiceover(
            "À retenir : une information nouvelle restreint les cas possibles, et peut changer complètement "
            "une probabilité. Maintenant, place au cours, en commençant par les questions de rappel. Bonne découverte !"
        ):
            self.play(FadeIn(cadre, shift=UP * 0.3), run_time=1.2)
        self.wait(0.8)
