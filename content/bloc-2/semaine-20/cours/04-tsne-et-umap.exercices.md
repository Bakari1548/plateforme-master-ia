## Exercice 1 — Ce que mesure la perplexité (guidé)

Un point $i$ a quatre voisins, aux distances 1, 1, 2 et 3. Sa perplexité est définie par $2^{H}$, où $H = -\sum_j p_{j \mid i} \log_2 p_{j \mid i}$ est l'entropie (semaine 14) de ses probabilités de voisinage.

1. Avec $\sigma_i = 1$, calculez les poids $\exp\!\left(-d^2 / 2\sigma_i^2\right)$, puis les probabilités $p_{j \mid i}$ en les normalisant.
2. Calculez l'entropie $H$ et la perplexité. Comment l'interpréter ?
3. Recommencez avec $\sigma_i = 2$. Comment la perplexité varie-t-elle avec $\sigma_i$ ? Comment t-SNE choisit-il $\sigma_i$ ?

### Correction

1. Poids : $e^{-0{,}5} \approx 0{,}607$ (deux fois), $e^{-2} \approx 0{,}135$ et $e^{-4{,}5} \approx 0{,}011$, de somme 1,359. Probabilités : 0,446 ; 0,446 ; 0,100 ; 0,008.
2. $H = -2 \times 0{,}446 \log_2 0{,}446 - 0{,}100 \log_2 0{,}100 - 0{,}008 \log_2 0{,}008 \approx 1{,}43$ bit, d'où une perplexité $2^{1{,}43} \approx 2{,}7$. Le point se comporte comme s'il avait environ 2,7 voisins également probables : ses deux voisins à distance 1, et un peu le troisième.
3. Poids : 0,882 (deux fois), 0,607, 0,325 ; probabilités : 0,327 ; 0,327 ; 0,225 ; 0,120 ; entropie 1,91 bit ; perplexité 3,75. Plus $\sigma_i$ est grand, plus la gaussienne est large, plus les voisins éloignés comptent : la perplexité augmente. t-SNE cherche, pour chaque point, par dichotomie, le $\sigma_i$ qui donne la perplexité demandée (30 par défaut) : dans une région dense, un petit $\sigma_i$ suffit pour couvrir 30 voisins effectifs ; dans une région clairsemée, il faut un grand $\sigma_i$.

## Exercice 2 — Réduire d'abord avec une ACP (à compléter)

1. Complétez le code pour projeter les chiffres sur 30 composantes principales, puis appliquer t-SNE à ces 30 composantes :

```python
from sklearn.datasets import load_digits
from sklearn.decomposition import PCA
from sklearn.manifold import TSNE, trustworthiness
from sklearn.model_selection import cross_val_score
from sklearn.neighbors import KNeighborsClassifier

X, y = load_digits(return_X_y=True)
P = PCA(n_components=..., random_state=0).fit_transform(X)
carte = TSNE(n_components=2, random_state=0).fit_transform(...)
print(round(trustworthiness(X, carte, n_neighbors=10), 3))
print(round(cross_val_score(KNeighborsClassifier(), carte, y, cv=5).mean(), 3))
```

2. Comparez à t-SNE appliqué directement aux 64 pixels (fiabilité 0,993, exactitude 0,976). Pourquoi la fiabilité est-elle calculée par rapport à `X` et non à `P` ?
3. Pourquoi recommande-t-on cette étape sur des données de très grande dimension (des milliers de variables) ?

### Correction

1. `n_components=30` et `.fit_transform(P)`. Fiabilité 0,993, exactitude 0,977.
2. Les résultats sont identiques, à un millième près : les 30 composantes gardent plus de 95 % de la variance (cours 3), et les voisinages des chiffres n'en sont presque pas changés. On calcule la fiabilité par rapport aux données d'origine `X`, parce que c'est leur structure qu'on veut représenter : la comparer à `P` cacherait une éventuelle perte due à l'ACP.
3. t-SNE et UMAP calculent beaucoup de distances : leur coût croît avec la dimension. Une ACP à 30 ou 50 composantes divise ce coût, et retire en même temps une partie du bruit des dernières directions (cours 3), qui brouille les voisinages. C'est le réglage par défaut de nombreux outils, par exemple en biologie cellulaire.

## Exercice 3 — Des îlots dans du bruit ? (libre)

1. Tirez 300 points d'une loi normale standard en dimension 10 (`np.random.default_rng(0)`) : ces données n'ont aucun groupe. Calculez leur carte t-SNE avec des perplexités de 2, 5 et 30.
2. Sur chaque carte, appliquez les K-means avec $K = 5$ et calculez la silhouette moyenne **dans la carte**, puis la silhouette des mêmes groupes **dans les données d'origine**.
3. Que concluez-vous ? Quelle silhouette obtient-on en appliquant les K-means directement aux données ?

### Correction

```python
import numpy as np
from sklearn.cluster import KMeans
from sklearn.manifold import TSNE
from sklearn.metrics import silhouette_score

R = np.random.default_rng(0).normal(size=(300, 10))
for perplexite in [2, 5, 30]:
    carte = TSNE(n_components=2, perplexity=perplexite, random_state=0).fit_transform(R)
    groupes = KMeans(n_clusters=5, n_init=10, random_state=0).fit_predict(carte)
    print(perplexite, round(silhouette_score(carte, groupes), 3), round(silhouette_score(R, groupes), 3))
```

2. Dans la carte, les silhouettes valent 0,374, 0,391 et 0,352 : des groupes qui semblent nets. Dans les données d'origine, les mêmes groupes ont une silhouette de 0,017, 0,018 et 0,046 : pratiquement aucune séparation.
3. La carte fabrique une structure qui n'existe pas : t-SNE adapte les distances pour préserver les voisinages locaux, et des fluctuations aléatoires de densité deviennent des îlots, surtout avec une petite perplexité. Les K-means appliqués aux données elles-mêmes donnent une silhouette de 0,085, très faible, ce qui confirme l'absence de groupes. Morale : on vérifie tout groupe vu sur une carte dans l'espace d'origine, avec une silhouette, un clustering, ou la stabilité sur d'autres graines et d'autres échantillons.
