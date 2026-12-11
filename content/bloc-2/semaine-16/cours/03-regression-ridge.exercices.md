## Exercice 1 — Ridge à la main (guidé)

Pour deux variables centrées, on a $X^\top X = \begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$ et $X^\top\vec{y} = (3, 3)$.

1. Calculez la solution des moindres carrés ($\alpha = 0$).
2. Calculez la solution Ridge pour $\alpha = 1$, puis pour $\alpha = 10$.
3. Que deviennent les coefficients quand $\alpha$ augmente ? Que vaut leur limite ?

### Correction

1. On résout $\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}\vec{w} = (3, 3)$ : par symétrie $w_1 = w_2 = w$, et $3w = 3$, donc $\vec{w} = (1, 1)$.
2. $\alpha = 1$ : $\begin{pmatrix} 3 & 1 \\ 1 & 3 \end{pmatrix}\vec{w} = (3, 3)$, donc $4w = 3$ et $\vec{w} = (0{,}75 \,;\, 0{,}75)$. $\alpha = 10$ : $\begin{pmatrix} 12 & 1 \\ 1 & 12 \end{pmatrix}\vec{w} = (3, 3)$, donc $13w = 3$ et $\vec{w} \approx (0{,}231 \,;\, 0{,}231)$.
3. Ils diminuent régulièrement : $w = \dfrac{3}{3 + \alpha}$, qui tend vers 0 quand $\alpha \to +\infty$.

## Exercice 2 — Pourquoi standardiser (à compléter)

On reprend des logements (surface et distance au centre) dont le prix vaut $50 + 3 \times \text{surface} - 4 \times \text{distance}$ plus un bruit. On exprime la surface soit en m², soit en ares (1 are = 100 m²).

1. Prédisez : sans standardisation, Ridge donnera-t-il le même score dans les deux unités ?
2. Complétez le code :

```python
import numpy as np
from sklearn.linear_model import Ridge
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

rng = np.random.default_rng(0)
n = 200
surface, distance = rng.uniform(20, 150, n), rng.uniform(0, 20, n)
prix = 50 + 3 * surface - 4 * distance + rng.normal(0, 25, n)
for unite, s in [("m²", surface), ("ares", surface / 100)]:
    X = np.c_[s, distance]
    brut = Ridge(alpha=10)
    standardise = ...                          # le même Ridge, précédé d'une standardisation
    print(unite, np.round(brut.fit(X, prix).coef_, 2),
          round(cross_val_score(brut, X, prix, cv=5).mean(), 3),
          round(cross_val_score(standardise, X, prix, cv=5).mean(), 3))
```

3. Expliquez les résultats.

### Correction

1. et 2. `standardise = make_pipeline(StandardScaler(), Ridge(alpha=10))`. En m² : coefficients bruts $(2{,}99 \,;\, -3{,}72)$, score 0,958. En ares : $(225{,}62 \,;\, -3{,}98)$, score 0,879. Avec standardisation : 0,954 dans les deux unités.
2. En ares, le vrai coefficient de la surface vaut 300 : la pénalité $\alpha w^2$ est énorme et l'écrase à 226, au détriment de la précision. En m², le coefficient vaut 3 et la pénalité est négligeable. Le résultat dépend donc d'un choix d'unité arbitraire. Après standardisation, les deux versions sont identiques : la pénalité porte sur des coefficients comparables.

## Exercice 3 — Plus de variables que d'exemples (libre)

On simule 60 exemples et 100 variables ; les 100 vrais coefficients sont tous petits et non nuls (tirés selon $\mathcal{N}(0 \,;\, 0{,}3^2)$), avec un bruit d'écart-type 1 (graine `default_rng(1)`). On évalue sur 1 000 nouveaux exemples.

1. Que se passe-t-il pour $X^\top X$ quand il y a plus de variables que d'exemples ? Que fait la régression linéaire ?
2. Comparez sur le test une `LinearRegression` et un `RidgeCV(alphas=np.logspace(-2, 3, 30))`.
3. Quel $\alpha$ est choisi ? Pourquoi Ridge aide-t-il ici ?

### Correction

```python
import numpy as np
from sklearn.linear_model import LinearRegression, RidgeCV

rng = np.random.default_rng(1)
n, d = 60, 100
X = rng.normal(size=(n, d))
w = rng.normal(0, 0.3, d)
y = X @ w + rng.normal(0, 1, n)
X_test = rng.normal(size=(1000, d))
y_test = X_test @ w + rng.normal(0, 1, 1000)
print(round(LinearRegression().fit(X, y).score(X_test, y_test), 3))
ridge = RidgeCV(alphas=np.logspace(-2, 3, 30)).fit(X, y)
print(round(ridge.alpha_, 1), round(ridge.score(X_test, y_test), 3))
```

1. $X^\top X$, de taille $100 \times 100$, est de rang au plus 60 : il n'est pas inversible, et une infinité de coefficients interpolent parfaitement les 60 exemples. scikit-learn en choisit un (celui de plus petite norme), qui colle au bruit.
2. $R^2$ de test : environ 0,295 pour la régression linéaire, 0,396 pour Ridge.
3. $\alpha \approx 28{,}1$. Ridge rend le problème bien posé (une solution unique) et réduit fortement la variance des 100 coefficients. Comme tous les vrais coefficients sont petits et non nuls, rétrécir tout vers 0 est exactement la bonne hypothèse. Le cours 4 montre le cas opposé, où seules quelques variables comptent.
