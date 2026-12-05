# Produit de matrices et composition

Durée : 60 min

## Pour commencer : trois questions de rappel

1. Comment calcule-t-on le coefficient $(i, j)$ du produit $AB$ (semaine 1, cours 5) ?
2. À quelle condition sur les tailles le produit $AB$ existe-t-il ?
3. Quelles sont les colonnes de la matrice de rotation de 90° (cours 1) ?

## Objectifs du cours

- Comprendre **pourquoi** on multiplie les matrices ainsi : le produit $AB$ représente « faire $B$, puis $A$ ».
- Lire l'ordre d'un produit de droite à gauche, et expliquer géométriquement pourquoi $AB \neq BA$.
- Connaître les règles de calcul : associativité, identité, transposée, puissances.
- Suivre les tailles des matrices dans un réseau de neurones.

## Pourquoi c'est utile en IA

Un réseau de neurones enchaîne des couches : la sortie de l'une est l'entrée de la suivante. Enchaîner deux transformations, c'est multiplier leurs matrices. Ce cours explique aussi un fait fondamental : **deux couches linéaires à la suite ne valent qu'une seule couche linéaire**. C'est la raison d'être des fonctions d'activation non linéaires (bloc 3).

## Enchaîner deux transformations

Appliquons d'abord une matrice $B$ à un vecteur $\vec{x}$, puis une matrice $A$ au résultat : on obtient $A(B\vec{x})$. Existe-t-il **une seule** matrice qui fasse les deux étapes d'un coup ?

Oui, et c'est précisément le produit $AB$ :

$$
A(B\vec{x}) = (AB)\vec{x}
$$

C'est pour que cette égalité soit vraie que le produit de matrices est défini « ligne par colonne ». Vérifions-le sur les colonnes : la première colonne de $AB$ doit être l'image de $\vec{e}_1$ par l'enchaînement, c'est-à-dire $A(B\vec{e}_1)$. Or $B\vec{e}_1$ est la première colonne de $B$. Donc :

> **La colonne $j$ de $AB$ est $A$ multiplié par la colonne $j$ de $B$.**

**Exemple résolu.** Avec $A = \begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}$ et $B = \begin{pmatrix} 5 & 6 \\ 7 & 8 \end{pmatrix}$ :

- première colonne de $AB$ : $A \begin{pmatrix} 5 \\ 7 \end{pmatrix} = \begin{pmatrix} 5 + 14 \\ 15 + 28 \end{pmatrix} = \begin{pmatrix} 19 \\ 43 \end{pmatrix}$ ;
- deuxième colonne : $A \begin{pmatrix} 6 \\ 8 \end{pmatrix} = \begin{pmatrix} 6 + 16 \\ 18 + 32 \end{pmatrix} = \begin{pmatrix} 22 \\ 50 \end{pmatrix}$.

On retrouve $AB = \begin{pmatrix} 19 & 22 \\ 43 & 50 \end{pmatrix}$, comme en semaine 1 : la règle « ligne par colonne » et la vision « colonne par colonne » sont deux façons de faire le même calcul.

**L'ordre se lit de droite à gauche.** Dans $AB\vec{x}$, c'est $B$, la plus proche de $\vec{x}$, qui agit en premier. Comme pour les fonctions : dans $f(g(x))$, on applique $g$ d'abord.

## Pourquoi $AB \neq BA$ : un exemple qu'on peut voir

Prenons la rotation de 90° $R = \begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}$ et la symétrie par rapport à l'axe x $S = \begin{pmatrix} 1 & 0 \\ 0 & -1 \end{pmatrix}$.

**$SR$ : tourner, puis appliquer la symétrie.**

$$
SR = \begin{pmatrix} 1 & 0 \\ 0 & -1 \end{pmatrix} \begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix} = \begin{pmatrix} 0 & -1 \\ -1 & 0 \end{pmatrix}
$$

**$RS$ : appliquer la symétrie, puis tourner.**

$$
RS = \begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix} \begin{pmatrix} 1 & 0 \\ 0 & -1 \end{pmatrix} = \begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}
$$

Les deux résultats diffèrent. On reconnaît dans $RS$ la symétrie par rapport à la droite $y = x$ (exercice 2 du cours 1), et dans $SR$ la symétrie par rapport à la droite $y = -x$.

![Une lettre F de départ, puis son image par SR (couchée vers la gauche, sous l'axe x) et son image par RS (couchée vers la droite, au-dessus de l'axe x) : les deux résultats sont différents.](images/composition.svg "Même rotation, même symétrie, ordre inversé : la lettre F n'arrive pas au même endroit.")

C'est une expérience de la vie courante : mettre ses chaussettes puis ses chaussures ne donne pas le même résultat que l'inverse. **L'ordre des transformations compte, donc l'ordre des matrices aussi.**

> **À vous (1).** Calculez $R^2 = RR$. Quelle transformation obtenez-vous ? Et $R^4$ ?

## Les règles de calcul

| Règle                   | Énoncé                      | Remarque                                                          |
| ----------------------- | --------------------------- | ----------------------------------------------------------------- |
| Associativité           | $(AB)C = A(BC)$             | on peut donc écrire $ABC$ sans parenthèses                        |
| Distributivité          | $A(B + C) = AB + AC$        | comme avec les nombres                                            |
| Identité                | $AI = IA = A$               | $I = \begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix}$ ne change rien |
| Pas de commutativité    | en général $AB \neq BA$     | l'ordre compte                                                    |
| Transposée d'un produit | $(AB)^\top = B^\top A^\top$ | l'ordre s'inverse                                                 |

La **transposée** $A^\top$ s'obtient en échangeant lignes et colonnes : la ligne $i$ de $A$ devient la colonne $i$ de $A^\top$. Par exemple, $\begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}^\top = \begin{pmatrix} 1 & 3 \\ 2 & 4 \end{pmatrix}$. En NumPy : `A.T`.

**Un piège des nombres qui ne marche plus.** Avec des nombres, $ab = 0$ impose $a = 0$ ou $b = 0$. Avec des matrices, non :

$$
\begin{pmatrix} 1 & 0 \\ 0 & 0 \end{pmatrix} \begin{pmatrix} 0 & 0 \\ 0 & 1 \end{pmatrix} = \begin{pmatrix} 0 & 0 \\ 0 & 0 \end{pmatrix}
$$

Géométriquement : la deuxième matrice écrase tout sur l'axe y, puis la première écrase l'axe y sur l'origine. Le résultat est nul, alors qu'aucune des deux matrices ne l'est.

## Les tailles dans un réseau de neurones

En pratique, on ne traite pas un exemple à la fois, mais un **lot** de $n$ exemples rangés en lignes dans une matrice $X$ de taille $n \times d$ ($d$ caractéristiques). Une couche de poids $W$, de taille $d \times k$, produit $k$ valeurs par exemple :

$$
\underbrace{X}_{n \times d} \; \underbrace{W}_{d \times k} = \underbrace{Y}_{n \times k}
$$

Par exemple, un lot de 32 images de 28 × 28 pixels aplaties forme $X$ de taille $32 \times 784$ ; avec $W_1$ de taille $784 \times 128$, la première couche donne $32 \times 128$.

**Deux couches linéaires n'en font qu'une.** Sans fonction d'activation, enchaîner $W_1$ puis $W_2$ donne $(XW_1)W_2 = X(W_1W_2)$ : c'est une seule couche, de matrice $W_1W_2$. Empiler des couches linéaires n'ajoute donc aucune capacité. C'est la non-linéarité placée entre les couches qui donne leur puissance aux réseaux profonds.

> **À vous (2).** $W_2$ est de taille $128 \times 10$. Quelle est la taille de la sortie de la deuxième couche pour le lot de 32 images ? Et celle de $W_1W_2$ ?

## Avec NumPy

```python
import numpy as np

R = np.array([[0, -1], [1, 0]])
S = np.array([[1, 0], [0, -1]])
print(S @ R)        # [[ 0 -1] [-1  0]]
print(R @ S)        # [[0 1] [1 0]]

# Associativité, vérifiée sur des matrices au hasard
rng = np.random.default_rng(0)
A, B, C = rng.normal(size=(3, 4, 4))
print(np.allclose((A @ B) @ C, A @ (B @ C)))   # True
print(np.allclose((A @ B).T, B.T @ A.T))       # True

# Puissance d'une matrice
print(np.linalg.matrix_power(R, 4))            # [[1 0] [0 1]]
```

`np.allclose` compare deux tableaux en tolérant les petites erreurs d'arrondi des nombres à virgule : on l'utilise à la place de `==` dès qu'il y a des calculs.

## À retenir

- $AB$ représente « appliquer $B$, puis $A$ » : $A(B\vec{x}) = (AB)\vec{x}$. L'ordre se lit de droite à gauche.
- La colonne $j$ de $AB$ est $A$ fois la colonne $j$ de $B$.
- $AB \neq BA$ en général ; le produit est associatif ; $(AB)^\top = B^\top A^\top$.
- Un lot $X$ ($n \times d$) multiplié par $W$ ($d \times k$) donne $n \times k$ ; deux couches linéaires sans activation équivalent à une seule.

## Réponses

**Questions de rappel.**

1. On multiplie la ligne $i$ de $A$ par la colonne $j$ de $B$, terme à terme, puis on additionne.
2. Le nombre de colonnes de $A$ doit égaler le nombre de lignes de $B$.
3. $(0, 1)$ et $(-1, 0)$ : ce sont les images de $\vec{e}_1$ et $\vec{e}_2$ après un quart de tour.

**À vous (1).** $R^2 = \begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}\begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix} = \begin{pmatrix} -1 & 0 \\ 0 & -1 \end{pmatrix} = -I$ : deux quarts de tour font un demi-tour, qui envoie chaque vecteur sur son opposé. Quatre quarts de tour font un tour complet : $R^4 = I$.

**À vous (2).** $(32 \times 128)(128 \times 10)$ donne une sortie $32 \times 10$ : 10 scores pour chacune des 32 images. $W_1W_2$ est de taille $(784 \times 128)(128 \times 10) = 784 \times 10$.
