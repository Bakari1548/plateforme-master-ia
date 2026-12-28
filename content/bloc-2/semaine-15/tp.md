## TP — Une évaluation honnête de bout en bout

**Objectif :** appliquer le flux de travail de la semaine à un vrai jeu de données : découper, établir une référence, comparer des modèles par validation croisée, observer le surapprentissage, régler un hyperparamètre, repérer une fuite volontaire, et tester une seule fois.

Chaque étape commence par une **prédiction** : écrivez ce que vous attendez dans une cellule Markdown **avant** d'exécuter le code, puis comparez.

### Étapes

1. Créez un notebook `bloc-2/semaine-15.ipynb` dans votre dépôt.
2. **Découper.** Chargez `load_diabetes` : 442 patients, 10 variables (âge, sexe, IMC, tension et six mesures sanguines, déjà centrées et mises à l'échelle), et une cible numérique mesurant la progression de la maladie un an plus tard. Mettez 20 % de côté pour le test (`random_state=0`) et ne le touchez plus jusqu'à l'étape 7.
3. **Une référence.** Évaluez par validation croisée à 5 plis un `DummyRegressor()`, qui prédit toujours la moyenne de l'entraînement. Utilisez `scoring="neg_root_mean_squared_error"` et changez le signe pour obtenir la RMSE. Tout modèle devra faire mieux que cette référence. Prédisez la valeur, en la comparant à l'écart-type de la cible (environ 77).
4. **Régression linéaire et polynômes.** Évaluez de la même façon une régression linéaire, puis des pipelines `PolynomialFeatures(d)`, `StandardScaler()`, `LinearRegression()` pour $d = 2$ et $d = 3$. Prédisez lequel surapprend le plus.
5. **Régler les plus proches voisins.** Avec `GridSearchCV`, réglez le nombre de voisins d'un pipeline standardisé `KNeighborsRegressor` parmi 1, 3, 5, 10, 20, 30, 50, 100. Tracez la RMSE de validation croisée en fonction de $k$ et repérez les zones de surapprentissage et de sous-apprentissage.
6. **Une fuite volontaire.** Ajoutez à $X$ une onzième colonne égale à la cible plus un bruit (`y + rng.normal(0, 10, len(y))`, avec `rng = np.random.default_rng(0)`), refaites le découpage et évaluez la régression linéaire. Prédisez le résultat, puis expliquez pourquoi un tel score devrait vous alerter.
7. **Le test, une fois.** Choisissez votre modèle d'après les étapes 3 à 5, entraînez-le sur tout l'ensemble d'entraînement, et mesurez sa RMSE sur le test. Comparez-la à son score de validation croisée.
8. Publiez le notebook dans votre dépôt.

### Résultat attendu

- La référence constante obtient une RMSE d'environ 78,3, proche de l'écart-type de la cible : prédire la moyenne, c'est se tromper d'un écart-type en moyenne.
- La régression linéaire descend à environ 53,7 (± 1,9 d'un pli à l'autre). Le polynôme de degré 2 fait moins bien (61,9) : avec 65 variables pour environ 280 patients par pli, il surapprend. Le degré 3, avec 285 variables, s'effondre complètement (RMSE supérieure à 1 000) : plus de variables que d'exemples, le modèle apprend le bruit par cœur.
- Pour les plus proches voisins, la RMSE vaut environ 76,8 avec 1 voisin (surapprentissage), descend à environ 56,4 vers 10 voisins, puis remonte doucement (61,3 avec 100 voisins, sous-apprentissage). La courbe a la forme en U du cours 3.
- Avec la colonne qui contient la cible, la RMSE tombe à environ 10 : un score bien trop beau pour un problème médical difficile. C'est le signe d'une fuite ; en vrai, il faudrait chercher quelle variable contient la réponse.
- La régression linéaire, meilleure en validation croisée, obtient une RMSE d'environ 58,5 sur le test : un peu moins bien que sa validation croisée (53,7), ce qui reste cohérent avec la variabilité d'un test de 89 patients. Les plus proches voisins réglés obtiennent environ 61,3 sur le test.
