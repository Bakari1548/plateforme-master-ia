# Orthogonalité et bases orthonormées

Durée : 75 min

## Pour commencer : trois questions de rappel

1. Que vaut le produit scalaire de deux vecteurs perpendiculaires (cours 1) ?
2. Quelles sont les deux qualités d'une base (semaine 3, cours 4) ?
3. Comment calculait-on les coordonnées d'un vecteur dans une nouvelle base, à la semaine 3 ?

## Objectifs du cours

- Reconnaître des vecteurs orthogonaux et une famille orthogonale.
- Construire une **base orthonormée** et y lire les coordonnées d'un vecteur par de simples produits scalaires.
- Comprendre ce qu'est une **matrice orthogonale** : $Q^TQ = I$, et pourquoi elle conserve longueurs et angles.
- Fabriquer une base orthonormée à partir de n'importe quelle base, avec le procédé de **Gram-Schmidt**.

## Pourquoi c'est utile en IA

Les bases orthonormées sont les plus confortables qui soient : les calculs y deviennent des produits scalaires, sans système à résoudre, et rien ne s'y déforme. L'analyse en composantes principales (semaine 6) consiste justement à trouver une base orthonormée bien choisie pour décrire des données avec peu de coordonnées. Les matrices orthogonales servent aussi à initialiser certains réseaux de neurones pour que les signaux ne s'amplifient ni ne s'éteignent d'une couche à l'autre, et la factorisation QR que vous verrez ici est au cœur des logiciels qui calculent une régression.

## Des vecteurs orthogonaux

Deux vecteurs sont **orthogonaux** quand leur produit scalaire est nul : $\vec{a} \cdot \vec{b} = 0$. Dans le plan ou l'espace, cela veut dire qu'ils sont perpendiculaires. Le vecteur nul est orthogonal à tous les vecteurs.

**Exemples résolus.**

- $(1, 2)$ et $(-2, 1)$ : $-2 + 2 = 0$, orthogonaux.
- $(1, 1, 0)$, $(1, -1, 0)$ et $(0, 0, 1)$ : les trois produits scalaires deux à deux sont nuls. C'est une **famille orthogonale**.

**Une famille orthogonale de vecteurs non nuls est toujours libre.** Pourquoi ? Supposons $a\vec{u} + b\vec{v} = \vec{0}$ avec $\vec{u}$ et $\vec{v}$ orthogonaux. Faisons le produit scalaire avec $\vec{u}$ : $a\,(\vec{u} \cdot \vec{u}) + b\,(\vec{v} \cdot \vec{u}) = 0$, soit $a\|\vec{u}\|^2 = 0$, donc $a = 0$. De même, $b = 0$. Des directions perpendiculaires apportent chacune une information vraiment nouvelle.

## Les bases orthonormées

Une base est **orthonormée** quand ses vecteurs sont orthogonaux deux à deux **et** de norme 1. La base habituelle $\vec{e}_1 = (1, 0)$, $\vec{e}_2 = (0, 1)$ en est une. En voici une autre, inclinée de 45° :

$$
\vec{u} = \tfrac{1}{\sqrt{2}}(1, 1), \qquad \vec{v} = \tfrac{1}{\sqrt{2}}(1, -1)
$$

On vérifie : $\vec{u} \cdot \vec{v} = \tfrac{1}{2}(1 - 1) = 0$, et $\|\vec{u}\| = \|\vec{v}\| = \sqrt{\tfrac{1}{2} + \tfrac{1}{2}} = 1$.

**Le grand avantage : les coordonnées sont des produits scalaires.** Dans une base orthonormée $(\vec{u}, \vec{v})$, tout vecteur $\vec{x}$ s'écrit

$$
\vec{x} = (\vec{x} \cdot \vec{u})\,\vec{u} + (\vec{x} \cdot \vec{v})\,\vec{v}
$$

Plus besoin de résoudre un système : il suffit de deux produits scalaires. En effet, si $\vec{x} = a\vec{u} + b\vec{v}$, alors $\vec{x} \cdot \vec{u} = a\,(\vec{u} \cdot \vec{u}) + b\,(\vec{v} \cdot \vec{u}) = a \times 1 + b \times 0 = a$.

**Exemple résolu.** Reprenons le point $\vec{w} = (5, 4)$ de la semaine 3.

1. $\vec{w} \cdot \vec{u} = \tfrac{1}{\sqrt{2}}(5 + 4) = \tfrac{9}{\sqrt{2}} \approx 6{,}36$.
2. $\vec{w} \cdot \vec{v} = \tfrac{1}{\sqrt{2}}(5 - 4) = \tfrac{1}{\sqrt{2}} \approx 0{,}71$.
3. Donc $\vec{w} = \tfrac{9}{\sqrt{2}}\,\vec{u} + \tfrac{1}{\sqrt{2}}\,\vec{v}$.

Vérification : $\tfrac{9}{\sqrt{2}} \times \tfrac{1}{\sqrt{2}}(1, 1) + \tfrac{1}{\sqrt{2}} \times \tfrac{1}{\sqrt{2}}(1, -1) = (4{,}5;\ 4{,}5) + (0{,}5;\ -0{,}5) = (5, 4)$ ✓. À la semaine 3, avec les vecteurs non normalisés $(1, 1)$ et $(1, -1)$, il avait fallu résoudre un système pour trouver $4{,}5$ et $0{,}5$.

> **À vous (1).** Les vecteurs $\vec{u} = \tfrac{1}{5}(3, 4)$ et $\vec{v} = \tfrac{1}{5}(-4, 3)$ forment-ils une base orthonormée ? Si oui, donnez les coordonnées de $(10, 5)$ dans cette base.

## Les matrices orthogonales

Rangeons les vecteurs d'une base orthonormée en colonnes d'une matrice $Q$. Chaque case de $Q^TQ$ est le produit scalaire de deux colonnes : 1 sur la diagonale (norme 1), 0 ailleurs (orthogonalité). Donc

$$
Q^TQ = I, \qquad \text{c'est-à-dire} \qquad Q^{-1} = Q^T
$$

Une telle matrice carrée s'appelle une **matrice orthogonale**. Son inverse ne coûte rien : on la transpose. Et elle **conserve les longueurs et les angles**, car elle conserve les produits scalaires : $(Q\vec{x}) \cdot (Q\vec{y}) = \vec{x}^TQ^TQ\vec{y} = \vec{x} \cdot \vec{y}$.

Les rotations et les symétries sont des matrices orthogonales. Par exemple, la rotation de 90° envoie $(3, 4)$ sur $(-4, 3)$, qui a toujours pour norme 5. Leur déterminant vaut $1$ (rotation) ou $-1$ (symétrie) : elles ne changent pas les aires.

| Matrice                                                         | Orthogonale ? | Pourquoi                               |
| --------------------------------------------------------------- | ------------- | -------------------------------------- |
| $\begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}$ (rotation 90°)  | oui           | colonnes orthogonales, de norme 1      |
| $\begin{pmatrix} 1 & 0 \\ 0 & -1 \end{pmatrix}$ (symétrie)      | oui           | idem                                   |
| $\begin{pmatrix} 2 & 0 \\ 0 & 2 \end{pmatrix}$ (agrandissement) | non           | colonnes orthogonales, mais de norme 2 |
| $\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$ (cisaillement)   | non           | colonnes non orthogonales              |

## Fabriquer une base orthonormée : Gram-Schmidt

Partons d'une base quelconque, par exemple $\vec{a}_1 = (3, 1)$ et $\vec{a}_2 = (2, 2)$, qui ne sont pas orthogonaux ($\vec{a}_1 \cdot \vec{a}_2 = 8$). Le procédé de **Gram-Schmidt** les redresse un par un.

**Étape 1 : normaliser le premier.** $\vec{q}_1 = \dfrac{\vec{a}_1}{\|\vec{a}_1\|} = \dfrac{1}{\sqrt{10}}(3, 1)$.

**Étape 2 : retirer au second sa partie dans la direction du premier.** On calcule $\vec{a}_2 \cdot \vec{q}_1 = \tfrac{1}{\sqrt{10}}(6 + 2) = \tfrac{8}{\sqrt{10}}$, puis

$$
\vec{a}_2' = \vec{a}_2 - (\vec{a}_2 \cdot \vec{q}_1)\,\vec{q}_1 = (2, 2) - \tfrac{8}{10}(3, 1) = (-0{,}4;\ 1{,}2)
$$

Ce qui reste est orthogonal à $\vec{q}_1$ : $3 \times (-0{,}4) + 1 \times 1{,}2 = 0$ ✓.

**Étape 3 : normaliser ce reste.** $\|\vec{a}_2'\| = \sqrt{0{,}16 + 1{,}44} = \sqrt{1{,}6}$, et $\vec{q}_2 = \dfrac{\vec{a}_2'}{\sqrt{1{,}6}} = \dfrac{1}{\sqrt{10}}(-1, 3)$.

![Les vecteurs a1 = (3, 1) et a2 = (2, 2) ; la partie de a2 dans la direction de a1, retirée ; le reste, perpendiculaire à a1 ; et la base orthonormée obtenue, q1 et q2.](images/gram-schmidt.svg 'Gram-Schmidt : on garde la direction de a1, et on retire à a2 sa partie dans cette direction. Ce qui reste est perpendiculaire.')

Avec trois vecteurs ou plus, on continue : à chaque nouveau vecteur, on retire ses parties dans les directions déjà construites, puis on normalise. L'étape 2 est une **projection**, l'objet du cours 4.

> **À vous (2).** Appliquez Gram-Schmidt à $\vec{a}_1 = (1, 0)$ et $\vec{a}_2 = (1, 1)$. Que trouvez-vous, et était-ce prévisible ?

## En Python

```python
import numpy as np

u = np.array([1, 1]) / np.sqrt(2)
v = np.array([1, -1]) / np.sqrt(2)
w = np.array([5, 4])
print(w @ u, w @ v)                 # environ 6.364 et 0.707 : les coordonnées
print((w @ u) * u + (w @ v) * v)    # [5. 4.] : on retrouve w

Q = np.column_stack([u, v])
print(np.allclose(Q.T @ Q, np.eye(2)))   # True : Q est orthogonale

# Gram-Schmidt, fait par NumPy : la factorisation QR
A = np.array([[3.0, 2.0], [1.0, 2.0]])   # colonnes a1 = (3, 1) et a2 = (2, 2)
Q, R = np.linalg.qr(A)
print(Q.round(3))    # [[-0.949 -0.316] [-0.316  0.949]]
```

NumPy trouve les mêmes directions que nous, au signe près : $-\vec{q}_1$ et $\vec{q}_2$. Changer le signe d'un vecteur d'une base orthonormée en donne une autre, tout aussi valable. La matrice $R$ est triangulaire et garde la trace des calculs : $A = QR$.

## À retenir

- Orthogonaux : $\vec{a} \cdot \vec{b} = 0$. Une famille orthogonale de vecteurs non nuls est libre.
- Base orthonormée : vecteurs orthogonaux et de norme 1. Les coordonnées sont des produits scalaires : $\vec{x} = (\vec{x} \cdot \vec{u})\vec{u} + (\vec{x} \cdot \vec{v})\vec{v}$.
- Matrice orthogonale : $Q^TQ = I$, donc $Q^{-1} = Q^T$ ; elle conserve longueurs et angles.
- Gram-Schmidt : on retire à chaque vecteur ses parties dans les directions déjà construites, puis on normalise. NumPy le fait avec `np.linalg.qr`.

## Réponses

**Questions de rappel.**

1. Zéro.
2. Elle est libre et génératrice.
3. En résolvant un système, par exemple avec `np.linalg.solve(B, w)`, où les colonnes de $B$ sont les vecteurs de la base.

**À vous (1).** Oui : $\vec{u} \cdot \vec{v} = \tfrac{1}{25}(-12 + 12) = 0$, et $\|\vec{u}\| = \|\vec{v}\| = \tfrac{1}{5}\sqrt{9 + 16} = 1$. Coordonnées de $(10, 5)$ : $(10, 5) \cdot \vec{u} = \tfrac{1}{5}(30 + 20) = 10$ et $(10, 5) \cdot \vec{v} = \tfrac{1}{5}(-40 + 15) = -5$. Donc $(10, 5) = 10\,\vec{u} - 5\,\vec{v}$.

**À vous (2).** $\vec{q}_1 = (1, 0)$. Puis $\vec{a}_2 \cdot \vec{q}_1 = 1$, et $\vec{a}_2' = (1, 1) - 1 \times (1, 0) = (0, 1)$, déjà de norme 1. On retrouve la base habituelle $(1, 0)$, $(0, 1)$ : c'était prévisible, car on part de $(1, 0)$ et le seul vecteur de norme 1 perpendiculaire, du côté de $(1, 1)$, est $(0, 1)$.
