## Exercice 1 — Dérivées partielles et plan tangent (guidé)

Soit $f(x, y) = x^2 y - 3y^2 + 4x$.

1. Calculez $\dfrac{\partial f}{\partial x}$ en traitant $y$ comme une constante.
2. Calculez $\dfrac{\partial f}{\partial y}$ en traitant $x$ comme une constante.
3. Donnez $f(2, 1)$ et $\nabla f(2, 1)$.
4. Prédisez $f(2{,}1;\ 1{,}1)$ avec le gradient, puis comparez avec la valeur exacte.

### Correction

1. $x^2 y$ donne $2xy$, $-3y^2$ donne 0, $4x$ donne 4 : $\dfrac{\partial f}{\partial x} = 2xy + 4$.
2. $x^2 y$ donne $x^2$, $-3y^2$ donne $-6y$, $4x$ donne 0 : $\dfrac{\partial f}{\partial y} = x^2 - 6y$.
3. $f(2, 1) = 4 - 3 + 8 = 9$ et $\nabla f(2, 1) = (2 \times 2 \times 1 + 4,\ 4 - 6) = (8, -2)$.
4. Avec $\vec{h} = (0{,}1;\ 0{,}1)$ : $f \approx 9 + 8 \times 0{,}1 + (-2) \times 0{,}1 = 9{,}6$. Valeur exacte : $4{,}41 \times 1{,}1 - 3 \times 1{,}21 + 8{,}4 = 9{,}621$. L'écart de $0{,}021$ vient des termes d'ordre 2, que le plan tangent ignore.

## Exercice 2 — Trois variables (à compléter)

Soit $f(x, y, z) = x\,e^{y} + z^2$.

1. Complétez : $\dfrac{\partial f}{\partial x} = \ldots$, $\dfrac{\partial f}{\partial y} = \ldots$, $\dfrac{\partial f}{\partial z} = \ldots$
2. Calculez $\nabla f(1, 0, -2)$.
3. Si l'on ne peut bouger qu'une seule variable d'un petit pas, laquelle change le plus $f$ ? Dans quel sens faut-il la bouger pour faire baisser $f$ ?

### Correction

1. $\dfrac{\partial f}{\partial x} = e^{y}$ ; $\dfrac{\partial f}{\partial y} = x\,e^{y}$ ($x$ est une constante devant $e^y$) ; $\dfrac{\partial f}{\partial z} = 2z$.
2. $\nabla f(1, 0, -2) = (e^0,\ 1 \times e^0,\ 2 \times (-2)) = (1, 1, -4)$.
3. La composante la plus grande en valeur absolue est celle de $z$ ($-4$) : un petit pas sur $z$ change $f$ quatre fois plus qu'un pas de même taille sur $x$ ou $y$. Comme la dérivée est négative, il faut **augmenter** $z$ pour faire baisser $f$ (on se rapproche de $z = 0$, où $z^2$ est le plus petit).

## Exercice 3 — Une droite qui passe par l'origine (libre)

Avec les salaires du cours ($x = 1, 2, 3, 4$ et $y = 2, 3, 5, 6$), on essaie un modèle plus simple, sans ordonnée à l'origine : $y = w\,x$. Son erreur quadratique moyenne est $L(w) = \dfrac{1}{4}\sum_i (w\,x_i - y_i)^2$.

1. Calculez $L'(w)$, et écrivez-la avec $\sum x_i^2$ et $\sum x_i y_i$.
2. Trouvez la valeur de $w$ qui annule la dérivée.
3. Comparez l'erreur obtenue avec celle de la meilleure droite $y = 0{,}5 + 1{,}4x$ (erreur $0{,}05$). Qu'en concluez-vous ?

### Correction

1. Par la règle de la chaîne : $L'(w) = \dfrac{2}{4}\sum_i (w\,x_i - y_i)\,x_i = \dfrac{1}{2}\Big(w\sum x_i^2 - \sum x_i y_i\Big) = \dfrac{1}{2}(30w - 47)$, car $\sum x_i^2 = 1 + 4 + 9 + 16 = 30$ et $\sum x_i y_i = 2 + 6 + 15 + 24 = 47$.
2. $L'(w) = 0$ pour $w = \dfrac{47}{30} \approx 1{,}567$.
3. Les écarts valent environ $-0{,}43$ ; $0{,}13$ ; $-0{,}3$ et $0{,}27$, et $L \approx 0{,}092$ : presque le double de $0{,}05$. Imposer de passer par l'origine retire un paramètre au modèle, qui s'ajuste donc moins bien. Le paramètre $c$ a une utilité réelle ici : même sans expérience, le salaire n'est pas nul.
