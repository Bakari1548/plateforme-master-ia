## Exercice 1 — Deux contraintes actives (guidé)

On minimise $f(x, y) = x^2 + y^2$ sous les contraintes $x + y \geq 2$ et $x \leq 0{,}5$.

1. Écrivez les deux contraintes sous la forme $g_i \leq 0$.
2. Sans la deuxième contrainte, l'optimum serait $(1, 1)$ (exemple du cours). Respecte-t-il $x \leq 0{,}5$ ?
3. On suppose les deux contraintes actives. Trouvez le point, puis les multiplicateurs avec la condition de stationnarité.
4. Vérifiez toutes les conditions KKT et donnez la valeur optimale.

### Correction

1. $g_1 = 2 - x - y \leq 0$ et $g_2 = x - 0{,}5 \leq 0$.
2. Non : $x = 1 > 0{,}5$.
3. $x = 0{,}5$ et $x + y = 2$, donc $y = 1{,}5$. Stationnarité : $(2x, 2y) + \lambda_1(-1, -1) + \lambda_2(1, 0) = \vec{0}$, soit $(1, 3) + \lambda_1(-1, -1) + \lambda_2(1, 0) = \vec{0}$. La deuxième coordonnée donne $\lambda_1 = 3$, la première $1 - 3 + \lambda_2 = 0$, donc $\lambda_2 = 2$.
4. Les contraintes sont satisfaites (actives), $\lambda_1 = 3 \geq 0$ et $\lambda_2 = 2 \geq 0$, la complémentarité est vraie puisque les deux contraintes sont actives. Le problème est convexe : $(0{,}5 ;\ 1{,}5)$ est le minimum, de valeur $0{,}25 + 2{,}25 = 2{,}5$. (`scipy.optimize.minimize` donne le même point.)

## Exercice 2 — Tracer une fonction duale (à compléter)

On minimise $f(x) = (x - 2)^2$ sous $x \leq 1$.

1. Donnez la solution et la valeur optimale à vue.
2. Le lagrangien vaut $\mathcal{L}(x, \lambda) = (x - 2)^2 + \lambda(x - 1)$. Pour $\lambda$ fixé, trouvez le $x$ qui le minimise et déduisez-en $d(\lambda)$.
3. Complétez le code pour tracer $d(\lambda)$ et trouver son maximum :

```python
import numpy as np
import matplotlib.pyplot as plt

lambdas = np.linspace(0, 5, 501)
x_min = 2 - lambdas / 2
d = ...
plt.plot(lambdas, d)
plt.axhline(1, linestyle="--")          # valeur optimale du problème de départ
print(lambdas[np.argmax(d)], d.max())
```

4. La dualité forte est-elle vérifiée ? Interprétez le multiplicateur optimal.

### Correction

1. Le minimum libre, $x = 2$, est interdit : la solution est sur le bord, $x^* = 1$, avec $f^* = 1$.
2. $\dfrac{\partial\mathcal{L}}{\partial x} = 2(x - 2) + \lambda = 0$ donne $x = 2 - \lambda/2$. En remplaçant : $d(\lambda) = \dfrac{\lambda^2}{4} + \lambda\left(1 - \dfrac{\lambda}{2}\right) = \lambda - \dfrac{\lambda^2}{4}$.
3. `d = (x_min - 2) ** 2 + lambdas * (x_min - 1)`. Le maximum est atteint en $\lambda = 2$, où $d = 1$.
4. Oui : $\max d = 1 = f^_$. Le multiplicateur $\lambda^_ = 2$ est le prix de la contrainte : avec $x \leq 1{,}1$, l'optimum vaut $0{,}9^2 = 0{,}81$, une baisse de $0{,}19 \approx 2 \times 0{,}1$.

## Exercice 3 — Le dual d'une toute petite SVM (libre)

Cet exercice anticipe les SVM de la semaine 18. Une SVM cherche une frontière $wx + b = 0$ qui sépare deux classes avec la plus grande marge, sous les contraintes $y_i(wx_i + b) \geq 1$. En dimension 1, on prend deux points : $x_1 = 1$ de classe $y_1 = -1$ et $x_2 = 3$ de classe $y_2 = +1$. Le problème de départ (minimiser $\tfrac{1}{2}w^2$ sous ces contraintes) a pour solution $w = 1$ et $b = -2$.

1. Écrivez le problème dual : maximiser $\alpha_1 + \alpha_2 - \tfrac{1}{2}\sum_{i, j}\alpha_i\alpha_j y_iy_jx_ix_j$ sous $\alpha_1 y_1 + \alpha_2 y_2 = 0$ et $\alpha_i \geq 0$.
2. Utilisez la contrainte pour poser $\alpha_1 = \alpha_2 = \alpha$, et résolvez.
3. Retrouvez $w = \sum_i \alpha_i y_i x_i$ et $b$ (à partir de $y_2(wx_2 + b) = 1$). Comparez avec la solution du problème de départ.
4. Ajoutez un troisième point $x_3 = 5$ de classe $+1$. Sans calcul, que vaut $\alpha_3$ ? Pourquoi ?

### Correction

1. La contrainte d'égalité donne $-\alpha_1 + \alpha_2 = 0$.
2. $\sum_{i, j}\alpha_i\alpha_jy_iy_jx_ix_j = \alpha^2\big(1 \times 1 + 3 \times 3 + 2 \times (-1)(1)(1)(3)\big) = \alpha^2(1 + 9 - 6) = 4\alpha^2$. On maximise $2\alpha - 2\alpha^2$ : la dérivée $2 - 4\alpha$ s'annule en $\alpha = 0{,}5$.
3. $w = 0{,}5 \times (-1) \times 1 + 0{,}5 \times (+1) \times 3 = 1$, puis $1 \times 3 + b = 1$ donne $b = -2$. On retrouve exactement la solution du problème de départ, à partir du seul dual.
4. $\alpha_3 = 0$ : le point $x_3 = 5$ a un score $5 - 2 = 3 > 1$, il est hors de la marge. Sa contrainte est inactive, donc, par complémentarité, son multiplicateur est nul : ce n'est pas un vecteur de support, et la solution ne change pas.
