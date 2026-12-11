## Exercice 1 — Une régression par les voisins (guidé)

On veut estimer le prix (en k€) d'un appartement de 60 m² à partir de six ventes récentes du même quartier :

| Surface (m²) | 30  | 45  | 55  | 62  | 70  | 90  |
| ------------ | --- | --- | --- | --- | --- | --- |
| Prix (k€)    | 150 | 200 | 240 | 260 | 300 | 380 |

1. Rangez les ventes de la plus proche à la plus lointaine de 60 m².
2. Estimez le prix avec $k = 1$, $k = 3$ et $k = 6$.
3. Que prédirait le modèle avec $k = 3$ pour un appartement de 200 m² ? Qu'en concluez-vous ?

### Correction

1. 62 m² (écart 2), 55 m² (5), 70 m² (10), 45 m² (15), 30 m² (30), 90 m² (30).
2. $k = 1$ : 260 k€. $k = 3$ : $\dfrac{260 + 240 + 300}{3} \approx 266{,}7$ k€. $k = 6$ : la moyenne des six prix, 255 k€, la même quelle que soit la surface.
3. Les trois plus proches sont 90, 70 et 62 m², donc $\dfrac{380 + 300 + 260}{3} \approx 313{,}3$ k€, bien moins que pour un 90 m². Les k plus proches voisins ne savent pas **extrapoler** : hors de la zone des données, ils recopient les exemples du bord. Une régression linéaire prolongerait la tendance (avec ses propres risques, semaine 16).

## Exercice 2 — Entraînement et validation selon k (à compléter)

1. Complétez le code pour afficher, sur les tumeurs du sein, l'exactitude moyenne sur l'entraînement et en validation croisée pour plusieurs valeurs de $k$ :

```python
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import cross_validate, train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

donnees = load_breast_cancer()
X, y = donnees.data, 1 - donnees.target
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)

for k in [1, 3, 7, 15, 31, 101]:
    modele = make_pipeline(StandardScaler(), KNeighborsClassifier(n_neighbors=k))
    r = cross_validate(modele, X_tr, y_tr, cv=5, return_train_score=...)
    print(k, round(r["train_score"].mean(), 3), round(r["test_score"].mean(), 3))
```

2. Tracez (ou décrivez) les deux courbes en fonction de $k$. Où est le surapprentissage ? Le sous-apprentissage ?
3. Quelle valeur de $k$ retiendriez-vous ?

### Correction

1. `return_train_score=True`.

| $k$          | 1     | 3     | 7     | 15    | 31    | 101   |
| ------------ | ----- | ----- | ----- | ----- | ----- | ----- |
| Entraînement | 1,000 | 0,981 | 0,974 | 0,957 | 0,948 | 0,915 |
| Validation   | 0,958 | 0,970 | 0,970 | 0,953 | 0,948 | 0,913 |

2. Avec $k = 1$, l'écart entre entraînement (100 %) et validation (95,8 %) est maximal : c'est le surapprentissage. Quand $k$ grandit, les deux courbes baissent ensemble et se rejoignent : avec $k = 101$, le modèle est trop lisse, c'est le sous-apprentissage.
3. $k = 3$ ou $k = 7$ (0,970 en validation). À score égal, on préfère souvent le plus grand, plus stable.

## Exercice 3 — Le fléau des variables inutiles (libre)

1. Ajoutez aux 13 variables des vins 10, 50 puis 200 colonnes de bruit (`rng.normal(size=(len(X), nb))`, avec `rng = np.random.default_rng(0)`).
2. Pour chaque cas, mesurez par validation croisée à 5 plis l'exactitude d'un 5-plus-proches-voisins standardisé et celle d'une régression logistique standardisée.
3. Comparez la résistance des deux modèles et expliquez la différence.

### Correction

```python
import numpy as np
from sklearn.datasets import load_wine
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_wine(return_X_y=True)
rng = np.random.default_rng(0)
for nb in [0, 10, 50, 200]:
    X_bruit = np.hstack([X, rng.normal(size=(len(X), nb))])
    knn = cross_val_score(make_pipeline(StandardScaler(), KNeighborsClassifier(5)), X_bruit, y, cv=5).mean()
    log = cross_val_score(make_pipeline(StandardScaler(), LogisticRegression()), X_bruit, y, cv=5).mean()
    print(nb, round(knn, 3), round(log, 3))
```

| Colonnes de bruit      | 0     | 10    | 50    | 200   |
| ---------------------- | ----- | ----- | ----- | ----- |
| 5 plus proches voisins | 0,949 | 0,944 | 0,860 | 0,697 |
| Régression logistique  | 0,983 | 0,966 | 0,961 | 0,888 |

Les k plus proches voisins s'effondrent : avec 200 colonnes de bruit, les 13 vraies variables ne pèsent plus que 6 % de la distance, et les voisins sont choisis presque au hasard. La régression logistique résiste beaucoup mieux, car elle **apprend** un poids pour chaque variable et peut donner un poids faible aux colonnes inutiles. Les k plus proches voisins, eux, traitent toutes les variables de la même façon : il faut sélectionner les variables avant.
