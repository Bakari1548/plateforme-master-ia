## Exercice 1 — Avec le tableau

Dérivez chacune de ces fonctions :

1. $f(x) = 4x^3 - 2x + 7$
2. $g(x) = 5e^x + \cos x$
3. $h(x) = \sqrt{x}$, pour $x > 0$ (indice : $\sqrt{x} = x^{1/2}$)

### Correction

1. $f'(x) = 4 \times 3x^2 - 2 + 0 = 12x^2 - 2$.
2. $g'(x) = 5e^x - \sin x$.
3. $h(x) = x^{1/2}$, donc $h'(x) = \dfrac{1}{2} x^{-1/2} = \dfrac{1}{2\sqrt{x}}$.

## Exercice 2 — Dérivée d'un produit

Calculez la dérivée de $f(x) = x^3 \ln x$, pour $x > 0$, et écrivez-la sous forme factorisée.

### Correction

On pose $u = x^3$ et $v = \ln x$, donc $u' = 3x^2$ et $v' = \dfrac{1}{x}$.

$$
f'(x) = 3x^2 \ln x + x^3 \cdot \frac{1}{x} = 3x^2 \ln x + x^2 = x^2 (3 \ln x + 1)
$$

## Exercice 3 — Trouver le creux

Soit $f(x) = x^2 - 6x + 10$.

1. Calculez $f'(x)$.
2. Pour quelle valeur de $x$ la pente est-elle nulle ? Que vaut $f$ en ce point ?
3. Vérifiez avec Python en calculant $f$ sur `np.linspace(0, 6, 61)` et en cherchant le minimum avec `argmin`.

### Correction

1. $f'(x) = 2x - 6$.
2. $2x - 6 = 0$ donne $x = 3$, et $f(3) = 9 - 18 + 10 = 1$. La pente est négative avant 3 (la fonction descend) et positive après (elle remonte) : $x = 3$ est le fond du creux, et le minimum de $f$ vaut 1.
3. En code :

```python
x = np.linspace(0, 6, 61)
y = x**2 - 6 * x + 10
print(x[y.argmin()], y.min())   # 3.0 1.0
```

C'est, en miniature, ce que fait l'entraînement d'un modèle : chercher où l'erreur est la plus petite.
