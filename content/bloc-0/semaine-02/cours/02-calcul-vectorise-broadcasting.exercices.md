## Exercice 1 — Broadcasting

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

## Exercice 2 — Standardiser sans boucle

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
