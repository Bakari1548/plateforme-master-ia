## Exercice 1 — Classer les points critiques (guidé)

Soit $f(x) = x^3 - 3x$.

1. Trouvez les points critiques.
2. Classez-les avec la dérivée seconde.
3. $f$ a-t-elle un minimum global sur $\mathbb{R}$ ? Est-elle convexe ? Sur quel intervalle l'est-elle ?

### Correction

1. $f'(x) = 3x^2 - 3 = 0$ pour $x = \pm 1$.
2. $f''(x) = 6x$ : $f''(1) = 6 > 0$, minimum local en $x = 1$ ($f = -2$) ; $f''(-1) = -6 < 0$, maximum local en $x = -1$ ($f = 2$).
3. Non : $f(x) \to -\infty$ quand $x \to -\infty$, donc pas de minimum global. Elle n'est pas convexe ($f'' < 0$ pour $x < 0$), mais elle l'est sur $[0, +\infty[$, où $f'' \geq 0$.

## Exercice 2 — La hessienne d'une perte quadratique (à compléter)

On ajuste $\hat{y} = w_1 x + w_0$ par moindres carrés sur trois points : $(0, 1)$, $(1, 3)$, $(2, 4)$. La perte est $L(w) = \|Xw - y\|^2$, de hessienne $2X^\top X$.

1. Écrivez la matrice $X$ (une colonne pour $x$, une colonne de 1).
2. Complétez le code pour calculer la hessienne et ses valeurs propres. La perte est-elle strictement convexe ?
3. Que se passerait-il si les trois points avaient le même $x$ ?

```python
import numpy as np

X = np.array([[0, 1], [1, 1], [2, 1]])
H = ...                                # la hessienne 2 XᵀX
print(H)
print(np.linalg.eigvalsh(H))
```

### Correction

1. $X = \begin{pmatrix} 0 & 1 \\ 1 & 1 \\ 2 & 1 \end{pmatrix}$.
2. `H = 2 * X.T @ X` donne $\begin{pmatrix} 10 & 6 \\ 6 & 6 \end{pmatrix}$, de valeurs propres environ 1,68 et 14,32, toutes deux strictement positives : la perte est strictement convexe, et le minimum est unique.
3. Les deux colonnes de $X$ seraient proportionnelles, et $X^\top X$ aurait une valeur propre nulle. La perte serait encore convexe, mais plus strictement : une infinité de couples $(w_1, w_0)$ donneraient la même perte, car on ne peut pas estimer une pente avec un seul $x$. C'est la colinéarité ; une pénalité ridge la corrige (semaine 11).

## Exercice 3 — Les départs multiples (libre)

La fonction $f(x) = \sin(3x) + 0{,}1x^2$ a de nombreux minimums locaux.

1. Tracez-la sur $[-6, 6]$.
2. Lancez `scipy.optimize.minimize` depuis 50 points de départ tirés uniformément dans $[-6, 6]$. Combien de minimums différents trouvez-vous ? Lequel est global ?
3. Quelle stratégie simple en déduire pour une fonction non convexe ?

### Correction

```python
import numpy as np
from scipy.optimize import minimize

f = lambda x: np.sin(3 * x[0]) + 0.1 * x[0] ** 2
rng = np.random.default_rng(0)
fins = [minimize(f, [x0]).x[0] for x0 in rng.uniform(-6, 6, 50)]
minimums = np.unique(np.round(fins, 2))
print(minimums)                 # [-6.65 -4.61 -2.56 -0.51  1.54  3.58  5.63]
print(minimums[np.argmin([f([m]) for m in minimums])])   # -0.51
```

1. Une sinusoïde posée sur une parabole : des creux réguliers, de plus en plus hauts quand on s'éloigne de 0.
2. On trouve 7 minimums distincts, espacés d'environ $\dfrac{2\pi}{3} \approx 2{,}1$ ; le global est en $x \approx -0{,}51$, où $f \approx -0{,}97$. Un départ près du bord peut même sortir de l'intervalle (ici, $-6{,}65$).
3. Relancer l'optimisation depuis plusieurs points de départ et garder le meilleur résultat. C'est ce qu'on fait souvent en pratique (par exemple `n_init` de `KMeans` dans scikit-learn).
