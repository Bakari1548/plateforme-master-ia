## Exercice 1 — Un AR(1) à la main (guidé)

Un AR(1) estimé sur une série donne $\hat{y}_t = 100 + 0{,}8\,(y_{t-1} - 100)$.

1. Le dernier prix observé vaut 150. Calculez la prévision à 1, 2 et 3 mois (en réutilisant chaque prévision comme valeur précédente).
2. Vers quelle valeur la prévision tend-elle quand l'horizon grandit ?
3. Que deviendraient ces prévisions avec un coefficient de 1 ? Comment s'appelle alors le modèle ?

### Correction

1. $100 + 0{,}8 \times 50 = 140$ ; $100 + 0{,}8 \times 40 = 132$ ; $100 + 0{,}8 \times 32 = 125{,}6$.
2. Vers la moyenne de long terme, 100 : l'écart est multiplié par 0,8 à chaque mois ($50 \times 0{,}8^h$).
3. Toutes vaudraient 150 : c'est la prévision naïve, celle d'une marche aléatoire. Un coefficient proche de 1 (0,952 pour le mil) rapproche l'AR(1) de la naïve.

## Exercice 2 — Choisir les ordres (à compléter)

```python
import itertools
from statsmodels.tsa.arima.model import ARIMA

resultats = []
for p, q in itertools.product(range(3), range(3)):
    modele = ARIMA(y[:debut], order=(p, ..., q)).fit()
    resultats.append((p, q, round(modele.aic, 1)))
print(sorted(resultats, key=lambda r: r[2])[:3])
```

1. Complétez pour comparer des ARIMA($p$, 1, $q$) avec $p, q \in \{0, 1, 2\}$.
2. Pourquoi ne faut-il pas mettre dans la même comparaison par AIC un ARIMA($p$, 0, $q$) ?
3. Le modèle de plus petit AIC est-il forcément le meilleur en prévision ? Comment le vérifier ?

### Correction

1. `order=(p, 1, q)`.
2. L'AIC compare des vraisemblances calculées sur les mêmes données. Avec $d = 1$, le modèle décrit les variations ; avec $d = 0$, les prix eux-mêmes : les vraisemblances ne portent pas sur la même série et ne sont pas comparables.
3. Non : l'AIC mesure l'ajustement pénalisé sur l'entraînement, pas l'erreur de prévision. On vérifie en prévision glissante sur une période de validation (ou de test, une fois), et l'on compare à la prévision naïve, comme dans le cours.

## Exercice 3 — Une série plus prévisible (libre)

Construisez une série mensuelle synthétique de 240 mois : $y_t = 200 + 20\sin(2\pi t/12) + u_t$, où $u_t$ est un AR(1) de coefficient 0,6 et de bruit d'écart-type 5.

1. Simulez-la (graine fixée) et tracez-la.
2. Comparez en prévision glissante sur les 36 derniers mois : la naïve, la naïve saisonnière, un AR(1) et un SARIMA(1, 0, 0)(1, 0, 0)₁₂.
3. Pourquoi les modèles battent-ils ici nettement la naïve, alors qu'ils n'y arrivaient pas sur le mil ?

### Correction

1. Avec `np.random.default_rng(0)` : `u[t] = 0.6 * u[t - 1] + rng.normal(0, 5)`.
2. À mesurer. Attendu : le SARIMA est le meilleur, la naïve saisonnière bonne, la naïve nettement moins bonne (elle ignore la saison, qui change le niveau d'un mois à l'autre), l'AR(1) entre les deux.
3. Cette série est **stationnaire** autour d'une moyenne fixe, avec une saison **régulière** et une persistance modérée : le passé contient une information exploitable que la naïve n'utilise pas. Le mil, lui, se comporte presque comme une marche aléatoire avec des chocs : le dernier prix contient l'essentiel de l'information.
