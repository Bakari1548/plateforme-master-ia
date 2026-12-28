## Exercice 1 — Série mélangée : composer, puis descendre

Faites cette série en fin de semaine, sans relire les cours : elle mélange les notions de la semaine et des rappels des semaines 6 et 7.

On pose $\vec{f}(x, y) = (x + y,\ x - y)$, puis $g(u, v) = uv$, et $h = g \circ \vec{f}$.

1. Calculez les jacobiennes $J_{\vec{f}}$ et $J_g$.
2. Avec la règle de la chaîne matricielle, calculez le gradient de $h$ au point $(3, 1)$.
3. Vérifiez en écrivant $h(x, y)$ directement.
4. Rappel de la semaine 7 : dans quelle direction (vecteur unitaire) $h$ diminue-t-elle le plus vite en $(3, 1)$ ?

### Correction

1. $J_{\vec{f}} = \begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix}$ (la même partout) et $J_g = (v,\ u)$.
2. En $(3, 1)$ : $u = 4$, $v = 2$, donc $J_g = (2, 4)$ et $J_h = (2, 4)\begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix} = (6, -2)$.
3. $h = (x + y)(x - y) = x^2 - y^2$, de gradient $(2x, -2y) = (6, -2)$.
4. À l'opposé du gradient : $\dfrac{(-6, 2)}{\sqrt{40}} \approx (-0{,}949;\ 0{,}316)$, avec une pente de $-\sqrt{40} \approx -6{,}32$.

## Exercice 2 — Série mélangée : un neurone à deux entrées

Un neurone calcule $z = \vec{w}^T\vec{x} + b$, puis $a = \sigma(z)$, et l'erreur vaut $L = (a - y)^2$. On prend $\vec{x} = (1, 2)$, $\vec{w} = (0{,}5;\ -0{,}25)$, $b = 0$ et $y = 1$.

1. Faites la passe avant.
2. Faites la passe arrière jusqu'à $\dfrac{\partial L}{\partial z}$.
3. Avec la formule du cours 3 sur les fonctions linéaires, donnez $\nabla_{\vec{w}}L$ et $\dfrac{\partial L}{\partial b}$.
4. Vérifiez avec le mini-moteur du cours 5.

### Correction

1. $z = 0{,}5 - 0{,}5 + 0 = 0$, $a = \sigma(0) = 0{,}5$, $L = 0{,}25$.
2. $\dfrac{\partial L}{\partial a} = 2(a - y) = -1$ ; $\dfrac{\partial a}{\partial z} = a(1 - a) = 0{,}25$ ; donc $\dfrac{\partial L}{\partial z} = -0{,}25$.
3. $z = \vec{w}^T\vec{x} + b$ a pour gradient $\vec{x}$ par rapport à $\vec{w}$ : $\nabla_{\vec{w}}L = -0{,}25\,\vec{x} = (-0{,}25;\ -0{,}5)$, et $\dfrac{\partial L}{\partial b} = -0{,}25$.
4. Avec `w1, w2, b = Valeur(0.5), Valeur(-0.25), Valeur(0.0)` et `L = ((w1 * 1 + w2 * 2 + b).sigmoide() - 1) ** 2`, le moteur donne bien $-0{,}25$, $-0{,}5$ et $-0{,}25$. Les gradients sont négatifs : il faut augmenter les poids pour que la sortie se rapproche de 1.

## Exercice 3 — Série mélangée : centrer les données

On reprend l'erreur quadratique moyenne des salaires ($x = 1, 2, 3, 4$ ; $y = 2, 3, 5, 6$), de hessienne $H = \dfrac{2}{4}A^TA$.

1. Avec la matrice $A$ habituelle (une colonne de 1, une colonne de $x$), calculez les valeurs propres de $H$ et son conditionnement (rappel de la semaine 6 : `np.linalg.eigvalsh`).
2. Recommencez en **centrant** les $x$ : on remplace $x$ par $x - 2{,}5$. Que devient $A^TA$ ?
3. Avec le pas $\eta = \dfrac{2}{\lambda_{\max} + \lambda_{\min}}$, combien de pas de descente faut-il, dans chaque cas, pour approcher la solution à $10^{-6}$ près ?

### Correction

1. $H = \begin{pmatrix} 2 & 5 \\ 5 & 15 \end{pmatrix}$, de valeurs propres environ $0{,}30$ et $16{,}7$ : conditionnement d'environ 56.
2. La colonne $x - 2{,}5$ vaut $(-1{,}5;\ -0{,}5;\ 0{,}5;\ 1{,}5)$, de somme nulle : $A^TA = \begin{pmatrix} 4 & 0 \\ 0 & 5 \end{pmatrix}$, donc $H = \begin{pmatrix} 2 & 0 \\ 0 & 2{,}5 \end{pmatrix}$, de conditionnement $1{,}25$. Les deux paramètres ne sont plus couplés.
3. Données brutes : $\eta \approx 0{,}118$ et environ **395 pas**. Données centrées : $\eta \approx 0{,}444$ et **7 pas**. La droite trouvée est la même (la pente vaut toujours $1{,}4$ ; l'ordonnée à l'origine vaut maintenant 4, le salaire prédit pour $x = 2{,}5$, au lieu de $0{,}5$). C'est l'effet de la standardisation, expliqué par la hessienne.

## Exercice 4 — Série mélangée : le moteur contre la formule

Avec le mini-moteur du cours 5, calculez le gradient de l'erreur quadratique moyenne $L(m, c) = \dfrac{1}{4}\sum_i (c + m\,x_i - y_i)^2$ des salaires au point $m = 1$, $c = 0$. Comparez avec la formule de la semaine 7, puis avec un gradient numérique.

### Correction

```python
x_donnees, y_donnees = [1, 2, 3, 4], [2, 3, 5, 6]
m, c = Valeur(1.0), Valeur(0.0)
L = sum((c + m * xi - yi) ** 2 for xi, yi in zip(x_donnees, y_donnees)) * 0.25
L.retropropager()
print(L.donnee, m.grad, c.grad)        # 2.5 -8.5 -3.0
```

On retrouve $(-8{,}5;\ -3)$, comme avec la formule $\dfrac{2}{n}A^T(A\vec{\theta} - \vec{y})$ de la semaine 7 et avec le gradient numérique. Cette fois, on n'a écrit aucune dérivée : le moteur l'a fait.
