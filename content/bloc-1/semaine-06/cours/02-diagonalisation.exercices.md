## Exercice 1 — Diagonaliser une matrice (guidé)

Soit $A = \begin{pmatrix} 5 & 2 \\ 2 & 2 \end{pmatrix}$, de valeurs propres 6 et 1, et de vecteurs propres $(2, 1)$ et $(1, -2)$ (exercice 1 du cours 1).

1. Écrivez $P$ et $D$.
2. Calculez $P^{-1}$.
3. Vérifiez que $PDP^{-1} = A$ avec NumPy.
4. Calculez $A^4$ avec $PD^4P^{-1}$, et comparez avec `np.linalg.matrix_power(A, 4)`.

### Correction

1. $P = \begin{pmatrix} 2 & 1 \\ 1 & -2 \end{pmatrix}$ et $D = \begin{pmatrix} 6 & 0 \\ 0 & 1 \end{pmatrix}$.
2. $\det P = -4 - 1 = -5$, donc $P^{-1} = \dfrac{1}{-5}\begin{pmatrix} -2 & -1 \\ -1 & 2 \end{pmatrix} = \dfrac{1}{5}\begin{pmatrix} 2 & 1 \\ 1 & -2 \end{pmatrix}$.
3. `np.allclose(P @ D @ np.linalg.inv(P), A)` renvoie `True`.
4. $D^4 = \begin{pmatrix} 1\,296 & 0 \\ 0 & 1 \end{pmatrix}$, et $PD^4P^{-1} = \dfrac{1}{5}\begin{pmatrix} 2 \times 1\,296 \times 2 + 1 & 2 \times 1\,296 - 2 \\ 1\,296 \times 2 - 2 & 1\,296 + 4 \end{pmatrix} = \begin{pmatrix} 1\,037 & 518 \\ 518 & 260 \end{pmatrix}$, comme `matrix_power`.

## Exercice 2 — Une chaîne de Markov (à compléter)

Un service de location de vélos a deux stations, A et B. Chaque jour, 30 % des vélos de A finissent à B, et 10 % des vélos de B finissent à A.

1. Complétez la matrice de transition (colonnes : d'où viennent les vélos) : $M = \begin{pmatrix} 0{,}7 & \ldots \\ \ldots & 0{,}9 \end{pmatrix}$.
2. Vérifiez que 1 est valeur propre, et trouvez le vecteur propre associé.
3. Quelle proportion de vélos se trouvera à chaque station à long terme ?
4. Vérifiez par une simulation de 50 jours en partant de tous les vélos en A.

### Correction

1. $M = \begin{pmatrix} 0{,}7 & 0{,}1 \\ 0{,}3 & 0{,}9 \end{pmatrix}$ : chaque colonne somme à 1.
2. $M - I = \begin{pmatrix} -0{,}3 & 0{,}1 \\ 0{,}3 & -0{,}1 \end{pmatrix}$ a un déterminant nul, donc 1 est valeur propre. On résout $-0{,}3x + 0{,}1y = 0$ : $y = 3x$, et le vecteur propre est $(1, 3)$.
3. En divisant par $1 + 3 = 4$ : un quart des vélos en A, trois quarts en B. L'autre valeur propre vaut $0{,}6$ (la trace vaut $1{,}6$), donc l'écart à l'équilibre est divisé par environ 1,7 chaque jour.
4. `x = np.array([1.0, 0.0])` puis 50 fois `x = M @ x` donne `[0.25 0.75]`.

## Exercice 3 — Croissance ou extinction (libre)

On modélise une population de criquets en deux classes, les jeunes $j$ et les adultes $a$. Chaque saison, chaque adulte produit 4 jeunes ; un quart des jeunes deviennent adultes, et les adultes meurent :

$$
\begin{pmatrix} j \\ a \end{pmatrix}_{k+1} = \begin{pmatrix} 0 & 4 \\ 0{,}25 & 0 \end{pmatrix}\begin{pmatrix} j \\ a \end{pmatrix}_k
$$

1. Calculez les valeurs propres. Que prévoyez-vous à long terme ?
2. Simulez 10 saisons à partir de 100 jeunes et 0 adulte. Qu'observez-vous ?
3. Que se passe-t-il si chaque adulte ne produit que 2 jeunes ?

### Correction

1. $\lambda^2 - 1 = 0$, donc $\lambda = 1$ et $\lambda = -1$. Aucune valeur propre ne dépasse 1 en valeur absolue, et aucune n'est plus petite : la population ne croît ni ne s'éteint.
2. Elle oscille : (100, 0), (0, 25), (100, 0), (0, 25)… La valeur propre $-1$ crée ce va-et-vient d'une saison à l'autre.
3. La matrice devient $\begin{pmatrix} 0 & 2 \\ 0{,}25 & 0 \end{pmatrix}$, avec $\lambda^2 = 0{,}5$, donc $\lambda \approx \pm 0{,}71$. Toutes les valeurs propres sont plus petites que 1 en valeur absolue : la population s'éteint, divisée par environ 1,4 chaque saison. C'est le même mécanisme que les gradients qui s'éteignent dans un réseau récurrent.
