# De la SVD à l’ACP

Durée : 80 min

## Pour commencer : trois questions de rappel

1. Pour une matrice symétrique $S$ et un vecteur unitaire $\vec{u}$, que représente $\vec{u}^T S \vec{u}$ (cours 3) ?
2. Que vaut la projection orthogonale d'un vecteur $\vec{x}$ sur la droite dirigée par un vecteur unitaire $\vec{v}$ (semaine 5) ?
3. Comment calcule-t-on une ACP avec la SVD (cours 5) ?

## Objectifs du cours

- Comprendre **pourquoi** l'ACP marche : la première composante est la direction de **variance maximale**.
- Montrer que maximiser la variance revient à **minimiser l'erreur de reconstruction**.
- **Interpréter** une ACP : poids des variables, corrélations avec les composantes, position des individus.
- Connaître les **pièges** : la standardisation, la linéarité, l'interprétation abusive.

## Pourquoi c'est utile en IA

Le cours 5 a donné la recette de l'ACP. Ce cours donne la raison : l'ACP répond à deux questions qui semblent différentes, « dans quelle direction les données s'étalent-elles le plus ? » et « quel sous-espace de petite dimension les représente le mieux ? », et ces deux questions ont la même réponse, les vecteurs propres de la covariance. Cette double lecture revient partout : en compression, en débruitage, en visualisation de plongements de réseaux de neurones, et dans les autoencodeurs (bloc 3), qui généralisent l'ACP au non-linéaire. Savoir lire une ACP, c'est aussi savoir l'expliquer à quelqu'un qui ne fait pas de maths.

## La direction de variance maximale

Soit $X_c$ une matrice de données **centrées** ($n$ individus, $p$ variables) et $S = \dfrac{1}{n - 1}X_c^TX_c$ sa matrice de covariance. Si l'on projette tous les individus sur une direction unitaire $\vec{v}$, on obtient $n$ nombres, les coordonnées $X_c\vec{v}$. Leur variance vaut :

$$\text{Var}(X_c\vec{v}) = \frac{1}{n - 1}\|X_c\vec{v}\|^2 = \vec{v}^T S \vec{v}$$

C'est une forme quadratique (cours 3). On cherche la direction qui la rend **maximale** :

$$\max_{\|\vec{v}\| = 1} \vec{v}^T S \vec{v}$$

Écrivons $\vec{v}$ dans la base orthonormée des vecteurs propres de $S$ : $\vec{v} = \sum_i c_i\vec{e}_i$, avec $\sum_i c_i^2 = 1$. Alors $\vec{v}^T S \vec{v} = \sum_i \lambda_i c_i^2$ : une moyenne des valeurs propres, pondérée par des poids positifs de somme 1. Elle ne peut pas dépasser la plus grande valeur propre $\lambda_1$, et elle l'atteint pour $\vec{v} = \vec{e}_1$.

**La première composante principale est le vecteur propre de la covariance associé à la plus grande valeur propre, et la variance dans cette direction vaut $\lambda_1$.** La deuxième composante maximise la variance parmi les directions orthogonales à la première : c'est $\vec{e}_2$, et ainsi de suite.

Le lien avec la SVD du cours 5 : si $X_c = U\Sigma V^T$, alors $S = \dfrac{1}{n - 1}V\Sigma^2V^T$. Les vecteurs propres de $S$ sont les colonnes de $V$, et ses valeurs propres sont $\lambda_i = \dfrac{\sigma_i^2}{n - 1}$. On calcule l'ACP par la SVD parce que c'est plus précis numériquement que de former $S$, mais les deux voies donnent les mêmes composantes.

**Exemple.** Les 178 vins du jeu de données `load_wine` sont décrits par 13 mesures chimiques, que l'on standardise. La plus grande valeur propre de la covariance vaut 4,732. Pour comparer, on tire 1 000 directions unitaires au hasard : la variance des projections vaut en moyenne 1,01, et au mieux 3,23. Aucune ne s'approche de 4,732, atteinte exactement par la première composante.

> **À vous (1).** Les valeurs propres d'une covariance $2 \times 2$ valent 9 et 1. Quelle est la variance des projections sur la direction $\vec{v} = \tfrac{1}{\sqrt{2}}(\vec{e}_1 + \vec{e}_2)$ ?

## Maximiser la variance, c'est minimiser l'erreur

Autre question : quel sous-espace de dimension $k$ représente le mieux les données, au sens où la projection orthogonale de chaque individu sur ce sous-espace est la plus proche possible de l'individu lui-même ?

Pour un individu $\vec{x}$ et une base orthonormée $\vec{v}_1, \dots, \vec{v}_k$ du sous-espace, la projection vaut $\sum_{i \leq k}(\vec{x} \cdot \vec{v}_i)\vec{v}_i$, et le théorème de Pythagore donne :

$$\|\vec{x}\|^2 = \underbrace{\sum_{i \leq k}(\vec{x} \cdot \vec{v}_i)^2}_{\text{partie conservée}} + \underbrace{\|\vec{x} - \text{projection}\|^2}_{\text{erreur}}$$

En sommant sur tous les individus (centrés), le membre de gauche est fixe : c'est la variance totale, à un facteur $n - 1$ près. **Rendre la partie conservée maximale revient à rendre l'erreur minimale.** Et la partie conservée vaut $(n - 1)\sum_{i \leq k}\vec{v}_i^T S \vec{v}_i$, maximale pour les $k$ premiers vecteurs propres.

L'erreur de reconstruction moyenne de l'ACP à $k$ composantes est donc exactement la somme des valeurs propres **jetées** :

$$\frac{1}{n - 1}\sum_{\text{individus}}\|\vec{x} - \hat{\vec{x}}\|^2 = \lambda_{k+1} + \dots + \lambda_p$$

C'est la version statistique du théorème d'Eckart-Young du cours 5. Sur les vins, la variance totale vaut 13 (13 variables standardisées). Avec 2 composantes, l'erreur vaut 5,83, soit exactement $\lambda_3 + \dots + \lambda_{13}$ ; avec 5 composantes, 2,59.

## Lire une ACP

Sur les vins standardisés, les deux premières composantes expliquent 36,2 % et 19,2 % de la variance, soit 55,4 % à elles deux. Il faut 5 composantes pour dépasser 80 %, et 8 pour dépasser 90 %.

**Les poids des variables** (les coordonnées de $\vec{v}_1$, aussi appelées _loadings_) disent ce que mesure chaque composante :

- la première composante pèse surtout sur les flavonoïdes (0,42), les phénols totaux (0,40), le rapport OD280/OD315 (0,38) et les proanthocyanidines (0,31), et à l'opposé sur les phénols non flavonoïdes ($-0{,}30$) : c'est un axe « richesse en composés phénoliques » ;
- la deuxième pèse sur l'intensité de la couleur (0,53), l'alcool (0,48) et la proline (0,37) : un axe « vin corsé et coloré ».

**La corrélation d'une variable avec une composante**, pour des données standardisées, vaut son poids multiplié par $\sqrt{\lambda}$ : les flavonoïdes sont corrélés à 0,92 avec la première composante. On représente ces corrélations sur le **cercle des corrélations** : une flèche par variable, de longueur au plus 1.

**Les individus** se placent par leurs coordonnées $X_c\vec{v}_1$ et $X_c\vec{v}_2$. Les trois cépages se séparent nettement, sans que l'ACP ait jamais vu leurs étiquettes : en moyenne, le cépage 0 est en $(2{,}28 ;\ 0{,}97)$, le cépage 1 en $(-0{,}04 ;\ -1{,}64)$ et le cépage 2 en $(-2{,}75 ;\ 1{,}24)$.

![À gauche, les 178 vins projetés sur les deux premières composantes principales, colorés selon leur cépage : trois nuages bien séparés. À droite, le cercle des corrélations : une flèche par variable chimique ; les flavonoïdes, les phénols totaux et le rapport OD280 pointent vers la droite, l'intensité de la couleur et l'alcool vers le haut.](images/acp-vins.svg 'À gauche, la carte des individus ; à droite, celle des variables : on les lit ensemble, une direction sur la carte des vins correspond aux variables qui pointent dans cette direction.')

> **À vous (2).** Un vin a une coordonnée très négative sur la première composante. Que peut-on en déduire de sa composition ?

## Les pièges

- **Oublier de standardiser.** Sans standardisation, la proline (de l'ordre de 1 000) écrase les autres variables (de l'ordre de 1 à 10) : la première composante explique 99,8 % de la variance, et elle n'est rien d'autre que la proline (poids 0,9998). L'ACP mesure alors les unités, pas la structure.
- **Croire qu'elle trouve tout.** L'ACP ne cherche que des directions linéaires. Des données en spirale ou en anneaux ne se résument pas par des droites : on utilisera t-SNE, UMAP ou les autoencodeurs.
- **Lire trop vite.** Une composante est une combinaison de toutes les variables ; son nom (« richesse phénolique ») est une interprétation, à justifier par les poids et les corrélations. Et deux points proches sur le plan des deux premières composantes peuvent être éloignés dans les composantes suivantes si celles-ci portent encore beaucoup de variance.
- **Confondre variance et utilité.** Les directions de forte variance ne sont pas forcément celles qui séparent les classes : l'ACP ignore les étiquettes. Ici elle sépare bien les cépages, mais ce n'est pas garanti.

## En Python

```python
import numpy as np
from sklearn.datasets import load_wine
from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler

donnees = load_wine()
Z = StandardScaler().fit_transform(donnees.data)          # standardiser
n = len(Z)

# Les deux voies donnent les mêmes valeurs propres
valeurs = np.linalg.eigvalsh(np.cov(Z, rowvar=False))[::-1]
U, s, Vt = np.linalg.svd(Z, full_matrices=False)
print(valeurs[:3].round(3), (s[:3] ** 2 / (n - 1)).round(3))   # [4.732 2.511 1.454] deux fois

# Erreur de reconstruction à 2 composantes = valeurs propres jetées
Z2 = Z @ Vt[:2].T @ Vt[:2]
print(round(((Z - Z2) ** 2).sum() / (n - 1), 2), round(valeurs[2:].sum(), 2))   # 5.83 5.83

acp = PCA(n_components=2).fit(Z)
print(acp.explained_variance_ratio_.round(3))             # [0.362 0.192]
coordonnees = acp.transform(Z)                            # carte des individus
correlations = acp.components_.T * np.sqrt(acp.explained_variance_)   # cercle des corrélations
```

## À retenir

- La variance des projections sur une direction unitaire $\vec{v}$ vaut $\vec{v}^T S\vec{v}$ ; elle est maximale pour le premier vecteur propre de la covariance, et vaut alors $\lambda_1$.
- Maximiser la variance conservée et minimiser l'erreur de reconstruction sont un seul et même problème ; l'erreur à $k$ composantes est la somme des valeurs propres jetées.
- La SVD de $X_c$ donne les mêmes composantes que la covariance, avec $\lambda_i = \sigma_i^2 / (n - 1)$.
- On lit une ACP par les poids des variables, le cercle des corrélations et la carte des individus.
- Standardisez des variables d'unités différentes ; l'ACP est linéaire et ignore les étiquettes.

## Réponses

**Questions de rappel.**

1. Pour des données de covariance $S$, c'est la variance des projections sur la direction $\vec{u}$. Pour toute matrice symétrique, c'est la forme quadratique évaluée en $\vec{u}$, comprise entre la plus petite et la plus grande valeur propre.
2. $(\vec{x} \cdot \vec{v})\,\vec{v}$.
3. On centre (et l'on standardise), on calcule la SVD $X_c = U\Sigma V^T$ ; les composantes sont les lignes de $V^T$, et l'on projette les données dessus.

**À vous (1).** $\vec{v}$ a des coordonnées $c_1 = c_2 = \tfrac{1}{\sqrt{2}}$, donc $c_1^2 = c_2^2 = \tfrac{1}{2}$ et la variance vaut $\tfrac{1}{2} \times 9 + \tfrac{1}{2} \times 1 = 5$, entre 1 et 9.

**À vous (2).** Il est du côté opposé aux flavonoïdes, aux phénols totaux et au rapport OD280 : il en contient peu, et contient relativement plus de phénols non flavonoïdes. Sur les vins de ce jeu, c'est surtout le cas du cépage 2.
