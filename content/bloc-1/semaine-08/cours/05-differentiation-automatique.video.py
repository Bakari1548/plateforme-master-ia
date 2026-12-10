"""Vidéo d'introduction : la différentiation automatique (bloc 1, semaine 8, cours 5)."""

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


def bulle(contenu, couleur=ENCRE, taille=40):
    return carte(MathTex(contenu, color=couleur, font_size=taille), couleur)


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 1 · Semaine 8 · Cours 5", "La différentiation\nautomatique",
            "Dernier cours de la semaine, et son objectif central : coder un mini-moteur de gradient.",
        )

        # 1. Trois façons de dériver
        comparaison = tableau([
            ["méthode", "exacte", "rapide", "tout code"],
            ["symbolique", "✓", "✗", "✗"],
            ["numérique", "✗", "✗", "✓"],
            ["automatique", "✓", "✓", "✓"],
        ], taille=28, largeur=3.2, hauteur=0.8).shift(UP * 0.3)
        for i in range(1, 4):
            for j in range(1, 4):
                case = comparaison[i][j][1]
                case.set_color(VERT if case.text == "✓" else ROUGE)
        for j in range(4):
            comparaison[3][j][0].set_stroke(ACCENT, width=3)
        with self.dire("Il existe trois façons de calculer une dérivée sur ordinateur. La dérivation symbolique manipule des formules, qui gonflent vite. La dérivation numérique est approchée et lente."):
            self.play(FadeIn(comparaison[0]), FadeIn(comparaison[1]), run_time=1.2)
            self.play(FadeIn(comparaison[2]), run_time=1)
        with self.dire("La différentiation automatique applique la règle de la chaîne sur des nombres, opération par opération. Elle est exacte, rapide, et marche sur n'importe quel programme."):
            self.play(FadeIn(comparaison[3]), run_time=1.2)
        mode = encadre(texte("mode arrière : tous les gradients en une passe arrière,\nque le réseau ait mille ou un milliard de paramètres", 24, ACCENT)).to_edge(DOWN, buff=0.4)
        with self.dire("En mode arrière, une seule passe arrière donne le gradient par rapport à tous les paramètres. C'est elle qu'utilisent PyTorch et TensorFlow."):
            self.play(FadeIn(mode), run_time=1)
        self.nettoyer()

        # 2. Les règles locales, et le graphe de (x + y) × x
        regles = VGroup(
            texte("+  distribue le gradient tel quel", 26, ENCRE),
            texte("×  échange les valeurs", 26, ENCRE),
            texte("f  multiplie par f′", 26, ENCRE),
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.25).to_corner(UL, buff=0.4)
        with self.dire("Chaque opération suit une règle très simple. L'addition distribue le gradient tel quel. La multiplication échange les valeurs. Une fonction multiplie par sa dérivée."):
            self.play(LaggedStart(*[FadeIn(r) for r in regles], lag_ratio=0.4), run_time=2)
        x = bulle("x = 2", ACCENT, 46).move_to([-4.4, 0.3, 0])
        y = bulle("y = 3", ACCENT, 46).move_to([-4.4, -2.5, 0])
        plus = bulle("+", ENCRE, 46).move_to([-0.8, -1.1, 0])
        fois = bulle(r"\times", ENCRE, 46).move_to([2.8, 0.3, 0])
        resultat = MathTex("f = 10", color=ENCRE, font_size=46).next_to(fois, RIGHT, buff=0.8)
        liens = VGroup(fleche(x.get_right(), plus.get_left(), DISCRET), fleche(y.get_right(), plus.get_left(), DISCRET),
                       fleche(plus.get_right(), fois.get_left(), DISCRET), fleche(x.get_right(), fois.get_left(), DISCRET),
                       fleche(fois.get_right(), resultat.get_left(), DISCRET))
        a_val = MathTex("a = 5", color=ENCRE, font_size=38).next_to(liens[2], DOWN, buff=0.1)
        with self.dire("Prenons f égale x plus y, le tout fois x. Passe avant : a vaut cinq, et f vaut dix. Remarquez que x sert deux fois."):
            self.play(FadeIn(x), FadeIn(y), FadeIn(plus), FadeIn(fois), *[GrowArrow(l) for l in liens], run_time=1.6)
            self.play(FadeIn(a_val), FadeIn(resultat), run_time=1)
        g_f = MathTex(r"\bar f = 1", color=ORANGE, font_size=38).next_to(resultat, DOWN, buff=0.2)
        g_direct = MathTex("5", color=ORANGE, font_size=42).next_to(liens[3], UP, buff=0.1)
        g_a = MathTex("2", color=ORANGE, font_size=42).next_to(liens[2], UP, buff=0.1)
        g_plus = VGroup(MathTex("2", color=ORANGE, font_size=42).next_to(liens[0], DOWN, buff=0.05),
                        MathTex("2", color=ORANGE, font_size=42).next_to(liens[1], DOWN, buff=0.1))
        with self.dire("Passe arrière. La multiplication échange : elle envoie x, deux, vers a, et a, cinq, directement vers x."):
            self.play(FadeIn(g_f), run_time=0.6)
            self.play(FadeIn(g_a, shift=LEFT * 0.3), FadeIn(g_direct, shift=LEFT * 0.3), run_time=1.2)
        with self.dire("L'addition distribue : elle renvoie deux vers x, et deux vers y."):
            self.play(FadeIn(g_plus, shift=LEFT * 0.3), run_time=1.2)
        somme = encadre(texte("x a reçu 5 + 2 = 7", 28, ORANGE)).move_to([3.6, 2.6, 0])
        with self.dire("Comme x sert deux fois, ses gradients s'additionnent : cinq plus deux, sept. C'est exactement deux x plus y."):
            self.play(FadeIn(somme), run_time=1)
        self.nettoyer()

        # 3. Le moteur en Python
        extrait = code_indente([
            "class Valeur:",
            "    def __mul__(self, autre):",
            "        sortie = Valeur(self.donnee * autre.donnee, (self, autre))",
            "        def _retour():           # la multiplication échange",
            "            self.grad += sortie.grad * autre.donnee",
            "            autre.grad += sortie.grad * self.donnee",
            "        sortie._retour = _retour",
            "        return sortie",
        ], 20).shift(UP * 1.0)
        essai = code([
            "f = (x + y) * x",
            "f.retropropager()",
            "print(x.grad, y.grad)        # 7.0 2.0",
        ], 22).next_to(extrait, DOWN, buff=0.4)
        with self.dire("Le moteur tient en une cinquantaine de lignes de Python. Chaque opération enregistre ses parents, et une petite fonction qui sait leur renvoyer le gradient."):
            self.play(FadeIn(extrait), run_time=1.5)
        with self.dire("Une méthode parcourt ensuite le graphe à l'envers. Et le moteur retrouve sept et deux, sans qu'on ait écrit la moindre dérivée."):
            self.play(FadeIn(essai), run_time=1.2)
        torch = encadre(texte("en PyTorch : loss.backward()", 24, ACCENT)).to_edge(DOWN, buff=0.3)
        with self.dire("C'est exactement ce qui se passe quand vous écrivez loss point backward en PyTorch."):
            self.play(FadeIn(torch), run_time=1)

        self.conclure(
            ["Automatique : exacte, rapide, sur tout programme.",
             "Mode arrière : tous les gradients en une passe.",
             "+ distribue, × échange, f multiplie par f′ ; on additionne.",
             "Un moteur : un graphe, un tri, un parcours à l'envers."],
            "À retenir : la rétropropagation n'a plus de secret pour vous. C'est la fin de la semaine huit. Place au cours ! Bonne découverte.",
        )
