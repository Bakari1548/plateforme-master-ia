## Exercice 1 — Formes et axes

Soit `t = np.arange(24).reshape(2, 3, 4)`.

1. Que valent `t.ndim` et `t.shape` ?
2. Quelle est la forme de `t.sum(axis=0)` ? de `t.sum(axis=2)` ?
3. Quelle est la forme de `t.reshape(4, -1)` ?

### Correction

1. `t.ndim` vaut 3 et `t.shape` vaut `(2, 3, 4)` : 2 × 3 × 4 = 24 éléments.
2. Une agrégation fait disparaître l'axe choisi : `t.sum(axis=0)` a la forme `(3, 4)`, et `t.sum(axis=2)` la forme `(2, 3)`.
3. 24 éléments répartis en 4 lignes : `-1` est calculé à $24 / 4 = 6$, d'où la forme `(4, 6)`.

## Exercice 2 — Masques booléens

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
