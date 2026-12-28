## Exercice 1 — Lire un tableau de diagnostic (guidé)

On entraîne des arbres de décision de profondeurs croissantes sur les tumeurs du sein, avec 30 % des données mises de côté pour le test. Les proportions de bonnes réponses sont :

| Profondeur maximale | Entraînement | Test  |
| ------------------- | ------------ | ----- |
| 1                   | 0,932        | 0,889 |
| 2                   | 0,942        | 0,906 |
| 5                   | 0,997        | 0,912 |
| sans limite         | 1,000        | 0,906 |

1. Pourquoi le score d'entraînement augmente-t-il toujours avec la profondeur ?
2. Quelle profondeur choisiriez-vous d'après ce tableau ? Pourquoi est-ce délicat de la choisir ainsi ?
3. Quel est l'écart de généralisation de l'arbre sans limite ? Que fait cet arbre de ses données d'entraînement ?

### Correction

1. Un arbre plus profond peut découper l'espace en cases plus petites, et donc coller de plus en plus aux exemples d'entraînement. Sans limite, il les classe tous correctement.
2. La profondeur 5 donne le meilleur score de test (0,912). Mais choisir un hyperparamètre en regardant le test, c'est utiliser le test pour régler le modèle : son score devient lui-même optimiste. Il faudrait choisir la profondeur par validation croisée (cours 5), et garder le test pour la fin.
3. $1{,}000 - 0{,}906 \approx 0{,}094$, soit plus de 9 points. L'arbre sans limite a appris ses données par cœur, y compris leurs particularités accidentelles.

## Exercice 2 — Le nombre de voisins (à compléter)

1. Complétez le code, qui mesure les scores d'entraînement et de test d'un classifieur des $k$ plus proches voisins (avec standardisation) pour plusieurs valeurs de $k$ :

```python
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_breast_cancer(return_X_y=True)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)
for k in [1, 3, 5, 15, 50, 150]:
    modele = make_pipeline(StandardScaler(), KNeighborsClassifier(n_neighbors=k))
    ...                                              # entraîner sur l'ensemble d'entraînement
    print(k, round(modele.score(X_tr, y_tr), 3), round(modele.score(X_te, y_te), 3))
```

2. Pourquoi le score d'entraînement vaut-il exactement 1 pour $k = 1$ ?
3. Dans quel sens la complexité varie-t-elle avec $k$ ? Quelles valeurs de $k$ sous-apprennent ?

### Correction

1. `modele.fit(X_tr, y_tr)`. On obtient, pour $k = 1, 3, 5, 15, 50, 150$ : entraînement 1,0 / 0,99 / 0,98 / 0,97 / 0,955 / 0,91 ; test 0,947 / 0,942 / 0,947 / 0,942 / 0,947 / 0,889.
2. Sur l'entraînement, le plus proche voisin d'un point est lui-même : il reçoit sa propre étiquette.
3. La complexité **diminue** quand $k$ augmente : la frontière devient plus lisse. Avec $k = 150$, le vote porte sur plus du tiers des exemples d'entraînement, et le modèle sous-apprend (88,9 % au test). Entre 1 et 50, les scores de test se valent à quelques dixièmes près ; sur 171 exemples de test, de tels écarts ne sont pas significatifs (semaine 12).

## Exercice 3 — Une courbe d'apprentissage (libre)

1. Avec `sklearn.model_selection.learning_curve`, tracez les scores d'entraînement et de validation d'une régression logistique (avec standardisation, `max_iter=2000`) sur `load_digits`, pour des tailles d'entraînement de 50, 100, 200, 500, 1 000 et 1 437 images (`cv=5`).
2. Décrivez l'évolution des deux courbes.
3. Faut-il collecter plus d'images pour améliorer ce modèle ?

### Correction

```python
from sklearn.datasets import load_digits
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import learning_curve
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_digits(return_X_y=True)
modele = make_pipeline(StandardScaler(), LogisticRegression(max_iter=2000))
tailles, train, valid = learning_curve(modele, X, y, train_sizes=[50, 100, 200, 500, 1000, 1437], cv=5)
for t, a, b in zip(tailles, train.mean(axis=1), valid.mean(axis=1)):
    print(t, round(a, 3), round(b, 3))
```

1. et 2. Le score d'entraînement reste à 1 (ou presque) : avec 64 variables, le modèle classe parfaitement ses exemples. Le score de validation monte de 0,75 (50 images) à 0,92 (1 000 et 1 437 images). L'écart se réduit, mais reste d'environ 8 points.
2. La courbe de validation monte encore nettement jusqu'à 1 000 images, puis se stabilise. Plus d'images aiderait peut-être un peu, mais l'écart restant suggère aussi d'essayer de la régularisation (semaine 16) ou un autre modèle.
