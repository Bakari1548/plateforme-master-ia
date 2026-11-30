## Exercice 1 — Dérivée d'un produit

Calculez la dérivée de $f(x) = x^3 \ln x$, pour $x > 0$, et écrivez-la sous forme factorisée.

### Correction

On pose $u = x^3$ et $v = \ln x$, donc $u' = 3x^2$ et $v' = \dfrac{1}{x}$.

$$
f'(x) = 3x^2 \ln x + x^3 \cdot \frac{1}{x} = 3x^2 \ln x + x^2 = x^2 (3 \ln x + 1)
$$

## Exercice 2 — Une intégrale simple

Calculez $\displaystyle \int_0^{\pi} \sin x \, dx$.

### Correction

Une primitive de $\sin x$ est $-\cos x$ :

$$
\int_0^{\pi} \sin x \, dx = \big[-\cos x\big]_0^{\pi} = -\cos \pi + \cos 0 = 1 + 1 = 2
$$

## Exercice 3 — Produit de matrices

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
