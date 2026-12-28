## Exercice 1 — Un bootstrap à la main (guidé)

Données : $1, 4, 7$. Leur moyenne vaut 4.

1. Combien d'échantillons bootstrap différents (en tenant compte de l'ordre) peut-on tirer ? Donnez-en trois exemples et leur moyenne.
2. Quelles sont la plus petite et la plus grande moyenne bootstrap possibles ? Avec quelle probabilité les obtient-on ?
3. Vérifiez par simulation que l'écart-type des moyennes bootstrap vaut $\sqrt{\dfrac{6}{3}} \approx 1{,}41$ (la variance des données, calculée en divisant par $n$, vaut 6 ; on la divise par $n = 3$, puis on prend la racine).

### Correction

1. $3^3 = 27$ échantillons ordonnés. Par exemple $(1, 4, 7)$ de moyenne 4, $(7, 7, 1)$ de moyenne 5, $(4, 4, 4)$ de moyenne 4.
2. La plus petite est 1, avec $(1, 1, 1)$ ; la plus grande est 7, avec $(7, 7, 7)$. Chacune a la probabilité $\dfrac{1}{27}$.
3. La variance des données, en divisant par $n$, vaut $\dfrac{9 + 0 + 9}{3} = 6$ ; la variance de la moyenne bootstrap vaut $\dfrac{6}{3} = 2$, d'écart-type environ 1,41.

```python
import numpy as np
x = np.array([1, 4, 7])
rng = np.random.default_rng(0)
moyennes = x[rng.integers(0, 3, size=(100_000, 3))].mean(axis=1)
print(round(moyennes.std(), 2))   # 1.41
```

## Exercice 2 — L'intervalle d'un score F1 (à compléter)

Un détecteur de fraude est évalué sur 300 transactions. Le code ci-dessous fabrique des étiquettes et des prédictions, puis calcule le score F1.

1. Complétez la boucle pour obtenir 5 000 scores F1 bootstrap, en rééchantillonnant les transactions.
2. Donnez l'intervalle à 95 %. Est-il symétrique autour du F1 observé ?

```python
import numpy as np
from sklearn.metrics import f1_score

rng = np.random.default_rng(1)
y = rng.random(300) < 0.1                           # environ 10 % de fraudes
pred = np.where(rng.random(300) < 0.8, y, ~y)       # un détecteur imparfait
print(round(f1_score(y, pred), 3))                 # 0.446

scores = []
for _ in range(5_000):
    i = ...                                         # 300 indices tirés avec remise
    scores.append(f1_score(y[i], pred[i]))
print(np.round(np.percentile(scores, [2.5, 97.5]), 3))   # [0.325 0.557]
```

### Correction

1. `i = rng.integers(0, 300, size=300)`.
2. Le F1 observé vaut 0,446, et l'intervalle va d'environ 0,33 à 0,56, à peu près symétrique ici. Il est surtout très large : avec 31 fraudes seulement, le F1 est très incertain. Rapporter « F1 = 0,45 » sans intervalle donnerait une fausse impression de précision.

## Exercice 3 — Quand le bootstrap échoue (libre)

On tire 50 valeurs d'une loi uniforme sur $[0, 1]$, et l'on veut estimer le maximum de la loi, qui vaut 1, par le maximum de l'échantillon.

1. Faites 10 000 échantillons bootstrap et regardez la distribution de leur maximum. Quelle proportion vaut exactement le maximum observé ?
2. L'intervalle par percentiles contient-il la vraie valeur 1 ? Expliquez.

### Correction

```python
import numpy as np
rng = np.random.default_rng(5)
x = rng.random(50)
idx = rng.integers(0, 50, size=(10_000, 50))
maxi = x[idx].max(axis=1)
print(round(x.max(), 3), round(np.mean(maxi == x.max()), 3))   # 0.999 0.634
print(np.round(np.percentile(maxi, [2.5, 97.5]), 3))           # [0.898 0.999]
```

1. Environ 63 % des échantillons bootstrap contiennent la plus grande valeur, et ont donc exactement le même maximum ($1 - e^{-1} \approx 0{,}63$).
2. Non : un maximum bootstrap ne peut jamais dépasser le maximum observé, qui est forcément inférieur à 1. L'intervalle est entièrement en dessous de la vraie valeur. Le bootstrap ne sait pas imaginer des valeurs plus extrêmes que celles qu'il a vues.
