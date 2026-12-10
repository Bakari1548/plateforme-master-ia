## Exercice 1 — Trois variables (guidé)

Soit $f(x, y, z) = x^2 + 2y^2 + 3z^2 + xy - z$.

1. Calculez le gradient et trouvez le point critique.
2. Calculez la hessienne. Dépend-elle du point ?
3. Avec `np.linalg.eigvalsh`, calculez ses valeurs propres et concluez sur la nature du point critique.

### Correction

1. $\nabla f = (2x + y,\ 4y + x,\ 6z - 1)$. Les deux premières équations donnent $y = -2x$ puis $-8x + x = 0$, donc $x = y = 0$ ; la troisième donne $z = \dfrac{1}{6}$. Point critique : $(0, 0, \tfrac{1}{6})$.
2. $H = \begin{pmatrix} 2 & 1 & 0 \\ 1 & 4 & 0 \\ 0 & 0 & 6 \end{pmatrix}$, la même partout : $f$ est une fonction quadratique.
3. Valeurs propres : environ $1{,}59$ ; $4{,}41$ et $6$ (les deux premières valent $3 \pm \sqrt{2}$). Toutes positives : c'est un minimum, et il est global puisque $H$ est la même partout. Le test $D$ de la semaine 7 ne s'appliquait qu'à deux variables ; les valeurs propres marchent en toute dimension.

## Exercice 2 — Trois points critiques (à compléter)

Soit $f(x, y) = x^4 + y^4 - 4xy$.

1. Complétez : $\nabla f = (4x^3 - 4y,\ \ldots)$. Montrez que les points critiques sont $(0, 0)$, $(1, 1)$ et $(-1, -1)$.
2. Complétez : $H = \begin{pmatrix} 12x^2 & \ldots \\ \ldots & 12y^2 \end{pmatrix}$.
3. Classez chaque point critique avec les valeurs propres de $H$.

### Correction

1. $\nabla f = (4x^3 - 4y,\ 4y^3 - 4x)$. Il s'annule pour $y = x^3$ et $x = y^3$, donc $x = x^9$ : $x = 0$, $1$ ou $-1$, avec $y = x^3$, ce qui donne les trois points.
2. $H = \begin{pmatrix} 12x^2 & -4 \\ -4 & 12y^2 \end{pmatrix}$.
3. En $(0, 0)$ : $H = \begin{pmatrix} 0 & -4 \\ -4 & 0 \end{pmatrix}$, de valeurs propres $4$ et $-4$ : col. En $(1, 1)$ et en $(-1, -1)$ : $H = \begin{pmatrix} 12 & -4 \\ -4 & 12 \end{pmatrix}$, de valeurs propres $8$ et $16$ : deux minima, où $f$ vaut $1 + 1 - 4 = -2$.

## Exercice 3 — Newton contre la descente de gradient (libre)

Soit $f(x, y) = e^x - 2x + (y - 1)^2$.

1. Trouvez le minimum de $f$.
2. Écrivez le gradient et la hessienne. Montrez que le pas de Newton sur $x$ s'écrit $x \leftarrow x - \dfrac{e^x - 2}{e^x}$.
3. Partez de $(0, 0)$. Combien de pas de Newton faut-il pour approcher le minimum à $10^{-6}$ près ? Et combien de pas de descente de gradient avec $\eta = 0{,}1$ ?

### Correction

1. $\nabla f = (e^x - 2,\ 2(y - 1))$ s'annule en $(\ln 2,\ 1) \approx (0{,}693;\ 1)$. La hessienne y est positive : c'est le minimum.
2. $H = \begin{pmatrix} e^x & 0 \\ 0 & 2 \end{pmatrix}$, diagonale : le pas de Newton se fait séparément sur chaque variable, $x \leftarrow x - \dfrac{e^x - 2}{e^x}$ et $y \leftarrow y - \dfrac{2(y - 1)}{2} = 1$.
3. Newton : $y$ arrive à 1 dès le premier pas (la fonction est quadratique en $y$), et $x$ prend les valeurs $1$ ; $0{,}7358$ ; $0{,}6940$ ; $0{,}6931476$. L'écart passe de $0{,}31$ à $0{,}043$, puis $0{,}0009$, puis $4 \times 10^{-7}$ : **4 pas**. Le nombre de chiffres justes double à chaque pas près du minimum. La descente de gradient avec $\eta = 0{,}1$ en demande **63**. Newton coûte plus cher par pas (il faut la hessienne), mais ici la hessienne n'a que 4 coefficients.
