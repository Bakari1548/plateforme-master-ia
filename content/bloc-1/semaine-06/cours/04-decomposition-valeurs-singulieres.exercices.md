## Exercice 1 — Une SVD à la main (guidé)

Soit $A = \begin{pmatrix} 1 & 1 \\ 0 & 1 \\ 1 & 0 \end{pmatrix}$, une matrice $3 \times 2$.

1. Calculez $A^TA$.
2. Trouvez ses valeurs propres, puis les valeurs singulières de $A$.
3. Trouvez les vecteurs singuliers à droite $\vec{v}_1$ et $\vec{v}_2$.
4. Calculez $\vec{u}_1 = A\vec{v}_1 / \sigma_1$ et vérifiez que sa norme vaut 1. Comparez avec `np.linalg.svd`.

### Correction

1. $A^TA = \begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$.
2. Valeurs propres 3 et 1 (cours 1), donc $\sigma_1 = \sqrt{3} \approx 1{,}73$ et $\sigma_2 = 1$.
3. $\vec{v}_1 = \tfrac{1}{\sqrt{2}}(1, 1)$ et $\vec{v}_2 = \tfrac{1}{\sqrt{2}}(1, -1)$.
4. $A\vec{v}_1 = \tfrac{1}{\sqrt{2}}(2, 1, 1)$, donc $\vec{u}_1 = \tfrac{1}{\sqrt{6}}(2, 1, 1)$, de norme $\sqrt{\tfrac{4 + 1 + 1}{6}} = 1$ ✓. NumPy donne `s = [1.732 1.]` et les mêmes vecteurs, au signe près.

## Exercice 2 — Lire le rang dans la SVD (à compléter)

Soit $B = \begin{pmatrix} 1 & 2 & 3 \\ 2 & 4 & 6 \end{pmatrix}$.

1. Complétez : la deuxième ligne vaut $\ldots$ fois la première, donc le rang de $B$ vaut $\ldots$
2. Calculez les valeurs singulières avec `np.linalg.svd(B, compute_uv=False)`. Combien sont non nulles ?
3. Vérifiez que $\sigma_1^2$ est égal à la somme des carrés de tous les coefficients de $B$. Pourquoi ?

### Correction

1. La deuxième ligne vaut 2 fois la première : le rang vaut 1.
2. Environ $[8{,}367;\ 0]$ (la seconde s'affiche comme un nombre minuscule, de l'ordre de $10^{-16}$, à cause des arrondis) : une seule valeur singulière non nulle, rang 1 ✓.
3. $1 + 4 + 9 + 4 + 16 + 36 = 70$ et $8{,}367^2 \approx 70$ ✓. En général, la somme des carrés de tous les coefficients vaut $\sigma_1^2 + \sigma_2^2 + \cdots$ ; ici, il n'y a qu'une seule valeur singulière.

## Exercice 3 — Une matrice de notes (libre)

Quatre spectateurs notent trois films :

| Spectateur | Action | Comédie | Drame |
| ---------- | ------ | ------- | ----- |
| Awa        | 5      | 5       | 1     |
| Moussa     | 4      | 5       | 0     |
| Fatou      | 1      | 0       | 5     |
| Ibrahima   | 0      | 1       | 4     |

1. Calculez la SVD de cette matrice $4 \times 3$. Que valent les valeurs singulières ?
2. Regardez le premier et le deuxième vecteur singulier à droite (les lignes de `Vt`). Que représentent-ils ?
3. Que dit la troisième valeur singulière, comparée aux deux premières ?

### Correction

1. Environ $[9{,}75;\ 6{,}22;\ 1{,}11]$.
2. Le premier, environ $\pm(0{,}65;\ 0{,}72;\ 0{,}24)$, pèse surtout sur l'action et la comédie : c'est le **goût** partagé par Awa et Moussa. Le deuxième, environ $\pm(0{,}14;\ 0{,}21;\ -0{,}97)$, porte presque entièrement sur le drame, avec un signe opposé aux deux autres films : c'est le goût de Fatou et d'Ibrahima. Personne n'a écrit ces deux goûts dans le tableau : la SVD les a trouvés seule.
3. Elle est beaucoup plus petite : presque toute la structure des notes tient dans deux « goûts ». C'est l'idée des systèmes de recommandation, et de l'approximation de rang faible du cours 5.
