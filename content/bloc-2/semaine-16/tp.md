## TP — Prédire la consommation énergétique de bâtiments

**Objectif :** sur des données simulées mais réalistes, comparer une référence, une régression linéaire, un polynôme de degré 2, Ridge, Lasso et Elastic Net ; découvrir une interaction cachée ; constater que la régularisation fait la différence quand on ajoute beaucoup de variables.

Chaque étape commence par une **prédiction** : écrivez ce que vous attendez dans une cellule Markdown **avant** d'exécuter le code, puis comparez.

### Étapes

1. Créez un notebook `bloc-2/semaine-16.ipynb` dans votre dépôt.
2. **Les données.** Simulez 600 bâtiments avec ce code, puis gardez 20 % pour le test (`train_test_split(..., test_size=0.2, random_state=0)`) :

   ```python
   import numpy as np
   import pandas as pd

   rng = np.random.default_rng(42)
   n = 600
   batiments = pd.DataFrame({
       "surface": rng.uniform(50, 500, n),            # m²
       "isolation": rng.uniform(0, 10, n),            # note de 0 à 10
       "temperature": rng.uniform(-5, 15, n),         # température extérieure moyenne (°C)
       "age": rng.uniform(0, 80, n),                  # années
   })
   for j in range(16):
       batiments[f"capteur_{j}"] = rng.normal(size=n)   # mesures sans lien avec la consommation
   conso = (0.8 * batiments["surface"] * (1.5 - 0.1 * batiments["isolation"])
            + 0.25 * (batiments["temperature"] - 18) ** 2
            + 0.5 * batiments["age"] + rng.normal(0, 25, n))      # MWh par an
   ```

   Lisez la formule : quelle variable interagit avec quelle autre ? Quelles colonnes sont inutiles ? Quelle est l'erreur irréductible ?

3. **Référence et régression linéaire.** Évaluez par validation croisée à 5 plis (RMSE) un `DummyRegressor` et une régression linéaire standardisée. Tracez les résidus de la régression linéaire en fonction de la surface, pour trois tranches d'isolation. Prédisez ce que vous verrez.
4. **Polynôme de degré 2.** Évaluez un pipeline `PolynomialFeatures(2, include_bias=False)`, `StandardScaler()`, `LinearRegression()`. Combien de colonnes produit-il ? Prédisez s'il fera mieux que la régression linéaire.
5. **Régularisation.** Remplacez la régression finale par `RidgeCV(alphas=np.logspace(-3, 3, 30))`, puis par `LassoCV(cv=5, random_state=0, max_iter=20_000)`, puis par `ElasticNetCV(l1_ratio=[0.2, 0.5, 0.8, 1], cv=5, random_state=0, max_iter=20_000)`. Prédisez le classement des trois.
6. **Lire le modèle.** Entraînez le meilleur modèle sur tout l'entraînement. Affichez le nombre de termes gardés et les six plus grands coefficients en valeur absolue, avec leurs noms (`get_feature_names_out`). Retrouvez-vous l'interaction de la formule ?
7. **Le test, une fois.** Mesurez la RMSE du modèle retenu sur le test et comparez-la à l'erreur irréductible.
8. Publiez le notebook dans votre dépôt.

### Résultat attendu

- La consommation moyenne vaut environ 285 MWh, avec un écart-type d'environ 133. La surface interagit avec l'isolation : chaque m² consomme d'autant moins que le bâtiment est bien isolé. Les 16 capteurs sont inutiles. L'erreur irréductible est l'écart-type du bruit, 25.
- La référence obtient une RMSE d'environ 136 ; la régression linéaire, environ 37,5. Ses résidus en fonction de la surface penchent dans des sens opposés selon l'isolation : positifs pour les grandes surfaces mal isolées, négatifs pour les grandes surfaces bien isolées. C'est la signature d'une interaction manquante.
- Le polynôme de degré 2 produit 230 colonnes et obtient environ 38,0 : il contient la bonne interaction, mais aussi 200 termes de bruit (capteurs au carré, produits de capteurs), et le gain est annulé par la variance.
- Ridge ne fait guère mieux (environ 37,8) : il garde tous les termes. Lasso et Elastic Net descendent à environ 25,3, presque l'erreur irréductible : ils éliminent l'essentiel des termes inutiles.
- Le Lasso garde environ 62 termes sur 230. Les plus grands coefficients sont la surface (environ 144), l'interaction surface × isolation (environ $-73$, le signe attendu), la température (environ $-40$), puis l'isolation, surface × âge et âge². Beaucoup des termes gardés ont de petits coefficients et font intervenir des capteurs : ils sont sans effet réel, mais assez petits pour ne pas nuire.
- Sur le test, le Lasso obtient une RMSE d'environ 24,9, en accord avec la validation croisée et avec l'erreur irréductible.
