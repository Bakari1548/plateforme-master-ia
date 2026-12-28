# L’astuce du noyau

Durée : 85 min

## Pour commencer : trois questions de rappel

1. Que vaut le produit scalaire de $(1, 2)$ et $(3, 1)$ (semaine 5) ?
2. Comment une régression polynomiale ajuste-t-elle une courbe avec un modèle linéaire (semaine 16) ?
3. Dans une SVM, de quels points d'entraînement la frontière dépend-elle (cours 3) ?

## Objectifs du cours

- Comprendre comment un **plongement** dans un espace plus grand rend des classes séparables par un hyperplan.
- Comprendre l'**astuce du noyau** : calculer des produits scalaires dans cet espace sans jamais le construire.
- Connaître les noyaux **polynomial** et **gaussien** (RBF), et le rôle de leurs hyperparamètres.
- Régler une SVM à noyau, et savoir quand elle vaut la peine.

## Pourquoi c'est utile en IA

Beaucoup de frontières réelles ne sont pas des droites. On a vu une première solution en semaine 16 : ajouter des variables transformées (carrés, produits). Mais leur nombre explose avec le degré et le nombre de variables. L'astuce du noyau contourne ce problème avec élégance : elle permet à la SVM de travailler dans un espace de très grande dimension, voire de dimension infinie, pour le coût d'un simple calcul entre paires de points. Cette idée de « mesurer la ressemblance entre deux exemples » plutôt que de manipuler leurs coordonnées a irrigué tout le domaine, des processus gaussiens jusqu'à l'analyse du mécanisme d'attention des Transformers (bloc 3).

## Changer d'espace

Considérons des points sur une droite : la classe est 1 si $|x| > 1{,}5$, et 0 sinon. Aucun seuil unique ne sépare les classes : il faudrait deux seuils. Mais si l'on associe à chaque point le couple $(x, x^2)$, les points de classe 1 sont tous **au-dessus** de la droite horizontale $x^2 = 2{,}25$ : dans ce plan, une droite les sépare.

C'est l'idée générale. On choisit une transformation $\varphi$ qui envoie chaque exemple dans un espace plus grand, puis on cherche une frontière **linéaire** dans cet espace. Ramenée dans l'espace de départ, cette frontière est courbe.

**Exemple.** Deux cercles concentriques de points (300 points, `make_circles`) : la classe intérieure est entourée par la classe extérieure. Une SVM linéaire obtient 47,8 % sur le test, moins bien que le hasard. En ajoutant une seule variable, $x_1^2 + x_2^2$ (le carré de la distance au centre), la même SVM linéaire obtient **100 %** : dans l'espace $(x_1, x_2, x_1^2 + x_2^2)$, un plan horizontal sépare les deux cercles.

![À gauche, deux cercles concentriques de points dans le plan, impossibles à séparer par une droite. À droite, les mêmes points en trois dimensions, avec la hauteur égale au carré de la distance au centre : les points du cercle intérieur sont en bas, ceux du cercle extérieur en haut, et un plan horizontal les sépare.](images/plongement-cercles.svg 'En ajoutant la dimension « distance au centre au carré », les deux cercles deviennent séparables par un plan.')

## L'astuce

Le problème : pour des variables polynomiales de degré 3 avec 30 variables de départ, $\varphi(\vec{x})$ a près de 5 500 coordonnées ; pour des degrés plus élevés, des millions. Les calculer serait trop coûteux.

L'observation clé : la résolution de la SVM (par les multiplicateurs de Lagrange, cours 3) n'utilise les données **qu'à travers des produits scalaires** $\vec{x}_i \cdot \vec{x}_j$. Et la prédiction s'écrit :

$$f(\vec{x}) = \sum_{i \in \text{vecteurs de support}} \alpha_i \, y_i \, \big(\vec{x}_i \cdot \vec{x}\big) + b$$

Dans l'espace transformé, il suffit donc de savoir calculer $\varphi(\vec{x}) \cdot \varphi(\vec{z})$. Une fonction $K(\vec{x}, \vec{z})$ qui donne directement ce produit scalaire, sans construire $\varphi$, s'appelle un **noyau**. Remplacer chaque produit scalaire par $K$, c'est l'**astuce du noyau** :

$$f(\vec{x}) = \sum_{i \in \text{vecteurs de support}} \alpha_i \, y_i \, K(\vec{x}_i, \vec{x}) + b$$

**Exemple.** En dimension 2, prenons $K(\vec{x}, \vec{z}) = (\vec{x} \cdot \vec{z} + 1)^2$. En développant, on vérifie que c'est le produit scalaire des vecteurs à six coordonnées :

$$\varphi(\vec{x}) = \big(1,\ \sqrt{2}\,x_1,\ \sqrt{2}\,x_2,\ x_1^2,\ x_2^2,\ \sqrt{2}\,x_1 x_2\big)$$

Pour $\vec{x} = (1, 2)$ et $\vec{z} = (3, 1)$ : $\vec{x} \cdot \vec{z} = 5$, donc $K = (5 + 1)^2 = 36$. Avec les vecteurs : $\varphi(\vec{x}) \cdot \varphi(\vec{z}) = 1 + 6 + 4 + 9 + 4 + 12 = 36$. Le noyau a fait le calcul en dimension 2, pour un résultat en dimension 6.

> **À vous (1).** Vérifiez le calcul $\varphi(\vec{x}) \cdot \varphi(\vec{z}) = 36$ terme à terme.

## Les noyaux courants

- **Linéaire** : $K(\vec{x}, \vec{z}) = \vec{x} \cdot \vec{z}$. C'est la SVM du cours 3.
- **Polynomial** : $K(\vec{x}, \vec{z}) = (\gamma\,\vec{x} \cdot \vec{z} + r)^d$. Il correspond à toutes les variables polynomiales jusqu'au degré $d$. Sur les cercles, le degré 2 donne 100 % avec 24 vecteurs de support.
- **Gaussien**, ou **RBF** (_radial basis function_), le noyau par défaut de `SVC` :

$$K(\vec{x}, \vec{z}) = \exp\big(-\gamma\,\|\vec{x} - \vec{z}\|^2\big)$$

Il vaut 1 quand les deux points sont confondus et tend vers 0 quand ils s'éloignent : c'est une **mesure de ressemblance**. Pour $\vec{x} = (1, 2)$, $\vec{z} = (3, 1)$ et $\gamma = 0{,}5$ : $\|\vec{x} - \vec{z}\|^2 = 5$, donc $K = e^{-2{,}5} \approx 0{,}082$. L'espace correspondant est de dimension **infinie**, et pourtant le calcul ne coûte qu'une exponentielle. La prédiction devient une somme de « bosses » gaussiennes centrées sur les vecteurs de support : le modèle ressemble à des k plus proches voisins pondérés et appris.

## Régler gamma et C

Avec le noyau RBF, deux hyperparamètres interagissent :

- **$\gamma$** règle la largeur des bosses. Petit $\gamma$ : chaque vecteur de support influence une large zone, la frontière est lisse (biais). Grand $\gamma$ : l'influence est très locale, la frontière se tord autour de chaque point (variance).
- **$C$** règle, comme au cours 3, la tolérance aux erreurs d'entraînement.

**Exemple.** Deux demi-lunes entrelacées et bruitées (400 points, `make_moons`), avec $C = 1$ :

| $\gamma$                      | 0,1   | 1     | 10    | 100   |
| ----------------------------- | ----- | ----- | ----- | ----- |
| Exactitude d'entraînement     | 0,854 | 0,914 | 0,921 | 0,968 |
| Exactitude de test            | 0,883 | 0,900 | 0,892 | 0,858 |
| Vecteurs de support (sur 280) | 125   | 91    | 140   | 259   |

Avec $\gamma = 100$, presque tous les points sont des vecteurs de support : le modèle a appris par cœur. Une recherche sur grille (`GridSearchCV`) sur $C$ et $\gamma$ choisit $C = 1$ et $\gamma = 1$ (0,911 en validation croisée, 0,900 sur le test).

![Trois graphiques des deux demi-lunes (un point d'entraînement sur trois est dessiné), avec les zones de décision d'une SVM à noyau gaussien pour gamma égal à 0,1, 1 et 100. La frontière est presque droite pour le plus petit gamma, suit bien les deux lunes pour gamma égal à 1, et forme des îlots autour de points isolés pour gamma égal à 100.](images/svm-rbf-gamma.svg 'Un petit gamma donne une frontière lisse, un grand gamma une frontière qui encercle chaque point : on règle gamma et C par validation croisée.')

> **À vous (2).** Pourquoi un très grand $\gamma$ conduit-il au surapprentissage ? Pensez à ce que vaut $K(\vec{x}, \vec{z})$ dès que les deux points ne sont pas confondus.

## Quand utiliser un noyau ?

- **Pas toujours** : sur les tumeurs du sein, la meilleure SVM à noyau RBF ($C = 10$, $\gamma = 0{,}01$, 0,984 en validation croisée) obtient 96,5 % sur le test, contre 98,6 % pour la SVM linéaire. Quand une frontière linéaire suffit, le noyau n'apporte que de la variance. On commence donc par un modèle linéaire.
- **Le coût** : il faut calculer le noyau entre de nombreuses paires de points. Le temps d'entraînement croît plus vite que le nombre d'exemples (sur des demi-lunes, doubler le nombre de points multiplie le temps par environ 3,5). Au-delà de quelques dizaines de milliers d'exemples, on préfère les modèles linéaires, les forêts et le boosting (semaine 19), ou les réseaux de neurones.
- **Standardiser** les variables d'unités différentes : le noyau RBF repose sur une distance. Sans standardisation, la SVM RBF tombe à 93 % sur les tumeurs.

Les SVM à noyau restent excellentes pour des jeux de taille moyenne, avec des frontières complexes et des variables continues bien standardisées.

## En Python

```python
import numpy as np
from sklearn.datasets import make_circles, make_moons
from sklearn.model_selection import GridSearchCV, train_test_split
from sklearn.svm import SVC

X, y = make_circles(n_samples=300, noise=0.08, factor=0.5, random_state=0)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)
for noyau in [SVC(kernel="linear"), SVC(kernel="poly", degree=2, coef0=1), SVC(kernel="rbf")]:
    print(noyau.kernel, round(noyau.fit(X_tr, y_tr).score(X_te, y_te), 3))   # linear 0.478, poly 1.0, rbf 1.0

X, y = make_moons(n_samples=400, noise=0.3, random_state=0)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)
grille = {"C": [0.1, 1, 10, 100], "gamma": [0.1, 0.3, 1, 3, 10]}
recherche = GridSearchCV(SVC(kernel="rbf"), grille, cv=5).fit(X_tr, y_tr)
print(recherche.best_params_, round(recherche.score(X_te, y_te), 3))         # {'C': 1, 'gamma': 1} 0.9
```

Les variables de ces deux exemples sont déjà à la même échelle ; sur des données réelles, on place un `StandardScaler` dans le pipeline.

## À retenir

- Un plongement $\varphi$ dans un espace plus grand peut rendre linéairement séparables des classes qui ne le sont pas.
- La SVM n'utilise les données qu'à travers des produits scalaires : un noyau $K(\vec{x}, \vec{z}) = \varphi(\vec{x}) \cdot \varphi(\vec{z})$ les calcule sans construire $\varphi$.
- Noyaux courants : linéaire, polynomial, gaussien (RBF), une mesure de ressemblance de dimension infinie.
- Avec le RBF, $\gamma$ règle la largeur d'influence et $C$ la tolérance : on les choisit ensemble par validation croisée.
- Un noyau n'est utile que si la frontière est vraiment non linéaire ; il coûte cher sur de gros jeux de données.

## Réponses

**Questions de rappel.**

1. $1 \times 3 + 2 \times 1 = 5$.
2. Elle ajoute des colonnes transformées ($x^2$, $x^3$…) et ajuste une régression linéaire sur ces nouvelles variables : le modèle reste linéaire en ses paramètres.
3. Des seuls vecteurs de support, les points situés sur le bord de la bande, dans la bande ou du mauvais côté.

**À vous (1).** $\varphi(\vec{x}) = (1, \sqrt{2}, 2\sqrt{2}, 1, 4, 2\sqrt{2})$ et $\varphi(\vec{z}) = (1, 3\sqrt{2}, \sqrt{2}, 9, 1, 3\sqrt{2})$. Produits terme à terme : $1$, $\sqrt{2} \times 3\sqrt{2} = 6$, $2\sqrt{2} \times \sqrt{2} = 4$, $1 \times 9 = 9$, $4 \times 1 = 4$, $2\sqrt{2} \times 3\sqrt{2} = 12$. Somme : 36.

**À vous (2).** Avec un très grand $\gamma$, $K(\vec{x}, \vec{z}) = e^{-\gamma\|\vec{x} - \vec{z}\|^2}$ est presque nul dès que les points sont un peu éloignés : chaque vecteur de support n'influence qu'un minuscule voisinage autour de lui. Le modèle doit alors faire de presque chaque point un vecteur de support, et sa frontière entoure chaque exemple d'entraînement, bruit compris. Il apprend par cœur et généralise mal.
