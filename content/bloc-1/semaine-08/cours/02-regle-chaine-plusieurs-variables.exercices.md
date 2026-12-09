## Exercice 1 — Deux chemins vers $x$ (guidé)

Soit $f(u, v) = u^2 v$, avec $u = x + y$ et $v = x - y$. On se place en $(x, y) = (2, 1)$.

1. Calculez $u$, $v$, puis $\dfrac{\partial f}{\partial u}$ et $\dfrac{\partial f}{\partial v}$.
2. Avec la règle de la chaîne, calculez $\dfrac{\partial f}{\partial x}$ et $\dfrac{\partial f}{\partial y}$.
3. Vérifiez en écrivant $f$ directement en fonction de $x$ et $y$.

### Correction

1. $u = 3$, $v = 1$ ; $\dfrac{\partial f}{\partial u} = 2uv = 6$ et $\dfrac{\partial f}{\partial v} = u^2 = 9$.
2. $\dfrac{\partial f}{\partial x} = 6 \times \dfrac{\partial u}{\partial x} + 9 \times \dfrac{\partial v}{\partial x} = 6 \times 1 + 9 \times 1 = 15$ ; $\dfrac{\partial f}{\partial y} = 6 \times 1 + 9 \times (-1) = -3$.
3. $f = (x + y)^2(x - y)$. Par la règle du produit : $\dfrac{\partial f}{\partial x} = 2(x + y)(x - y) + (x + y)^2 = 6 + 9 = 15$ et $\dfrac{\partial f}{\partial y} = 2(x + y)(x - y) - (x + y)^2 = 6 - 9 = -3$.

## Exercice 2 — Rétropropagation dans un neurone ReLU (à compléter)

Un neurone calcule $z = wx + b$, puis $a = \text{ReLU}(z)$, et l'erreur vaut $L = (a - y)^2$. On prend $x = 2$, $y = 3$, $w = 1$ et $b = -0{,}5$.

1. Passe avant : complétez $z = \ldots$, $a = \ldots$, $L = \ldots$
2. Passe arrière : complétez $\dfrac{\partial L}{\partial a} = \ldots$, $\dfrac{\partial a}{\partial z} = \ldots$, puis $\dfrac{\partial L}{\partial w}$ et $\dfrac{\partial L}{\partial b}$.
3. Recommencez avec $w = -1$. Que se passe-t-il ?

### Correction

1. $z = 2 - 0{,}5 = 1{,}5$, $a = 1{,}5$ et $L = (1{,}5 - 3)^2 = 2{,}25$.
2. $\dfrac{\partial L}{\partial a} = 2(a - y) = -3$ ; $\dfrac{\partial a}{\partial z} = 1$ car $z > 0$ ; donc $\dfrac{\partial L}{\partial z} = -3$, $\dfrac{\partial L}{\partial w} = -3 \times x = -6$ et $\dfrac{\partial L}{\partial b} = -3 \times 1 = -3$. Les gradients sont négatifs : augmenter $w$ et $b$ rapproche la sortie de 3.
3. $z = -2{,}5$, donc $a = 0$ et $L = 9$. Mais $\dfrac{\partial a}{\partial z} = 0$ : les deux gradients sont nuls. La descente de gradient ne bouge plus, alors que l'erreur est grande. C'est un **neurone mort** : tant que $z$ reste négatif pour tous les exemples, il n'apprend plus rien.

## Exercice 3 — Mesurer l'évanouissement (libre)

On enchaîne dix sigmoïdes : $h_0 = x$, puis $h_{k+1} = \sigma(h_k)$, pour $k = 0$ à 9.

1. Avec la règle de la chaîne, exprimez $\dfrac{dh_{10}}{dx}$ comme un produit de dix dérivées locales.
2. Calculez ce produit en Python pour $x = 0$, en affichant sa valeur après chaque couche.
3. Vérifiez la valeur finale avec un gradient numérique, et comparez avec la borne $0{,}25^{10}$.

### Correction

1. $\dfrac{dh_{10}}{dx} = \sigma'(h_9) \times \sigma'(h_8) \times \cdots \times \sigma'(h_0)$, avec $\sigma'(h) = \sigma(h)\big(1 - \sigma(h)\big)$.
2. Après chaque couche, le produit vaut environ $0{,}25$ ; $0{,}059$ ; $0{,}013$ ; $0{,}0030$ ; $6{,}8 \times 10^{-4}$ ; $1{,}5 \times 10^{-4}$ ; $3{,}4 \times 10^{-5}$ ; $7{,}7 \times 10^{-6}$ ; $1{,}7 \times 10^{-6}$ ; $3{,}9 \times 10^{-7}$. Chaque couche divise le gradient par quatre à cinq.
3. Le gradient numérique donne aussi $3{,}9 \times 10^{-7}$, à peine moins que la borne $0{,}25^{10} \approx 9{,}5 \times 10^{-7}$ : les valeurs $h_k$ s'éloignent de 0 (elles tendent vers $0{,}659$), là où $\sigma'$ est plus petite que $0{,}25$. Un poids de la première couche ne reçoit qu'un dix-millionième du signal d'erreur.
