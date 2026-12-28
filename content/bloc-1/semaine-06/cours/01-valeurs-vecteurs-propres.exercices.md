## Exercice 1 — Valeurs et vecteurs propres pas à pas (guidé)

Soit $A = \begin{pmatrix} 5 & 2 \\ 2 & 2 \end{pmatrix}$.

1. Calculez $\det(A - \lambda I)$ et développez.
2. Trouvez les deux valeurs propres.
3. Pour chacune, trouvez un vecteur propre.
4. Vérifiez avec la trace et le déterminant, puis avec `np.linalg.eig`.

### Correction

1. $(5 - \lambda)(2 - \lambda) - 4 = \lambda^2 - 7\lambda + 6$.
2. $\lambda^2 - 7\lambda + 6 = (\lambda - 6)(\lambda - 1)$ : $\lambda_1 = 6$ et $\lambda_2 = 1$.
3. Pour $\lambda = 6$ : $A - 6I = \begin{pmatrix} -1 & 2 \\ 2 & -4 \end{pmatrix}$, donc $-x + 2y = 0$ et $\vec{v}_1 = (2, 1)$. Pour $\lambda = 1$ : $A - I = \begin{pmatrix} 4 & 2 \\ 2 & 1 \end{pmatrix}$, donc $2x + y = 0$ et $\vec{v}_2 = (1, -2)$.
4. Trace : $5 + 2 = 7 = 6 + 1$ ✓ ; déterminant : $10 - 4 = 6 = 6 \times 1$ ✓. NumPy donne les valeurs 6 et 1, et les vecteurs $(2, 1)/\sqrt{5}$ et $(1, -2)/\sqrt{5}$, au signe près. Remarquez que $\vec{v}_1 \cdot \vec{v}_2 = 2 - 2 = 0$ : la matrice est symétrique, et ses vecteurs propres sont orthogonaux (cours 3).

## Exercice 2 — Reconnaître un vecteur propre (à compléter)

Soit $B = \begin{pmatrix} 1 & 3 \\ 2 & 2 \end{pmatrix}$.

1. Complétez : $B\begin{pmatrix} 1 \\ 1 \end{pmatrix} = \begin{pmatrix} \ldots \\ \ldots \end{pmatrix}$. Est-ce un vecteur propre ? Si oui, de quelle valeur propre ?
2. Même question pour $\begin{pmatrix} 3 \\ -2 \end{pmatrix}$, puis pour $\begin{pmatrix} 1 \\ 0 \end{pmatrix}$.
3. Utilisez la trace pour retrouver la seconde valeur propre sans calcul.

### Correction

1. $B\begin{pmatrix} 1 \\ 1 \end{pmatrix} = \begin{pmatrix} 4 \\ 4 \end{pmatrix} = 4\begin{pmatrix} 1 \\ 1 \end{pmatrix}$ : oui, de valeur propre 4.
2. $B\begin{pmatrix} 3 \\ -2 \end{pmatrix} = \begin{pmatrix} 3 - 6 \\ 6 - 4 \end{pmatrix} = \begin{pmatrix} -3 \\ 2 \end{pmatrix} = -1 \times \begin{pmatrix} 3 \\ -2 \end{pmatrix}$ : oui, de valeur propre $-1$ (la matrice retourne cette direction). $B\begin{pmatrix} 1 \\ 0 \end{pmatrix} = \begin{pmatrix} 1 \\ 2 \end{pmatrix}$ n'est pas un multiple de $(1, 0)$ : ce n'est pas un vecteur propre.
3. La trace vaut $1 + 2 = 3$, donc $\lambda_2 = 3 - 4 = -1$ ✓. Et le déterminant $2 - 6 = -4 = 4 \times (-1)$ ✓.

## Exercice 3 — Valeurs propres et géométrie (libre)

Sans calculer de déterminant, donnez les valeurs et vecteurs propres de chaque transformation du plan, en raisonnant sur ce qu'elle fait :

1. la projection sur l'axe des $x$, $P = \begin{pmatrix} 1 & 0 \\ 0 & 0 \end{pmatrix}$ ;
2. la symétrie par rapport à la droite $y = x$, $S = \begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$ ;
3. l'agrandissement $2I$ ;
4. le cisaillement $\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$.

### Correction

1. L'axe des $x$ est laissé tel quel : valeur propre 1, vecteur $(1, 0)$. L'axe des $y$ est écrasé : valeur propre 0, vecteur $(0, 1)$.
2. La droite $y = x$ est inchangée : valeur propre 1, vecteur $(1, 1)$. La droite perpendiculaire $y = -x$ est retournée : valeur propre $-1$, vecteur $(1, -1)$.
3. Tous les vecteurs sont doublés : la seule valeur propre est 2, et **tout** vecteur non nul est vecteur propre.
4. L'axe des $x$ reste en place : valeur propre 1, vecteur $(1, 0)$. Mais c'est la seule direction : l'équation caractéristique $(1 - \lambda)^2 = 0$ donne la seule valeur 1, et $A - I = \begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}$ n'a qu'une droite de solutions. Nous verrons au cours 2 que cette matrice n'est pas diagonalisable.
