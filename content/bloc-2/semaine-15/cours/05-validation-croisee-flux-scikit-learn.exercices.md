## Exercice 1 — Lire une validation croisée (guidé)

Une validation croisée à 5 plis donne les scores $0{,}92 \,;\, 0{,}88 \,;\, 0{,}95 \,;\, 0{,}90 \,;\, 0{,}85$.

1. Calculez la moyenne et l'écart-type (en divisant par 5).
2. Un collègue obtient, avec un autre modèle, une moyenne de 0,91 et un écart-type de 0,03. Son modèle est-il clairement meilleur ?
3. Les données d'entraînement comptent 400 exemples. Sur combien d'exemples chaque modèle est-il entraîné ? Validé ?

### Correction

1. Moyenne : $\dfrac{4{,}50}{5} = 0{,}90$. Écart-type : $\sqrt{\dfrac{0{,}0004 + 0{,}0004 + 0{,}0025 + 0 + 0{,}0025}{5}} \approx 0{,}034$.
2. Non : l'écart (0,01) est bien plus petit que la dispersion des scores d'un pli à l'autre (environ 0,03). Les deux modèles sont indiscernables sur ces données. Pour trancher, il faudrait plus de données, ou comparer les deux modèles pli par pli, sur les mêmes plis.
3. Chaque modèle est entraîné sur 4 plis, soit 320 exemples, et validé sur 80.

## Exercice 2 — Régler les plus proches voisins (à compléter)

Sur les vins (`load_wine`), on veut choisir le nombre de voisins et la pondération des votes (`"uniform"` : chaque voisin compte autant ; `"distance"` : les voisins proches comptent plus).

1. Complétez le code :

```python
from sklearn.datasets import load_wine
from sklearn.model_selection import GridSearchCV, cross_val_score, train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_wine(return_X_y=True)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)
modele = make_pipeline(StandardScaler(), KNeighborsClassifier())
grille = {
    "kneighborsclassifier__n_neighbors": [1, 3, 5, 9, 15, 25],
    ...: ["uniform", "distance"],                 # le nom du second hyperparamètre
}
recherche = GridSearchCV(modele, grille, cv=5).fit(X_tr, y_tr)
print(recherche.best_params_, round(recherche.best_score_, 3), round(recherche.score(X_te, y_te), 3))
```

2. Combien de modèles `GridSearchCV` entraîne-t-il en tout, réentraînement final compris ?
3. Évaluez par validation croisée un `KNeighborsClassifier()` **sans** standardisation. Que constatez-vous ?

### Correction

1. `"kneighborsclassifier__weights"`. Meilleur réglage : 9 voisins pondérés par la distance, score de validation croisée 0,955, score de test 0,978.
2. $6 \times 2 = 12$ combinaisons, chacune entraînée 5 fois : 60 modèles, plus 1 réentraînement final sur tout l'entraînement, soit 61.
3. `cross_val_score(KNeighborsClassifier(), X_tr, y_tr, cv=5).mean()` donne environ 0,72. Sans standardisation, les distances sont dominées par les variables de grande échelle (la proline, de l'ordre de 1 000, contre 0,1 à 10 pour les autres) : les voisins sont mal choisis.

## Exercice 3 — Comparer trois modèles honnêtement (libre)

1. Sur l'entraînement des vins de l'exercice 2, comparez par validation croisée à 5 plis : les $k$ plus proches voisins (standardisés, réglages par défaut), une régression logistique (standardisée, `max_iter=1000`) et un arbre de décision (`random_state=0`). Donnez moyenne et écart-type.
2. Quel modèle choisiriez-vous ?
3. Mettez en place une validation croisée imbriquée : un `GridSearchCV` sur le nombre de voisins (cv=5) placé à l'intérieur d'un `cross_val_score` (cv=5) sur **toutes** les données. Que mesure ce score ?

### Correction

```python
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier

candidats = {
    "voisins": make_pipeline(StandardScaler(), KNeighborsClassifier()),
    "logistique": make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)),
    "arbre": DecisionTreeClassifier(random_state=0),
}
for nom, m in candidats.items():
    s = cross_val_score(m, X_tr, y_tr, cv=5)
    print(nom, round(s.mean(), 3), round(s.std(), 3))

interne = GridSearchCV(make_pipeline(StandardScaler(), KNeighborsClassifier()),
                       {"kneighborsclassifier__n_neighbors": [1, 3, 5, 9, 15, 25]}, cv=5)
print(round(cross_val_score(interne, X, y, cv=5).mean(), 3))
```

1. Voisins : 0,940 ± 0,038 ; régression logistique : 0,970 ± 0,015 ; arbre : 0,896 ± 0,067.
2. La régression logistique : la meilleure moyenne et la plus faible dispersion. L'arbre est à la fois moins bon et plus instable.
3. Environ 0,955. Ce score estime la performance de **toute la procédure** « régler le nombre de voisins par validation croisée, puis entraîner » sur de nouvelles données. Le réglage étant refait dans chaque pli externe, il n'a jamais vu le pli d'évaluation : l'estimation n'est pas biaisée par le choix de l'hyperparamètre.
