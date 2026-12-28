# K-means, clustering hiérarchique et DBSCAN

Durée : 80 min

## Pour commencer : trois questions de rappel

1. Pourquoi faut-il standardiser les variables avant une méthode fondée sur les distances, comme les $k$ plus proches voisins (semaine 18) ?
2. Que mesure l'inertie (la variance totale) d'un nuage de points autour de son centre (semaine 6) ?
3. Dans les données des vins (semaine 6), combien y a-t-il de cépages, et combien de variables ?

## Objectifs du cours

- Comprendre ce que cherche un **clustering** : des groupes d'exemples proches, sans étiquettes.
- Connaître l'algorithme des **K-means**, ce qu'il minimise et ses limites.
- Construire un **clustering hiérarchique** et lire un dendrogramme.
- Utiliser **DBSCAN**, qui trouve des groupes de forme quelconque et repère les points isolés.
- Choisir le nombre de groupes et évaluer un clustering (silhouette, indice de Rand ajusté).

## Pourquoi c'est utile en IA

La plupart des données ne sont pas étiquetées : étiqueter coûte cher. Le clustering sert à explorer un jeu de données avant toute modélisation, à segmenter des clients, à regrouper des documents ou des images semblables, à résumer un grand jeu de données par quelques prototypes, ou à repérer des cas atypiques. Les K-means servent aussi de brique dans d'autres méthodes : initialisation des mélanges gaussiens (cours 2), quantification des vecteurs dans les moteurs de recherche par similarité, ou construction de « vocabulaires visuels » en vision.

## Le problème

On dispose de $n$ exemples $\vec{x}_1, \dots, \vec{x}_n$ de $\mathbb{R}^d$, sans étiquette. On cherche une **partition** en groupes (_clusters_) tels que les exemples d'un même groupe se ressemblent et que ceux de groupes différents se ressemblent peu. « Se ressembler » dépend d'une distance, le plus souvent euclidienne : comme pour les $k$ plus proches voisins, il faut donc **standardiser** les variables. Sur les vins, les K-means retrouvent les cépages avec un indice de Rand ajusté de 0,897 sur les données standardisées, contre 0,371 sur les données brutes, où la proline (des valeurs de l'ordre de 1 000) écrase les autres variables.

Il n'y a pas de « bonne réponse » unique : un même jeu de données peut se regrouper de plusieurs façons, selon l'échelle à laquelle on le regarde. C'est la principale différence avec l'apprentissage supervisé.

## Les K-means

On fixe le nombre de groupes $K$. Chaque groupe $C_k$ est résumé par son **centre** $\vec{\mu}_k$, la moyenne de ses points. Les K-means cherchent la partition qui minimise l'**inertie intra-groupe** :

$$J = \sum_{k=1}^{K} \sum_{i \in C_k} \lVert \vec{x}_i - \vec{\mu}_k \rVert^2$$

Trouver le minimum exact est un problème difficile. L'algorithme de **Lloyd** alterne deux étapes simples :

1. **Affectation** : chaque point rejoint le centre le plus proche.
2. **Mise à jour** : chaque centre devient la moyenne des points de son groupe.

On répète jusqu'à ce que les affectations ne changent plus. Chaque étape fait baisser $J$ (ou le laisse inchangé) : l'affectation, parce que chaque point choisit le centre qui minimise sa distance ; la mise à jour, parce que la moyenne est le point qui minimise la somme des carrés des distances. Comme il n'y a qu'un nombre fini de partitions, l'algorithme s'arrête.

> **À vous (1).** Sur la droite, les points sont 1, 2, 3, 8, 9 et 10. On lance les K-means avec $K = 2$ et les centres initiaux 1 et 3. Déroulez l'algorithme jusqu'à convergence. Que vaut l'inertie finale ?

L'algorithme converge, mais vers un **minimum local** qui dépend des centres de départ. On le relance donc plusieurs fois (`n_init=10`) et on garde le résultat d'inertie la plus faible ; l'initialisation **k-means++**, qui choisit des centres de départ éloignés les uns des autres, rend ces relances plus efficaces. Chaque itération coûte de l'ordre de $nKd$ opérations : les K-means passent à l'échelle de millions de points.

**Les hypothèses cachées.** Les K-means affectent chaque point au centre le plus proche : les frontières entre groupes sont des droites (des hyperplans), à mi-chemin entre deux centres. L'algorithme préfère donc des groupes **ronds**, de tailles comparables. Sur deux croissants imbriqués (les « deux lunes » de scikit-learn), il coupe les données en deux moitiés droites et obtient un indice de Rand ajusté de 0,23 seulement.

## Choisir K

Augmenter $K$ fait toujours baisser l'inertie (avec $K = n$, elle est nulle) : on ne peut pas choisir $K$ en minimisant $J$. Deux outils courants :

- la **méthode du coude** : on trace $J$ en fonction de $K$, et on cherche le point où la baisse ralentit nettement ;
- le **coefficient de silhouette**. Pour un point $i$, notons $a(i)$ sa distance moyenne aux autres points de son groupe et $b(i)$ sa distance moyenne aux points du groupe voisin le plus proche. Sa silhouette vaut :

$$s(i) = \frac{b(i) - a(i)}{\max\big(a(i), b(i)\big)} \in [-1, 1]$$

Proche de 1, le point est bien au centre de son groupe ; proche de 0, il est entre deux groupes ; négative, il serait mieux dans le groupe voisin. On choisit le $K$ qui maximise la silhouette moyenne.

**Exemple.** Sur les vins standardisés :

| $K$                   | 2     | 3         | 4     | 5     | 6     |
| --------------------- | ----- | --------- | ----- | ----- | ----- |
| Inertie $J$           | 1 659 | 1 278     | 1 181 | 1 110 | 1 044 |
| Silhouette moyenne    | 0,268 | **0,285** | 0,246 | 0,203 | 0,196 |
| Rand ajusté (cépages) | 0,389 | **0,897** | 0,707 | 0,599 | 0,545 |

La baisse d'inertie ralentit après $K = 3$, et la silhouette y est maximale : les deux critères retrouvent les trois cépages, sans les avoir vus. Avec $K = 3$, seuls 6 vins sur 178 sont mal regroupés.

## Évaluer un clustering

Sans étiquettes, on ne dispose que de critères **internes**, comme l'inertie ou la silhouette : ils mesurent si les groupes sont compacts et bien séparés, pas s'ils sont utiles. Quand on connaît une partition de référence (ici les cépages, pour vérifier une méthode), on utilise un critère **externe**. L'**indice de Rand ajusté** (ARI, `adjusted_rand_score`) compte les paires d'exemples sur lesquelles les deux partitions sont d'accord (ensemble dans les deux, ou séparés dans les deux), corrigé pour que le hasard donne 0 ; il vaut 1 pour deux partitions identiques. Il ne dépend pas des numéros des groupes : le groupe 2 de l'algorithme peut correspondre au cépage 0.

## Le clustering hiérarchique

Le **clustering hiérarchique ascendant** (CAH) ne fixe pas $K$ à l'avance. Il part de $n$ groupes d'un seul point, puis **fusionne** à chaque étape les deux groupes les plus proches, jusqu'à n'en avoir plus qu'un. L'historique des fusions forme un arbre, le **dendrogramme** : la hauteur de chaque fusion indique la distance entre les groupes fusionnés. Couper l'arbre à une hauteur donnée fournit une partition ; une grande hauteur entre deux fusions successives suggère un bon nombre de groupes.

Tout dépend de la façon de mesurer la distance entre deux groupes, le **critère d'agrégation** (_linkage_) :

- **simple** (_single_) : la distance entre leurs deux points les plus proches. Il suit des formes allongées, mais crée des « chaînes » ;
- **complet** (_complete_) : la distance entre leurs deux points les plus éloignés ;
- **moyen** (_average_) : la moyenne des distances entre leurs points ;
- **Ward** : la hausse d'inertie intra-groupe causée par la fusion. C'est le choix par défaut, proche de l'esprit des K-means.

Sur les vins, Ward obtient un ARI de 0,790 et le critère complet 0,577. Les critères simple et moyen échouent : ils forment un groupe de 174 vins et deux groupes minuscules, faits de quelques vins atypiques. Sur les deux lunes, c'est l'inverse : le critère simple les sépare parfaitement (ARI de 1), alors que Ward (0,297) se comporte comme les K-means. Aucun critère n'est le meilleur partout.

Le CAH calcule et met à jour les distances entre toutes les paires : il demande de l'ordre de $n^2$ en mémoire et davantage en temps. Il convient jusqu'à quelques dizaines de milliers de points.

## DBSCAN : des groupes définis par la densité

**DBSCAN** (Ester et al., 1996) voit un groupe comme une région **dense**, séparée des autres par des régions peu denses. Il a deux paramètres : un rayon $\varepsilon$ et un nombre minimal de voisins `min_samples`.

- Un point est **central** s'il a au moins `min_samples` points (lui compris) à moins de $\varepsilon$.
- Deux points centraux à moins de $\varepsilon$ l'un de l'autre sont dans le même groupe ; un groupe s'étend ainsi de proche en proche.
- Un point non central, mais à moins de $\varepsilon$ d'un point central, est un point **de bord** : il rejoint ce groupe.
- Les autres points sont du **bruit** (étiquette $-1$).

DBSCAN trouve lui-même le nombre de groupes, accepte des formes quelconques et isole les points aberrants. Sur les deux lunes (300 points), avec `min_samples=5` :

| $\varepsilon$   | 0,1  | 0,2      | 0,3 |
| --------------- | ---- | -------- | --- |
| Groupes trouvés | 11   | **2**    | 1   |
| Points de bruit | 15   | 0        | 0   |
| Rand ajusté     | 0,34 | **1,00** | 0   |

Trop petit, $\varepsilon$ morcelle les données ; trop grand, il fusionne tout. Pour le choisir, on trace les distances de chaque point à son $k$-ième voisin ($k$ = `min_samples`), triées : le « coude » de cette courbe donne une valeur raisonnable. Ici, 95 % des points ont leur cinquième voisin à moins de 0,12, et 99 % à moins de 0,17 : $\varepsilon = 0{,}2$ englobe presque tous les points des croissants. Si l'on ajoute 15 points tirés au hasard dans le plan, DBSCAN en classe 10 comme bruit et retrouve toujours les deux croissants.

Sa limite : un seul $\varepsilon$ pour tout le jeu de données. Des groupes de densités très différentes le mettent en difficulté ; la variante **HDBSCAN** (`sklearn.cluster.HDBSCAN`) lève en partie cette contrainte. Et, comme toute méthode fondée sur des distances, DBSCAN souffre en grande dimension, où les distances se ressemblent toutes : on réduit souvent la dimension d'abord (cours 3).

![Quatre graphiques. Les trois premiers montrent deux croissants imbriqués, colorés selon le groupe trouvé : les K-means coupent les données par une droite, le clustering hiérarchique de Ward aussi, DBSCAN sépare correctement les deux croissants. Le quatrième trace, pour les vins, l'inertie et la silhouette en fonction du nombre de groupes, avec un maximum de silhouette pour trois groupes.](images/clustering-lunes.svg 'Les K-means et Ward cherchent des groupes ronds ; DBSCAN suit la densité. Sur les vins, la silhouette désigne trois groupes.')

## Quelle méthode choisir ?

- **K-means** : rapide, simple, pour des groupes à peu près ronds et de tailles comparables ; il faut fixer $K$.
- **Hiérarchique (Ward)** : pour explorer plusieurs niveaux de regroupement grâce au dendrogramme, sur des jeux de taille modérée.
- **DBSCAN** : pour des formes quelconques et des données bruitées, quand le nombre de groupes est inconnu ; il faut régler $\varepsilon$.

Dans tous les cas, standardisez, essayez plusieurs méthodes et plusieurs réglages, et **regardez** les groupes obtenus : leurs centres, leurs effectifs, quelques exemples de chacun. Un clustering n'est utile que s'il a un sens pour le problème.

> **À vous (2).** Un jeu de données contient deux groupes de clients, l'un très compact (400 clients), l'autre très dispersé (30 clients), plus quelques valeurs aberrantes. Quelle méthode essayer en premier, et pourquoi les K-means risquent-ils de mal faire ?

## En Python

```python
from sklearn.cluster import DBSCAN, AgglomerativeClustering, KMeans
from sklearn.datasets import load_wine, make_moons
from sklearn.metrics import adjusted_rand_score, silhouette_score
from sklearn.preprocessing import StandardScaler

vins = load_wine()
Z = StandardScaler().fit_transform(vins.data)

for K in range(2, 7):
    km = KMeans(n_clusters=K, n_init=10, random_state=0).fit(Z)
    print(K, round(km.inertia_), round(silhouette_score(Z, km.labels_), 3))   # K = 3 : 1278, 0.285

km = KMeans(n_clusters=3, n_init=10, random_state=0).fit(Z)
print(round(adjusted_rand_score(vins.target, km.labels_), 3))                  # 0.897
cah = AgglomerativeClustering(n_clusters=3, linkage="ward").fit(Z)
print(round(adjusted_rand_score(vins.target, cah.labels_), 3))                 # 0.79

X, y = make_moons(300, noise=0.06, random_state=0)
groupes = DBSCAN(eps=0.2, min_samples=5).fit_predict(X)
print(set(groupes), round(adjusted_rand_score(y, groupes), 3))                 # {0, 1} 1.0
```

## À retenir

- Le clustering cherche des groupes d'exemples proches, sans étiquettes ; il faut standardiser les variables.
- Les K-means alternent affectation au centre le plus proche et recalcul des centres : ils minimisent l'inertie intra-groupe, vers un minimum local, et préfèrent les groupes ronds.
- On choisit $K$ avec la courbe d'inertie (le coude) et la silhouette ; l'indice de Rand ajusté compare à une partition de référence.
- Le clustering hiérarchique fusionne pas à pas et se lit sur un dendrogramme ; le critère d'agrégation change tout.
- DBSCAN définit les groupes par la densité, trouve leur nombre, accepte toutes les formes et isole le bruit.

## Réponses

**Questions de rappel.**

1. Parce que la distance additionne les écarts sur toutes les variables : une variable mesurée avec de grands nombres dominerait les autres, quelle que soit son importance réelle.
2. La somme (ou la moyenne) des carrés des distances des points à leur centre : c'est la dispersion totale du nuage.
3. Trois cépages, et treize variables chimiques pour 178 vins.

**À vous (1).** Affectation : 1 va au centre 1 ; 2 est à égale distance (on le met au centre 1) ; 3, 8, 9 et 10 vont au centre 3. Mise à jour : $\mu_1 = 1{,}5$ et $\mu_2 = \tfrac{3 + 8 + 9 + 10}{4} = 7{,}5$. Nouvelle affectation : 1, 2 et 3 vont à 1,5 (3 est à 1,5 de 1,5 et à 4,5 de 7,5) ; 8, 9, 10 vont à 7,5. Mise à jour : $\mu_1 = 2$, $\mu_2 = 9$. Les affectations ne changent plus. Inertie : $(1 + 0 + 1) + (1 + 0 + 1) = 4$.

**À vous (2).** DBSCAN (ou un mélange gaussien, cours 2). Les K-means placent leurs frontières à mi-chemin entre les centres : le groupe dispersé « déborde » au-delà de cette frontière, et une partie de ses clients est rattachée au groupe compact. Les valeurs aberrantes déplacent aussi les centres, puisque ce sont des moyennes. DBSCAN accepte des formes quelconques et classe les valeurs aberrantes comme du bruit ; mais avec des densités aussi différentes, un seul $\varepsilon$ peut être difficile à trouver, et HDBSCAN serait une bonne alternative.
