## Exercice 1 — Dérivées partielles

Soit $f(x, y) = 3x^2 + 2xy - y^3$.

1. Calculez $\dfrac{\partial f}{\partial x}$ et $\dfrac{\partial f}{\partial y}$.
2. Donnez le gradient de $f$ au point $(1, 2)$.

### Correction

1. Par rapport à $x$ ($y$ constant) : $3x^2$ donne $6x$, $2xy$ donne $2y$, et $-y^3$ donne 0. Donc $\dfrac{\partial f}{\partial x} = 6x + 2y$.

   Par rapport à $y$ ($x$ constant) : $3x^2$ donne 0, $2xy$ donne $2x$, et $-y^3$ donne $-3y^2$. Donc $\dfrac{\partial f}{\partial y} = 2x - 3y^2$.

2. Au point $(1, 2)$ : $\dfrac{\partial f}{\partial x} = 6 + 4 = 10$ et $\dfrac{\partial f}{\partial y} = 2 - 12 = -10$. Donc $\nabla f(1, 2) = (10, -10)$.

## Exercice 2 — Trouver le fond de la vallée

Soit $g(x, y) = x^2 + y^2 - 4x + 6y + 13$.

1. Calculez le gradient de $g$.
2. En quel point le gradient vaut-il $(0, 0)$ ? Que vaut $g$ en ce point ?
3. Vérifiez que $g(x, y) = (x - 2)^2 + (y + 3)^2$. Pourquoi ce point est-il bien un minimum ?

### Correction

1. $\nabla g(x, y) = (2x - 4,\ 2y + 6)$.
2. $2x - 4 = 0$ donne $x = 2$, et $2y + 6 = 0$ donne $y = -3$. Au point $(2, -3)$ : $g = 4 + 9 - 8 - 18 + 13 = 0$.
3. En développant : $(x - 2)^2 + (y + 3)^2 = x^2 - 4x + 4 + y^2 + 6y + 9 = x^2 + y^2 - 4x + 6y + 13$. C'est une somme de deux carrés : elle n'est jamais négative, et elle vaut 0 seulement en $(2, -3)$. C'est donc bien le point le plus bas du paysage.
