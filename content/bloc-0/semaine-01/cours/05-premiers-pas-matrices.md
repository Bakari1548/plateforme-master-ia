# Premiers pas avec les matrices

Durée : 50 min

## Objectifs du cours

- Savoir ce qu'est une matrice et lire ses dimensions.
- Calculer un produit de deux matrices, et savoir quand il est possible.

## Une matrice, c'est un tableau de nombres

Une **matrice** est un tableau rectangulaire de nombres, rangés en lignes et en colonnes. Une matrice qui a $m$ lignes et $n$ colonnes est dite **de taille $m \times n$** :

$$
A = \begin{pmatrix} 1 & 2 & 0 \\ 3 & 4 & 5 \end{pmatrix} \quad \text{est de taille } 2 \times 3
$$

On note $a_{ij}$ le nombre à la ligne $i$ et à la colonne $j$ : ici $a_{12} = 2$ et $a_{23} = 5$.

En IA, les matrices sont partout : un jeu de données de 1 000 exemples décrits par 20 caractéristiques est une matrice $1000 \times 20$, et les « poids » d'un réseau de neurones sont rangés dans des matrices.

## Le produit de deux matrices

Le coefficient à la ligne $i$ et à la colonne $j$ du produit $AB$ se calcule en multipliant **la ligne $i$ de $A$** par **la colonne $j$ de $B$**, terme à terme, puis en additionnant :

$$
\begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}
\begin{pmatrix} 5 & 6 \\ 7 & 8 \end{pmatrix}
=
\begin{pmatrix} 1 \times 5 + 2 \times 7 & 1 \times 6 + 2 \times 8 \\ 3 \times 5 + 4 \times 7 & 3 \times 6 + 4 \times 8 \end{pmatrix}
=
\begin{pmatrix} 19 & 22 \\ 43 & 50 \end{pmatrix}
$$

![La ligne 1 de A et la colonne 1 de B sont surlignées ; leur produit donne la case (1, 1) de AB, égale à 1 × 5 + 2 × 7 = 19.](images/produit-matriciel.svg 'Chaque case de AB : une ligne de A fois une colonne de B.')

**Quand est-ce possible ?** Il faut qu'une ligne de $A$ ait autant de nombres qu'une colonne de $B$ : le nombre de **colonnes de $A$** doit égaler le nombre de **lignes de $B$**. Un produit $(m \times n)$ par $(n \times p)$ donne une matrice $m \times p$.

| Taille de $A$ | Taille de $B$ | Produit $AB$                      |
| ------------- | ------------- | --------------------------------- |
| $2 \times 3$  | $3 \times 4$  | possible, taille $2 \times 4$     |
| $2 \times 3$  | $2 \times 3$  | impossible : 3 colonnes, 2 lignes |

## Avec NumPy

```python
import numpy as np

A = np.array([[1, 2], [3, 4]])
B = np.array([[5, 6], [7, 8]])
print(A @ B)       # [[19 22] [43 50]]
print(A.shape)     # (2, 2) : 2 lignes, 2 colonnes
```

`@` fait le produit matriciel. Attention : `A * B` multiplie seulement les nombres placés au même endroit, ce qui est tout autre chose. Vous approfondirez au cours 3 de la semaine 2.

## À retenir

- Une matrice $m \times n$ a $m$ lignes et $n$ colonnes ; $a_{ij}$ est à la ligne $i$, colonne $j$.
- Coefficient $(i, j)$ de $AB$ : ligne $i$ de $A$ fois colonne $j$ de $B$, terme à terme, puis somme.
- Produit possible si colonnes de $A$ = lignes de $B$ ; $(m \times n)(n \times p)$ donne $m \times p$.
- En général, $AB \neq BA$ : l'ordre compte.
