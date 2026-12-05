## Exercice 1 — Sous-espace ou non ?

Pour chaque ensemble, dites s'il s'agit d'un sous-espace vectoriel, en justifiant.

1. $A = \{(x, y) \in \mathbb{R}^2 : x = 3y\}$
2. $B = \{(x, y) \in \mathbb{R}^2 : x + y = 1\}$
3. $C = \{(x, y) \in \mathbb{R}^2 : xy = 0\}$ (la réunion des deux axes)
4. $D = \{(x, y, z) \in \mathbb{R}^3 : z = 0\}$

### Correction

1. Oui. C'est la droite passant par l'origine de direction $(3, 1)$ : $A = \mathrm{Vect}\big((3, 1)\big)$.
2. Non : $(0, 0)$ ne vérifie pas $x + y = 1$.
3. Non, même s'il contient $(0, 0)$ et qu'il est stable par multiplication. $(1, 0)$ et $(0, 1)$ sont dans $C$, mais leur somme $(1, 1)$ n'y est pas, car $1 \times 1 \neq 0$. La réunion de deux droites n'est pas un sous-espace.
4. Oui. C'est le plan horizontal, engendré par $(1, 0, 0)$ et $(0, 1, 0)$.

## Exercice 2 — Base et dimension d'un plan

Soit $F = \{(x, y, z) \in \mathbb{R}^3 : x - 2y + z = 0\}$.

1. Trouvez une base de $F$ et donnez sa dimension.
2. Vérifiez que les vecteurs de votre base satisfont bien l'équation.

### Correction

1. L'équation donne $x = 2y - z$ ; $y$ et $z$ sont libres. Un vecteur de $F$ s'écrit :

$$
(2y - z,\ y,\ z) = y\,(2, 1, 0) + z\,(-1, 0, 1)
$$

Les vecteurs $(2, 1, 0)$ et $(-1, 0, 1)$ engendrent $F$ et ne sont pas colinéaires : c'est une base, et $F$ est de dimension 2.

2. Pour $(2, 1, 0)$ : $2 - 2 + 0 = 0$. Pour $(-1, 0, 1)$ : $-1 - 0 + 1 = 0$. Les deux vecteurs sont bien dans $F$.

## Exercice 3 — Tester l'appartenance en code

Avec la fonction `appartient` du cours et la base trouvée à l'exercice 2, testez si $(1, 2, 3)$ et $(1, 0, 0)$ appartiennent à $F$. Contrôlez à la main avec l'équation.

### Correction

```python
base_F = [np.array([2, 1, 0]), np.array([-1, 0, 1])]
print(appartient(np.array([1, 2, 3]), base_F))   # True
print(appartient(np.array([1, 0, 0]), base_F))   # False
```

Contrôle avec l'équation $x - 2y + z = 0$ : pour $(1, 2, 3)$, $1 - 4 + 3 = 0$, il est dans $F$ ; pour $(1, 0, 0)$, $1 - 0 + 0 = 1 \neq 0$, il n'y est pas.

D'ailleurs, $(1, 2, 3) = 2\,(2, 1, 0) + 3\,(-1, 0, 1)$ : ses coordonnées dans la base de $F$ sont $(2, 3)$.
