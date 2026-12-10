## Exercice 1 — Le temps de réponse d'une API (guidé)

On mesure 64 temps de réponse d'une API : moyenne 180 ms, écart-type 40 ms.

1. Calculez l'erreur standard de la moyenne.
2. Calculez l'intervalle de confiance à 95 %.
3. Calculez l'intervalle à 99 % (quantile 2,576). Lequel est le plus large, et pourquoi ?

### Correction

1. $\text{ES} = \dfrac{40}{\sqrt{64}} = 5$ ms.
2. $180 \pm 1{,}96 \times 5 = 180 \pm 9{,}8$, soit $[170{,}2 \,;\, 189{,}8]$ ms.
3. $180 \pm 2{,}576 \times 5 \approx 180 \pm 12{,}9$, soit $[167{,}1 \,;\, 192{,}9]$ ms. L'intervalle à 99 % est plus large : pour se tromper moins souvent, il faut couvrir plus de valeurs.

## Exercice 2 — Combien d'exemples de test ? (à compléter)

Vous voulez mesurer la précision d'un classifieur, qui tourne autour de 90 %, avec une marge d'erreur de $\pm 1$ point à 95 %.

1. Écrivez l'équation $1{,}96\sqrt{\dfrac{0{,}9 \times 0{,}1}{n}} = 0{,}01$ et résolvez-la en $n$.
2. Combien d'exemples faudrait-il pour une marge de $\pm 2$ points ?
3. Complétez ce code pour vérifier vos réponses :

```python
import numpy as np

p = 0.9
for marge in [0.01, 0.02, 0.05]:
    n = ...   # à compléter
    print(marge, int(np.ceil(n)))
```

### Correction

1. $\sqrt{\dfrac{0{,}09}{n}} = \dfrac{0{,}01}{1{,}96}$, donc $n = 0{,}09 \times \left(\dfrac{1{,}96}{0{,}01}\right)^2 \approx 3\,458$ exemples.
2. Une marge deux fois plus grande demande quatre fois moins de données : environ 865 exemples.
3. `n = p * (1 - p) * (1.96 / marge) ** 2` affiche 3458, 865 et 139.

## Exercice 3 — Vérifier la couverture (libre)

L'intervalle « normal » $\bar{x} \pm 1{,}96\,\dfrac{s}{\sqrt{n}}$ est-il fiable pour un petit échantillon ?

1. Simulez 10 000 échantillons de taille 5 d'une loi normale $\mathcal{N}(0, 1)$. Pour chacun, calculez l'intervalle avec 1,96, puis avec le quantile de Student $t_4 \approx 2{,}78$. Comptez les intervalles qui contiennent 0.
2. Recommencez avec des échantillons de taille 5 d'une loi exponentielle de moyenne 1 (vraie moyenne 1). Que constatez-vous ?

### Correction

```python
import numpy as np
from scipy import stats

rng = np.random.default_rng(0)
x = rng.normal(0, 1, size=(10_000, 5))
m, es = x.mean(axis=1), x.std(axis=1, ddof=1) / np.sqrt(5)
print(np.mean(np.abs(m) < 1.96 * es))                    # 0.8778
print(np.mean(np.abs(m) < stats.t.ppf(0.975, 4) * es))   # 0.9468

y = rng.exponential(1, size=(10_000, 5))
m, es = y.mean(axis=1), y.std(axis=1, ddof=1) / np.sqrt(5)
print(np.mean(np.abs(m - 1) < stats.t.ppf(0.975, 4) * es))   # 0.8774
```

1. Avec 1,96, l'intervalle ne capture la vraie moyenne que dans 88 % des cas environ : il est trop étroit. Avec Student, on retrouve environ 95 % (94,7 % ici : la simulation fluctue elle aussi).
2. Pour une loi très dissymétrique et $n = 5$, même Student ne suffit plus (environ 88 %) : la loi de Student suppose des données à peu près normales. Avec un échantillon plus grand, ou avec le bootstrap (cours 4), la couverture s'améliore.
