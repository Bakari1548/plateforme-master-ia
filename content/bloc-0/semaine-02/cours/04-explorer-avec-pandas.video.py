"""Vidéo d'introduction : explorer des données avec pandas (bloc 0, semaine 2, cours 4)."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403

VENTES = [["ville", "montant"], ["Dakar", 120], ["Thiès", 80], ["Dakar", 200], ["Saint-Louis", 60], ["Thiès", 100]]
COULEURS = {"Dakar": ACCENT, "Thiès": ORANGE, "Saint-Louis": VERT}


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 0 · Semaine 2 · Cours 4", "Explorer des données avec pandas",
            "Ce cours vous présente pandas, la bibliothèque pour explorer des données réelles : "
            "des tables avec des colonnes nommées, de types différents, et parfois des valeurs manquantes.",
        )

        # 1. Faire le tour d'une table
        commandes = code(["df.head()       # les premières lignes",
                          "df.info()       # colonnes et types",
                          "df.describe()   # statistiques principales"], 28)
        with self.dire(
            "On commence toujours par faire le tour de la table, en trois commandes : les premières lignes, "
            "les colonnes et leurs types, puis les statistiques principales. En une minute, vous savez à quoi vous avez affaire."
        ):
            self.play(FadeIn(commandes, shift=UP * 0.2), run_time=1.5)
            for ligne in commandes[1]:
                self.play(Indicate(ligne, color=ACCENT, scale_factor=1.04), run_time=0.8)
        self.nettoyer()

        # 2. groupby : découper, appliquer, combiner
        table = tableau(VENTES, 26, 2.0, 0.6)
        for case in table[0]:
            case[1].set_color(DISCRET)
        for ligne in table[1:]:
            ligne[0][1].set_color(COULEURS[ligne[0][1].text])
        table.shift(LEFT * 4)
        appel = code(['df.groupby("ville")["montant"].mean()'], 24).to_edge(UP, buff=0.5)
        with self.dire("Deux opérations vont devenir vos outils de tous les jours. La première, groupby : par exemple, la vente moyenne par ville."):
            self.play(FadeIn(table), FadeIn(appel), run_time=1.5)

        groupes = VGroup()
        for ville in ["Dakar", "Thiès", "Saint-Louis"]:
            montants = [str(r[1]) for r in VENTES[1:] if r[0] == ville]
            groupes.add(VGroup(texte(ville, 24, COULEURS[ville]), texte("  ".join(montants), 24)).arrange(DOWN, buff=0.12))
        groupes.arrange(DOWN, buff=0.45).move_to([0.3, -0.3, 0])
        resultats = VGroup(*[texte(t, 26, COULEURS[v]) for t, v in
                             [("Dakar : 160", "Dakar"), ("Thiès : 90", "Thiès"), ("Saint-Louis : 60", "Saint-Louis")]])
        resultats.arrange(DOWN, aligned_edge=LEFT, buff=0.55).move_to([4.6, -0.3, 0])
        etapes = VGroup(texte("découper", 24, DISCRET).next_to(groupes, UP, buff=0.4),
                        texte("appliquer et combiner", 24, DISCRET).next_to(resultats, UP, buff=0.4))
        with self.dire("On découpe la table en groupes, un par ville…"):
            self.play(FadeIn(etapes[0]), TransformFromCopy(table[1:], groupes), run_time=2)
        with self.dire("on calcule la moyenne de chaque groupe, puis on rassemble les résultats."):
            self.play(FadeIn(etapes[1]), LaggedStart(*[FadeIn(r, shift=RIGHT * 0.2) for r in resultats], lag_ratio=0.3),
                      run_time=2)
        self.nettoyer()

        # 3. merge : joindre deux tables
        clients = tableau([["client", "nom"], [1, "Awa"], [2, "Moussa"]], 24, 1.6, 0.6).shift(LEFT * 4.2 + UP * 0.6)
        achats = tableau([["client", "montant"], [1, 120], [2, 80], [1, 200]], 24, 1.6, 0.6).shift(UP * 0.3)
        jointe = tableau([["nom", "montant"], ["Awa", 120], ["Moussa", 80], ["Awa", 200]], 24, 1.6, 0.6, VERT)
        jointe.shift(RIGHT * 4.4 + UP * 0.3)
        cle = texte('on="client"', 26, ORANGE).next_to(achats, DOWN, buff=0.5)
        with self.dire("La seconde, merge, joint deux tables grâce à une colonne commune : une table de clients, une table d'achats."):
            self.play(FadeIn(clients), FadeIn(achats), run_time=1.2)
            self.play(*[c[0].animate.set_stroke(ORANGE, 3) for c in [*[r[0] for r in clients], *[r[0] for r in achats]]],
                      FadeIn(cle), run_time=1)
            self.play(FadeIn(jointe, shift=LEFT * 0.3), run_time=1.2)
        self.nettoyer()

        # 4. Les valeurs manquantes
        trous = tableau([["ville", "montant"], ["Dakar", 120], ["?", 80], ["Thiès", "?"]], 26, 1.8, 0.6).shift(LEFT * 3)
        for i, j in [(2, 0), (3, 1)]:
            trous[i][j][0].set_fill(ROUGE, 0.3)
            trous[i][j][1].set_color(ROUGE)
        conseil = VGroup(texte("Avant d'agir :", 26, DISCRET), texte("combien en manque-t-il ?", 28), texte("et pourquoi ?", 28),
                         code(["df.isna().sum()"], 24)).arrange(DOWN, aligned_edge=LEFT, buff=0.25).shift(RIGHT * 3)
        with self.dire(
            "Dernier point, souvent négligé : les valeurs manquantes. Les remplir ou supprimer les lignes peut fausser l'analyse. "
            "Avant d'agir, regardez combien il en manque, et demandez-vous pourquoi."
        ):
            self.play(FadeIn(trous), run_time=1)
            self.play(LaggedStart(*[FadeIn(c, shift=LEFT * 0.2) for c in conseil], lag_ratio=0.3), run_time=2.5)

        self.conclure(
            ["head, info, describe : faire le tour d'une table.",
             "groupby : découper, appliquer, combiner.",
             "merge : joindre par une colonne commune.",
             "Valeurs manquantes : compter et comprendre d'abord."],
            "À retenir : explorez avant de transformer, et traitez les valeurs manquantes avec prudence. "
            "Place au cours ! Bonne découverte.",
        )
