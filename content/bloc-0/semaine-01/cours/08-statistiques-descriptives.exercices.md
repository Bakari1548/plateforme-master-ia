## Exercice 1 — Moyenne ou médiane ?

Voici les temps de trajet d'une semaine, en minutes : 12, 15, 15, 18, 20, 22, 45 (le dernier jour, il y avait un accident).

1. Calculez la moyenne et la médiane.
2. Laquelle décrit le mieux un trajet habituel ? Pourquoi ?

### Correction

1. Moyenne : $\dfrac{12 + 15 + 15 + 18 + 20 + 22 + 45}{7} = \dfrac{147}{7} = 21$ minutes. Les 7 valeurs sont déjà rangées : la médiane est la 4e, soit **18** minutes.
2. La médiane. Le trajet de 45 minutes est exceptionnel et tire la moyenne vers le haut : 21 minutes, alors que 5 trajets sur 7 ont duré 20 minutes ou moins. La médiane n'en tient presque pas compte.

## Exercice 2 — Variance et écart-type

Soit la série 2, 4, 4, 4, 5, 5, 7, 9.

1. Calculez à la main la moyenne, la variance et l'écart-type (en divisant par $n$).
2. Que donnent `np.std` et `pd.Series(...).std()` sur cette série ? Expliquez la différence.

### Correction

1. Moyenne : $\dfrac{2 + 4 + 4 + 4 + 5 + 5 + 7 + 9}{8} = \dfrac{40}{8} = 5$.

   Écarts à 5 : $-3, -1, -1, -1, 0, 0, 2, 4$ ; leurs carrés : $9, 1, 1, 1, 0, 0, 4, 16$, de somme 32.

   Variance : $\dfrac{32}{8} = 4$ ; écart-type : $\sqrt{4} = 2$.

2. En code :

```python
x = np.array([2, 4, 4, 4, 5, 5, 7, 9])
print(np.std(x))            # 2.0   : division par n = 8
print(pd.Series(x).std())   # 2.138… : division par n - 1 = 7
```

pandas calcule $\sqrt{32 / 7} \approx 2{,}138$ : il divise par $n - 1$ par défaut. Avec `pd.Series(x).std(ddof=0)`, on retrouve 2.
