## Exercice 1 — Un budget de production (guidé)

Une entreprise produit $f(x, y) = \sqrt{xy}$ unités avec $x$ heures de machine (à 2 € l'heure) et $y$ heures de travail (à 1 € l'heure). Son budget est de 12 €.

1. Écrivez la contrainte $g(x, y) = 0$.
2. Calculez $\nabla f$ et $\nabla g$, et écrivez la condition de Lagrange. Déduisez-en une relation entre $x$ et $y$.
3. Trouvez l'optimum, la production maximale et le multiplicateur $\lambda$.
4. Vérifiez l'interprétation de $\lambda$ : quelle production obtient-on avec un budget de 13 € ?

### Correction

1. $g(x, y) = 2x + y - 12 = 0$.
2. $\nabla f = \left(\dfrac{1}{2}\sqrt{\dfrac{y}{x}} \,;\, \dfrac{1}{2}\sqrt{\dfrac{x}{y}}\right)$ et $\nabla g = (2, 1)$. En divisant les deux équations $\dfrac{1}{2}\sqrt{y/x} = 2\lambda$ et $\dfrac{1}{2}\sqrt{x/y} = \lambda$, on obtient $\dfrac{y}{x} = 2$, soit $y = 2x$ : on dépense autant d'argent pour chaque ressource.
3. $2x + 2x = 12$, donc $x = 3$, $y = 6$, et $f = \sqrt{18} \approx 4{,}243$. Le multiplicateur vaut $\lambda = \dfrac{1}{2}\sqrt{\dfrac{3}{6}} \approx 0{,}354$.
4. Avec 13 €, $x = 3{,}25$ et $y = 6{,}5$, d'où $f = \sqrt{21{,}125} \approx 4{,}596$ : la production augmente de 0,353, très proche de $\lambda$. Un euro de plus rapporte environ 0,35 unité.

## Exercice 2 — Un portefeuille de risque minimal (à compléter)

On place une fraction $w_1$ de son argent sur un actif de volatilité 10 % et $w_2$ sur un actif de volatilité 20 %, indépendants. La variance du portefeuille vaut $(0{,}1\,w_1)^2 + (0{,}2\,w_2)^2$, et l'on impose $w_1 + w_2 = 1$.

1. Résolvez le problème à la main avec la méthode de Lagrange.
2. Complétez le code pour vérifier le résultat :

```python
import numpy as np
from scipy.optimize import minimize

variance = lambda w: (0.1 * w[0]) ** 2 + (0.2 * w[1]) ** 2
contrainte = ...                       # le dictionnaire qui impose w1 + w2 = 1
res = minimize(variance, x0=[0.5, 0.5], constraints=[contrainte])
print(np.round(res.x, 3), round(np.sqrt(res.fun), 4))
```

3. La volatilité du portefeuille est-elle plus petite que celle du meilleur actif seul ? Pourquoi ?

### Correction

1. $\nabla(\text{variance}) = (0{,}02\,w_1 \,;\, 0{,}08\,w_2) = \lambda(1, 1)$, donc $w_1 = 4w_2$. Avec $w_1 + w_2 = 1$ : $w_1 = 0{,}8$ et $w_2 = 0{,}2$.
2. `contrainte = {"type": "eq", "fun": lambda w: w[0] + w[1] - 1}`. On obtient `[0.8 0.2]` et une volatilité de 0,0894.
3. Oui : 8,94 % contre 10 %. Les deux actifs étant indépendants, leurs fluctuations se compensent en partie : c'est le principe de la diversification. Ce raisonnement est celui de la théorie du portefeuille de Markowitz ; il ne constitue pas un conseil d'investissement.

## Exercice 3 — Ridge comme contrainte (libre)

On veut vérifier numériquement que la régression ridge est équivalente à une contrainte sur la norme des poids.

1. Sur le jeu `load_diabetes` (variables et cible centrées, variables standardisées), calculez les poids ridge pour $\lambda = 1\,000$ avec la formule $w = (X^\top X + \lambda I)^{-1} X^\top y$. Notez $t = \|w\|^2$.
2. Minimisez la perte $\|Xw - y\|^2$ sous la contrainte $\|w\|^2 \leq t$ avec `minimize(..., method="SLSQP")`. Comparez les poids obtenus avec ceux de ridge.
3. Comparez $t$ à la norme au carré des poids des moindres carrés ordinaires. La contrainte est-elle active ?

### Correction

```python
import numpy as np
from scipy.optimize import minimize
from sklearn.datasets import load_diabetes

X, y = load_diabetes(return_X_y=True)
X = (X - X.mean(axis=0)) / X.std(axis=0)
y = y - y.mean()

w_ridge = np.linalg.solve(X.T @ X + 1000 * np.eye(10), X.T @ y)
t = np.sum(w_ridge ** 2)
contrainte = {"type": "ineq", "fun": lambda w: t - np.sum(w ** 2)}
res = minimize(lambda w: np.sum((X @ w - y) ** 2), np.zeros(10), method="SLSQP",
               constraints=[contrainte], options={"maxiter": 500, "ftol": 1e-10})
print(round(t, 1))                                   # 301.2
print(np.abs(res.x - w_ridge).max())                 # de l'ordre de 1e-5
print(round(np.sum(np.linalg.lstsq(X, y, rcond=None)[0] ** 2), 1))   # 4295.1
```

1. et 2. $t \approx 301{,}2$, et les poids obtenus sous contrainte coïncident avec ceux de ridge, à $10^{-5}$ près.
2. Les moindres carrés ordinaires ont une norme au carré de 4 295, bien plus grande que $t$ : la contrainte est active, et l'optimum est sur le bord de la boule. Le $\lambda = 1\,000$ de ridge est exactement le multiplicateur de Lagrange de cette contrainte.
