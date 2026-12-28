# Séries temporelles et validation dans le temps

Durée : 90 min

## Pour commencer : trois questions de rappel

1. Qu'est-ce qu'une fuite de données, et pourquoi gonfle-t-elle les performances mesurées (semaine 15) ?
2. Pourquoi faut-il choisir un schéma de validation qui imite l'usage du modèle (semaine 22) ?
3. Qu'est-ce que l'erreur absolue moyenne (MAE), et dans quelle unité s'exprime-t-elle (semaine 16) ?

## Objectifs du cours

- Décrire une **série temporelle** : tendance, saisonnalité, chocs, bruit.
- Construire les **références** indispensables : prévision naïve, naïve saisonnière, moyenne.
- Valider un modèle **dans le temps** : découpage chronologique, validation croisée « en avançant » (`TimeSeriesSplit`).
- Mesurer l'optimisme d'une validation croisée aléatoire sur une série.

## Pourquoi c'est utile en IA

Prix des denrées, consommation d'électricité, pluviométrie, ventes, trafic sur un réseau mobile, nombre de cas d'une maladie : une grande partie des données réelles sont des séries temporelles. Prévoir leur évolution sert à décider (constituer des stocks, alerter sur une hausse de prix, dimensionner un réseau). Mais les séries ont un piège : le passé et le futur ne sont pas interchangeables, et les méthodes de validation du bloc 2 doivent être adaptées, sous peine de résultats beaucoup trop optimistes.

## La série de la semaine

On reprend les prix alimentaires publiés par le Programme alimentaire mondial (PAM) sur Humanitarian Data Exchange (licence CC BY-IGO), déjà vus dans la variante sénégalaise du projet du bloc 2. On suit le **prix du mil au détail sur le marché de Kaolack**, au cœur du bassin arachidier, en francs CFA par kilo, chaque mois de janvier 2007 à octobre 2026 : **238 mois**. Deux mois manquent (avril et mai 2026) ; on les remplit par interpolation linéaire, et on le dit.

Quelques repères : le prix moyen est de 214 FCFA/kg ; le plus bas, 128 FCFA, en janvier 2007 ; le plus haut, **475 FCFA en septembre 2022**, au sommet de la flambée des prix alimentaires de 2022, avant une baisse les années suivantes.

![Prix mensuel du mil au détail à Kaolack, en francs CFA par kilo, de 2007 à 2026. La courbe oscille entre 130 et 260 francs jusqu'en 2021, avec des hausses chaque année vers septembre, puis monte brusquement jusqu'à 475 francs en septembre 2022 avant de redescendre autour de 230 à 300 francs. Une zone grisée marque les 36 derniers mois, de novembre 2023 à octobre 2026, réservés au test.](images/serie-mil-kaolack.svg 'Le prix du mil à Kaolack : une tendance, une saison de soudure, et un choc en 2022.')

## Les composantes d'une série

On décrit souvent une série comme la somme (ou le produit) de quatre composantes :

- une **tendance** : l'évolution de fond (ici, une hausse lente des prix sur vingt ans) ;
- une **saisonnalité** : un motif qui revient chaque année. Le mil est plus cher pendant la **soudure**, avant la récolte : en moyenne, le prix de septembre dépasse de 9 % la moyenne annuelle, celui de février est 10 % en dessous ;
- des **chocs** : des ruptures rares et fortes (la flambée de 2022) ;
- un **bruit** : les variations imprévisibles d'un mois à l'autre.

Une propriété domine pourtant cette série : sa **persistance**. Le prix d'un mois est très proche de celui du mois précédent : la corrélation entre les deux (l'**autocorrélation** d'ordre 1) vaut 0,92. C'est ce qui rend la prévision à un mois facile… et les modèles sophistiqués difficiles à justifier.

## Les références

Avant tout modèle, trois prévisions simples, pour le mois suivant :

- **naïve** : le prix du mois prochain sera celui de ce mois ;
- **naïve saisonnière** : il sera celui du même mois l'an dernier ;
- **moyenne** : il sera la moyenne de tout le passé.

On les évalue sur les **36 derniers mois** (novembre 2023 à octobre 2026), en prévoyant chaque mois à partir des seuls mois qui le précèdent, avec l'erreur absolue moyenne :

| Prévision du mois suivant                    | MAE (FCFA/kg) |
| -------------------------------------------- | ------------- |
| Naïve (le mois précédent)                    | **18,1**      |
| Naïve saisonnière (l'an dernier)             | 67,6          |
| Moyenne du passé                             | 35,9          |
| Régression linéaire sur les 12 derniers mois | 19,8          |

La prévision naïve est la meilleure. La naïve saisonnière est très mauvaise ici : « l'an dernier » tombe en pleine flambée de 2022, puis en pleine baisse. La régression linéaire sur les 12 derniers prix ne fait pas mieux que la naïve. Retenez la leçon : **sur une série persistante, la prévision naïve est une référence redoutable**, et tout modèle doit d'abord la battre.

> **À vous (1).** Un modèle annonce une MAE de 22 FCFA/kg à un mois. Est-ce un bon modèle ? Que demandez-vous avant de répondre ?

## Valider dans le temps

La validation croisée aléatoire (semaine 15) mélange les mois : elle entraîne le modèle sur des mois **postérieurs** à ceux qu'elle teste. À l'usage, on ne connaîtra jamais l'avenir. Deux schémas respectent le temps :

- un **découpage chronologique** : on entraîne sur le passé et l'on teste sur la période la plus récente (nos 36 derniers mois) ;
- une **validation croisée en avançant** (`TimeSeriesSplit` de scikit-learn) : on entraîne sur le début de la série, on valide sur les mois suivants, puis on agrandit la fenêtre d'entraînement et l'on recommence.

![Deux schémas de validation croisée à cinq plis sur une frise chronologique. En haut, la validation aléatoire : les mois de validation, en orange, sont dispersés tout au long de la série, entourés de mois d'entraînement, en bleu, situés avant et après. En bas, la validation en avançant : pour chaque pli, l'entraînement occupe un début de série de plus en plus long et la validation le bloc de mois qui le suit immédiatement.](images/validation-temporelle.svg 'La validation en avançant n’utilise jamais le futur pour prédire le passé.')

Mesurons la différence sur la régression linéaire à 12 retards, avec les 202 mois qui précèdent le test :

| Validation croisée (5 plis)     | MAE estimée (FCFA/kg) |
| ------------------------------- | --------------------- |
| Aléatoire (`KFold`)             | 15,2                  |
| En avançant (`TimeSeriesSplit`) | 18,2                  |
| Test final, 36 derniers mois    | 19,8                  |

La validation aléatoire promet une erreur 17 % plus faible que la validation en avançant, et 23 % plus faible que celle du test final. Elle est **optimiste** : le modèle profite de mois voisins, du futur comme du passé, qui ressemblent beaucoup aux mois validés. La validation en avançant donne une estimation bien plus proche de ce qu'on observera.

## En Python

```python
import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import KFold, TimeSeriesSplit, cross_val_score

prix = pd.read_csv("wfp_food_prices_sen.csv")
prix = prix[prix["date"] != "#date"]                      # la deuxième ligne contient des étiquettes HXL
prix["date"] = pd.to_datetime(prix["date"])
prix["price"] = prix["price"].astype(float)
mil = (prix[(prix["commodity"] == "Millet") & (prix["market"] == "Kaolack")]
       .groupby("date")["price"].mean())
mil.index = mil.index.to_period("M")
serie = mil.reindex(pd.period_range(mil.index.min(), mil.index.max(), freq="M")).interpolate()

y = serie.to_numpy()
n, H, L = len(y), 36, 12
debut = n - H                                             # les 36 derniers mois pour le test
print("naïve :", np.abs(y[debut:] - y[debut - 1:n - 1]).mean())   # 18,1

X = np.array([y[t - L:t][::-1] for t in range(L, n)])     # les 12 prix précédents
cible = y[L:]
coupe = debut - L
for nom, cv in [("aléatoire", KFold(5, shuffle=True, random_state=0)), ("en avançant", TimeSeriesSplit(5))]:
    mae = -cross_val_score(LinearRegression(), X[:coupe], cible[:coupe], cv=cv,
                           scoring="neg_mean_absolute_error").mean()
    print(nom, round(mae, 1))                             # 15,2 puis 18,2
```

## À retenir

- Une série temporelle mêle tendance, saisonnalité, chocs et bruit ; le prix du mil à Kaolack montre une saison de soudure (+9 % en septembre) et un choc en 2022.
- Commencez toujours par les références : naïve, naïve saisonnière, moyenne. Sur une série persistante, la naïve est difficile à battre (ici 18,1 FCFA/kg).
- Validez dans le temps : découpage chronologique pour le test, `TimeSeriesSplit` pour la validation croisée.
- Une validation croisée aléatoire sur une série est optimiste (ici 15,2 contre 18,2 FCFA/kg, et 19,8 sur le test).
- Indiquez la source, la licence et le traitement des valeurs manquantes.

## Réponses

**Questions de rappel.**

1. C'est l'utilisation, pendant l'entraînement ou la validation, d'une information qui ne sera pas disponible au moment de la prédiction réelle ; le modèle en profite, et la performance mesurée surestime la performance à l'usage.
2. Parce que la performance mesurée doit être celle qu'on obtiendra en conditions réelles ; un schéma qui ne les imite pas peut récompenser un modèle qui échouera à l'usage.
3. La moyenne des valeurs absolues des erreurs, $\frac{1}{n}\sum_i |y_i - \hat{y}_i|$ ; elle s'exprime dans l'unité de la cible (ici des francs CFA par kilo).

**À vous (1).** On ne peut pas répondre sans référence. Sur cette série, la prévision naïve fait 18,1 FCFA/kg : un modèle à 22 est **moins bon** que « le prix du mois dernier ». Il faut demander la MAE des références sur la même période, l'horizon de prévision, et le schéma de validation (une MAE obtenue par validation aléatoire serait en plus optimiste).
