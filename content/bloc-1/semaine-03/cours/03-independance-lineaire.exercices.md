## Exercice 1 — Libre ou liée ?

Pour chaque famille de $\mathbb{R}^2$, dites si elle est libre ou liée. Si elle est liée, donnez une relation entre les vecteurs.

1. $(2, -1)$ et $(-6, 3)$
2. $(1, 1)$ et $(1, -1)$
3. $(1, 2)$, $(3, 4)$ et $(5, 6)$

### Correction

1. Liée : $(-6, 3) = -3 \cdot (2, -1)$, les vecteurs sont colinéaires. Relation : $3(2, -1) + (-6, 3) = \vec{0}$.
2. Libre : les deux vecteurs ne sont pas colinéaires (voir l'exemple résolu du cours).
3. Liée, sans calcul : ce sont trois vecteurs de $\mathbb{R}^2$. Pour trouver une relation, on écrit $(5, 6) = a(1, 2) + b(3, 4)$, soit $a + 3b = 5$ et $2a + 4b = 6$. La première ligne donne $a = 5 - 3b$ ; dans la deuxième : $10 - 6b + 4b = 6$, donc $b = 2$ et $a = -1$.

   Ainsi $(5, 6) = -(1, 2) + 2(3, 4)$. Vérification : $(-1 + 6,\ -2 + 8) = (5, 6)$.

## Exercice 2 — Une famille « en escalier »

Montrez que $\vec{u} = (1, 2, 3)$, $\vec{v} = (0, 1, 4)$ et $\vec{w} = (0, 0, 5)$ forment une famille libre de $\mathbb{R}^3$, puis vérifiez avec NumPy.

### Correction

Supposons $a\vec{u} + b\vec{v} + c\vec{w} = \vec{0}$, c'est-à-dire $(a,\ 2a + b,\ 3a + 4b + 5c) = (0, 0, 0)$.

- La première composante donne $a = 0$.
- La deuxième devient $b = 0$.
- La troisième devient $5c = 0$, donc $c = 0$.

La seule combinaison nulle est celle dont tous les coefficients sont nuls : la famille est libre. La forme « en escalier » (des zéros de plus en plus nombreux au début) permet de conclure composante par composante.

```python
M = np.column_stack([[1, 2, 3], [0, 1, 4], [0, 0, 5]])
print(np.linalg.matrix_rank(M))   # 3 : trois vecteurs, trois directions
```

## Exercice 3 — Trouver la relation

Les vecteurs $(1, 0, 2)$, $(2, 1, 0)$ et $(4, 1, 4)$ de $\mathbb{R}^3$ forment-ils une famille libre ?

### Correction

Cherchons si $(4, 1, 4) = a(1, 0, 2) + b(2, 1, 0)$, c'est-à-dire $(a + 2b,\ b,\ 2a) = (4, 1, 4)$.

La deuxième composante donne $b = 1$, la troisième $a = 2$, et la première est bien vérifiée : $2 + 2 = 4$.

Donc $(4, 1, 4) = 2(1, 0, 2) + (2, 1, 0)$ : la famille est **liée**. Avec NumPy, `np.linalg.matrix_rank` renvoie 2 pour ces trois vecteurs.
