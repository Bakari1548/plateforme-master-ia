## Exercice 1 — Déterminant et inverse (guidé)

Soit $A = \begin{pmatrix} 4 & 7 \\ 2 & 6 \end{pmatrix}$.

1. Calculez $\det A$. La matrice est-elle inversible ?
2. Appliquez la formule pour obtenir $A^{-1}$ : échangez la diagonale, changez le signe des deux autres coefficients, divisez par le déterminant.
3. Vérifiez que $AA^{-1} = I$.
4. Par quel facteur $A$ multiplie-t-elle les aires ?

### Correction

1. $\det A = 4 \times 6 - 7 \times 2 = 24 - 14 = 10 \neq 0$ : $A$ est inversible.
2. $A^{-1} = \dfrac{1}{10}\begin{pmatrix} 6 & -7 \\ -2 & 4 \end{pmatrix} = \begin{pmatrix} 0{,}6 & -0{,}7 \\ -0{,}2 & 0{,}4 \end{pmatrix}$.
3. $AA^{-1} = \begin{pmatrix} 4 \times 0{,}6 + 7 \times (-0{,}2) & 4 \times (-0{,}7) + 7 \times 0{,}4 \\ 2 \times 0{,}6 + 6 \times (-0{,}2) & 2 \times (-0{,}7) + 6 \times 0{,}4 \end{pmatrix} = \begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix}$ ✓.
4. Par $|\det A| = 10$ : le carré unité devient un parallélogramme d'aire 10.

## Exercice 2 — Quand l'inverse disparaît (à compléter)

Soit $M_k = \begin{pmatrix} 1 & k \\ 2 & 4 \end{pmatrix}$, où $k$ est un nombre.

1. Complétez : $\det M_k = 1 \times \ldots - k \times \ldots = \ldots$
2. Pour quelle valeur de $k$ la matrice n'est-elle pas inversible ?
3. Pour cette valeur, montrez que les colonnes sont colinéaires et décrivez ce que la matrice fait au plan.
4. Pour $k = 1$, calculez $M_1^{-1}$.

### Correction

1. $\det M_k = 1 \times 4 - k \times 2 = 4 - 2k$.
2. $4 - 2k = 0$ pour $k = 2$.
3. $M_2 = \begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}$ : la deuxième colonne $(2, 4)$ vaut deux fois la première $(1, 2)$. La matrice écrase tout le plan sur la droite de direction $(1, 2)$, c'est-à-dire la droite $y = 2x$ : c'est la matrice $B$ du cours.
4. $\det M_1 = 4 - 2 = 2$, donc $M_1^{-1} = \dfrac{1}{2}\begin{pmatrix} 4 & -1 \\ -2 & 1 \end{pmatrix} = \begin{pmatrix} 2 & -0{,}5 \\ -1 & 0{,}5 \end{pmatrix}$.

## Exercice 3 — Un déterminant 3 × 3 et des propriétés (libre)

1. Calculez $\det \begin{pmatrix} 1 & 2 & 0 \\ 0 & 1 & 3 \\ 2 & 0 & 1 \end{pmatrix}$ en développant selon la première ligne, puis vérifiez avec `np.linalg.det`.
2. Sans calcul de produit, donnez $\det(AB)$ si $\det A = 3$ et $\det B = -2$. Que signifie le signe obtenu ?
3. Sachant $\det A = 3$, que vaut $\det(A^{-1})$ ?

### Correction

1. $1 \times (1 \times 1 - 3 \times 0) - 2 \times (0 \times 1 - 3 \times 2) + 0 \times (\ldots) = 1 - 2 \times (-6) = 1 + 12 = 13$. `np.linalg.det` renvoie environ `13.0`.
2. $\det(AB) = 3 \times (-2) = -6$ : l'enchaînement multiplie les aires par 6 et **retourne** le plan (comme un miroir), à cause du signe négatif apporté par $B$.
3. $\det(A^{-1}) = 1/3$ : si $A$ multiplie les aires par 3, la transformation qui la défait les divise par 3.
