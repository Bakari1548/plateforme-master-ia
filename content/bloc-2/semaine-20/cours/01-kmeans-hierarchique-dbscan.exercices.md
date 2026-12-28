## Exercice 1 — Silhouette et dendrogramme à la main (guidé)

Sur la droite, on regroupe les cinq points 0, 1, 5, 6 et 7.

1. On considère la partition $\{0, 1\}$ et $\{5, 6, 7\}$. Calculez la silhouette du point 5 : sa distance moyenne $a$ aux autres points de son groupe, sa distance moyenne $b$ aux points de l'autre groupe, puis $s = \dfrac{b - a}{\max(a, b)}$.
2. Construisez le clustering hiérarchique ascendant avec le critère **simple** : à chaque étape, donnez les deux groupes fusionnés et la hauteur de la fusion.
3. Recommencez avec le critère **complet**. À quelle hauteur a lieu la dernière fusion dans chaque cas ? Où couperiez-vous l'arbre ?

### Correction

1. $a = \dfrac{|5 - 6| + |5 - 7|}{2} = 1{,}5$ et $b = \dfrac{|5 - 0| + |5 - 1|}{2} = 4{,}5$, d'où $s = \dfrac{4{,}5 - 1{,}5}{4{,}5} \approx 0{,}667$. C'est le point le moins bien placé de son groupe, car il est au bord, du côté de l'autre groupe. Les silhouettes des cinq points valent 0,833 ; 0,800 ; 0,667 ; 0,818 ; 0,769, et leur moyenne 0,777.
2. Critère simple : $\{0\}$ et $\{1\}$ à la hauteur 1 ; $\{5\}$ et $\{6\}$ à 1 ; $\{5, 6\}$ et $\{7\}$ à 1 (la distance de 6 à 7) ; enfin $\{0, 1\}$ et $\{5, 6, 7\}$ à 4 (la distance de 1 à 5).
3. Critère complet : les deux premières fusions sont les mêmes ; $\{5, 6\}$ et $\{7\}$ fusionnent à 2 (la distance de 5 à 7) ; la dernière fusion a lieu à 7 (la distance de 0 à 7). Dans les deux cas, le grand saut de hauteur avant la dernière fusion (de 1 à 4, ou de 2 à 7) invite à couper l'arbre en **deux** groupes : $\{0, 1\}$ et $\{5, 6, 7\}$.

## Exercice 2 — Lire les groupes des vins (à compléter)

1. Complétez le code pour regrouper les vins standardisés en trois groupes et afficher, pour chaque groupe, son effectif et son centre sur quatre variables :

```python
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.datasets import load_wine
from sklearn.preprocessing import StandardScaler

vins = load_wine()
Z = StandardScaler().fit_transform(vins.data)
km = KMeans(n_clusters=..., n_init=10, random_state=0).fit(...)

centres = pd.DataFrame(km.cluster_centers_, columns=vins.feature_names)
print(pd.Series(km.labels_).value_counts().sort_index())
print(centres[["alcohol", "flavanoids", "color_intensity", "proline"]].round(2))
print(pd.crosstab(vins.target, km.labels_))
```

2. Les centres sont exprimés en écarts-types (les données sont standardisées). Décrivez chaque groupe en une phrase.
3. Le tableau croisé compare les groupes aux cépages. Combien de vins sont mal regroupés ? Pourquoi, dans un vrai projet, ce tableau n'existe-t-il pas ?

### Correction

1. `n_clusters=3` et `.fit(Z)`. Les effectifs valent 65, 51 et 62.

| Groupe | Alcool | Flavonoïdes | Intensité de la couleur | Proline |
| ------ | ------ | ----------- | ----------------------- | ------- |
| 0      | −0,93  | 0,02        | −0,90                   | −0,75   |
| 1      | 0,16   | −1,22       | 0,94                    | −0,41   |
| 2      | 0,84   | 0,98        | 0,17                    | 1,13    |

2. Groupe 0 : des vins peu alcoolisés, peu colorés, pauvres en proline. Groupe 1 : des vins très colorés mais pauvres en flavonoïdes. Groupe 2 : des vins alcoolisés, riches en flavonoïdes et en proline.
3. Le groupe 2 contient les 59 vins du cépage 0 et 3 vins du cépage 1 ; le groupe 1, les 48 vins du cépage 2 et 3 vins du cépage 1 ; le groupe 0, les 65 autres vins du cépage 1. Six vins sur 178 sont mal regroupés. Dans un vrai projet non supervisé, on ne connaît pas les « bonnes » étiquettes : on juge les groupes sur leur sens et leur utilité, à partir des centres, des effectifs et d'exemples. Ici, les cépages servent seulement à vérifier la méthode.

## Exercice 3 — L'effet de l'initialisation (libre)

1. Sur les vins standardisés, lancez 50 fois les K-means avec $K = 3$, une seule initialisation aléatoire à chaque fois (`n_init=1`, `init="random"`, `random_state` de 0 à 49). Notez les inerties obtenues.
2. Quelle proportion des lancements atteint la plus petite inertie ? Que valent les plus mauvais ?
3. Expliquez pourquoi l'algorithme ne trouve pas toujours le même résultat, et ce que font `n_init=10` et k-means++.

### Correction

```python
import numpy as np
from sklearn.cluster import KMeans
from sklearn.datasets import load_wine
from sklearn.preprocessing import StandardScaler

Z = StandardScaler().fit_transform(load_wine().data)
inerties = np.array([
    KMeans(n_clusters=3, n_init=1, init="random", random_state=s).fit(Z).inertia_ for s in range(50)
])
print(np.round(np.unique(np.round(inerties, 1)), 1))
print(np.mean(np.isclose(inerties, inerties.min(), atol=0.5)))   # 0.46
```

2. Les inerties vont de 1 277,9 à 1 617,4. Seuls 46 % des lancements atteignent le minimum (1 277,9) ; d'autres s'arrêtent tout près (1 278,8 à 1 282,5, quelques vins de différence), et quelques-uns restent bloqués vers 1 596 ou 1 617, avec des groupes qui n'ont plus rien à voir avec les cépages.
3. L'algorithme de Lloyd fait baisser l'inertie à chaque étape, mais il s'arrête au premier minimum **local** : si deux centres de départ tombent dans le même groupe naturel, l'un d'eux reste souvent coincé entre deux groupes. `n_init=10` relance l'algorithme dix fois et garde l'inertie la plus faible ; k-means++ choisit des centres de départ éloignés les uns des autres, ce qui rend les mauvais départs rares. Avec ces deux réglages, par défaut dans scikit-learn, on obtient presque toujours le meilleur résultat.
