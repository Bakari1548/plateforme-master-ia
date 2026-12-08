# Valeurs et vecteurs propres

Durée : 80 min

## Pour commencer : trois questions de rappel

1. Que signifie un déterminant nul pour une matrice (semaine 4, cours 4) ?
2. Qu'est-ce que le noyau d'une matrice (semaine 4, cours 5) ?
3. Comment calcule-t-on le déterminant d'une matrice $2 \times 2$ ?

## Objectifs du cours

- Comprendre ce qu'est un **vecteur propre** : une direction que la matrice se contente d'étirer.
- Trouver les **valeurs propres** d'une matrice $2 \times 2$ avec l'équation $\det(A - \lambda I) = 0$, puis les vecteurs propres associés.
- Relier valeurs propres, trace et déterminant.
- Calculer valeurs et vecteurs propres avec NumPy, et savoir les lire.

## Pourquoi c'est utile en IA

Les valeurs propres révèlent les directions importantes d'une matrice. L'**analyse en composantes principales** (cours 5) cherche les vecteurs propres d'une matrice de covariance pour trouver les directions où les données varient le plus. L'algorithme **PageRank**, qui a fait le succès de Google, classe les pages web avec le vecteur propre d'une immense matrice de liens. Et les valeurs propres disent si un calcul répété explose ou s'éteint : c'est le problème des gradients qui explosent ou disparaissent dans les réseaux de neurones récurrents.

## L'idée : des directions qui ne tournent pas

Une matrice transforme le plan (semaine 4). La plupart des vecteurs changent de direction. Mais certains vecteurs particuliers restent sur leur droite : la matrice se contente de les **étirer**, de les **raccourcir** ou de les **retourner**.

Prenons $A = \begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$.

- $A\begin{pmatrix} 1 \\ 0 \end{pmatrix} = \begin{pmatrix} 2 \\ 1 \end{pmatrix}$ : le vecteur a tourné.
- $A\begin{pmatrix} 1 \\ 1 \end{pmatrix} = \begin{pmatrix} 3 \\ 3 \end{pmatrix} = 3\begin{pmatrix} 1 \\ 1 \end{pmatrix}$ : même direction, trois fois plus long.
- $A\begin{pmatrix} 1 \\ -1 \end{pmatrix} = \begin{pmatrix} 1 \\ -1 \end{pmatrix}$ : inchangé.

![À gauche, des vecteurs disposés en cercle ; à droite, leurs images par A. La plupart ont tourné, sauf ceux portés par les droites y = x, étirés trois fois, et y = −x, inchangés.](images/vecteurs-propres.svg 'La plupart des vecteurs tournent. Ceux portés par les droites y = x et y = −x restent sur leur droite : ce sont les vecteurs propres.')

**Définition.** Un vecteur **non nul** $\vec{v}$ est un **vecteur propre** de $A$ s'il existe un nombre $\lambda$ tel que

$$
A\vec{v} = \lambda\vec{v}
$$

Le nombre $\lambda$ (la lettre grecque lambda) est la **valeur propre** associée : le facteur d'étirement. Ici, $(1, 1)$ est un vecteur propre de valeur propre 3, et $(1, -1)$ un vecteur propre de valeur propre 1. Tout multiple non nul d'un vecteur propre en est un aussi : ce qui compte, c'est la direction.

| Valeur propre $\lambda$ | Ce que fait la matrice sur cette direction |
| ----------------------- | ------------------------------------------ |
| $\lambda > 1$           | étire                                      |
| $0 < \lambda < 1$       | raccourcit                                 |
| $\lambda = 1$           | ne change rien                             |
| $\lambda = 0$           | écrase sur le vecteur nul (noyau)          |
| $\lambda < 0$           | retourne, puis étire ou raccourcit         |

## Trouver les valeurs propres : $\det(A - \lambda I) = 0$

L'équation $A\vec{v} = \lambda\vec{v}$ se réécrit $(A - \lambda I)\vec{v} = \vec{0}$. On cherche donc un vecteur **non nul** dans le noyau de $A - \lambda I$. Cela n'est possible que si cette matrice écrase l'espace, c'est-à-dire si son déterminant est nul :

$$
\det(A - \lambda I) = 0
$$

C'est l'**équation caractéristique**. Pour une matrice $2 \times 2$, c'est une équation du second degré en $\lambda$.

**Exemple résolu.** $A = \begin{pmatrix} 4 & 1 \\ 2 & 3 \end{pmatrix}$.

1. $A - \lambda I = \begin{pmatrix} 4 - \lambda & 1 \\ 2 & 3 - \lambda \end{pmatrix}$.
2. $\det(A - \lambda I) = (4 - \lambda)(3 - \lambda) - 2 \times 1 = \lambda^2 - 7\lambda + 10$.
3. $\lambda^2 - 7\lambda + 10 = (\lambda - 5)(\lambda - 2) = 0$ : les valeurs propres sont $\lambda_1 = 5$ et $\lambda_2 = 2$.

## Trouver les vecteurs propres

Pour chaque valeur propre, on résout $(A - \lambda I)\vec{v} = \vec{0}$.

**Pour $\lambda_1 = 5$.** $A - 5I = \begin{pmatrix} -1 & 1 \\ 2 & -2 \end{pmatrix}$. La première ligne donne $-x + y = 0$, soit $y = x$ (la seconde ligne dit la même chose, comme prévu). Un vecteur propre : $\vec{v}_1 = (1, 1)$. Vérification : $A\begin{pmatrix} 1 \\ 1 \end{pmatrix} = \begin{pmatrix} 5 \\ 5 \end{pmatrix}$ ✓.

**Pour $\lambda_2 = 2$.** $A - 2I = \begin{pmatrix} 2 & 1 \\ 2 & 1 \end{pmatrix}$. On obtient $2x + y = 0$, soit $y = -2x$. Un vecteur propre : $\vec{v}_2 = (1, -2)$. Vérification : $A\begin{pmatrix} 1 \\ -2 \end{pmatrix} = \begin{pmatrix} 2 \\ -4 \end{pmatrix} = 2\begin{pmatrix} 1 \\ -2 \end{pmatrix}$ ✓.

Les lignes de $A - \lambda I$ sont toujours proportionnelles quand $\lambda$ est une valeur propre : c'est justement ce que dit le déterminant nul. Si vous trouvez deux lignes indépendantes, revérifiez votre valeur propre.

> **À vous (1).** Trouvez les valeurs et vecteurs propres de $\begin{pmatrix} 3 & 0 \\ 0 & -1 \end{pmatrix}$, sans calcul. Puis vérifiez avec l'équation caractéristique.

## Deux raccourcis : la trace et le déterminant

La **trace** d'une matrice est la somme de sa diagonale. Pour toute matrice $2 \times 2$ :

$$
\lambda_1 + \lambda_2 = \text{trace}(A), \qquad \lambda_1 \times \lambda_2 = \det(A)
$$

Pour $A = \begin{pmatrix} 4 & 1 \\ 2 & 3 \end{pmatrix}$ : trace $= 7 = 5 + 2$ ✓ et déterminant $= 12 - 2 = 10 = 5 \times 2$ ✓. C'est la meilleure façon de vérifier un calcul. On retrouve aussi un résultat de la semaine 4 : une matrice est inversible exactement quand aucune de ses valeurs propres n'est nulle.

## Quand il n'y a pas de valeur propre réelle

La rotation d'un quart de tour, $R = \begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}$, fait tourner **tous** les vecteurs : aucune direction ne reste sur sa droite. L'équation caractéristique $\lambda^2 + 1 = 0$ n'a pas de solution réelle. Les valeurs propres existent, mais ce sont des nombres complexes ($\pm i$), que nous n'utiliserons pas dans ce parcours. Retenez simplement qu'une matrice réelle peut ne pas avoir de vecteur propre réel. Les matrices symétriques du cours 3, elles, en ont toujours.

> **À vous (2).** Une matrice $2 \times 2$ a pour trace 6 et pour déterminant 8. Quelles sont ses valeurs propres ?

## En Python

```python
import numpy as np

A = np.array([[4, 1], [2, 3]])
valeurs, vecteurs = np.linalg.eig(A)
print(valeurs.real)           # [5. 2.]
print(vecteurs.real.round(3))  # en colonnes : [[0.707 -0.447] [0.707 0.894]]

# Chaque colonne vérifie A v = λ v
for k in range(2):
    v = vecteurs[:, k].real
    print(np.allclose(A @ v, valeurs[k].real * v))   # True

print(np.trace(A), valeurs.real.sum())            # 7 7.0
print(np.linalg.det(A), valeurs.real.prod())      # environ 10 et 10
```

Deux remarques pour lire ces résultats. NumPy renvoie des vecteurs propres **de norme 1** : la colonne $(0{,}707;\ 0{,}707)$ est $(1, 1)$ divisé par $\sqrt{2}$, et $(-0{,}447;\ 0{,}894)$ est $-(1, -2)$ divisé par $\sqrt{5}$. Et selon la version de NumPy, les résultats peuvent s'afficher comme des nombres complexes (`5.+0.j`) : `.real` en garde la partie réelle.

## À retenir

- $A\vec{v} = \lambda\vec{v}$ avec $\vec{v} \neq \vec{0}$ : la matrice étire la direction de $\vec{v}$ d'un facteur $\lambda$.
- Les valeurs propres sont les solutions de $\det(A - \lambda I) = 0$ ; les vecteurs propres, les solutions non nulles de $(A - \lambda I)\vec{v} = \vec{0}$.
- Pour une matrice $2 \times 2$ : $\lambda_1 + \lambda_2 = \text{trace}$ et $\lambda_1\lambda_2 = \det$.
- Une rotation n'a pas de vecteur propre réel.
- En code : `np.linalg.eig(A)`, vecteurs propres en colonnes, de norme 1.

## Réponses

**Questions de rappel.**

1. La matrice écrase l'espace : elle n'est pas inversible, et des vecteurs non nuls sont envoyés sur le vecteur nul.
2. L'ensemble des vecteurs que la matrice envoie sur le vecteur nul.
3. $\det\begin{pmatrix} a & b \\ c & d \end{pmatrix} = ad - bc$.

**À vous (1).** La matrice est diagonale : elle étire l'axe des $x$ d'un facteur 3 et retourne l'axe des $y$. Valeurs propres 3 et $-1$, vecteurs propres $(1, 0)$ et $(0, 1)$. Avec l'équation caractéristique : $(3 - \lambda)(-1 - \lambda) = 0$, donc $\lambda = 3$ ou $\lambda = -1$ ✓. Les valeurs propres d'une matrice diagonale se lisent sur sa diagonale.

**À vous (2).** On cherche deux nombres de somme 6 et de produit 8 : $\lambda_1 = 4$ et $\lambda_2 = 2$. En effet, l'équation caractéristique est $\lambda^2 - 6\lambda + 8 = (\lambda - 4)(\lambda - 2) = 0$.
