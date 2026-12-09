# Dérivées et développement de Taylor

Durée : 80 min

## Pour commencer : trois questions de rappel

1. Quelle est la dérivée de $x^3 - 2x + 5$ (semaine 1, cours 3) ?
2. Que représente le nombre $f'(a)$ sur la courbe de $f$ ?
3. Quelle est la dérivée de $e^x$ ?

## Objectifs du cours

- Dériver une fonction composée avec la **règle de la chaîne**.
- Remplacer une fonction, près d'un point, par sa **tangente** : l'approximation d'ordre 1.
- Améliorer cette approximation avec la dérivée seconde, puis écrire le **développement de Taylor**.
- Comprendre pourquoi un petit pas dans le sens opposé à la dérivée fait baisser une fonction.

## Pourquoi c'est utile en IA

Entraîner un modèle, c'est faire baisser une fonction d'erreur. À chaque étape, l'algorithme ne voit pas toute la courbe : il ne connaît que la valeur et la pente au point où il se trouve. Le développement de Taylor dit ce que ces informations locales permettent de prévoir : si l'on fait un petit pas dans le bon sens, l'erreur baisse. La **règle de la chaîne**, elle, est le cœur de la **rétropropagation**, l'algorithme qui calcule les dérivées dans un réseau de neurones (semaine 8).

## La dérivée, en bref

La dérivée $f'(a)$ est la pente de la tangente à la courbe au point d'abscisse $a$ : elle mesure à quelle vitesse $f$ change quand $x$ bouge un tout petit peu autour de $a$.

$$
f'(a) = \lim_{h \to 0} \frac{f(a + h) - f(a)}{h}
$$

On l'écrit aussi $\dfrac{df}{dx}$. Les dérivées à connaître :

| Fonction $f(x)$ | Dérivée $f'(x)$        |
| --------------- | ---------------------- |
| $x^n$           | $n\,x^{n-1}$           |
| $e^x$           | $e^x$                  |
| $\ln x$         | $\dfrac{1}{x}$         |
| $\sqrt{x}$      | $\dfrac{1}{2\sqrt{x}}$ |
| $\dfrac{1}{x}$  | $-\dfrac{1}{x^2}$      |

Plus la somme (on dérive terme à terme), le produit par une constante, et la règle du produit $(uv)' = u'v + uv'$ (semaine 1).

## La règle de la chaîne

Beaucoup de fonctions sont des **compositions** : on applique une fonction, puis une autre. Par exemple $h(x) = (3x + 1)^2$ : on calcule d'abord $u = 3x + 1$, puis on met $u$ au carré.

**Règle de la chaîne.** Si $h(x) = f(g(x))$, alors

$$
h'(x) = f'(g(x)) \times g'(x)
$$

On dérive la fonction « extérieure » en gardant l'intérieur tel quel, puis on multiplie par la dérivée de l'intérieur. Avec la notation de Leibniz, c'est presque une simplification de fractions : si $y$ dépend de $u$ et $u$ de $x$,

$$
\frac{dy}{dx} = \frac{dy}{du} \times \frac{du}{dx}
$$

**Exemple résolu 1.** $h(x) = (3x + 1)^2$. Extérieur : $u^2$, de dérivée $2u$. Intérieur : $u = 3x + 1$, de dérivée 3. Donc $h'(x) = 2(3x + 1) \times 3 = 6(3x + 1)$. En développant d'abord, $h(x) = 9x^2 + 6x + 1$ et $h'(x) = 18x + 6$ : c'est bien la même chose.

**Exemple résolu 2.** $h(x) = e^{-x^2}$, la forme de la courbe en cloche. Extérieur : $e^u$, de dérivée $e^u$. Intérieur : $u = -x^2$, de dérivée $-2x$. Donc $h'(x) = -2x\,e^{-x^2}$.

**Exemple résolu 3 : la sigmoïde.** La fonction $\sigma(x) = \dfrac{1}{1 + e^{-x}}$ transforme n'importe quel nombre en une probabilité entre 0 et 1 ; on la retrouvera en régression logistique et dans les réseaux de neurones.

1. Extérieur : $\dfrac{1}{u}$, de dérivée $-\dfrac{1}{u^2}$, avec $u = 1 + e^{-x}$.
2. Intérieur : $u' = -e^{-x}$ (encore la règle de la chaîne : $e^{-x}$ se dérive en $-e^{-x}$).
3. Donc $\sigma'(x) = -\dfrac{1}{(1 + e^{-x})^2} \times (-e^{-x}) = \dfrac{e^{-x}}{(1 + e^{-x})^2}$.
4. Astuce : $\dfrac{e^{-x}}{1 + e^{-x}} = 1 - \dfrac{1}{1 + e^{-x}} = 1 - \sigma(x)$. D'où la formule célèbre :

$$
\sigma'(x) = \sigma(x)\,\big(1 - \sigma(x)\big)
$$

En $x = 0$ : $\sigma(0) = 0{,}5$ et $\sigma'(0) = 0{,}5 \times 0{,}5 = 0{,}25$. En $x = 2$ : $\sigma(2) \approx 0{,}881$ et $\sigma'(2) \approx 0{,}105$ ; la pente s'écrase quand on s'éloigne de 0.

> **À vous (1).** Dérivez $h(x) = (2x - 1)^3$ avec la règle de la chaîne.

## Approcher une fonction par sa tangente

Près du point $a$, la courbe et sa tangente se confondent presque. La tangente a pour équation $y = f(a) + f'(a)(x - a)$. En posant $x = a + h$ :

$$
f(a + h) \approx f(a) + f'(a)\,h
$$

C'est l'**approximation d'ordre 1** (ou approximation affine). Elle est excellente pour $h$ petit, et se dégrade quand $h$ grandit.

**Exemple résolu.** Calculer $\sqrt{4{,}1}$ sans calculatrice.

1. On choisit un point proche où tout est simple : $a = 4$, avec $f(x) = \sqrt{x}$, et $h = 0{,}1$.
2. $f(4) = 2$ et $f'(x) = \dfrac{1}{2\sqrt{x}}$, donc $f'(4) = \dfrac{1}{4} = 0{,}25$.
3. $\sqrt{4{,}1} \approx 2 + 0{,}25 \times 0{,}1 = 2{,}025$.

La vraie valeur est $2{,}02485\ldots$ : l'erreur est d'environ $0{,}00015$.

## Faire mieux : la dérivée seconde

La tangente ignore la **courbure**. La dérivée seconde $f''$ (la dérivée de la dérivée) la mesure : $f'' > 0$ quand la courbe tourne vers le haut (comme une cuvette), $f'' < 0$ quand elle tourne vers le bas. On ajoute un terme en $h^2$ :

$$
f(a + h) \approx f(a) + f'(a)\,h + \frac{f''(a)}{2}\,h^2
$$

C'est l'**approximation d'ordre 2** : on remplace la courbe par la parabole qui a, en $a$, la même valeur, la même pente et la même courbure.

**Reprenons $\sqrt{4{,}1}$.** $f'(x) = \dfrac{1}{2}x^{-1/2}$, donc $f''(x) = -\dfrac{1}{4}x^{-3/2}$ et $f''(4) = -\dfrac{1}{4 \times 8} = -\dfrac{1}{32}$. Le terme d'ordre 2 vaut $-\dfrac{1}{64} \times 0{,}01 \approx -0{,}000156$. D'où $\sqrt{4{,}1} \approx 2{,}024844$ : l'erreur tombe à environ $0{,}000002$.

## Le développement de Taylor

On peut continuer avec la dérivée troisième, quatrième, etc. Le **développement de Taylor** à l'ordre $n$ autour de $a$ s'écrit :

$$
f(a + h) \approx f(a) + f'(a)\,h + \frac{f''(a)}{2!}\,h^2 + \frac{f'''(a)}{3!}\,h^3 + \cdots + \frac{f^{(n)}(a)}{n!}\,h^n
$$

où $n! = 1 \times 2 \times \cdots \times n$ (on lit « factorielle $n$ »). L'erreur commise est de l'ordre de $h^{n+1}$ : quand $h$ est divisé par 10, l'erreur d'une approximation d'ordre 1 est divisée par environ 100, celle d'une approximation d'ordre 2 par environ 1 000.

**L'exemple de $e^x$ autour de 0.** Toutes les dérivées de $e^x$ valent $e^x$, donc 1 en 0 :

$$
e^x \approx 1 + x + \frac{x^2}{2} + \frac{x^3}{6}
$$

Pour $x = 0{,}5$ (vraie valeur $1{,}6487$) : l'ordre 1 donne $1{,}5$, l'ordre 2 donne $1{,}625$, l'ordre 3 donne $1{,}6458$. Chaque terme rapproche de la vraie courbe.

![La courbe de e^x et ses approximations de Taylor d'ordre 1, 2 et 3 autour de 0. Près de 0, toutes se confondent avec la courbe ; plus loin, l'ordre 3 la suit le plus longtemps.](images/taylor.svg 'Près de 0, la droite, la parabole et la cubique collent à la courbe de e^x. Plus l’ordre est élevé, plus elles la suivent loin.')

> **À vous (2).** Approchez $e^{0{,}1}$ à l'ordre 2, et comparez avec la valeur donnée par votre calculatrice.

## Pourquoi un petit pas fait baisser l'erreur

Voici l'idée qui fonde la **descente de gradient**. On est en $x$ et on veut faire baisser $f$. On fait un pas $h = -\eta\,f'(x)$, c'est-à-dire dans le sens opposé à la pente, avec un petit nombre $\eta > 0$ (la lettre grecque êta) appelé **pas d'apprentissage**. À l'ordre 1 :

$$
f\big(x - \eta f'(x)\big) \approx f(x) - \eta\,f'(x)^2
$$

Comme $f'(x)^2 > 0$ dès que la pente n'est pas nulle, la fonction **baisse**. Taylor garantit donc que le pas fonctionne, à condition qu'il soit assez petit. L'ordre 2 montre ce qui arrive avec un pas trop grand : le terme $\dfrac{f''}{2}h^2$ finit par l'emporter, et la fonction peut remonter.

**Exemple résolu.** $f(x) = (x - 3)^2$, en partant de $x = 1$ avec $\eta = 0{,}1$.

1. $f(1) = 4$ et $f'(x) = 2(x - 3)$, donc $f'(1) = -4$ : la pente est négative, il faut aller vers la droite.
2. Le pas : $x \leftarrow 1 - 0{,}1 \times (-4) = 1{,}4$.
3. Prédiction d'ordre 1 : $f(1{,}4) \approx 4 - 0{,}1 \times 16 = 2{,}4$.
4. Valeur exacte : $f(1{,}4) = 1{,}6^2 = 2{,}56$. L'écart, $0{,}16$, est exactement le terme d'ordre 2 : $\dfrac{f''}{2}h^2 = \dfrac{2}{2} \times 0{,}4^2 = 0{,}16$ (pour une parabole, l'ordre 2 est exact).

Avec $\eta = 1{,}1$, le pas serait $x \leftarrow 1 + 4{,}4 = 5{,}4$ et $f(5{,}4) = 5{,}76 > 4$ : un pas trop grand fait remonter l'erreur.

## En Python

```python
import math

# Taylor de √x autour de 4
a, h = 4, 0.1
ordre1 = math.sqrt(a) + h / (2 * math.sqrt(a))
ordre2 = ordre1 - h**2 / (8 * a**1.5)
print(math.sqrt(a + h), ordre1, ordre2)    # 2.02485... 2.025 2.02484375

# Taylor de e^x autour de 0 : chaque ordre se rapproche
x = 0.5
approx = [sum(x**k / math.factorial(k) for k in range(n + 1)) for n in range(1, 4)]
print(math.exp(x), approx)                  # 1.6487... [1.5, 1.625, 1.6458...]

# Dérivée de la sigmoïde : formule σ(1 − σ) contre petite différence
sigma = lambda x: 1 / (1 + math.exp(-x))
x, h = 2.0, 1e-6
print(sigma(x) * (1 - sigma(x)), (sigma(x + h) - sigma(x)) / h)   # 0.10499... 0.10499...

# Un pas de descente sur f(x) = (x − 3)²
f = lambda x: (x - 3) ** 2
df = lambda x: 2 * (x - 3)
x = 1.0
for eta in [0.1, 1.1]:
    print(eta, f(x), f(x - eta * df(x)))    # 0.1 : 4 → 2.56 ; 1.1 : 4 → 5.76
```

## À retenir

- Règle de la chaîne : $\big(f(g(x))\big)' = f'(g(x)) \times g'(x)$ ; elle donne par exemple $\sigma' = \sigma(1 - \sigma)$.
- Près de $a$ : $f(a + h) \approx f(a) + f'(a)\,h$ (la tangente), puis $+ \dfrac{f''(a)}{2}h^2$ (la courbure).
- Le développement de Taylor ajoute des termes $\dfrac{f^{(k)}(a)}{k!}h^k$ ; l'erreur diminue très vite quand $h$ diminue.
- Un petit pas $-\eta f'(x)$ fait baisser $f$ d'environ $\eta f'(x)^2$ : c'est la justification de la descente de gradient. Un pas trop grand peut faire remonter $f$.

## Réponses

**Questions de rappel.**

1. $3x^2 - 2$.
2. La pente de la tangente à la courbe au point d'abscisse $a$.
3. $e^x$ elle-même.

**À vous (1).** Extérieur : $u^3$, de dérivée $3u^2$ ; intérieur : $u = 2x - 1$, de dérivée 2. Donc $h'(x) = 3(2x - 1)^2 \times 2 = 6(2x - 1)^2$.

**À vous (2).** $e^{0{,}1} \approx 1 + 0{,}1 + \dfrac{0{,}01}{2} = 1{,}105$. La calculatrice donne $1{,}10517\ldots$ : l'erreur est d'environ $0{,}00017$, proche du terme suivant, $\dfrac{0{,}1^3}{6} \approx 0{,}00017$.
