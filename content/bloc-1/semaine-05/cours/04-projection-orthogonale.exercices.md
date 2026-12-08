## Exercice 1 — Projeter et mesurer la distance (guidé)

Soit la droite portée par $\vec{a} = (3, 4)$ et le point $\vec{b} = (5, 0)$.

1. Calculez $t = \dfrac{\vec{a} \cdot \vec{b}}{\vec{a} \cdot \vec{a}}$, puis la projection $\vec{p} = t\vec{a}$.
2. Calculez le reste $\vec{r} = \vec{b} - \vec{p}$ et vérifiez qu'il est perpendiculaire à $\vec{a}$.
3. Quelle est la distance du point $\vec{b}$ à la droite ?
4. Vérifiez le théorème de Pythagore : $\|\vec{b}\|^2 = \|\vec{p}\|^2 + \|\vec{r}\|^2$.

### Correction

1. $\vec{a} \cdot \vec{b} = 15$ et $\vec{a} \cdot \vec{a} = 25$, donc $t = 0{,}6$ et $\vec{p} = (1{,}8;\ 2{,}4)$.
2. $\vec{r} = (5 - 1{,}8;\ 0 - 2{,}4) = (3{,}2;\ -2{,}4)$, et $\vec{r} \cdot \vec{a} = 9{,}6 - 9{,}6 = 0$ ✓.
3. $\|\vec{r}\| = \sqrt{10{,}24 + 5{,}76} = \sqrt{16} = 4$.
4. $\|\vec{b}\|^2 = 25$, $\|\vec{p}\|^2 = 3{,}24 + 5{,}76 = 9$ et $\|\vec{r}\|^2 = 16$ : $9 + 16 = 25$ ✓.

## Exercice 2 — La matrice de projection (à compléter)

On projette sur la droite portée par $\vec{a} = (1, 2)$.

1. Complétez : $\vec{a}\vec{a}^T = \begin{pmatrix} 1 & \ldots \\ \ldots & 4 \end{pmatrix}$ et $\vec{a}^T\vec{a} = \ldots$, donc $P = \ldots$
2. Calculez $P\begin{pmatrix} 5 \\ 0 \end{pmatrix}$ et vérifiez avec la formule de la projection.
3. Vérifiez que $P^2 = P$.
4. Que vaut $P\begin{pmatrix} -2 \\ 1 \end{pmatrix}$ ? Expliquez sans calcul.

### Correction

1. $\vec{a}\vec{a}^T = \begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}$ et $\vec{a}^T\vec{a} = 5$, donc $P = \dfrac{1}{5}\begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}$.
2. $P\begin{pmatrix} 5 \\ 0 \end{pmatrix} = \begin{pmatrix} 1 \\ 2 \end{pmatrix}$. Avec la formule : $\dfrac{(1, 2) \cdot (5, 0)}{5}(1, 2) = 1 \times (1, 2)$ ✓.
3. $P^2 = \dfrac{1}{25}\begin{pmatrix} 1 + 4 & 2 + 8 \\ 2 + 8 & 4 + 16 \end{pmatrix} = \dfrac{1}{25}\begin{pmatrix} 5 & 10 \\ 10 & 20 \end{pmatrix} = P$ ✓.
4. $(-2, 1)$ est perpendiculaire à $(1, 2)$ : son ombre sur la droite est nulle, donc $P\begin{pmatrix} -2 \\ 1 \end{pmatrix} = \begin{pmatrix} 0 \\ 0 \end{pmatrix}$. Ce vecteur est dans le noyau de $P$.

## Exercice 3 — Projeter sur un plan (libre)

Projetez $\vec{b} = (2, 0, 4)$ sur le plan engendré par $(1, 1, 0)$ et $(0, 1, 1)$, à la main avec les équations normales, puis vérifiez avec NumPy que le reste est orthogonal aux deux vecteurs.

### Correction

$A = \begin{pmatrix} 1 & 0 \\ 1 & 1 \\ 0 & 1 \end{pmatrix}$, $A^TA = \begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$ et $A^T\vec{b} = \begin{pmatrix} 2 \\ 4 \end{pmatrix}$.

On résout $2\hat{x}_1 + \hat{x}_2 = 2$ et $\hat{x}_1 + 2\hat{x}_2 = 4$ : $\hat{x} = (0, 2)$.

Projection : $\vec{p} = 0 \times (1, 1, 0) + 2 \times (0, 1, 1) = (0, 2, 2)$. Reste : $\vec{r} = (2, -2, 2)$. Vérification : $(2, -2, 2) \cdot (1, 1, 0) = 0$ et $(2, -2, 2) \cdot (0, 1, 1) = 0$ ✓. Avec NumPy, `A.T @ (b - A @ x_hat)` renvoie `[0. 0.]`.
