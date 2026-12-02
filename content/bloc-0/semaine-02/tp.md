## TP — Explorer un jeu de données de A à Z

**Objectif :** mener une première analyse exploratoire complète, du fichier brut aux conclusions écrites, avec NumPy, pandas et des graphiques. C'est exactement ce que vous ferez au début de chaque projet d'IA.

**Jeu de données conseillé :** les manchots de l'archipel Palmer, fournis par seaborn (`sns.load_dataset("penguins")`) : 344 manchots, 3 espèces, des mesures physiques et quelques valeurs manquantes. Si vous préférez, choisissez un jeu de données sur [Kaggle](https://www.kaggle.com/datasets) qui vous parle (agriculture, santé, sport…), d'au moins 300 lignes et 5 colonnes.

Travaillez dans un notebook `bloc-0/semaine-02.ipynb` de votre dépôt.

### Étapes

1. **Découvrir.** Chargez les données et affichez `head()`, `shape`, `info()` et `describe()`. Écrivez en une phrase ce que représente une ligne.
2. **Nettoyer.** Comptez les valeurs manquantes par colonne. Décidez, en justifiant par écrit, de ce que vous en faites : supprimer les lignes, ou remplacer par la médiane ou la valeur la plus fréquente.
3. **Résumer.** Avec `groupby`, calculez pour chaque groupe (par exemple chaque espèce) l'effectif et la moyenne de deux mesures numériques.
4. **Calculer avec NumPy.** Extrayez les colonnes numériques avec `to_numpy()`, puis :
   - standardisez-les avec votre fonction de l'exercice 3, sans boucle ;
   - vérifiez que chaque colonne a désormais une moyenne proche de 0 et un écart-type de 1 ;
   - trouvez la ligne la plus « extrême », celle dont le vecteur standardisé a la plus grande norme (`np.linalg.norm(Z, axis=1).argmax()`), et affichez-la.
5. **Représenter.** Tracez au moins trois graphiques, chacun avec un titre et des axes nommés : un histogramme, un nuage de points coloré par groupe (`hue`), et une boîte à moustaches (`sns.boxplot`) d'une mesure par groupe.
6. **Conclure.** Dans une cellule Markdown, écrivez **cinq constats** tirés de vos tableaux et graphiques (par exemple : « les manchots papous sont nettement plus lourds »).
7. **Publier.** Faites « Exécuter tout » depuis le début, vérifiez qu'il n'y a aucune erreur, puis publiez le notebook et un `requirements.txt` dans votre dépôt.

### Résultat attendu

- Le notebook s'exécute de bout en bout sans erreur.
- Le traitement des valeurs manquantes est expliqué, pas seulement appliqué.
- La standardisation est écrite sans boucle, et la vérification est affichée.
- Les trois graphiques ont un titre et des axes nommés avec leur unité.
- Les cinq constats s'appuient chacun sur un chiffre ou un graphique du notebook.
