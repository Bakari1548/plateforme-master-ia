## Exercice 1 — Produit de matrices

Soit $A = \begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}$ et $B = \begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$.

1. Calculez $AB$.
2. Calculez $BA$. Que constatez-vous ?

### Correction

1. Chaque coefficient est le produit d'une ligne de $A$ par une colonne de $B$ :

$$
AB = \begin{pmatrix} 1 \cdot 0 + 2 \cdot 1 & 1 \cdot 1 + 2 \cdot 0 \\ 3 \cdot 0 + 4 \cdot 1 & 3 \cdot 1 + 4 \cdot 0 \end{pmatrix} = \begin{pmatrix} 2 & 1 \\ 4 & 3 \end{pmatrix}
$$

2. De la même façon, $BA = \begin{pmatrix} 3 & 4 \\ 1 & 2 \end{pmatrix}$.

On constate que $AB \neq BA$ : **le produit de matrices n'est pas commutatif**. Multiplier à droite par $B$ échange les colonnes de $A$ ; multiplier à gauche échange ses lignes.

## Exercice 2 — Possible ou pas ?

$A$ est de taille $3 \times 2$, $B$ de taille $2 \times 4$ et $C$ de taille $4 \times 4$. Pour chaque produit, dites s'il est possible et donnez sa taille.

1. $AB$
2. $BA$
3. $BC$
4. $AC$

### Correction

On vérifie que le nombre de colonnes de la première matrice égale le nombre de lignes de la seconde.

1. $AB$ : $(3 \times 2)(2 \times 4)$, possible, taille $3 \times 4$.
2. $BA$ : $(2 \times 4)(3 \times 2)$, impossible : 4 colonnes contre 3 lignes.
3. $BC$ : $(2 \times 4)(4 \times 4)$, possible, taille $2 \times 4$.
4. $AC$ : $(3 \times 2)(4 \times 4)$, impossible : 2 colonnes contre 4 lignes.

L'exercice 2 montre qu'on peut avoir $AB$ possible et $BA$ impossible : encore une raison pour laquelle l'ordre compte.
