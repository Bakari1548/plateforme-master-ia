# Le bootstrap

Durée : 75 min

## Pour commencer : trois questions de rappel

1. Que mesure l'erreur standard d'un estimateur (cours 1) ?
2. Quelle est la différence entre un tirage **avec** remise et **sans** remise (semaine 9) ?
3. Pourquoi la formule $\bar{x} \pm 1{,}96\,\dfrac{s}{\sqrt{n}}$ ne convient-elle pas à une médiane ?

## Objectifs du cours

- Comprendre l'idée du **bootstrap** : rééchantillonner ses propres données pour simuler de nouveaux échantillons.
- Calculer une **erreur standard** et un **intervalle de confiance par percentiles** pour n'importe quelle statistique.
- Comparer deux modèles évalués sur le même jeu de test avec un **bootstrap apparié**.
- Connaître les limites de la méthode.

## Pourquoi c'est utile en IA

Les formules des cours 1 à 3 couvrent la moyenne et la proportion. Mais en apprentissage automatique, on rapporte souvent des statistiques sans formule simple : un score F1, une aire sous la courbe ROC, une médiane de temps de réponse, l'écart entre deux modèles sur le même jeu de test. Le bootstrap donne un intervalle de confiance pour **toutes** ces quantités, avec quelques lignes de code et sans aucune hypothèse sur la loi des données. C'est l'outil de mesure d'incertitude le plus utilisé en pratique. Le même principe de rééchantillonnage sert aussi à construire les forêts aléatoires (bloc 3).

## L'idée : faire comme si l'échantillon était la population

Pour connaître la variabilité d'une statistique, l'idéal serait de recueillir des centaines d'échantillons et de regarder comment elle varie. C'est impossible : on n'en a qu'un.

L'idée du bootstrap, proposée par Bradley Efron en 1979, est simple : **l'échantillon est notre meilleure image de la population**. On simule donc de nouveaux échantillons en tirant dans nos propres données, **avec remise**, autant de valeurs qu'il y en a.

L'algorithme :

1. Tirer $n$ valeurs avec remise parmi les $n$ données : c'est un **échantillon bootstrap**.
2. Calculer la statistique sur cet échantillon.
3. Répéter $B$ fois (typiquement $B = 10\,000$).
4. La dispersion des $B$ valeurs obtenues imite la dispersion de la statistique d'un échantillon à l'autre.

Le nom vient de l'expression anglaise « se soulever en tirant sur les languettes de ses bottes » : on semble tirer de l'information de nulle part. Ce n'est pas magique : la méthode fonctionne parce que, pour $n$ assez grand, la distribution des données ressemble à celle de la population.

## Un échantillon bootstrap

Douze délais de livraison, en jours : 2, 3, 3, 4, 4, 5, 5, 6, 7, 9, 14, 21. La médiane vaut 5 jours.

Un tirage avec remise de 12 valeurs donne par exemple, une fois trié : 2, 3, 3, 4, 5, 5, 5, 9, 9, 14, 21, 21. Certaines valeurs apparaissent deux fois (9, 21), d'autres pas du tout (4 une seule fois au lieu de deux, 6 et 7 absents). La médiane de cet échantillon vaut 5.

En moyenne, un échantillon bootstrap contient environ 63 % des données d'origine : la probabilité qu'une donnée donnée ne soit jamais tirée vaut $\left(1 - \dfrac{1}{n}\right)^n$, qui tend vers $e^{-1} \approx 0{,}37$.

## Erreur standard et intervalle par percentiles

Avec 10 000 échantillons bootstrap, on obtient 10 000 médianes.

- **L'erreur standard bootstrap** est leur écart-type : ici, environ 1,2 jour.
- **L'intervalle de confiance par percentiles** à 95 % est formé par les percentiles 2,5 et 97,5 de ces 10 000 valeurs : ici, $[3{,}5 \,;\, 8]$ jours.

![Histogramme des 10 000 médianes bootstrap des délais de livraison : quelques barres hautes et étroites, la plus haute à 5 jours, d'autres à 4, 4,5, 5,5, 6 et au-delà. Deux lignes verticales orange marquent les percentiles 2,5 et 97,5, à 3,5 et 8 jours.](images/bootstrap-medianes.svg 'Les 10 000 médianes bootstrap : leur dispersion mesure l’incertitude sur la médiane ; les percentiles 2,5 et 97,5 donnent l’intervalle de confiance.')

L'intervalle est dissymétrique autour de 5 : les grands délais (14 et 21 jours) tirent les médianes vers le haut plus souvent que vers le bas. Une formule « $\pm$ » symétrique aurait masqué cette information.

**Vérification sur la moyenne.** Pour la moyenne, on dispose d'une formule. Le bootstrap donne une erreur standard de 1,52 jour, et la formule $\dfrac{s}{\sqrt{n}}$ donne 1,59 : les deux approches concordent.

> **À vous (1).** Sur 10 000 médianes bootstrap triées, quelles positions donnent les bornes de l'intervalle à 90 % ?

## Comparer deux modèles : le bootstrap apparié

Deux classifieurs sont évalués sur les **mêmes** 200 images de test. Le modèle A en classe 174 correctement (87 %), le modèle B 168 (84 %). Les deux modèles se trompent souvent sur les mêmes images difficiles : ils ne diffèrent que sur 26 images, dont 16 où seul A a raison et 10 où seul B a raison.

L'erreur serait de rééchantillonner les résultats de A et de B séparément : on oublierait que les deux modèles sont jugés sur les mêmes images. Le **bootstrap apparié** tire des **images** avec remise, et calcule sur chaque échantillon la différence de précision entre A et B pour ces images-là.

Résultat : différence observée de 3 points, intervalle bootstrap à 95 % de $[-2 \,;\, 8]$ points. L'intervalle contient 0 : on ne peut pas affirmer que A est meilleur que B. Le bootstrap séparé, qui ignore l'appariement, aurait donné $[-4 \,;\, 10]$ : un intervalle trop large, qui gaspille l'information.

La règle générale : **rééchantillonner l'unité qui a été tirée au hasard**. Ici, ce sont les images de test. Pour des séries temporelles, où les observations voisines se ressemblent, on rééchantillonne des **blocs** consécutifs plutôt que des points isolés.

## Les limites

- **Petits échantillons.** Avec 5 valeurs, l'échantillon est une image pauvre de la population, et le bootstrap aussi.
- **Statistiques extrêmes.** Le maximum d'un échantillon bootstrap ne peut jamais dépasser le maximum observé : le bootstrap estime mal l'incertitude d'un minimum ou d'un maximum.
- **Données dépendantes.** Il faut adapter le rééchantillonnage (blocs, groupes d'un même utilisateur), sinon l'intervalle est trop étroit.
- **Ce n'est pas une source de nouvelles données.** Le bootstrap mesure l'incertitude ; il ne rend pas l'estimation plus précise.

> **À vous (2).** Un jeu de données contient 50 patients, avec 10 mesures par patient. Faut-il rééchantillonner les 500 mesures ou les 50 patients ? Pourquoi ?

## En Python

```python
import numpy as np
from scipy import stats

delais = np.array([2, 3, 3, 4, 4, 5, 5, 6, 7, 9, 14, 21])
rng = np.random.default_rng(42)

# Le bootstrap à la main
idx = rng.integers(0, len(delais), size=(10_000, len(delais)))
medianes = np.median(delais[idx], axis=1)
print(round(medianes.std(), 2))                    # 1.2
print(np.percentile(medianes, [2.5, 97.5]))        # [3.5 8. ]

# Avec scipy
res = stats.bootstrap((delais,), np.median, n_resamples=10_000,
                      method="percentile", random_state=42)
print(res.confidence_interval)                     # low=3.5, high=8.0

# Le bootstrap apparié pour comparer deux modèles
a = np.ones(200, dtype=bool); a[:26] = False       # A se trompe sur 26 images
b = np.ones(200, dtype=bool); b[10:42] = False     # B se trompe sur 32 images
idx = np.random.default_rng(0).integers(0, 200, size=(10_000, 200))
diff = a[idx].mean(axis=1) - b[idx].mean(axis=1)
print(np.percentile(diff, [2.5, 97.5]))            # [-0.02  0.08]
```

## À retenir

- Le bootstrap rééchantillonne les données **avec remise** pour simuler de nouveaux échantillons.
- L'écart-type des statistiques bootstrap estime l'erreur standard ; les percentiles 2,5 et 97,5 donnent un intervalle à 95 %.
- Il marche pour n'importe quelle statistique (médiane, F1, AUC…), sans hypothèse sur la loi des données.
- On rééchantillonne l'unité tirée au hasard : les exemples de test pour comparer deux modèles (bootstrap apparié), les patients plutôt que les mesures.
- Il est peu fiable pour de très petits échantillons et pour les extrêmes.

## Réponses

**Questions de rappel.**

1. La dispersion de l'estimateur d'un échantillon à l'autre, c'est-à-dire son écart-type.
2. Avec remise, une même valeur peut être tirée plusieurs fois ; sans remise, chaque valeur est tirée au plus une fois.
3. Parce que $\dfrac{s}{\sqrt{n}}$ est l'erreur standard de la **moyenne** ; la médiane a une autre variabilité, sans formule simple.

**À vous (1).** Les percentiles 5 et 95 : environ la 500e et la 9 500e valeur.

**À vous (2).** Les 50 patients : ce sont eux qui ont été tirés au hasard. Les 10 mesures d'un même patient se ressemblent ; les rééchantillonner séparément ferait comme si l'on avait 500 individus indépendants, et donnerait un intervalle trop étroit.
