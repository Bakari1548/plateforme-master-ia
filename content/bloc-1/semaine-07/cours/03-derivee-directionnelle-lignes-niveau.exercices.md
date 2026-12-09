## Exercice 1 — Pentes dans plusieurs directions (guidé)

Soit $f(x, y) = x^2 - xy + 2y^2$, au point $(1, 2)$.

1. Calculez $f(1, 2)$ et $\nabla f(1, 2)$.
2. Calculez la pente dans les directions $(1, 0)$ et $(0{,}6;\ -0{,}8)$.
3. Quelle est la direction de plus forte montée, et la pente correspondante ?
4. Dans quelle direction la ligne de niveau passe-t-elle par $(1, 2)$ ?

### Correction

1. $f(1, 2) = 1 - 2 + 8 = 7$. $\dfrac{\partial f}{\partial x} = 2x - y$ et $\dfrac{\partial f}{\partial y} = -x + 4y$, donc $\nabla f(1, 2) = (0, 7)$.
2. Direction $(1, 0)$ : $0$. Direction $(0{,}6;\ -0{,}8)$ : $0 \times 0{,}6 + 7 \times (-0{,}8) = -5{,}6$ (on descend).
3. Le gradient $(0, 7)$ pointe vers le nord : la plus forte montée est dans la direction $(0, 1)$, avec une pente $\|\nabla f\| = 7$.
4. Perpendiculairement au gradient : direction $(1, 0)$. La pente vers l'est est nulle (question 2), ce qui confirme que la ligne de niveau $f = 7$ passe horizontalement en ce point.

## Exercice 2 — Lire une boussole de gradient (à compléter)

En un point d'une carte, le gradient d'une fonction vaut $\nabla f = (3, -4)$.

1. Complétez : $\|\nabla f\| = \ldots$, et la direction de plus forte montée est le vecteur unitaire $\ldots$
2. Donnez les deux directions unitaires dans lesquelles on reste à altitude constante.
3. Dans quelle(s) direction(s) la pente vaut-elle exactement la moitié de la pente maximale ? Donnez l'angle avec le gradient.

### Correction

1. $\|\nabla f\| = \sqrt{9 + 16} = 5$, et la plus forte montée est dans la direction $(0{,}6;\ -0{,}8)$.
2. Perpendiculairement au gradient : $(0{,}8;\ 0{,}6)$ et $(-0{,}8;\ -0{,}6)$. On vérifie : $3 \times 0{,}8 - 4 \times 0{,}6 = 0$.
3. On veut $5\cos\theta = 2{,}5$, soit $\cos\theta = 0{,}5$ et $\theta = 60°$ : les deux directions qui font un angle de $60°$ avec le gradient, de part et d'autre.

## Exercice 3 — Le meilleur pas dans une vallée allongée (libre)

On minimise $f(x, y) = x^2 + 4y^2$ par descente de gradient, à partir de $(2, 1)$.

1. Montrez qu'un pas multiplie $x$ par $1 - 2\eta$ et $y$ par $1 - 8\eta$.
2. Pour quelles valeurs de $\eta$ la descente converge-t-elle ?
3. Quel pas $\eta$ rend le plus petit possible le plus mauvais des deux facteurs (en valeur absolue) ? Calculez la position après un pas avec ce choix.
4. Vérifiez en Python en comparant 20 pas avec $\eta = 0{,}05$, $0{,}2$ et $0{,}26$.

### Correction

1. $\nabla f = (2x, 8y)$, donc $x \leftarrow x - 2\eta x = (1 - 2\eta)x$ et $y \leftarrow (1 - 8\eta)y$.
2. Il faut $|1 - 2\eta| < 1$ et $|1 - 8\eta| < 1$, c'est-à-dire $0 < \eta < 0{,}25$. La direction la plus raide ($y$) impose la limite.
3. Les deux facteurs sont égaux en valeur absolue quand $1 - 2\eta = 8\eta - 1$, soit $\eta = 0{,}2$ : les facteurs valent $0{,}6$ et $-0{,}6$. Après un pas : $(1{,}2;\ -0{,}6)$. La valeur de $y$ change de signe : on rebondit, mais on progresse aussi vite dans les deux directions.
4. Avec $\eta = 0{,}05$, $x$ n'est multiplié que par $0{,}9$ à chaque pas : après 20 pas, $x \approx 0{,}24$. Avec $\eta = 0{,}2$, les deux coordonnées sont multipliées par $0{,}6^{20} \approx 0{,}00004$ : on est au fond. Avec $\eta = 0{,}26$, le facteur de $y$ vaut $-1{,}08$ : $y$ grandit et la descente diverge.
