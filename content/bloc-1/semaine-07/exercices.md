## Exercice 1 — Série mélangée : la sigmoïde vue de près

Faites cette série en fin de semaine, sans relire les cours : elle mélange les notions de la semaine et des rappels des semaines 5 et 6.

On note $\sigma(x) = \dfrac{1}{1 + e^{-x}}$ la sigmoïde, de dérivée $\sigma' = \sigma(1 - \sigma)$.

1. Écrivez l'approximation d'ordre 1 de $\sigma$ autour de 0, puis utilisez-la pour approcher $\sigma(0{,}2)$ et $\sigma(1)$.
2. Comparez avec les vraies valeurs, $0{,}54983$ et $0{,}73106$.
3. Montrez que $\sigma''(x) = \sigma'(x)\big(1 - 2\sigma(x)\big)$, et calculez $\sigma''(0)$. Pourquoi l'approximation de la question 1 est-elle si bonne pour $x = 0{,}2$ ?

### Correction

1. $\sigma(0) = 0{,}5$ et $\sigma'(0) = 0{,}25$, donc $\sigma(x) \approx 0{,}5 + 0{,}25\,x$. On obtient $\sigma(0{,}2) \approx 0{,}55$ et $\sigma(1) \approx 0{,}75$.
2. Erreurs : environ $0{,}00017$ pour $x = 0{,}2$, et $0{,}019$ pour $x = 1$. Comme toujours, l'approximation se dégrade quand on s'éloigne du point de départ.
3. On dérive $\sigma' = \sigma - \sigma^2$ : $\sigma'' = \sigma' - 2\sigma\sigma' = \sigma'(1 - 2\sigma)$. En 0 : $\sigma''(0) = 0{,}25 \times (1 - 1) = 0$. Le terme d'ordre 2 est nul : l'erreur de l'approximation d'ordre 1 vient du terme d'ordre 3, en $x^3$, minuscule pour $x = 0{,}2$. Près de 0, la sigmoïde est presque une droite.

## Exercice 2 — Série mélangée : fuir la pollution

Sur une carte, la concentration d'un polluant (en microgrammes par mètre cube) est modélisée par $c(x, y) = 50 + 2x - 3y + 0{,}5\,xy$, avec $x$ et $y$ en kilomètres. Une capteuse se trouve au point $(2, 4)$.

1. Calculez $c(2, 4)$ et $\nabla c(2, 4)$.
2. Dans quelle direction (vecteur unitaire) doit-elle marcher pour que la concentration baisse le plus vite ? À quel rythme baisse-t-elle alors, en microgrammes par kilomètre ?
3. Dans quelle direction peut-elle marcher sans que la concentration change, au premier ordre ?
4. Rappel de la semaine 5 : quelle est la distance entre $(2, 4)$ et le point $(5, 0)$ ?

### Correction

1. $c(2, 4) = 50 + 4 - 12 + 4 = 46$. $\nabla c = (2 + 0{,}5\,y,\ -3 + 0{,}5\,x)$, donc $\nabla c(2, 4) = (4, -2)$.
2. Dans la direction opposée au gradient : $\dfrac{(-4, 2)}{\sqrt{20}} \approx (-0{,}894;\ 0{,}447)$. La concentration baisse alors de $\|\nabla c\| = \sqrt{20} \approx 4{,}47$ microgrammes par kilomètre parcouru, au début.
3. Perpendiculairement au gradient : $\dfrac{(1, 2)}{\sqrt{5}}$ (ou son opposé). On vérifie : $(4, -2) \cdot (1, 2) = 0$. C'est la direction de la ligne de niveau $c = 46$.
4. $\sqrt{3^2 + 4^2} = 5$ km.

## Exercice 3 — Série mélangée : un minimum et ses axes

Soit $f(x, y) = 3x^2 + 2xy + 3y^2 - 8x$.

1. Trouvez le point critique de $f$.
2. Écrivez la hessienne $H$ et calculez ses valeurs propres et vecteurs propres (rappel de la semaine 6). Quelle est la nature du point critique ?
3. Que vaut $f$ en ce point ?
4. Dans quelle direction la fonction remonte-t-elle le plus vite autour de ce point ? Le plus lentement ?

### Correction

1. $\nabla f = (6x + 2y - 8,\ 2x + 6y)$. La seconde équation donne $x = -3y$ ; dans la première, $-18y + 2y - 8 = 0$, donc $y = -0{,}5$ et $x = 1{,}5$.
2. $H = \begin{pmatrix} 6 & 2 \\ 2 & 6 \end{pmatrix}$. Équation caractéristique : $(6 - \lambda)^2 - 4 = 0$, donc $\lambda = 8$ ou $\lambda = 4$, de vecteurs propres $(1, 1)$ et $(1, -1)$. Les deux valeurs propres sont positives : c'est un minimum (et même global, car $H$ ne dépend pas du point). Le test du cours 4 donne la même chose : $D = 36 - 4 = 32 > 0$ et $f_{xx} = 6 > 0$.
3. $f(1{,}5;\ -0{,}5) = 6{,}75 - 1{,}5 + 0{,}75 - 12 = -6$.
4. Le plus vite le long du vecteur propre de la plus grande valeur propre, $(1, 1)$ ; le plus lentement le long de $(1, -1)$. Les lignes de niveau sont des ellipses allongées dans la direction $(1, -1)$, deux fois moins courbée.

## Exercice 4 — Série mélangée : ajuster une parabole par descente de gradient

On veut ajuster la parabole $y = a + b\,x + c\,x^2$ aux points $(-1, 3)$, $(0, 1)$, $(1, 2)$ et $(2, 5)$, en minimisant l'erreur quadratique moyenne $L(\vec{\theta}) = \dfrac{1}{4}\|A\vec{\theta} - \vec{y}\|^2$, avec $\vec{\theta} = (a, b, c)$.

1. Écrivez la matrice $A$ (rappel de la semaine 5 : une colonne par paramètre).
2. Calculez $\nabla L(\vec{0}) = \dfrac{2}{4}A^T(A\vec{0} - \vec{y})$, puis vérifiez-le avec un gradient numérique.
3. Faites 500 pas de descente avec $\eta = 0{,}05$, puis avec $\eta = 0{,}2$. Comparez avec `np.linalg.lstsq`.
4. Expliquez le comportement avec $\eta = 0{,}2$ à l'aide des valeurs propres de la hessienne $\dfrac{2}{4}A^TA$.

### Correction

1. $A = \begin{pmatrix} 1 & -1 & 1 \\ 1 & 0 & 0 \\ 1 & 1 & 1 \\ 1 & 2 & 4 \end{pmatrix}$ (colonnes $1$, $x$, $x^2$).
2. $A^T\vec{y} = (11,\ 9,\ 25)$, donc $\nabla L(\vec{0}) = -\dfrac{1}{2}(11, 9, 25) = (-5{,}5;\ -4{,}5;\ -12{,}5)$. Le gradient numérique donne les mêmes nombres, avec une erreur relative de l'ordre de $10^{-11}$.
3. Avec $\eta = 0{,}05$ : $\vec{\theta} \approx (1{,}15;\ -0{,}55;\ 1{,}25)$ et $L \approx 0{,}0125$, exactement la solution de `lstsq`. Avec $\eta = 0{,}2$ : les valeurs explosent (de l'ordre de $10^{72}$), la descente diverge.
4. La hessienne a pour valeurs propres environ $0{,}58$ ; $1{,}44$ et $11{,}98$. Le long du vecteur propre de $11{,}98$, chaque pas multiplie l'écart à l'optimum par $1 - 11{,}98\,\eta$ : $0{,}40$ pour $\eta = 0{,}05$, mais $-1{,}40$ pour $\eta = 0{,}2$, d'où l'explosion. Il faut $\eta < \dfrac{2}{11{,}98} \approx 0{,}167$. Et la petite valeur propre, $0{,}58$, fixe la lenteur : chaque pas ne réduit l'écart dans sa direction que de 3 %. C'est le zigzag du cours 3 en trois dimensions.
