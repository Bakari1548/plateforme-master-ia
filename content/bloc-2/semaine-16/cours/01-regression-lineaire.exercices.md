## Exercice 1 — Les métriques à la main (guidé)

Un modèle prédit $\hat{y} = 11 \,;\, 11 \,;\, 17 \,;\, 18$ pour quatre observations dont les vraies valeurs sont $y = 10 \,;\, 12 \,;\, 15 \,;\, 20$.

1. Calculez les résidus $y_i - \hat{y}_i$.
2. Calculez la MSE, la RMSE et la MAE.
3. Calculez le $R^2$. Que signifie-t-il ici ?

### Correction

1. $-1 \,;\, 1 \,;\, -2 \,;\, 2$.
2. $\text{MSE} = \dfrac{1 + 1 + 4 + 4}{4} = 2{,}5$ ; $\text{RMSE} = \sqrt{2{,}5} \approx 1{,}58$ ; $\text{MAE} = \dfrac{1 + 1 + 2 + 2}{4} = 1{,}5$.
3. $\bar{y} = 14{,}25$ et $\sum (y_i - \bar{y})^2 = 18{,}0625 + 5{,}0625 + 0{,}5625 + 33{,}0625 = 56{,}75$. Donc $R^2 = 1 - \dfrac{10}{56{,}75} \approx 0{,}824$ : le modèle réduit d'environ 82 % l'erreur quadratique d'une prédiction constante égale à la moyenne.

## Exercice 2 — Le diabète et les coefficients standardisés (à compléter)

Le jeu `load_diabetes` contient 10 variables déjà centrées et mises à l'échelle (mais pas exactement d'écart-type 1).

1. Complétez le code, qui entraîne une régression linéaire sur les variables standardisées et affiche les coefficients :

```python
import numpy as np
from sklearn.datasets import load_diabetes
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import cross_val_score
from sklearn.preprocessing import StandardScaler

donnees = load_diabetes(as_frame=True)
X, y = donnees.data, donnees.target
X_std = ...                                             # variables standardisées
reg = LinearRegression().fit(X_std, y)
print(dict(zip(X.columns, np.round(reg.coef_, 1))))
print(round(cross_val_score(LinearRegression(), X, y, cv=5, scoring="r2").mean(), 3))
```

2. Quelles sont les trois variables aux plus grands coefficients en valeur absolue ? Comment s'interprète le coefficient de l'IMC (`bmi`) ?
3. Les variables `s1` et `s2` (deux mesures de cholestérol) ont des coefficients de signes opposés et très grands. Sachant que leur corrélation vaut 0,90, que soupçonnez-vous ?

### Correction

1. `X_std = StandardScaler().fit_transform(X)`. Les coefficients sont environ : `age` $-0{,}5$, `sex` $-11{,}4$, `bmi` $24{,}7$, `bp` $15{,}4$, `s1` $-37{,}7$, `s2` $22{,}7$, `s3` $4{,}8$, `s4` $8{,}4$, `s5` $35{,}7$, `s6` $3{,}2$. Le $R^2$ en validation croisée vaut environ 0,48.
2. `s1` ($-37{,}7$), `s5` ($35{,}7$) et `bmi` ($24{,}7$). À autres variables égales, un IMC plus élevé d'un écart-type est associé à une progression de la maladie plus forte de 24,7 points en moyenne.
3. De la colinéarité : `s1` et `s2` disent presque la même chose, et le modèle compense un grand coefficient positif par un grand coefficient négatif. Ces deux coefficients, pris séparément, ne sont pas interprétables ; la régularisation Ridge les stabilise (cours 3).

## Exercice 3 — Interpréter une variable catégorielle (libre)

On simule 300 biens avec une surface et un quartier (centre, nord, sud). Le vrai modèle est : prix $= 40 + 3 \times \text{surface} + \text{bonus}$, avec un bonus de 60 k€ au centre, 0 au nord et 20 au sud, plus un bruit d'écart-type 20 (graine `default_rng(1)`).

1. Encodez le quartier avec `OneHotEncoder(drop="first")` dans un `ColumnTransformer` (en laissant passer la surface avec `remainder="passthrough"`), puis entraînez une régression linéaire.
2. Quelle modalité a été supprimée ? Interprétez les coefficients des deux colonnes restantes et l'ordonnée à l'origine.
3. Comparez avec les vraies valeurs de la simulation.

### Correction

```python
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.linear_model import LinearRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder

rng = np.random.default_rng(1)
n = 300
biens = pd.DataFrame({"surface": rng.uniform(20, 150, n).round(),
                      "quartier": rng.choice(["centre", "nord", "sud"], n)})
bonus = biens["quartier"].map({"centre": 60, "nord": 0, "sud": 20})
prix = 40 + 3 * biens["surface"] + bonus + rng.normal(0, 20, n)
prep = ColumnTransformer([("cat", OneHotEncoder(drop="first"), ["quartier"])], remainder="passthrough")
modele = make_pipeline(prep, LinearRegression()).fit(biens, prix)
print(modele[0].get_feature_names_out(), np.round(modele[-1].coef_, 1), round(modele[-1].intercept_, 1))
```

1. et 2. La première modalité dans l'ordre alphabétique, « centre », a été supprimée : c'est la **référence**. Coefficients : `quartier_nord` $\approx -59{,}7$, `quartier_sud` $\approx -39{,}1$, `surface` $\approx 3{,}0$, ordonnée à l'origine $\approx 101{,}0$. À surface égale, un bien au nord est prédit 59 700 € moins cher qu'au centre, et un bien au sud 39 100 € moins cher.
2. Vraies valeurs : nord $-60$, sud $-40$ par rapport au centre, surface 3, et une ordonnée à l'origine de $40 + 60 = 100$ pour le centre. Le modèle les retrouve à un peu de bruit près.
