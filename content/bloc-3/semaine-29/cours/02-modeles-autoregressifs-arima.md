# Modèles autorégressifs et ARIMA

Durée : 90 min

## Pour commencer : trois questions de rappel

1. Qu'est-ce que la covariance et la corrélation entre deux variables (semaine 10) ?
2. Qu'est-ce qu'un test d'hypothèse et une p-valeur (semaine 12) ?
3. Quelle prévision simple était la meilleure sur le prix du mil à Kaolack (cours 1) ?

## Objectifs du cours

- Comprendre la **stationnarité** et la **différenciation**.
- Lire l'**autocorrélation** (ACF) et l'**autocorrélation partielle** (PACF) d'une série.
- Écrire et estimer un modèle **autorégressif** AR($p$), puis un **ARIMA**($p, d, q$) et sa version saisonnière.
- Évaluer ces modèles honnêtement, en prévision glissante, contre la prévision naïve.

## Pourquoi c'est utile en IA

Les modèles ARIMA sont les modèles classiques de prévision : ils sont rapides, peu gourmands en données, interprétables, et ils donnent des intervalles de prévision. Ils restent des références incontournables, et souvent des concurrents sérieux, face aux réseaux récurrents (cours 4) ou aux Transformers pour séries temporelles. Comprendre leurs hypothèses (stationnarité, dépendance aux valeurs passées) aide aussi à comprendre ce que les modèles plus complexes doivent apprendre.

## La stationnarité

Une série est **stationnaire** quand ses propriétés statistiques (moyenne, variance, corrélation entre deux dates séparées d'un même écart) ne changent pas dans le temps. La plupart des modèles classiques la supposent. Le prix du mil ne l'est pas : son niveau monte sur vingt ans, et un choc comme celui de 2022 déplace durablement la série.

Le remède le plus courant est la **différenciation** : au lieu du prix $y_t$, on modélise la **variation** $\Delta y_t = y_t - y_{t-1}$. Le test de Dickey-Fuller augmenté (ADF), dont l'hypothèse nulle est « la série n'est pas stationnaire », le confirme sur les 202 mois d'entraînement :

| Série                   | p-valeur du test ADF                          |
| ----------------------- | --------------------------------------------- |
| Prix $y_t$              | 0,50 : on ne rejette pas la non-stationnarité |
| Variations $\Delta y_t$ | moins de 0,001 : stationnaire                 |

## Autocorrélation et autocorrélation partielle

L'**autocorrélation** d'ordre $k$ (ACF) est la corrélation entre la série et elle-même décalée de $k$ mois. L'**autocorrélation partielle** (PACF) d'ordre $k$ mesure la corrélation entre $y_t$ et $y_{t-k}$ **une fois retiré** l'effet des retards intermédiaires $y_{t-1}, \dots, y_{t-k+1}$.

Sur les prix :

- l'ACF vaut 0,92 au retard 1 et décroît lentement (0,41 au retard 12) : c'est la signature d'une série très persistante ;
- la PACF vaut 0,93 au retard 1, puis 0,08 au retard 2 : une fois connu le prix du mois précédent, celui d'il y a deux mois n'apporte presque rien. C'est la signature d'un processus **AR(1)**.

Sur les variations, l'ACF vaut $-0{,}16$ au retard 1 et presque rien ensuite (0,06 au retard 12) : les variations d'un mois à l'autre sont presque imprévisibles, et la saisonnalité y est faible.

![Quatre diagrammes en bâtons des autocorrélations pour les retards 1 à 24. En haut à gauche, l'ACF des prix décroît lentement de 0,92 au retard 1. En haut à droite, la PACF des prix vaut 0,93 au retard 1 puis reste proche de zéro. En bas, l'ACF et la PACF des variations mensuelles restent presque toutes dans la bande de non-significativité, avec une petite valeur négative au retard 1.](images/acf-pacf.svg 'Les prix sont très persistants ; leurs variations sont presque imprévisibles.')

## Le modèle autorégressif AR(p)

Un modèle **autorégressif** d'ordre $p$ prédit la valeur d'aujourd'hui par une combinaison linéaire des $p$ valeurs précédentes :

$$y_t = c + \varphi_1 y_{t-1} + \dots + \varphi_p y_{t-p} + \varepsilon_t,$$

où $\varepsilon_t$ est un bruit blanc (de moyenne nulle, de variance $\sigma^2$, sans corrélation dans le temps). C'est une régression linéaire sur les retards, estimée par maximum de vraisemblance. Sur les 202 mois d'entraînement, l'AR(1) estime :

$$\hat{y}_t = 215{,}0 + 0{,}952\,(y_{t-1} - 215{,}0),$$

soit : le prix du mois prochain est presque celui de ce mois, tiré très légèrement (de 5 % de l'écart) vers la moyenne de long terme, 215 FCFA/kg. L'écart-type du bruit est d'environ 22 FCFA/kg ($\hat{\sigma}^2 \approx 483$). Un coefficient $\varphi_1$ proche de 1 indique une série presque non stationnaire : l'AR(1) n'est alors pas loin de la prévision naïve, qui correspond à $\varphi_1 = 1$.

> **À vous (1).** En septembre, le prix vaut 300 FCFA/kg. Que prévoit l'AR(1) pour octobre ? Et la prévision naïve ?

## ARIMA et SARIMA

Le modèle **ARIMA**($p, d, q$) combine trois idées :

- **I** pour intégré : on différencie la série $d$ fois (souvent $d = 1$) ;
- **AR**($p$) : la série différenciée dépend de ses $p$ valeurs passées ;
- **MA**($q$) (moyenne mobile, _moving average_) : elle dépend aussi des $q$ dernières **erreurs** de prévision.

Le modèle **SARIMA** ajoute une partie saisonnière, notée $(P, D, Q)_s$, qui relie chaque mois au même mois des années précédentes ($s = 12$ pour des données mensuelles). Pour choisir les ordres, on s'aide de l'ACF et de la PACF, puis on compare des modèles avec un critère d'information comme l'AIC (semaine 11), **à différenciation égale** : l'AIC d'un modèle sur les prix et celui d'un modèle sur les variations ne se comparent pas.

## Une évaluation honnête

On évalue chaque modèle en **prévision glissante** sur les 36 derniers mois : pour prévoir chaque mois, on réestime le modèle sur tous les mois qui le précèdent, puis on prévoit un mois. C'est exactement l'usage réel.

| Modèle                     | MAE sur 36 mois (FCFA/kg) |
| -------------------------- | ------------------------- |
| Naïve (le mois précédent)  | 18,1                      |
| AR(1)                      | **17,9**                  |
| AR(2)                      | 18,4                      |
| ARIMA(1, 1, 0)             | 19,1                      |
| ARIMA(1, 1, 1)             | 19,4                      |
| SARIMA(1, 1, 0)(1, 0, 0)₁₂ | 18,4                      |

Aucun modèle ne bat nettement la prévision naïve : l'AR(1) gagne 0,2 FCFA/kg, une différence sans importance pratique. Ce n'est pas un échec de la méthode, c'est une information sur la série : à un mois, **le prix du mil se comporte presque comme une marche aléatoire**, et la meilleure prévision est « comme le mois dernier ». Les modèles ARIMA deviennent plus utiles pour des horizons plus longs, pour des séries plus régulières (consommation d'électricité, températures), et pour produire des **intervalles de prévision**, que la prévision naïve ne fournit pas.

## En Python

```python
import numpy as np
from statsmodels.tsa.arima.model import ARIMA
from statsmodels.tsa.stattools import adfuller, acf, pacf

# y, debut, n : comme au cours 1
print(adfuller(y[:debut])[1])                     # p-valeur 0,50 : non stationnaire
print(adfuller(np.diff(y[:debut]))[1])            # presque 0 : stationnaire
print(acf(y[:debut], nlags=12)[[1, 12]])          # 0,92 et 0,41
print(pacf(y[:debut], nlags=3)[[1, 2]])           # 0,93 et 0,08

ar1 = ARIMA(y[:debut], order=(1, 0, 0)).fit()
print(ar1.params)                                 # constante 215,0 ; phi 0,952 ; sigma² 483

previsions = []
for t in range(debut, n):                         # prévision glissante
    modele = ARIMA(y[:t], order=(1, 0, 0)).fit()
    previsions.append(modele.forecast(1)[0])
print(np.abs(y[debut:] - np.array(previsions)).mean())   # 17,9

intervalle = ar1.get_forecast(6).conf_int(alpha=0.05)    # intervalles à 95 % sur 6 mois
```

## À retenir

- Une série stationnaire garde les mêmes propriétés dans le temps ; on rend souvent une série stationnaire en la différenciant (test ADF pour vérifier).
- L'ACF mesure la corrélation avec le passé ; la PACF, la corrélation une fois retirés les retards intermédiaires. Une PACF qui s'arrête après le retard 1 suggère un AR(1).
- Un AR($p$) est une régression linéaire sur les $p$ valeurs passées ; ARIMA ajoute la différenciation et les erreurs passées ; SARIMA, la saison.
- Évaluez en prévision glissante, contre la prévision naïve : sur le mil à Kaolack, l'AR(1) (17,9) ne la bat pas nettement (18,1).
- L'intérêt des modèles classiques est aussi dans les intervalles de prévision et l'interprétation.

## Réponses

**Questions de rappel.**

1. La covariance mesure comment deux variables varient ensemble ; la corrélation est la covariance divisée par le produit des écarts-types, entre −1 et 1.
2. Un test d'hypothèse confronte les données à une hypothèse nulle ; la p-valeur est la probabilité, si l'hypothèse nulle est vraie, d'observer un résultat au moins aussi extrême.
3. La prévision naïve (le prix du mois précédent), avec une MAE de 18,1 FCFA/kg sur les 36 derniers mois.

**À vous (1).** AR(1) : $215{,}0 + 0{,}952 \times (300 - 215{,}0) \approx 215{,}0 + 80{,}9 = 295{,}9$ FCFA/kg. Naïve : 300 FCFA/kg. L'AR(1) prévoit un léger retour vers la moyenne de long terme.
