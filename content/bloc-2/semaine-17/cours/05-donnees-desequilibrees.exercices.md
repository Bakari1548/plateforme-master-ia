## Exercice 1 — Un dépistage trop rassurant (guidé)

Un test de dépistage est évalué sur 1 000 personnes, dont 10 malades. Le modèle déclare tout le monde sain, sauf 4 personnes, parmi lesquelles 2 malades.

1. Construisez la matrice de confusion.
2. Calculez l'exactitude, le rappel des malades, le rappel des sains, puis l'exactitude équilibrée.
3. Comparez au modèle qui déclare tout le monde sain. Que conclure ?
4. Avec `class_weight="balanced"`, quel poids recevrait un malade ? Une personne saine ?

### Correction

1. VP = 2, FP = 2, FN = 8, VN = 988.
2. Exactitude $\dfrac{2 + 988}{1\,000} = 0{,}990$. Rappel des malades $\dfrac{2}{10} = 0{,}2$. Rappel des sains $\dfrac{988}{990} \approx 0{,}998$. Exactitude équilibrée $\dfrac{0{,}2 + 0{,}998}{2} \approx 0{,}599$.
3. Le modèle « tout sain » a aussi 0,990 d'exactitude, mais une exactitude équilibrée de 0,5. Notre modèle ne fait guère mieux : il manque 8 malades sur 10. L'exactitude de 99 % ne dit rien de son utilité.
4. Malade : $\dfrac{1\,000}{2 \times 10} = 50$. Sain : $\dfrac{1\,000}{2 \times 990} \approx 0{,}505$.

## Exercice 2 — Régler le poids de la classe rare (à compléter)

On reprend les transactions simulées du cours. Au lieu de `"balanced"`, on peut donner un poids choisi à la main à la classe rare.

1. Complétez le code pour tester les poids 1, 5, 20 et `"balanced"` :

```python
from sklearn.datasets import make_classification
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score, precision_score, recall_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = make_classification(n_samples=20000, n_features=10, n_informative=4, weights=[0.98],
                           flip_y=0.005, class_sep=2.0, random_state=1)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)

for poids in [{0: 1, 1: 1}, {0: 1, 1: 5}, {0: 1, 1: 20}, "balanced"]:
    modele = make_pipeline(StandardScaler(), LogisticRegression(class_weight=...))
    pred = modele.fit(X_tr, y_tr).predict(X_te)
    print(poids, round(recall_score(y_te, pred), 3), round(precision_score(y_te, pred), 3),
          round(f1_score(y_te, pred), 3), pred.sum())
```

2. Décrivez l'effet du poids sur le nombre d'alertes, le rappel et la précision.
3. Quel poids maximise le F1 sur ce test ? Pourquoi ne faudrait-il pas choisir le poids ainsi en pratique ?

### Correction

1. `class_weight=poids`.

| Poids des fraudes         | Rappel | Précision | F1    | Alertes |
| ------------------------- | ------ | --------- | ----- | ------- |
| 1                         | 0,459  | 0,708     | 0,557 | 72      |
| 5                         | 0,820  | 0,532     | 0,645 | 171     |
| 20                        | 0,901  | 0,347     | 0,501 | 288     |
| `"balanced"` (environ 44) | 0,901  | 0,226     | 0,361 | 443     |

2. Plus le poids des fraudes est grand, plus le modèle alerte (de 72 à 443 alertes) : le rappel monte, la précision baisse. Au-delà de 20, le rappel ne progresse plus ; seules les fausses alertes augmentent.
3. Le poids 5 (F1 0,645). Mais choisir un hyperparamètre sur le test est une fuite : il faut le choisir par validation croisée stratifiée sur l'entraînement, par exemple avec `GridSearchCV` sur le paramètre `logisticregression__class_weight` et `scoring="f1"`.

## Exercice 3 — La fuite du suréchantillonnage (libre)

1. Écrivez une fonction `surechantillonner(X, y, rng)` qui duplique des exemples positifs tirés au hasard (avec remise) jusqu'à ce qu'il y ait autant de positifs que de négatifs.
2. Sur les transactions simulées, comparez deux protocoles avec un 1-plus-proche-voisin standardisé (`KNeighborsClassifier(n_neighbors=1)`) :
   - **A** : suréchantillonner tout le jeu, puis découper (25 % de test, stratifié) ;
   - **B** : découper d'abord, puis suréchantillonner uniquement l'entraînement.
3. Comparez le rappel et la précision mesurés sur le test. Lequel est honnête ? Pourquoi le 1-plus-proche-voisin rend-il la fuite si visible ?

### Correction

```python
import numpy as np
from sklearn.datasets import make_classification
from sklearn.metrics import precision_score, recall_score
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

def surechantillonner(X, y, rng):
    positifs = np.flatnonzero(y == 1)
    copies = rng.choice(positifs, size=(y == 0).sum() - len(positifs), replace=True)
    return np.vstack([X, X[copies]]), np.concatenate([y, y[copies]])

rng = np.random.default_rng(0)
X, y = make_classification(n_samples=20000, n_features=10, n_informative=4, weights=[0.98],
                           flip_y=0.005, class_sep=2.0, random_state=1)
knn = make_pipeline(StandardScaler(), KNeighborsClassifier(n_neighbors=1))

# A : suréchantillonner puis découper (fuite)
X_s, y_s = surechantillonner(X, y, rng)
Xa_tr, Xa_te, ya_tr, ya_te = train_test_split(X_s, y_s, test_size=0.25, random_state=0, stratify=y_s)
pred = knn.fit(Xa_tr, ya_tr).predict(Xa_te)
print(round(recall_score(ya_te, pred), 3), round(precision_score(ya_te, pred), 3))   # 1.0 0.997

# B : découper puis suréchantillonner l'entraînement seulement
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)
X_o, y_o = surechantillonner(X_tr, y_tr, rng)
pred = knn.fit(X_o, y_o).predict(X_te)
print(round(recall_score(y_te, pred), 3), round(precision_score(y_te, pred), 3))     # 0.748 0.902
```

3. Le protocole A annonce un rappel de 100 % et une précision de 99,7 % ; le protocole B, le seul honnête, mesure 74,8 % et 90,2 %. Dans A, chaque fraude est dupliquée une quarantaine de fois : presque toutes ont une copie identique dans l'entraînement. Le 1-plus-proche-voisin trouve cette copie à distance nulle et recopie son étiquette : il ne généralise pas, il reconnaît. Le test de A ne mesure plus rien, et un modèle qui apprend par cœur (comme un arbre profond) se ferait autant piéger.
