# t-SNE et UMAP

Durée : 80 min

## Pour commencer : trois questions de rappel

1. Que mesure la divergence de Kullback-Leibler $D_{\mathrm{KL}}(P \,\|\, Q)$, et est-elle symétrique (semaine 14) ?
2. Pourquoi les deux premières composantes principales des chiffres manuscrits les séparent-elles mal (cours 3) ?
3. Qu'est-ce que la descente de gradient, et pourquoi peut-elle s'arrêter dans un minimum local (semaine 13) ?

## Objectifs du cours

- Comprendre l'idée commune à t-SNE et UMAP : **préserver les voisinages** plutôt que les distances.
- Connaître le principe de t-SNE (similarités, perplexité, loi de Student, divergence KL) et ce qu'apporte UMAP.
- Régler la perplexité et le nombre de voisins, et évaluer une carte (fiabilité des voisinages).
- Savoir **lire** ces cartes : ce que la taille des groupes et les distances entre groupes ne veulent pas dire.

## Pourquoi c'est utile en IA

Pour comprendre des données de grande dimension, rien ne remplace une image. t-SNE et UMAP sont devenus les outils standard pour visualiser des images, des cellules en biologie, des documents, ou les représentations internes d'un réseau de neurones : on projette en deux dimensions les plongements appris par un modèle pour voir quels exemples il juge semblables, repérer des étiquettes douteuses ou des sous-groupes inattendus. Ces cartes sont spectaculaires, mais faciles à mal interpréter. Ce cours vous apprend à les produire et, surtout, à les lire.

## Préserver les voisinages

L'ACP est une projection **linéaire** qui préserve au mieux les grandes distances, c'est-à-dire la variance globale. Sur les chiffres, son plan principal mélange les classes : un classifieur à 5 plus proches voisins n'y obtient que 60 % d'exactitude, contre 98 % sur les 64 pixels. Or les données réelles sont souvent posées sur une **variété** courbe de faible dimension : les images d'un « 3 » forment une nappe tordue dans $\mathbb{R}^{64}$. Les distances le long de cette nappe ne sont pas les distances en ligne droite.

t-SNE et UMAP renoncent à préserver toutes les distances. Ils cherchent une carte en deux dimensions où **chaque point garde les mêmes voisins proches** que dans l'espace d'origine. Les distances entre points éloignés, elles, ne sont pas respectées.

## t-SNE

**t-SNE** (_t-distributed stochastic neighbor embedding_, van der Maaten et Hinton, 2008) procède en trois temps.

1. **Des similarités en grande dimension.** Pour chaque point $i$, on place une gaussienne centrée sur $\vec{x}_i$ et on définit la probabilité que $i$ choisisse $j$ comme voisin :

$$p_{j \mid i} = \frac{\exp\!\left(-\lVert \vec{x}_i - \vec{x}_j \rVert^2 / 2\sigma_i^2\right)}{\sum_{k \neq i} \exp\!\left(-\lVert \vec{x}_i - \vec{x}_k \rVert^2 / 2\sigma_i^2\right)}$$

puis on symétrise : $p_{ij} = \dfrac{p_{j \mid i} + p_{i \mid j}}{2n}$. La largeur $\sigma_i$ s'adapte à la densité locale : petite dans les régions denses, grande dans les régions clairsemées. Elle est choisie pour que chaque point ait un nombre effectif de voisins fixé, la **perplexité** (30 par défaut).

2. **Des similarités dans la carte.** Pour les points $\vec{y}_i$ de la carte, on utilise une loi de **Student** à un degré de liberté, aux queues bien plus lourdes que la gaussienne :

$$q_{ij} = \frac{\left(1 + \lVert \vec{y}_i - \vec{y}_j \rVert^2\right)^{-1}}{\sum_{k \neq l} \left(1 + \lVert \vec{y}_k - \vec{y}_l \rVert^2\right)^{-1}}$$

Pourquoi ? En deux dimensions, il y a beaucoup moins de place qu'en 64 pour loger tous les voisins modérément proches d'un point : c'est le **problème de l'encombrement**. Les queues lourdes permettent de placer ces points modérément éloignés plus loin dans la carte, ce qui écarte les groupes les uns des autres.

3. **Rapprocher les deux.** On place les $\vec{y}_i$ au hasard, puis on minimise par descente de gradient la divergence de Kullback-Leibler :

$$C = D_{\mathrm{KL}}(P \,\|\, Q) = \sum_{i \neq j} p_{ij} \log \frac{p_{ij}}{q_{ij}}$$

Cette divergence pénalise fortement un $p_{ij}$ grand avec un $q_{ij}$ petit (deux voisins séparés dans la carte), mais peu l'inverse : t-SNE soigne les voisinages locaux et sacrifie la structure globale.

> **À vous (1).** Dans la carte, deux points sont à distance 1 ; deux autres à distance 3. Calculez le rapport de leurs similarités non normalisées, d'abord avec la loi de Student $(1 + d^2)^{-1}$, puis avec une gaussienne $e^{-d^2}$. Pourquoi la loi de Student laisse-t-elle davantage de place aux points modérément éloignés ?

## UMAP

**UMAP** (_uniform manifold approximation and projection_, McInnes, Healy et Melville, 2018) repose sur la même idée, avec d'autres choix :

- il construit le graphe des `n_neighbors` plus proches voisins de chaque point (15 par défaut), avec des poids qui décroissent avec la distance, adaptés à la densité locale ;
- il cherche une carte dont le graphe pondéré ressemble au premier, en minimisant une **entropie croisée** qui pénalise à la fois les voisins séparés et les non-voisins rapprochés : il préserve un peu mieux la structure globale ;
- il est en général **plus rapide** que t-SNE sur les grands jeux de données, et il sait **projeter de nouveaux points** (`transform`) sur une carte déjà apprise, ce que t-SNE ne fait pas.

UMAP n'est pas dans scikit-learn : il s'installe avec `pip install umap-learn` et s'utilise comme un estimateur scikit-learn. Son paramètre `min_dist` règle à quel point les points d'un même groupe peuvent se serrer.

## Régler et évaluer

La **perplexité** de t-SNE et le **nombre de voisins** d'UMAP jouent le même rôle : l'échelle du voisinage. Petits, ils font ressortir de petits groupes locaux, parfois artificiels ; grands, ils lissent la carte et révèlent mieux la structure d'ensemble. Il faut toujours essayer plusieurs valeurs.

Pour comparer des cartes, on mesure si les voisinages sont respectés :

- la **fiabilité** (_trustworthiness_, `sklearn.manifold.trustworthiness`) pénalise les points qui sont voisins dans la carte sans l'être dans les données ; elle vaut 1 si les $k$ plus proches voisins de la carte sont tous de vrais voisins ;
- l'exactitude d'un classifieur aux **5 plus proches voisins** dans la carte, quand on dispose d'étiquettes pour vérifier.

**Exemple.** Sur les 1 797 chiffres (64 pixels, sans standardisation), avec une fiabilité calculée sur 10 voisins et une exactitude de validation croisée à 5 plis :

| Carte en deux dimensions | Fiabilité | 5 plus proches voisins |
| ------------------------ | --------- | ---------------------- |
| ACP (2 composantes)      | 0,830     | 0,603                  |
| t-SNE, perplexité 5      | 0,991     | 0,976                  |
| t-SNE, perplexité 30     | 0,993     | 0,976                  |
| t-SNE, perplexité 100    | 0,990     | 0,964                  |
| UMAP, 5 voisins          | 0,989     | 0,981                  |
| UMAP, 15 voisins         | 0,989     | 0,977                  |
| UMAP, 50 voisins         | 0,985     | 0,975                  |

En deux dimensions, t-SNE et UMAP gardent presque toute l'information de voisinage des 64 pixels : les dix chiffres forment dix îlots nets. L'ACP en est loin. Si l'on apprend UMAP sur 75 % des images, puis qu'on projette les 25 % restantes avec `transform`, leurs 5 plus proches voisins dans la carte prédisent leur chiffre avec 97,8 % d'exactitude.

![Trois cartes en deux dimensions des 1 797 chiffres manuscrits, chaque point coloré selon son chiffre. L'ACP montre des nuages qui se chevauchent largement ; t-SNE et UMAP montrent dix îlots bien séparés, un par chiffre, avec quelques points égarés.](images/tsne-umap.svg 'Sur les chiffres manuscrits, l’ACP mélange les classes ; t-SNE et UMAP, qui préservent les voisinages, les séparent en îlots.')

## Les pièges de lecture

Ces cartes se lisent avec précaution (Wattenberg et al., 2016, en ont fait un guide interactif).

**La taille d'un groupe ne veut rien dire.** t-SNE adapte $\sigma_i$ à la densité locale : il dilate les groupes denses et contracte les groupes diffus. Expérience : trois groupes gaussiens en dimension 10, deux compacts (écart-type 1) et un très dispersé (écart-type 10). Leurs dispersions valent 3,2 ; 31,4 et 3,1 dans les données ; dans la carte t-SNE, 5,6 ; 5,5 et 5,6. Les trois groupes ont la même taille.

**Les distances entre groupes ne veulent pas dire grand-chose.** Dans cette même expérience, le groupe dispersé est à distance 99,5 du premier groupe compact, et le second compact à distance 20,1 seulement. Dans la carte t-SNE, les deux distances valent 44,0 et 44,2 : t-SNE ne voit pas que l'un des groupes est cinq fois plus loin. UMAP préserve un peu mieux l'ordre (15,1 contre 12,8), sans les proportions.

**Une carte n'est pas un clustering.** Des îlots peuvent apparaître dans des données sans groupes, surtout avec une petite perplexité. Pour regrouper, on travaille dans l'espace d'origine ou après une ACP (cours 1 à 3), et l'on se sert de la carte pour **montrer** les groupes, pas pour les prouver.

**Le hasard compte.** Le résultat dépend de l'initialisation : fixez `random_state`, et vérifiez qu'avec d'autres graines les conclusions tiennent. Sur les chiffres, la fiabilité reste à 0,993 avec deux autres graines, même si les îlots changent de place.

**En pratique** : standardisez si les variables ont des unités différentes ; en très grande dimension, réduisez d'abord à 30 à 50 composantes avec une ACP, ce qui accélère le calcul et retire du bruit ; n'utilisez pas les coordonnées t-SNE comme variables d'un modèle supervisé (t-SNE ne sait pas projeter de nouveaux points).

> **À vous (2).** Sur une carte UMAP de clients, le groupe A apparaît deux fois plus grand que le groupe B, et très éloigné du groupe C. Un collègue en conclut que A est plus hétérogène que B, et que A et C n'ont rien en commun. Que lui répondez-vous ?

## En Python

```python
from sklearn.datasets import load_digits
from sklearn.manifold import TSNE, trustworthiness
from sklearn.model_selection import cross_val_score
from sklearn.neighbors import KNeighborsClassifier

chiffres = load_digits()
X, y = chiffres.data, chiffres.target

carte = TSNE(n_components=2, perplexity=30, random_state=0).fit_transform(X)
print(round(trustworthiness(X, carte, n_neighbors=10), 3))                         # 0.993
print(round(cross_val_score(KNeighborsClassifier(), carte, y, cv=5).mean(), 3))   # 0.976

import umap   # pip install umap-learn

carte_umap = umap.UMAP(n_neighbors=15, random_state=0).fit_transform(X)
print(round(trustworthiness(X, carte_umap, n_neighbors=10), 3))                    # 0.989
```

## À retenir

- t-SNE et UMAP cherchent une carte en deux dimensions qui préserve les **voisinages**, pas les distances.
- t-SNE compare des similarités gaussiennes (dont la largeur est fixée par la perplexité) à des similarités de Student dans la carte, en minimisant une divergence KL.
- UMAP part du graphe des plus proches voisins ; il est plus rapide, garde un peu mieux la structure globale et projette de nouveaux points.
- Essayez plusieurs perplexités ou nombres de voisins, et mesurez la fiabilité des voisinages.
- Ni la taille des groupes ni les distances entre groupes ne sont fiables ; une carte illustre des groupes, elle ne les prouve pas.

## Réponses

**Questions de rappel.**

1. Elle mesure à quel point la loi $Q$ s'écarte de la loi $P$ : $D_{\mathrm{KL}}(P \,\|\, Q) = \sum_x P(x) \log \frac{P(x)}{Q(x)}$, positive, nulle seulement si $P = Q$. Elle n'est pas symétrique : en général, $D_{\mathrm{KL}}(P \,\|\, Q) \neq D_{\mathrm{KL}}(Q \,\|\, P)$.
2. Parce qu'elles ne gardent que 28,5 % de la variance, et que l'ACP est linéaire : des chiffres séparés dans d'autres directions, ou le long de surfaces courbes, se superposent dans ce plan.
3. On avance pas à pas dans la direction opposée au gradient, celle où la fonction descend le plus vite localement. Quand la fonction n'est pas convexe, on peut s'arrêter dans un creux local, sans atteindre le minimum global : le résultat dépend du point de départ.

**À vous (1).** Loi de Student : $\dfrac{(1 + 1)^{-1}}{(1 + 9)^{-1}} = \dfrac{0{,}5}{0{,}1} = 5$. Gaussienne : $\dfrac{e^{-1}}{e^{-9}} = e^{8} \approx 2\,981$. Avec une gaussienne, un point à distance 3 est presque invisible ; avec la loi de Student, il garde un cinquième de la similarité d'un point à distance 1. Pour reproduire une similarité modérée, la carte peut donc placer les points plus loin : les groupes s'écartent et le centre de la carte se désencombre.

**À vous (2).** Aucune de ces deux conclusions ne tient. UMAP et t-SNE adaptent l'échelle à la densité locale : la taille apparente d'un groupe ne reflète pas sa dispersion réelle, et un grand groupe sur la carte peut être très homogène dans les données. Les distances entre groupes éloignés ne sont pas préservées non plus. Pour mesurer l'hétérogénéité d'un groupe ou la proximité de deux groupes, il faut revenir aux données d'origine : dispersion des variables, distances entre centres, comparaison des profils.
