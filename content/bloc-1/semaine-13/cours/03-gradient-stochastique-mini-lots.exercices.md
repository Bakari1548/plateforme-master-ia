## Exercice 1 — Le gradient stochastique à la main (guidé)

On cherche la valeur $w$ qui minimise $L(w) = \dfrac{1}{3}\sum_{i=1}^{3}(w - x_i)^2$ pour les données $x = 2, 4, 9$.

1. Quel est le minimum exact de $L$ ?
2. La perte sur un seul exemple est $\ell_i(w) = (w - x_i)^2$, de gradient $2(w - x_i)$. Avec $\eta = 0{,}25$ et $w_0 = 0$, faites une époque de gradient stochastique en parcourant les exemples dans l'ordre 2, 4, 9.
3. Pourquoi le résultat dépend-il de l'ordre des exemples ? Que faudrait-il faire pour se rapprocher du minimum ?

### Correction

1. $L'(w) = \dfrac{2}{3}\sum (w - x_i) = 0$ donne la moyenne : $w = 5$.
2. Avec $\eta = 0{,}25$, chaque pas fait $w \leftarrow w - 0{,}5(w - x_i)$, c'est-à-dire la moitié du chemin vers $x_i$ : $w_1 = 1$, $w_2 = 2{,}5$, $w_3 = 5{,}75$.
3. Chaque pas tire $w$ vers l'exemple courant ; le dernier exemple vu pèse le plus. Avec l'ordre 9, 4, 2, on finirait vers 3,1. Pour se rapprocher de 5, on mélange les exemples à chaque époque et l'on fait décroître le taux : les derniers pas deviennent petits, et $w$ se stabilise près de la moyenne.

## Exercice 2 — L'effet de la taille du lot (à compléter)

On génère 20 000 exemples d'une régression linéaire à 3 variables, dont la perte minimale vaut environ 0,996.

1. Complétez la fonction `une_epoque`, qui parcourt les données mélangées par lots de $B$ exemples :

```python
import numpy as np

rng = np.random.default_rng(0)
n = 20_000
X = rng.normal(size=(n, 3))
y = X @ np.array([1.5, -2.0, 0.5]) + rng.normal(0, 1, n)
perte = lambda w: np.mean((X @ w - y) ** 2)

def une_epoque(w, B, eta, r):
    ordre = r.permutation(n)
    for d in range(0, n, B):
        i = ordre[d:d + B]
        w = ...                    # un pas de gradient sur le lot i
    return w

for B in [1, 16, 128, 1024]:
    r = np.random.default_rng(1)
    w = une_epoque(np.zeros(3), B, 0.01, r)
    print(B, round(perte(w), 4))
```

2. Avec le même taux $\eta = 0{,}01$ et une seule époque, quelle taille de lot donne le meilleur résultat ? Pourquoi les lots de 1 024 échouent-ils ?

### Correction

1. `w = w - eta * 2 / len(i) * X[i].T @ (X[i] @ w - y[i])`. On obtient environ 1,004 pour $B = 1$, 0,998 pour $B = 16$, 1,007 pour $B = 128$ et 3,89 pour $B = 1\,024$.
2. Les petits lots s'en sortent bien. Avec $B = 1\,024$, une époque ne compte que 20 pas : avec un taux de 0,01, c'est beaucoup trop peu pour atteindre le minimum. Un grand lot donne des gradients précis, mais il faut alors augmenter le taux, ou faire plus d'époques.

## Exercice 3 — Taux constant ou décroissant (libre)

Avec les données de l'exercice 2, faites 20 000 pas de gradient stochastique ($B = 1$, un exemple tiré au hasard à chaque pas, graine `default_rng(2)`).

1. Comparez un taux constant $\eta = 0{,}05$ et un taux décroissant $\eta_t = \dfrac{0{,}05}{1 + t / 1\,000}$.
2. Pour chacun, mesurez la distance moyenne à la solution exacte sur les 2 000 derniers pas, et la perte finale. Tracez la distance au fil des pas.

### Correction

```python
w_opt = np.linalg.lstsq(X, y, rcond=None)[0]
for nom in ["constant", "décroissant"]:
    r = np.random.default_rng(2)
    w = np.zeros(3)
    distances = []
    for t in range(20_000):
        i = r.integers(n)
        eta = 0.05 if nom == "constant" else 0.05 / (1 + t / 1_000)
        w = w - eta * 2 * X[i] * (X[i] @ w - y[i])
        distances.append(np.linalg.norm(w - w_opt))
    print(nom, round(np.mean(distances[-2_000:]), 3), round(perte(w), 3))
```

1. et 2. Avec le taux constant, les poids tremblent autour de la solution : distance moyenne d'environ 0,40, et perte finale de 1,12. Avec le taux décroissant, la distance tombe vers 0,08 et la perte à 1,001, presque l'optimum. Sur la courbe, les deux méthodes descendent aussi vite au début ; seule la décroissante continue à se rapprocher ensuite.
