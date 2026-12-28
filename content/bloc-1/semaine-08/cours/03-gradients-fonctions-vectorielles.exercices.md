## Exercice 1 — Combiner les formules (guidé)

Soit $f(\vec{x}) = \vec{a}^T\vec{x} + \|\vec{x}\|^2$, avec $\vec{a} = (3, -1, 2)$.

1. Avec les formules du cours, donnez $\nabla f$.
2. Calculez $\nabla f(1, 1, 1)$.
3. Trouvez le point où le gradient s'annule. S'agit-il d'un minimum ?

### Correction

1. Le gradient d'une somme est la somme des gradients : $\nabla f = \vec{a} + 2\vec{x}$.
2. $\nabla f(1, 1, 1) = (3 + 2,\ -1 + 2,\ 2 + 2) = (5, 1, 4)$.
3. $\vec{a} + 2\vec{x} = \vec{0}$ donne $\vec{x} = -\dfrac{\vec{a}}{2} = (-1{,}5;\ 0{,}5;\ -1)$. La hessienne vaut $2I$ (cours 4), dont toutes les valeurs propres valent 2 : c'est un minimum, et il est global.

## Exercice 2 — Pénaliser les grands coefficients (à compléter)

Pour éviter qu'un modèle ait des coefficients démesurés, on ajoute une pénalité à l'erreur : $L(\vec{\theta}) = \|A\vec{\theta} - \vec{y}\|^2 + \lambda\|\vec{\theta}\|^2$, avec $\lambda > 0$. C'est la **régression ridge**, que vous retrouverez au bloc 2.

1. Complétez : $\nabla L = \ldots + 2\lambda\vec{\theta}$.
2. Montrez que le gradient s'annule quand $(A^TA + \lambda I)\vec{\theta} = A^T\vec{y}$.
3. Avec les salaires de la semaine 5 ($x = 1, 2, 3, 4$ ; $y = 2, 3, 5, 6$ ; $A$ a une colonne de 1 et une colonne de $x$) et $\lambda = 1$, calculez $\vec{\theta}$. Comparez avec la solution sans pénalité, $(0{,}5;\ 1{,}4)$.

### Correction

1. $\nabla L = 2A^T(A\vec{\theta} - \vec{y}) + 2\lambda\vec{\theta}$.
2. En annulant : $A^TA\vec{\theta} - A^T\vec{y} + \lambda\vec{\theta} = \vec{0}$, soit $(A^TA + \lambda I)\vec{\theta} = A^T\vec{y}$.
3. $A^TA = \begin{pmatrix} 4 & 10 \\ 10 & 30 \end{pmatrix}$ et $A^T\vec{y} = (16, 47)$. On résout $\begin{pmatrix} 5 & 10 \\ 10 & 31 \end{pmatrix}\vec{\theta} = (16, 47)$ : le déterminant vaut 55, et $\vec{\theta} = \dfrac{1}{55}(31 \times 16 - 10 \times 47,\ -10 \times 16 + 5 \times 47) = \left(\dfrac{26}{55}, \dfrac{75}{55}\right) \approx (0{,}473;\ 1{,}364)$. Les deux coefficients sont un peu plus petits que sans pénalité : la pénalité les tire vers 0.

## Exercice 3 — Entraîner une couche linéaire (libre)

On génère 50 exemples $\vec{x}_k$ au hasard dans $\mathbb{R}^2$, et des sorties exactes $\vec{y}_k = W^{\star}\vec{x}_k + \vec{b}^{\star}$, avec $W^{\star} = \begin{pmatrix} 2 & -1 \\ 0{,}5 & 1 \end{pmatrix}$ et $\vec{b}^{\star} = (1, -2)$. On veut retrouver $W^{\star}$ et $\vec{b}^{\star}$ en minimisant $L = \sum_k \|W\vec{x}_k + \vec{b} - \vec{y}_k\|^2$.

1. Montrez que $\dfrac{\partial L}{\partial W} = 2R^TX$ et $\nabla_{\vec{b}}L = 2\sum_k \vec{r}_k$, où les lignes de $X$ sont les $\vec{x}_k$ et celles de $R$ les résidus $\vec{r}_k = W\vec{x}_k + \vec{b} - \vec{y}_k$.
2. Faites un contrôle de gradient de ces deux formules en un point au hasard.
3. Partez de $W = 0$ et $\vec{b} = \vec{0}$, et faites 500 pas de descente avec $\eta = 0{,}005$. Retrouvez-vous $W^_$ et $\vec{b}^_$ ?

### Correction

1. Pour un exemple, le cours donne $2\vec{r}_k\vec{x}_k^T$ ; la somme sur les exemples s'écrit $2R^TX$. Pour le biais, $\vec{r}_k = W\vec{x}_k + \vec{b} - \vec{y}_k$ a pour jacobienne l'identité par rapport à $\vec{b}$ : le gradient de $\|\vec{r}_k\|^2$ est $2\vec{r}_k$, et on additionne.
2. Avec `gradient_numerique` du cours, les erreurs relatives sont de l'ordre de $10^{-10}$ ou moins.
3. Avec un tirage `np.random.default_rng(0).normal(size=(50, 2))`, on obtient $W \approx \begin{pmatrix} 2 & -1 \\ 0{,}5 & 1 \end{pmatrix}$ et $\vec{b} \approx (1, -2)$ à $10^{-4}$ près. Les données étant exactes, la descente retrouve les vrais paramètres. Au bloc 3, la même boucle entraînera des couches empilées, avec des activations entre elles.
