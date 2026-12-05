## Exercice 1 — Trouver les coefficients

Écrivez $\vec{w} = (5, 5)$ comme combinaison linéaire de $\vec{u} = (2, 1)$ et $\vec{v} = (1, 3)$, à la main, puis vérifiez avec `np.linalg.solve`.

### Correction

On cherche $a$ et $b$ tels que $a(2, 1) + b(1, 3) = (5, 5)$ :

$$
\begin{cases} 2a + b = 5 \\ a + 3b = 5 \end{cases}
$$

La première ligne donne $b = 5 - 2a$. En remplaçant dans la deuxième : $a + 15 - 6a = 5$, donc $a = 2$, puis $b = 1$.

Vérification : $2(2, 1) + 1(1, 3) = (4, 2) + (1, 3) = (5, 5)$.

```python
M = np.column_stack([[2, 1], [1, 3]])
print(np.linalg.solve(M, [5, 5]))   # [2. 1.]
```

## Exercice 2 — Atteignable ou pas ?

On considère $\vec{u} = (1, 2)$ et $\vec{v} = (-2, -4)$.

1. Décrivez $\mathrm{Vect}(\vec{u}, \vec{v})$.
2. Le vecteur $(3, 6)$ en fait-il partie ? Et le vecteur $(1, 0)$ ?

### Correction

1. $\vec{v} = -2\vec{u}$ : les deux vecteurs sont alignés. Toute combinaison $a\vec{u} + b\vec{v} = (a - 2b)\,\vec{u}$ est un multiple de $\vec{u}$. L'espace engendré est la droite passant par l'origine de direction $(1, 2)$, c'est-à-dire la droite d'équation $y = 2x$.
2. $(3, 6) = 3\vec{u}$ : oui, il est sur la droite ($6 = 2 \times 3$). En revanche, $(1, 0)$ n'y est pas, car $0 \neq 2 \times 1$ : aucune combinaison de $\vec{u}$ et $\vec{v}$ ne l'atteint.

## Exercice 3 — Un plan dans l'espace

Dans $\mathbb{R}^3$, on considère $\vec{u} = (1, 0, 1)$ et $\vec{v} = (0, 1, 1)$.

1. Montrez que toute combinaison $a\vec{u} + b\vec{v}$ s'écrit $(a, b, a + b)$.
2. Le vecteur $(2, 3, 5)$ appartient-il à $\mathrm{Vect}(\vec{u}, \vec{v})$ ? Et $(1, 1, 1)$ ?

### Correction

1. $a(1, 0, 1) + b(0, 1, 1) = (a, 0, a) + (0, b, b) = (a, b, a + b)$.
2. Pour $(2, 3, 5)$ : les deux premières composantes imposent $a = 2$ et $b = 3$ ; la troisième doit alors valoir $a + b = 5$, ce qui est le cas. Donc $(2, 3, 5) = 2\vec{u} + 3\vec{v}$ : il appartient au plan.

   Pour $(1, 1, 1)$ : il faudrait $a = 1$ et $b = 1$, donc une troisième composante égale à 2, et non 1. Il n'appartient pas au plan engendré.

L'espace engendré est le plan formé des vecteurs $(x, y, z)$ tels que $z = x + y$.
