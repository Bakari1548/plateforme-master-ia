## Exercice 1 — Une parabole par trois points (guidé)

On veut ajuster $\hat{y} = w_0 + w_1 x + w_2 x^2$ aux trois points $(0, 1)$, $(1, 0)$, $(2, 3)$.

1. Écrivez la matrice $X$ des colonnes $1$, $x$, $x^2$, et le système $X\vec{w} = \vec{y}$.
2. Résolvez-le. Le modèle passe-t-il exactement par les trois points ?
3. Pourquoi ce modèle parfait sur l'entraînement serait-il suspect avec des données bruitées ?

### Correction

1. $X = \begin{pmatrix} 1 & 0 & 0 \\ 1 & 1 & 1 \\ 1 & 2 & 4 \end{pmatrix}$ et $\vec{y} = (1, 0, 3)$.
2. La première ligne donne $w_0 = 1$. Les deux autres : $1 + w_1 + w_2 = 0$ et $1 + 2w_1 + 4w_2 = 3$, soit $w_1 + w_2 = -1$ et $w_1 + 2w_2 = 1$, d'où $w_2 = 2$ et $w_1 = -3$. Le modèle $\hat{y} = 1 - 3x + 2x^2$ passe exactement par les trois points : 3 paramètres, 3 équations.
3. Avec autant de paramètres que de points, le modèle peut toujours interpoler les données, bruit compris : il n'a aucune raison de bien prédire de nouveaux points. C'est le surapprentissage extrême.

## Exercice 2 — Des polynômes sur le diabète (à compléter)

1. Prédisez : sur `load_diabetes` (442 patients, 10 variables), ajouter les interactions et les carrés améliorera-t-il la régression linéaire ?
2. Complétez le code, qui compare trois modèles par validation croisée (le $R^2$ moyen) et affiche leur nombre de colonnes :

```python
from sklearn.datasets import load_diabetes
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures, StandardScaler

X, y = load_diabetes(return_X_y=True)
for degre, seulement_interactions in [(1, False), (2, True), (2, False)]:
    modele = make_pipeline(
        PolynomialFeatures(degre, interaction_only=seulement_interactions, include_bias=False),
        StandardScaler(),
        LinearRegression(),
    )
    nb_colonnes = ...                       # nombre de colonnes produites (attribut n_output_features_)
    score = cross_val_score(modele, X, y, cv=5, scoring="r2").mean()
    print(degre, seulement_interactions, nb_colonnes, round(score, 3))
```

3. Interprétez les résultats.

### Correction

1. et 2. `nb_colonnes = modele.fit(X, y)[0].n_output_features_`. On obtient : 10 colonnes et un $R^2$ de 0,482 ; 55 colonnes (interactions seules) et 0,423 ; 65 colonnes (degré 2 complet) et 0,392.
2. Plus de colonnes donne **moins** bien : avec environ 350 patients par pli d'entraînement et 55 ou 65 variables, le modèle surapprend. Les interactions contiennent peut-être un peu d'information utile, mais leur variance l'emporte. La régularisation (cours 3) permet de les garder sans surapprendre.

## Exercice 3 — Le prix du mètre carré selon la distance (libre)

On simule 400 logements dont le prix au mètre carré baisse avec la distance au centre : $\text{prix} = 30 + (5 - 0{,}15 \times \text{distance}) \times \text{surface} + \text{bruit}$, avec un bruit d'écart-type 20 (graine `default_rng(2)`, surface entre 20 et 150 m², distance entre 0 et 20 km).

1. Comparez sur un test de 25 % (`random_state=0`) une régression linéaire simple sur la surface et la distance, et la même régression avec le terme d'interaction (`PolynomialFeatures(2, interaction_only=True, include_bias=False)`).
2. Affichez les coefficients du second modèle. Comment s'interprète le coefficient de l'interaction ?
3. D'après ce modèle, que vaut un mètre carré supplémentaire au centre, puis à 20 km ?

### Correction

```python
import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.metrics import root_mean_squared_error
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures

rng = np.random.default_rng(2)
n = 400
surface, distance = rng.uniform(20, 150, n), rng.uniform(0, 20, n)
prix = 30 + (5 - 0.15 * distance) * surface + rng.normal(0, 20, n)
X = pd.DataFrame({"surface": surface, "distance": distance})
X_tr, X_te, y_tr, y_te = train_test_split(X, prix, test_size=0.25, random_state=0)
simple = LinearRegression().fit(X_tr, y_tr)
interaction = make_pipeline(PolynomialFeatures(2, interaction_only=True, include_bias=False),
                            LinearRegression()).fit(X_tr, y_tr)
print(round(root_mean_squared_error(y_te, simple.predict(X_te)), 1),
      round(root_mean_squared_error(y_te, interaction.predict(X_te)), 1))
print(interaction[0].get_feature_names_out(), np.round(interaction[-1].coef_, 3))
```

1. RMSE de test : environ 34,5 sans interaction, 19,0 avec, proche de l'écart-type du bruit (20).
2. Coefficients : surface $\approx 5{,}001$, distance $\approx -0{,}755$, interaction $\approx -0{,}147$. L'interaction signifie que l'effet de la surface diminue de 0,147 k€ par mètre carré pour chaque kilomètre d'éloignement.
3. Un mètre carré supplémentaire vaut $5{,}001 - 0{,}147 \times \text{distance}$ : environ 5 000 € au centre, et $5{,}001 - 0{,}147 \times 20 \approx 2{,}06$, soit environ 2 060 €, à 20 km. Le modèle sans interaction ne pouvait donner qu'un seul prix du mètre carré pour tous.
