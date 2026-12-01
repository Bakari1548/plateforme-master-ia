## Exercice 1 — Formes et axes

Soit `t = np.arange(24).reshape(2, 3, 4)`.

1. Que valent `t.ndim` et `t.shape` ?
2. Quelle est la forme de `t.sum(axis=0)` ? de `t.sum(axis=2)` ?
3. Quelle est la forme de `t.reshape(4, -1)` ?

### Correction

1. `t.ndim` vaut 3 et `t.shape` vaut `(2, 3, 4)` : 2 × 3 × 4 = 24 éléments.
2. Une agrégation fait disparaître l'axe choisi : `t.sum(axis=0)` a la forme `(3, 4)`, et `t.sum(axis=2)` la forme `(2, 3)`.
3. 24 éléments répartis en 4 lignes : `-1` est calculé à $24 / 4 = 6$, d'où la forme `(4, 6)`.

## Exercice 2 — Broadcasting

Pour chaque opération, donnez la forme du résultat, ou dites pourquoi elle échoue.

1. Un tableau de forme `(5, 3)` plus un tableau de forme `(3,)`.
2. Un tableau de forme `(5, 3)` plus un tableau de forme `(5,)`.
3. Un tableau de forme `(5, 3)` plus un tableau de forme `(5, 1)`.
4. Un tableau de forme `(4, 1)` plus un tableau de forme `(3,)`.

### Correction

On compare les formes en partant de la droite.

1. `(5, 3)` : 3 contre 3, compatibles ; le second tableau n'a pas de première dimension, il est répété sur les 5 lignes.
2. **Erreur** : à droite, 3 contre 5, ni égales ni égales à 1.
3. `(5, 3)` : 3 contre 1, la colonne est étirée sur les 3 colonnes ; 5 contre 5.
4. `(4, 3)` : à droite, 1 contre 3 (le 1 est étiré) ; à gauche, 4 contre rien. Chaque dimension égale à 1 s'étire : on obtient une grille 4 × 3. C'est une façon courante de construire une table de toutes les combinaisons.

Pour corriger le cas 2, on transforme le vecteur en colonne : `a + b.reshape(-1, 1)` (ou `b[:, np.newaxis]`), dont la forme `(5, 1)` est compatible.

## Exercice 3 — Standardiser sans boucle

En IA, on **standardise** souvent les données : pour chaque colonne, on soustrait la moyenne puis on divise par l'écart-type. Chaque colonne a alors une moyenne de 0 et un écart-type de 1.

Écrivez une fonction `standardiser(X)` qui fait ce calcul **sans boucle** pour un tableau `X` de forme `(n, d)`, puis vérifiez-la.

### Correction

```python
def standardiser(X):
    return (X - X.mean(axis=0)) / X.std(axis=0)

rng = np.random.default_rng(0)
X = rng.normal(loc=50, scale=10, size=(1000, 3))
Z = standardiser(X)
print(Z.mean(axis=0).round(6))   # [ 0. -0.  0.] (à l'arrondi près)
print(Z.std(axis=0))             # [1. 1. 1.]
```

`X.mean(axis=0)` et `X.std(axis=0)` ont la forme `(d,)` : le broadcasting les applique à chacune des `n` lignes. Attention au cas d'une colonne constante : son écart-type vaut 0 et la division donne des `nan`. scikit-learn gère ce cas pour vous dans `StandardScaler`.

## Exercice 4 — Masques booléens

Des capteurs ont relevé ces températures, en degrés : `releves = np.array([28.5, -999, 31.2, 29.8, -999, 33.1, 30.4])`. La valeur `-999` signale une panne.

1. Combien de relevés sont en panne ?
2. Quelle est la moyenne des relevés valides ?
3. Remplacez les pannes par la moyenne des relevés valides.

### Correction

```python
panne = releves == -999
panne.sum()                       # 1. 2 relevés en panne
valides = releves[~panne]
valides.mean()                    # 2. (28.5 + 31.2 + 29.8 + 33.1 + 30.4) / 5 = 30.6
releves[panne] = valides.mean()   # 3. [28.5 30.6 31.2 29.8 30.6 33.1 30.4]
```

Si on avait calculé `releves.mean()` directement, les `-999` auraient donné une moyenne absurde d'environ $-263{,}6$. Une valeur sentinelle comme `-999` doit toujours être repérée **avant** le moindre calcul ; avec pandas, on la convertit en `NaN` dès le chargement : `pd.read_csv(..., na_values=[-999])`.

## Exercice 5 — Norme et produit scalaire, à la main puis en code

Soit $\vec{u} = (2, 1, -2)$ et $\vec{v} = (1, 2, 2)$.

1. Calculez à la main $\|\vec{u}\|$ et $\|\vec{v}\|$.
2. Calculez à la main $\vec{u} \cdot \vec{v}$. Que pouvez-vous dire de ces deux vecteurs ?
3. Vérifiez vos résultats avec NumPy.

### Correction

1. $\|\vec{u}\| = \sqrt{2^2 + 1^2 + (-2)^2} = \sqrt{4 + 1 + 4} = \sqrt{9} = 3$, et de même $\|\vec{v}\| = \sqrt{1 + 4 + 4} = 3$.
2. $\vec{u} \cdot \vec{v} = 2 \times 1 + 1 \times 2 + (-2) \times 2 = 2 + 2 - 4 = 0$. Le produit scalaire est nul : les deux vecteurs sont **orthogonaux** (perpendiculaires).
3. En code :

```python
u = np.array([2, 1, -2])
v = np.array([1, 2, 2])
np.linalg.norm(u), np.linalg.norm(v)   # (3.0, 3.0)
u @ v                                   # 0
```

## Exercice 6 — Un système de deux équations

Au marché, 3 kg de mangues et 2 kg d'oranges coûtent 2 300 F CFA ; 1 kg de mangues et 4 kg d'oranges coûtent 2 100 F CFA. Quel est le prix d'un kilo de chaque fruit ?

1. Écrivez le système d'équations, puis résolvez-le à la main.
2. Résolvez-le avec `np.linalg.solve`.

### Correction

1. Notons $m$ le prix d'un kilo de mangues et $o$ celui d'un kilo d'oranges :

$$
\begin{cases} 3m + 2o = 2300 \\ m + 4o = 2100 \end{cases}
$$

La deuxième équation donne $m = 2100 - 4o$. On remplace dans la première : $3(2100 - 4o) + 2o = 2300$, soit $6300 - 10o = 2300$, donc $o = 400$, puis $m = 2100 - 1600 = 500$.

Le kilo de mangues coûte **500 F CFA**, celui d'oranges **400 F CFA**. Vérification : $3 \times 500 + 2 \times 400 = 2300$.

2. En code :

```python
A = np.array([[3, 2],
              [1, 4]])
b = np.array([2300, 2100])
np.linalg.solve(A, b)   # [500. 400.]
```

## Exercice 7 — groupby et merge à la main

Voici deux tables :

| commande | client_id | montant |
| -------- | --------- | ------- |
| 1        | 10        | 3000    |
| 2        | 20        | 1500    |
| 3        | 10        | 5000    |
| 4        | 30        | 2500    |

| client_id | ville |
| --------- | ----- |
| 10        | Dakar |
| 20        | Thiès |
| 30        | Dakar |

1. Que donne `commandes.groupby("client_id")["montant"].sum()` ?
2. Après `t = pd.merge(commandes, clients, on="client_id")`, que donne `t.groupby("ville")["montant"].mean()` ?

### Correction

1. Client 10 : $3000 + 5000 = 8000$ ; client 20 : $1500$ ; client 30 : $2500$.
2. La jointure ajoute la ville à chaque commande. Dakar regroupe les commandes 1, 3 et 4 : $(3000 + 5000 + 2500) / 3 = 3500$. Thiès n'a que la commande 2 : $1500$.

Le résultat dépend de ce qu'on regroupe : la moyenne **par commande** à Dakar (3 500) n'est pas la moyenne **par client** à Dakar, qui serait $(8000 + 2500) / 2 = 5250$. Avant de calculer une moyenne, demandez-vous toujours « une moyenne de quoi ? ».
