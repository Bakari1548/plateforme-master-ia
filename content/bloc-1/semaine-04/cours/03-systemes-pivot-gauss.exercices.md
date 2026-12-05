## Exercice 1 — Un système 2 × 2, trois regards (guidé)

Soit le système $\begin{cases} x + 2y = 4 \\ 3x - y = 5 \end{cases}$.

1. Résolvez-le par le pivot de Gauss, avec la matrice augmentée.
2. Vérifiez la solution dans les deux équations.
3. Écrivez le résultat comme une combinaison des colonnes de $A$.

### Correction

1. $\left(\begin{array}{cc|c} 1 & 2 & 4 \\ 3 & -1 & 5 \end{array}\right)$. Avec $L_2 \leftarrow L_2 - 3L_1$ : $(3, -1 \mid 5) - 3 \times (1, 2 \mid 4) = (0, -7 \mid -7)$, donc $y = 1$. Puis $x + 2 = 4$, donc $x = 2$.
2. $2 + 2 \times 1 = 4$ ✓ et $3 \times 2 - 1 = 5$ ✓.
3. $2 \begin{pmatrix} 1 \\ 3 \end{pmatrix} + 1 \begin{pmatrix} 2 \\ -1 \end{pmatrix} = \begin{pmatrix} 4 \\ 5 \end{pmatrix}$ : la solution donne les coefficients qui fabriquent $\vec{b}$ à partir des colonnes.

## Exercice 2 — Un système 3 × 3 (à compléter)

Résolvez :

$$
\begin{cases} x + 2y + z = 4 \\ 2x + 5y + 3z = 10 \\ x + 3y + 4z = 8 \end{cases}
$$

1. Complétez la première étape : $L_2 \leftarrow L_2 - \ldots L_1$ et $L_3 \leftarrow L_3 - \ldots L_1$. Écrivez la nouvelle matrice augmentée.
2. Éliminez $y$ de la ligne 3.
3. Remontez pour trouver $z$, $y$, puis $x$, et vérifiez.

### Correction

1. $L_2 \leftarrow L_2 - 2L_1$ et $L_3 \leftarrow L_3 - 1L_1$ :

$$
\left(\begin{array}{ccc|c} 1 & 2 & 1 & 4 \\ 0 & 1 & 1 & 2 \\ 0 & 1 & 3 & 4 \end{array}\right)
$$

2. $L_3 \leftarrow L_3 - L_2$ donne $(0 \;\; 0 \;\; 2 \mid 2)$.
3. $2z = 2$, donc $z = 1$ ; $y + z = 2$, donc $y = 1$ ; $x + 2 + 1 = 4$, donc $x = 1$. Vérification : $1 + 2 + 1 = 4$ ✓, $2 + 5 + 3 = 10$ ✓, $1 + 3 + 4 = 8$ ✓.

## Exercice 3 — Combien de solutions ? (libre)

Pour chaque système, dites s'il a une, aucune ou une infinité de solutions, et donnez-les quand elles existent.

1. $\begin{cases} x + y = 3 \\ x - y = 1 \end{cases}$
2. $\begin{cases} x - 2y = 1 \\ -2x + 4y = 3 \end{cases}$
3. $\begin{cases} x + y + z = 2 \\ 2x + 2y + 2z = 4 \end{cases}$

### Correction

1. **Une solution.** En additionnant les deux lignes : $2x = 4$, donc $x = 2$, puis $y = 1$.
2. **Aucune solution.** $L_2 \leftarrow L_2 + 2L_1$ donne $(0 \;\; 0 \mid 5)$, soit $0 = 5$ : impossible. Les deux droites sont parallèles.
3. **Une infinité.** La deuxième équation est la première multipliée par 2 ; il reste $x + y + z = 2$, avec deux inconnues libres. En posant $y = s$ et $z = t$ : $x = 2 - s - t$. Les solutions sont les points $(2 - s - t,\ s,\ t)$, qui forment un plan de l'espace.
