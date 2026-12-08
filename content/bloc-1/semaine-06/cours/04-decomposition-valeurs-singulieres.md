# La décomposition en valeurs singulières

Durée : 85 min

## Pour commencer : trois questions de rappel

1. Quelle écriture le théorème spectral donne-t-il pour une matrice symétrique (cours 3) ?
2. Que fait une matrice orthogonale aux longueurs et aux angles (semaine 5, cours 3) ?
3. Qu'est-ce que le rang d'une matrice (semaine 4, cours 5) ?

## Objectifs du cours

- Comprendre la **décomposition en valeurs singulières** (SVD) : toute matrice s'écrit $A = U\Sigma V^T$, une rotation, un étirement, une rotation.
- Voir les **valeurs singulières** comme les demi-axes de l'ellipse image du cercle unité.
- Calculer valeurs et vecteurs singuliers à partir de $A^TA$, et avec NumPy.
- Lire la SVD comme une somme de matrices de rang 1, et y lire le rang.

## Pourquoi c'est utile en IA

La SVD est peut-être la décomposition la plus utile de toute l'algèbre linéaire appliquée. Elle marche pour **n'importe quelle** matrice, même rectangulaire, même non inversible. Les systèmes de **recommandation** l'utilisent pour deviner les notes manquantes d'une immense matrice utilisateurs × films (c'est une méthode de ce type qui a remporté le célèbre concours Netflix). L'**analyse sémantique latente** l'applique à une matrice mots × documents pour trouver des thèmes. L'**ACP** se calcule par une SVD (cours 5). Et `np.linalg.lstsq`, qui résout les moindres carrés de la semaine 5, s'appuie lui-même sur la SVD.

## Le problème : diagonaliser n'importe quelle matrice

Le théorème spectral est magnifique, mais il ne concerne que les matrices symétriques. Une matrice quelconque n'est pas toujours diagonalisable (cours 2), et une matrice rectangulaire n'a même pas de valeurs propres. La SVD contourne le problème en s'autorisant **deux bases orthonormées différentes**, une au départ et une à l'arrivée :

$$
A = U\,\Sigma\,V^T
$$

- $V$ (orthogonale) : une base orthonormée de l'espace de **départ** ;
- $\Sigma$ (diagonale, nombres positifs ou nuls rangés par ordre décroissant) : les **valeurs singulières** $\sigma_1 \geq \sigma_2 \geq \cdots \geq 0$ ;
- $U$ (orthogonale) : une base orthonormée de l'espace d'**arrivée**.

Lue de droite à gauche, comme à la semaine 4 : **toute matrice est une rotation ($V^T$), suivie d'un étirement selon les axes ($\Sigma$), suivi d'une autre rotation ($U$)**. Les rotations peuvent inclure une symétrie.

## L'image : un cercle devient une ellipse

Appliquons $A = \begin{pmatrix} 3 & 0 \\ 4 & 5 \end{pmatrix}$ au cercle unité, l'ensemble des vecteurs de longueur 1. Le résultat est une **ellipse**. Ses demi-axes ont pour longueurs les valeurs singulières, ici $\sigma_1 = \sqrt{45} \approx 6{,}71$ et $\sigma_2 = \sqrt{5} \approx 2{,}24$.

![Quatre étapes : le cercle unité avec les vecteurs v1 et v2 ; une rotation qui les amène sur les axes ; un étirement de 6,71 et 2,24 ; une seconde rotation qui donne l'ellipse inclinée, d'axes σ1 u1 et σ2 u2.](images/svd.svg 'A = UΣVᵀ : une rotation, un étirement selon les axes, une rotation. Le cercle unité devient une ellipse dont les demi-axes sont les valeurs singulières.')

Les colonnes de $V$, les **vecteurs singuliers à droite** $\vec{v}_1$ et $\vec{v}_2$, sont les deux directions perpendiculaires du cercle qui deviennent les axes de l'ellipse. Les colonnes de $U$, les **vecteurs singuliers à gauche** $\vec{u}_1$ et $\vec{u}_2$, sont les directions de ces axes. Tout tient en une relation :

$$
A\vec{v}_i = \sigma_i\,\vec{u}_i
$$

La matrice envoie chaque $\vec{v}_i$ sur la direction $\vec{u}_i$, en l'étirant de $\sigma_i$. Comparez avec les vecteurs propres, $A\vec{v} = \lambda\vec{v}$ : ici, la direction d'arrivée a le droit d'être différente de celle de départ.

## Calculer une SVD avec $A^TA$

D'où viennent ces nombres ? De la matrice $A^TA$, qui est **symétrique** et semi-définie positive, donc diagonalisable dans une base orthonormée (cours 3). On montre que :

- les vecteurs propres de $A^TA$ sont les vecteurs singuliers à droite $\vec{v}_i$ ;
- ses valeurs propres sont les carrés des valeurs singulières, $\sigma_i^2$ ;
- et l'on obtient $\vec{u}_i = \dfrac{A\vec{v}_i}{\sigma_i}$.

**Exemple résolu.** $A = \begin{pmatrix} 3 & 0 \\ 4 & 5 \end{pmatrix}$.

1. $A^TA = \begin{pmatrix} 3 & 4 \\ 0 & 5 \end{pmatrix}\begin{pmatrix} 3 & 0 \\ 4 & 5 \end{pmatrix} = \begin{pmatrix} 25 & 20 \\ 20 & 25 \end{pmatrix}$.
2. Valeurs propres : trace 50, déterminant $625 - 400 = 225$, donc $45$ et $5$. Valeurs singulières : $\sigma_1 = \sqrt{45} \approx 6{,}71$ et $\sigma_2 = \sqrt{5} \approx 2{,}24$.
3. Vecteurs propres : $\vec{v}_1 = \tfrac{1}{\sqrt{2}}(1, 1)$ et $\vec{v}_2 = \tfrac{1}{\sqrt{2}}(1, -1)$.
4. $A\vec{v}_1 = \tfrac{1}{\sqrt{2}}(3, 9)$, de norme $\sqrt{45}$ ✓, donc $\vec{u}_1 = \tfrac{1}{\sqrt{10}}(1, 3)$. De même, $A\vec{v}_2 = \tfrac{1}{\sqrt{2}}(3, -1)$, de norme $\sqrt{5}$ ✓, donc $\vec{u}_2 = \tfrac{1}{\sqrt{10}}(3, -1)$.

On vérifie que $\vec{u}_1 \cdot \vec{u}_2 = \tfrac{1}{10}(3 - 3) = 0$ : la base d'arrivée est bien orthonormée. Remarquez aussi que $\sigma_1 \times \sigma_2 = \sqrt{225} = 15 = |\det A|$ : l'étirement des aires (semaine 4) est le produit des valeurs singulières.

> **À vous (1).** Quelles sont les valeurs singulières de $\begin{pmatrix} 3 & 0 \\ 0 & -2 \end{pmatrix}$ ? Attention au signe.

## La SVD comme somme de couches

En développant le produit $U\Sigma V^T$ colonne par colonne, on obtient une autre écriture, essentielle pour le cours 5 :

$$
A = \sigma_1\,\vec{u}_1\vec{v}_1^T + \sigma_2\,\vec{u}_2\vec{v}_2^T + \cdots + \sigma_r\,\vec{u}_r\vec{v}_r^T
$$

Chaque terme $\vec{u}_i\vec{v}_i^T$ est une matrice de **rang 1** : une colonne fois une ligne. La matrice $A$ est donc une superposition de couches de rang 1, de la plus importante ($\sigma_1$) à la moins importante. Le nombre $r$ de valeurs singulières non nulles est le **rang** de $A$ : c'est la façon la plus fiable de le calculer.

## Les matrices rectangulaires

La SVD marche pour une matrice $m \times n$ quelconque. Pour une matrice de données de 1 000 clients et 5 caractéristiques, $U$ est $1\,000 \times 1\,000$, $\Sigma$ est $1\,000 \times 5$ et $V$ est $5 \times 5$ ; il y a au plus 5 valeurs singulières. En pratique, on utilise la **SVD réduite**, qui ne garde que les 5 premières colonnes de $U$ : `np.linalg.svd(A, full_matrices=False)`.

> **À vous (2).** Une matrice $3 \times 2$ a pour valeurs singulières 4 et 0. Quel est son rang ? Que dire de ses deux colonnes ?

## En Python

```python
import numpy as np

A = np.array([[3.0, 0.0], [4.0, 5.0]])
U, s, Vt = np.linalg.svd(A)
print(s.round(3))            # [6.708 2.236] : √45 et √5
print(U.round(3))            # colonnes ±(1, 3)/√10 et ±(3, -1)/√10
print(Vt.round(3))           # lignes ±(1, 1)/√2 et ±(1, -1)/√2

print(np.allclose(U @ np.diag(s) @ Vt, A))     # True : A = U Σ Vᵀ
print(np.sqrt(np.linalg.eigvalsh(A.T @ A)).round(3))   # [2.236 6.708] : les mêmes, par ordre croissant

# La somme de couches de rang 1
couches = sum(s[i] * np.outer(U[:, i], Vt[i]) for i in range(2))
print(np.allclose(couches, A))                 # True
```

NumPy renvoie `Vt`, c'est-à-dire $V^T$ (les vecteurs $\vec{v}_i$ en **lignes**), et les valeurs singulières dans un simple vecteur `s`, déjà triées par ordre décroissant. Les signes des vecteurs peuvent différer des nôtres : changer à la fois le signe de $\vec{u}_i$ et de $\vec{v}_i$ donne une SVD tout aussi valable.

## À retenir

- Toute matrice s'écrit $A = U\Sigma V^T$ : rotation, étirement selon les axes, rotation.
- Les valeurs singulières $\sigma_1 \geq \sigma_2 \geq \cdots \geq 0$ sont les demi-axes de l'ellipse image du cercle unité ; $A\vec{v}_i = \sigma_i\vec{u}_i$.
- On les obtient avec $A^TA$ : ses valeurs propres sont les $\sigma_i^2$, ses vecteurs propres les $\vec{v}_i$.
- $A = \sum \sigma_i\vec{u}_i\vec{v}_i^T$ : une somme de couches de rang 1 ; le rang est le nombre de $\sigma_i$ non nulles.
- En code : `U, s, Vt = np.linalg.svd(A)`.

## Réponses

**Questions de rappel.**

1. $S = Q\Lambda Q^T$, avec $Q$ orthogonale et $\Lambda$ diagonale.
2. Elle les conserve.
3. La dimension de l'image, c'est-à-dire le nombre de colonnes vraiment indépendantes.

**À vous (1).** 3 et 2. Les valeurs singulières sont toujours positives : le signe moins est absorbé par l'une des rotations (ici, une symétrie qui retourne l'axe des $y$). On le vérifie : $A^TA = \begin{pmatrix} 9 & 0 \\ 0 & 4 \end{pmatrix}$, de valeurs propres 9 et 4, dont les racines sont 3 et 2.

**À vous (2).** Son rang vaut 1 : une seule valeur singulière non nulle. Ses deux colonnes sont donc proportionnelles, et la matrice écrase le plan sur une droite.
