## Exercice 1 — Chasser les fuites (guidé)

Pour chaque situation, dites s'il y a une fuite de données, et laquelle.

1. Pour prédire si un patient sera réadmis à l'hôpital dans les 30 jours, on utilise la variable « nombre de jours d'hospitalisation l'an prochain ».
2. On remplit les valeurs manquantes d'une colonne par la moyenne de cette colonne calculée sur toutes les données, puis on découpe en entraînement et test.
3. Pour classer des photos de chiens et de chats, on découpe au hasard un jeu où chaque animal a été photographié 20 fois sous des angles différents.
4. On standardise les variables avec un `StandardScaler` ajusté sur l'entraînement, puis on applique la même transformation au test.
5. On essaie 200 combinaisons d'hyperparamètres et l'on rapporte le meilleur score obtenu sur l'ensemble de test.

### Correction

1. Fuite : la variable porte sur le futur, et contient presque la réponse (une réadmission compte dans les jours d'hospitalisation).
2. Fuite (légère) : la moyenne a été calculée avec les données de test. Il faut la calculer sur l'entraînement seulement.
3. Fuite : le même animal se retrouve des deux côtés ; le modèle peut reconnaître l'animal plutôt que l'espèce. Il faut découper par animal.
4. Pas de fuite : c'est la bonne pratique.
5. Fuite par le choix : le test a servi à choisir parmi 200 modèles, son meilleur score est optimiste. Il faut choisir sur la validation (ou par validation croisée), puis évaluer une seule fois sur le test.

## Exercice 2 — Découper par patient (à compléter)

On simule 50 patients, avec 10 examens chacun. Chaque patient a un « profil » de 5 mesures qui lui est propre, mais la maladie est tirée au hasard, **sans lien** avec ce profil : aucun modèle ne devrait faire mieux que 50 %.

1. Prédisez le score d'un classifieur à 1 plus proche voisin avec un découpage au hasard des 500 examens.
2. Complétez le code, qui compare un découpage au hasard et un découpage par patient :

```python
import numpy as np
from sklearn.neighbors import KNeighborsClassifier
from sklearn.model_selection import train_test_split, GroupShuffleSplit

rng = np.random.default_rng(0)
signature = rng.normal(0, 1, size=(50, 5))            # chaque patient a son « profil »
malade = rng.integers(0, 2, 50)                        # sans lien avec le profil
patients = np.repeat(np.arange(50), 10)                # 10 examens par patient
X = signature[patients] + rng.normal(0, 0.1, size=(500, 5))
y = malade[patients]

modele = KNeighborsClassifier(n_neighbors=1)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=0)
print("au hasard :", modele.fit(X_tr, y_tr).score(X_te, y_te))

decoupe = GroupShuffleSplit(n_splits=1, test_size=0.2, random_state=0)
i_tr, i_te = next(decoupe.split(X, y, groups=...))     # à compléter
print("par patient :", modele.fit(X[i_tr], y[i_tr]).score(X[i_te], y[i_te]))
```

3. Expliquez l'écart entre les deux scores.

### Correction

1. et 2. `groups=patients`. Au hasard : 1,0 ; par patient : 0,44.
2. Avec un découpage au hasard, chaque examen de test a des examens « frères » du même patient dans l'entraînement, presque identiques : le plus proche voisin les retrouve et recopie leur étiquette. Le modèle n'a rien appris sur la maladie, seulement à reconnaître les patients. Par patient, il est confronté à de nouveaux patients, et l'on retrouve la vérité : le hasard (0,44 sur 10 patients de test, soit 100 examens).

## Exercice 3 — Valider une série temporelle (libre)

On reprend la série de ventes du cours : `ventes = np.cumsum(rng.normal(0, 1, 1000)) + 100` avec `rng = np.random.default_rng(0)`, et l'on prédit les ventes à partir du numéro du jour avec 5 plus proches voisins.

1. Évaluez le modèle par validation croisée à 5 plis mélangés (`KFold(5, shuffle=True, random_state=0)`).
2. Évaluez-le avec `TimeSeriesSplit(5)`, qui entraîne toujours sur le passé et teste sur la période suivante. Affichez, pour chaque découpage, la taille de l'entraînement et la période de test.
3. Quelle évaluation correspond à l'usage réel d'un modèle de prévision ? Que conclure sur ce modèle ?

### Correction

```python
import numpy as np
from sklearn.neighbors import KNeighborsRegressor
from sklearn.model_selection import KFold, TimeSeriesSplit, cross_val_score

rng = np.random.default_rng(0)
jours = np.arange(1000).reshape(-1, 1)
ventes = np.cumsum(rng.normal(0, 1, 1000)) + 100
modele = KNeighborsRegressor(n_neighbors=5)
print(np.round(cross_val_score(modele, jours, ventes, cv=KFold(5, shuffle=True, random_state=0)), 3))
print(np.round(cross_val_score(modele, jours, ventes, cv=TimeSeriesSplit(5)), 3))
for tr, te in TimeSeriesSplit(5).split(jours):
    print(len(tr), te[0], te[-1])
```

1. Des $R^2$ d'environ 0,994 sur les 5 plis.
2. Des $R^2$ négatifs, entre $-1{,}04$ et $-0{,}12$. Les découpages entraînent sur 170, 336, 502, 668 puis 834 jours, et testent sur les 166 jours suivants.
3. `TimeSeriesSplit`, qui prédit toujours le futur à partir du passé. Ce modèle est inutile pour prévoir : il ne fait que recopier les jours voisins, et le futur n'a pas de voisins dans le passé. Le premier score était une fuite.
