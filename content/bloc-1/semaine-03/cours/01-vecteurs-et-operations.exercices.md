## Exercice 1 — Calculer avec des vecteurs

Soit $\vec{u} = (1, -2, 3)$ et $\vec{v} = (4, 0, -1)$. Calculez :

1. $\vec{u} + \vec{v}$
2. $3\vec{u}$
3. $2\vec{u} - \vec{v}$

Vérifiez ensuite vos trois résultats avec NumPy.

### Correction

1. $\vec{u} + \vec{v} = (1 + 4,\ -2 + 0,\ 3 - 1) = (5, -2, 2)$.
2. $3\vec{u} = (3, -6, 9)$.
3. $2\vec{u} - \vec{v} = (2, -4, 6) - (4, 0, -1) = (-2, -4, 7)$.

```python
u = np.array([1, -2, 3])
v = np.array([4, 0, -1])
print(u + v, 3 * u, 2 * u - v)   # [ 5 -2  2] [ 3 -6  9] [-2 -4  7]
```

## Exercice 2 — Une équation entre vecteurs

Trouvez le vecteur $\vec{x}$ de $\mathbb{R}^2$ tel que $2\vec{x} + (1, 3) = (5, -1)$.

### Correction

On isole $\vec{x}$ comme dans une équation entre nombres : $2\vec{x} = (5, -1) - (1, 3) = (4, -4)$, donc $\vec{x} = \dfrac{1}{2}(4, -4) = (2, -2)$.

Vérification : $2 \cdot (2, -2) + (1, 3) = (4, -4) + (1, 3) = (5, -1)$.

## Exercice 3 — Le milieu de deux points

Soit les points $A = (1, 2)$ et $B = (5, 6)$.

1. Calculez le vecteur $\overrightarrow{AB} = B - A$, qui va de $A$ à $B$.
2. Le milieu $M$ du segment $[AB]$ s'obtient en partant de $A$ et en parcourant la moitié de $\overrightarrow{AB}$. Calculez $M$.
3. Montrez que $M = \dfrac{A + B}{2}$. Quel lien voyez-vous avec la moyenne ?

### Correction

1. $\overrightarrow{AB} = (5 - 1,\ 6 - 2) = (4, 4)$.
2. $M = A + \dfrac{1}{2}\overrightarrow{AB} = (1, 2) + (2, 2) = (3, 4)$.
3. $A + \dfrac{1}{2}(B - A) = \dfrac{1}{2}A + \dfrac{1}{2}B = \dfrac{A + B}{2}$. Et en effet $\dfrac{(1, 2) + (5, 6)}{2} = \dfrac{(6, 8)}{2} = (3, 4)$.

Le milieu est la **moyenne** des deux points, composante par composante. Plus généralement, la moyenne de $n$ vecteurs est leur « centre » : c'est le calcul que fait `X.mean(axis=0)` sur un tableau de données, et celui qui donne le centre d'un groupe dans l'algorithme des $k$-moyennes (bloc 2).
