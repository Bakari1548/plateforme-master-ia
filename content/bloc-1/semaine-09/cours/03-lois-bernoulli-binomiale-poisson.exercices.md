## Exercice 1 — Quatre enfants (guidé)

Dans une famille de 4 enfants, on suppose que chaque naissance donne une fille avec probabilité $0{,}5$, indépendamment des autres. On note $X$ le nombre de filles.

1. Quelle loi suit $X$ ? Donnez ses paramètres.
2. Calculez $P(X = 2)$.
3. Calculez la probabilité d'avoir au moins une fille.

### Correction

1. Quatre essais indépendants de même probabilité $0{,}5$ : $X$ suit la loi binomiale $\mathcal{B}(4;\ 0{,}5)$.
2. $P(X = 2) = \binom{4}{2} \times 0{,}5^2 \times 0{,}5^2 = 6 \times \dfrac{1}{16} = 0{,}375$.
3. $P(X \geq 1) = 1 - P(X = 0) = 1 - 0{,}5^4 = \dfrac{15}{16} \approx 0{,}94$.

## Exercice 2 — Un standard téléphonique (à compléter)

Un standard reçoit en moyenne 4 appels toutes les 10 minutes, de façon indépendante.

1. Complétez : le nombre $X$ d'appels en 10 minutes suit la loi $\ldots$ de paramètre $\lambda = \ldots$
2. Calculez $P(X = 2)$ et $P(X \leq 2)$.
3. Sur une durée de 5 minutes, le nombre moyen d'appels est divisé par deux. Quelle est la probabilité de n'avoir aucun appel en 5 minutes ?

### Correction

1. La loi de Poisson de paramètre $\lambda = 4$.
2. $P(X = 2) = \dfrac{4^2 e^{-4}}{2} = 8e^{-4} \approx 0{,}147$. $P(X \leq 2) = e^{-4}\left(1 + 4 + 8\right) = 13e^{-4} \approx 0{,}238$.
3. En 5 minutes, $\lambda = 2$ : $P(X = 0) = e^{-2} \approx 0{,}135$.

## Exercice 3 — Deux modèles à égalité ? (libre)

Deux modèles ont exactement la même vraie précision, 90 %. On teste chacun sur son propre jeu de 1 000 images. Le premier en classe bien 905, le second 898.

1. Quelle loi suit le nombre d'images bien classées par chaque modèle ?
2. Par une simulation d'un million de paires de tests, estimez la probabilité que les deux scores diffèrent d'au moins 7 images, dans un sens ou dans l'autre.
3. Peut-on conclure que le premier modèle est meilleur ?

### Correction

1. Chacun suit $\mathcal{B}(1\,000;\ 0{,}9)$.
2. Par exemple :

```python
import numpy as np

rng = np.random.default_rng(0)
a = rng.binomial(1000, 0.9, size=1_000_000)
b = rng.binomial(1000, 0.9, size=1_000_000)
print((np.abs(a - b) >= 7).mean())     # ≈ 0.63
```

3. Non. Même avec deux modèles strictement équivalents, un écart d'au moins 7 images arrive dans environ 63 % des cas : il est parfaitement banal. Pour départager deux modèles, il faut un jeu de test bien plus grand, ou un test statistique (semaine 12).
