"""Vidéo d'introduction : XGBoost et LightGBM en pratique (bloc 2, semaine 19, cours 4)."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "video"))
from manim import *  # noqa: E402,F403
from style import *  # noqa: E402,F403


class Video(VideoCours):
    def construct(self):
        self.ouvrir(
            "Bloc 2 · Semaine 19 · Cours 4", "XGBoost et LightGBM en pratique",
            "Les deux bibliothèques qui ont fait du gradient boosting un outil industriel.",
        )

        # 1. Ce qu'elles ajoutent
        apports = VGroup(
            carte(VGroup(texte("pas de Newton", 26, ACCENT), texte("et régularisation des feuilles", 20, DISCRET)).arrange(DOWN, buff=0.1), ACCENT),
            carte(VGroup(texte("histogrammes", 26, VERT), texte("255 seuils par variable : rapide", 20, DISCRET)).arrange(DOWN, buff=0.1), VERT),
            carte(VGroup(texte("valeurs manquantes", 26, ORANGE), texte("gérées sans imputation", 20, DISCRET)).arrange(DOWN, buff=0.1), ORANGE),
            carte(VGroup(texte("catégories", 26, ROUGE), texte("découpées directement", 20, DISCRET)).arrange(DOWN, buff=0.1), ROUGE),
        ).arrange_in_grid(2, 2, buff=0.5)
        with self.dire("XGBoost et LightGBM reprennent le gradient boosting, avec des améliorations décisives : un pas de Newton régularisé pour chaque feuille, des histogrammes qui accélèrent énormément la recherche des seuils, et la gestion directe des valeurs manquantes et des catégories."):
            self.play(LaggedStart(*[FadeIn(a) for a in apports], lag_ratio=0.3), run_time=2.4)
        self.nettoyer()

        # 2. L'exemple du crédit
        titre_t = texte("30 000 crédits · 18 % de défauts · AUC de test", 24, DISCRET).to_edge(UP, buff=0.6)
        lignes = tableau([["régression logistique", "0,813"], ["forêt aléatoire", "0,841"], ["HistGradientBoosting", "0,846"], ["XGBoost (122 arbres)", "0,847"], ["LightGBM (94 arbres)", "0,847"]],
                         taille=24, largeur=4.2, hauteur=0.62).shift(UP * 0.2)
        for i in (3, 4):
            lignes[i][1][1].set_color(VERT)
        with self.dire("Sur trente mille crédits simulés, avec des valeurs manquantes et des catégories, les trois implémentations du boosting font jeu égal, devant la forêt, et nettement devant la régression logistique, qui ne capte pas les interactions."):
            self.play(FadeIn(titre_t), FadeIn(lignes), run_time=1.4)
        arret = texte("arrêt précoce : meilleur AUC de validation après 77 arbres, puis surapprentissage", 22, ORANGE).to_edge(DOWN, buff=0.7)
        with self.dire("Le nombre d'arbres se règle par arrêt précoce, sur un jeu de validation distinct du test."):
            self.play(FadeIn(arret), run_time=0.8)
        self.nettoyer()

        # 3. Régler et lire
        reglages = liste(["taux d'apprentissage : 0,01 à 0,1",
                          "taille des arbres : max_depth ou num_leaves",
                          "feuilles minimales, sous-échantillonnage",
                          "régularisation L2 des feuilles"], 26)
        reglages.shift(UP * 1.2)
        lecture = VGroup(
            texte("importance par gain : durée, incidents, montant…", 24, ACCENT),
            texte("valeurs de Shapley : expliquer une décision", 24, VERT),
        ).arrange(DOWN, buff=0.3).shift(DOWN * 1.8)
        with self.dire("Quelques réglages suffisent : le taux d'apprentissage, la taille des arbres, la taille minimale des feuilles, le sous-échantillonnage et la régularisation."):
            self.play(FadeIn(reglages, lag_ratio=0.3), run_time=1.6)
        with self.dire("Pour lire le modèle, on regarde l'importance des variables, et l'on peut même expliquer chaque décision individuelle avec les valeurs de Shapley."):
            self.play(FadeIn(lecture, lag_ratio=0.3), run_time=1.2)

        self.conclure(
            ["Boosting rapide, régularisé, robuste.",
             "Arrêt précoce sur validation.",
             "Peu de réglages essentiels.",
             "Les meilleures variables comptent plus."],
            "À retenir : le choix par défaut pour les données tabulaires. Place au cours ! Bonne découverte.",
        )
