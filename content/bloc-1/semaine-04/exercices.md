## Exercice 1 — Série mélangée : tourner puis agrandir

Faites cette série en fin de semaine, sans relire les cours : elle mélange les notions de la semaine et quelques rappels des semaines précédentes.

Soit $R$ la rotation de 90° et $D = 2I$ l'agrandissement de rapport 2.

1. Écrivez la matrice $M$ de la transformation « tourner de 90°, puis agrandir ».
2. Calculez $\det M$ et interprétez-le.
3. $M$ est-elle inversible ? Si oui, donnez $M^{-1}$ et décrivez-la en mots.

### Correction

1. On lit de droite à gauche : $M = DR = \begin{pmatrix} 2 & 0 \\ 0 & 2 \end{pmatrix}\begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix} = \begin{pmatrix} 0 & -2 \\ 2 & 0 \end{pmatrix}$.
2. $\det M = 0 \times 0 - (-2) \times 2 = 4$ : les aires sont multipliées par 4 (les longueurs par 2, donc les aires par $2^2$), sans retournement. On retrouve $\det D \times \det R = 4 \times 1$.
3. Oui, $\det M \neq 0$. $M^{-1} = \dfrac{1}{4}\begin{pmatrix} 0 & 2 \\ -2 & 0 \end{pmatrix} = \begin{pmatrix} 0 & 0{,}5 \\ -0{,}5 & 0 \end{pmatrix}$ : réduire de moitié, puis tourner de 90° dans l'autre sens. On défait les étapes dans l'ordre inverse.

## Exercice 2 — Série mélangée : famille libre ou liée ?

Les vecteurs $(1, 2, 1)$, $(0, 1, 1)$ et $(1, 3, 2)$ forment-ils une base de $\mathbb{R}^3$ ? Répondez avec un déterminant, puis retrouvez la relation entre eux.

### Correction

On range les vecteurs en colonnes et on développe selon la première ligne :

$$
\det \begin{pmatrix} 1 & 0 & 1 \\ 2 & 1 & 3 \\ 1 & 1 & 2 \end{pmatrix} = 1(1 \times 2 - 3 \times 1) - 0 + 1(2 \times 1 - 1 \times 1) = -1 + 1 = 0
$$

Le déterminant est nul : la famille est liée, ce n'est pas une base. En effet, $(1, 3, 2) = (1, 2, 1) + (0, 1, 1)$ (semaine 3, cours 3).

## Exercice 3 — Série mélangée : un système et ses colonnes

Résolvez $\begin{cases} x + y = 5 \\ 2x - y = 1 \end{cases}$, puis écrivez $(5, 1)$ comme combinaison linéaire des colonnes de la matrice du système.

### Correction

En additionnant les deux lignes : $3x = 6$, donc $x = 2$, puis $y = 3$. Vérification : $2 + 3 = 5$ ✓ et $4 - 3 = 1$ ✓. Donc $2 \begin{pmatrix} 1 \\ 2 \end{pmatrix} + 3 \begin{pmatrix} 1 \\ -1 \end{pmatrix} = \begin{pmatrix} 5 \\ 1 \end{pmatrix}$.

## Exercice 4 — Rappel de la semaine 1 : dériver un produit

Dérivez $f(x) = x\,e^{2x}$. Indice : $(e^{2x})' = 2e^{2x}$.

### Correction

Règle du produit avec $u = x$ et $v = e^{2x}$ : $u' = 1$ et $v' = 2e^{2x}$. Donc $f'(x) = e^{2x} + 2x\,e^{2x} = (1 + 2x)\,e^{2x}$.

## Exercice 5 — Rappel de la semaine 2 : des formes de tableaux

Un tableau `X` a la forme `(100, 3)` et une matrice `W` la forme `(3, 2)`. Donnez la forme de `X @ W`, de `X.mean(axis=0)` et de `X - X.mean(axis=0)`.

### Correction

- `X @ W` : $(100 \times 3)(3 \times 2)$ donne `(100, 2)`.
- `X.mean(axis=0)` : une moyenne par colonne, donc `(3,)`.
- `X - X.mean(axis=0)` : par broadcasting, la ligne `(3,)` est retirée de chacune des 100 lignes, d'où `(100, 3)`.
