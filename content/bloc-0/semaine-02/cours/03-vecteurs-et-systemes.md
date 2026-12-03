# Vecteurs, matrices et systèmes avec NumPy

Durée : 75 min

## Objectifs du cours

- Voir un vecteur à la fois comme une flèche et comme une fiche de données.
- Calculer une norme, un produit scalaire et un produit matrice-vecteur, à la main puis en code.
- Résoudre un système de deux équations à la main et avec `np.linalg.solve`.

Ce cours suppose que vous partez de zéro, en dehors du produit de matrices vu au cours 5 de la semaine 1. Le bloc 1 reprendra tout en détail ; l'objectif ici est seulement de mettre des images sur les mots que vous croiserez partout.

## Un vecteur, c'est une liste de nombres

Un **vecteur** est une suite ordonnée de nombres, par exemple $\vec{v} = (3, 4)$. On peut le voir de deux façons :

- comme une **flèche** dans le plan, qui part de l'origine et va au point de coordonnées $(3, 4)$ ;
- comme une **fiche de données** : une personne décrite par sa taille et son poids est un vecteur à 2 composantes ; une image de 28 × 28 pixels est un vecteur à 784 composantes.

En NumPy, un vecteur est simplement un tableau à une dimension : `v = np.array([3, 4])`.

## La norme : la longueur d'un vecteur

La **norme** de $\vec{v} = (3, 4)$ est la longueur de la flèche. Par le théorème de Pythagore :

$$
\|\vec{v}\| = \sqrt{3^2 + 4^2} = \sqrt{25} = 5
$$

Plus généralement, pour un vecteur à $n$ composantes : $\|\vec{v}\| = \sqrt{v_1^2 + v_2^2 + \dots + v_n^2}$.

```python
v = np.array([3, 4])
np.sqrt((v ** 2).sum())   # 5.0 : la formule à la main
np.linalg.norm(v)         # 5.0 : la fonction toute prête
```

La norme de la différence de deux vecteurs mesure la **distance** entre deux points. C'est l'idée derrière l'algorithme des $k$ plus proches voisins, que vous coderez au bloc 2.

## Le produit scalaire

Le **produit scalaire** de deux vecteurs de même taille multiplie les composantes deux à deux, puis additionne le tout :

$$
\vec{u} \cdot \vec{v} = u_1 v_1 + u_2 v_2 + \dots + u_n v_n
$$

**Exemple résolu.** Pour $\vec{u} = (1, 2, 3)$ et $\vec{v} = (4, -5, 6)$ :

$$
\vec{u} \cdot \vec{v} = 1 \times 4 + 2 \times (-5) + 3 \times 6 = 4 - 10 + 18 = 12
$$

```python
u = np.array([1, 2, 3])
v = np.array([4, -5, 6])
(u * v).sum()   # 12
u @ v           # 12 : l'opérateur @ fait le produit scalaire entre deux vecteurs
```

Le résultat est un **nombre**, pas un vecteur. Il mesure à quel point deux vecteurs « vont dans la même direction » : grand et positif s'ils pointent dans le même sens, nul s'ils sont **perpendiculaires** (on dit **orthogonaux**), négatif s'ils sont opposés. Un neurone artificiel calcule précisément un produit scalaire entre ses entrées et ses poids.

## Une matrice, c'est un tableau de nombres

Vous avez vu au cours 5 de la semaine 1 qu'une **matrice** est un tableau de nombres. En NumPy, c'est un tableau à deux dimensions : un jeu de données de 100 exemples et 3 caractéristiques est une matrice $100 \times 3$ (100 lignes, 3 colonnes). Le **produit d'une matrice par un vecteur** fait le produit scalaire de **chaque ligne** avec le vecteur :

$$
\begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix} \begin{pmatrix} 5 \\ 6 \end{pmatrix} = \begin{pmatrix} 1 \times 5 + 2 \times 6 \\ 3 \times 5 + 4 \times 6 \end{pmatrix} = \begin{pmatrix} 17 \\ 39 \end{pmatrix}
$$

```python
A = np.array([[1, 2], [3, 4]])
x = np.array([5, 6])
A @ x   # [17 39]
A * x   # [[ 5 12] [15 24]] : attention, ceci est un produit élément par élément (broadcasting)
```

> **Piège classique.** `*` multiplie élément par élément ; `@` fait le produit matriciel. Les confondre ne provoque souvent aucune erreur, seulement un résultat faux.

## Résoudre un système d'équations

Un **système linéaire** est un ensemble d'équations à résoudre ensemble, par exemple :

$$
\begin{cases} 2x + y = 5 \\ x - y = 1 \end{cases}
$$

**À la main.** La deuxième équation donne $x = 1 + y$. On remplace dans la première : $2(1 + y) + y = 5$, donc $3y = 3$, soit $y = 1$, puis $x = 2$.

**Avec NumPy.** On écrit le système sous la forme $A\vec{x} = \vec{b}$, où $A$ contient les coefficients et $\vec{b}$ les seconds membres :

```python
A = np.array([[2, 1],
              [1, -1]])
b = np.array([5, 1])
np.linalg.solve(A, b)   # [2. 1.] : x = 2, y = 1
```

Entraîner une régression linéaire (bloc 2) revient, au fond, à résoudre un système de ce genre. Préférez toujours `np.linalg.solve` au calcul de l'inverse avec `np.linalg.inv` : c'est plus rapide et plus précis.

## À retenir

- Norme : $\|\vec{v}\| = \sqrt{v_1^2 + \dots + v_n^2}$ ; la norme d'une différence est une distance.
- Produit scalaire : $\vec{u} \cdot \vec{v} = u_1 v_1 + \dots + u_n v_n$, nul pour deux vecteurs orthogonaux.
- `*` multiplie élément par élément ; `@` fait le produit matriciel.
- `np.linalg.solve(A, b)` résout $A\vec{x} = \vec{b}$ ; préférez-le à `np.linalg.inv`.
