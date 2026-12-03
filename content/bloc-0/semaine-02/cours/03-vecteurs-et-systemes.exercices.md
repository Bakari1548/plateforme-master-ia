## Exercice 1 — Norme et produit scalaire, à la main puis en code

Soit $\vec{u} = (2, 1, -2)$ et $\vec{v} = (1, 2, 2)$.

1. Calculez à la main $\|\vec{u}\|$ et $\|\vec{v}\|$.
2. Calculez à la main $\vec{u} \cdot \vec{v}$. Que pouvez-vous dire de ces deux vecteurs ?
3. Vérifiez vos résultats avec NumPy.

### Correction

1. $\|\vec{u}\| = \sqrt{2^2 + 1^2 + (-2)^2} = \sqrt{4 + 1 + 4} = \sqrt{9} = 3$, et de même $\|\vec{v}\| = \sqrt{1 + 4 + 4} = 3$.
2. $\vec{u} \cdot \vec{v} = 2 \times 1 + 1 \times 2 + (-2) \times 2 = 2 + 2 - 4 = 0$. Le produit scalaire est nul : les deux vecteurs sont **orthogonaux** (perpendiculaires).
3. En code :

```python
u = np.array([2, 1, -2])
v = np.array([1, 2, 2])
np.linalg.norm(u), np.linalg.norm(v)   # (3.0, 3.0)
u @ v                                   # 0
```

## Exercice 2 — Un système de deux équations

Au marché, 3 kg de mangues et 2 kg d'oranges coûtent 2 300 F CFA ; 1 kg de mangues et 4 kg d'oranges coûtent 2 100 F CFA. Quel est le prix d'un kilo de chaque fruit ?

1. Écrivez le système d'équations, puis résolvez-le à la main.
2. Résolvez-le avec `np.linalg.solve`.

### Correction

1. Notons $m$ le prix d'un kilo de mangues et $o$ celui d'un kilo d'oranges :

$$
\begin{cases} 3m + 2o = 2300 \\ m + 4o = 2100 \end{cases}
$$

La deuxième équation donne $m = 2100 - 4o$. On remplace dans la première : $3(2100 - 4o) + 2o = 2300$, soit $6300 - 10o = 2300$, donc $o = 400$, puis $m = 2100 - 1600 = 500$.

Le kilo de mangues coûte **500 F CFA**, celui d'oranges **400 F CFA**. Vérification : $3 \times 500 + 2 \times 400 = 2300$.

2. En code :

```python
A = np.array([[3, 2],
              [1, 4]])
b = np.array([2300, 2100])
np.linalg.solve(A, b)   # [500. 400.]
```
