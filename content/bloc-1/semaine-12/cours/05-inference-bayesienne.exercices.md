## Exercice 1 — Le taux de défaut d'un lot (guidé)

Un contrôleur teste 50 pièces d'un lot et trouve 2 pièces défectueuses. Il n'a aucune idée préalable du taux de défaut $p$.

1. Quel a priori choisir ? Quelle est la loi a posteriori ?
2. Calculez la moyenne a posteriori et l'intervalle de crédibilité à 95 % avec `stats.beta`.
3. Le lot est refusé si le taux de défaut dépasse 10 %. Quelle est la probabilité a posteriori que ce soit le cas ?

### Correction

1. L'a priori uniforme $\text{Beta}(1, 1)$. A posteriori : $\text{Beta}(1 + 2, 1 + 48) = \text{Beta}(3, 49)$.
2. Moyenne $\dfrac{3}{52} \approx 0{,}058$ ; intervalle `stats.beta(3, 49).ppf([0.025, 0.975])`, environ $[0{,}012 \,;\, 0{,}135]$.
3. `stats.beta(3, 49).sf(0.1)` donne environ 0,10 : une chance sur dix que le lot soit hors norme. Selon le coût d'un mauvais lot, le contrôleur peut décider de tester davantage de pièces.

## Exercice 2 — La sensibilité à l'a priori (à compléter)

On reprend les 7 clics sur 20 affichages du cours, avec quatre a priori différents.

1. Complétez le code, qui affiche la moyenne et l'intervalle de crédibilité pour chaque a priori :

```python
import numpy as np
from scipy import stats

k, n = 7, 20
for a, b in [(1, 1), (0.5, 0.5), (2, 38), (10, 10)]:
    post = ...   # la loi a posteriori
    print(a, b, round(post.mean(), 3), np.round(post.ppf([0.025, 0.975]), 3))
```

2. Quels a priori donnent des conclusions proches ? Lequel change tout, et pourquoi ?
3. Que se passerait-il avec 700 clics sur 2 000 affichages ?

### Correction

1. `post = stats.beta(a + k, b + n - k)`. On obtient : $(1, 1)$ → 0,364 ; $(0{,}5 \,;\, 0{,}5)$ → 0,357 ; $(2, 38)$ → 0,150 ; $(10, 10)$ → 0,425.
2. Les deux a priori peu informatifs, $(1, 1)$ et $(0{,}5 \,;\, 0{,}5)$, donnent presque la même conclusion. $\text{Beta}(2, 38)$ équivaut à 40 affichages imaginaires à 5 % de clics : avec seulement 20 vrais affichages, il domine. $\text{Beta}(10, 10)$, centré sur 50 %, tire au contraire l'estimation vers le haut.
3. Avec 2 000 affichages, les données pèsent beaucoup plus que 2 ou 40 observations imaginaires : les quatre moyennes a posteriori seraient toutes entre 34 % et 35 %.

## Exercice 3 — Deux restaurants (libre)

Le restaurant A a 9 avis positifs sur 10 ; le restaurant B en a 85 sur 100. Lequel a probablement la meilleure proportion d'avis positifs ?

1. Avec des a priori uniformes, écrivez les deux lois a posteriori.
2. Estimez $P(p_A > p_B)$ par simulation.
3. Comparez les moyennes a posteriori aux proportions brutes (90 % et 85 %). Que conseilleriez-vous à un site d'avis qui classe les restaurants ?

### Correction

```python
import numpy as np
rng = np.random.default_rng(0)
a = rng.beta(1 + 9, 1 + 1, size=200_000)
b = rng.beta(1 + 85, 1 + 15, size=200_000)
print(round(np.mean(a > b), 2))   # 0.52
```

1. $p_A \sim \text{Beta}(10, 2)$ et $p_B \sim \text{Beta}(86, 16)$.
2. Environ 0,52 : malgré ses 90 %, le restaurant A n'est pas plus probablement meilleur que B.
3. Les moyennes a posteriori valent $\dfrac{10}{12} \approx 83\,\%$ pour A et $\dfrac{86}{102} \approx 84\,\%$ pour B : avec 10 avis seulement, A est ramené vers 50 %, B presque pas. Un site qui classe par proportion brute met en tête les restaurants qui ont très peu d'avis, tous positifs par chance. Classer par moyenne a posteriori, ou par la borne basse de l'intervalle de crédibilité, corrige ce biais.
