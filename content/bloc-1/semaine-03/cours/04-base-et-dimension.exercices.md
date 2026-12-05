## Exercice 1 — Une autre base du plan

1. Expliquez pourquoi $\vec{b}_1 = (2, 1)$ et $\vec{b}_2 = (1, 3)$ forment une base de $\mathbb{R}^2$.
2. Calculez les coordonnées de $(0, 5)$ dans cette base.

### Correction

1. Les deux vecteurs ne sont pas colinéaires ($(1, 3)$ n'est pas un multiple de $(2, 1)$), donc la famille est libre. Elle compte 2 vecteurs dans un espace de dimension 2 : c'est une base.
2. On cherche $a$ et $b$ tels que $a(2, 1) + b(1, 3) = (0, 5)$, soit $2a + b = 0$ et $a + 3b = 5$. La première ligne donne $b = -2a$ ; dans la deuxième : $a - 6a = 5$, donc $a = -1$ et $b = 2$.

   Les coordonnées sont $(-1, 2)$. Vérification : $-(2, 1) + 2(1, 3) = (-2 + 2,\ -1 + 6) = (0, 5)$.

## Exercice 2 — Une base de l'espace

On considère $\vec{b}_1 = (1, 0, 0)$, $\vec{b}_2 = (1, 1, 0)$ et $\vec{b}_3 = (1, 1, 1)$.

1. Montrez que c'est une base de $\mathbb{R}^3$.
2. Calculez les coordonnées de $(3, 5, 2)$ dans cette base, puis vérifiez avec `np.linalg.solve`.

### Correction

1. Si $a\vec{b}_1 + b\vec{b}_2 + c\vec{b}_3 = \vec{0}$, alors $(a + b + c,\ b + c,\ c) = (0, 0, 0)$. La dernière composante donne $c = 0$, puis $b = 0$, puis $a = 0$ : la famille est libre. Elle compte 3 vecteurs en dimension 3, c'est donc une base.
2. On résout $(a + b + c,\ b + c,\ c) = (3, 5, 2)$ en partant de la fin : $c = 2$, puis $b = 5 - 2 = 3$, puis $a = 3 - 3 - 2 = -2$. Les coordonnées sont $(-2, 3, 2)$.

```python
P = np.column_stack([[1, 0, 0], [1, 1, 0], [1, 1, 1]])
print(np.linalg.solve(P, [3, 5, 2]))   # [-2.  3.  2.]
```

## Exercice 3 — Combien de vecteurs ?

Répondez en justifiant avec la dimension.

1. Trois vecteurs peuvent-ils former une base de $\mathbb{R}^2$ ?
2. Deux vecteurs peuvent-ils former une base de $\mathbb{R}^3$ ?

### Correction

1. Non. $\mathbb{R}^2$ est de dimension 2 : trois vecteurs y forment toujours une famille liée, donc jamais une base.
2. Non. $\mathbb{R}^3$ est de dimension 3 : deux vecteurs ne peuvent pas l'engendrer. Au mieux, ils engendrent un plan passant par l'origine.
