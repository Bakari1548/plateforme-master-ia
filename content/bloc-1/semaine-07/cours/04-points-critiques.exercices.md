## Exercice 1 — Un seul point critique (guidé)

Soit $f(x, y) = x^2 + 2y^2 - 2x + 8y + 1$.

1. Calculez le gradient de $f$.
2. Résolvez $\nabla f = (0, 0)$.
3. Calculez $f_{xx}$, $f_{yy}$, $f_{xy}$, puis $D$. Concluez.
4. Que vaut $f$ en ce point ?

### Correction

1. $\nabla f = (2x - 2,\ 4y + 8)$.
2. $2x - 2 = 0$ donne $x = 1$, et $4y + 8 = 0$ donne $y = -2$ : le point critique est $(1, -2)$.
3. $f_{xx} = 2$, $f_{yy} = 4$, $f_{xy} = 0$, donc $D = 8 > 0$ et $f_{xx} > 0$ : c'est un minimum. La fonction est même un bol partout (ses dérivées secondes ne dépendent pas du point) : ce minimum est global.
4. $f(1, -2) = 1 + 8 - 2 - 16 + 1 = -8$.

## Exercice 2 — Deux points critiques (à compléter)

Soit $f(x, y) = x^3 + y^3 - 3xy$.

1. Complétez : $\nabla f = (\ldots,\ \ldots)$.
2. Montrez que les points critiques vérifient $y = x^2$ et $x = y^2$, puis trouvez-les.
3. Complétez : $f_{xx} = \ldots$, $f_{yy} = \ldots$, $f_{xy} = \ldots$. Donnez la nature de chaque point critique.
4. Vérifiez la nature du point $(0, 0)$ en calculant $f(0{,}1;\ 0{,}1)$ et $f(0{,}1;\ -0{,}1)$.

### Correction

1. $\nabla f = (3x^2 - 3y,\ 3y^2 - 3x)$.
2. $3x^2 - 3y = 0$ donne $y = x^2$ ; $3y^2 - 3x = 0$ donne $x = y^2$. Donc $x = x^4$, soit $x(x^3 - 1) = 0$ : $x = 0$ ou $x = 1$. Les points critiques sont $(0, 0)$ et $(1, 1)$.
3. $f_{xx} = 6x$, $f_{yy} = 6y$, $f_{xy} = -3$. En $(0, 0)$ : $D = 0 - 9 = -9 < 0$, col. En $(1, 1)$ : $D = 36 - 9 = 27 > 0$ et $f_{xx} = 6 > 0$, minimum local, avec $f(1, 1) = -1$.
4. $f(0{,}1;\ 0{,}1) = 0{,}001 + 0{,}001 - 0{,}03 = -0{,}028 < 0$ et $f(0{,}1;\ -0{,}1) = 0{,}001 - 0{,}001 + 0{,}03 = 0{,}03 > 0$. Autour de $(0, 0)$, où $f = 0$, la fonction descend dans une direction et monte dans l'autre : c'est bien un col.

## Exercice 3 — Fixer deux prix (libre)

Une boutique vend deux produits, aux prix $p$ et $q$ (en milliers de francs CFA). Une étude estime son bénéfice mensuel à

$$
B(p, q) = -p^2 - q^2 + pq + 10p + 4q
$$

1. Trouvez les prix qui annulent le gradient.
2. Montrez qu'il s'agit d'un maximum, de deux façons : avec $D$, puis avec les valeurs propres de la hessienne.
3. Quel est le bénéfice maximal ? Vérifiez en Python qu'un petit changement de prix le fait baisser.

### Correction

1. $\nabla B = (-2p + q + 10,\ -2q + p + 4)$. La première équation donne $q = 2p - 10$. Dans la seconde : $-2(2p - 10) + p + 4 = -3p + 24 = 0$, donc $p = 8$ et $q = 6$.
2. $B_{pp} = -2$, $B_{qq} = -2$, $B_{pq} = 1$ : $D = 4 - 1 = 3 > 0$ et $B_{pp} < 0$, c'est un maximum. La hessienne $\begin{pmatrix} -2 & 1 \\ 1 & -2 \end{pmatrix}$ a pour valeurs propres $-3$ et $-1$ (`np.linalg.eigvalsh`), toutes deux négatives : la fonction est un dôme.
3. $B(8, 6) = -64 - 36 + 48 + 80 + 24 = 52$, soit 52 000 francs CFA. $B(8{,}1;\ 6) = 51{,}99$ et $B(8;\ 5{,}9) = 51{,}99$ : le bénéfice baisse dès qu'on s'éloigne des prix optimaux. Remarquez qu'il ne baisse que de $0{,}01$ : près d'un maximum, la fonction est presque plate (le terme d'ordre 1 est nul, seul reste le terme d'ordre 2).
