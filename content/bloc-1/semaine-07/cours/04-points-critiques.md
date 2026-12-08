# Points critiques

Durée : 80 min

## Pour commencer : trois questions de rappel

1. Que vaut le gradient au fond d'une vallée (cours 3) ?
2. Pour une fonction d'une variable, que dit le signe de $f''$ sur la forme de la courbe (cours 1) ?
3. Une forme quadratique dont la matrice symétrique a deux valeurs propres positives : à quoi ressemble-t-elle autour de $(0, 0)$ (semaine 6, cours 3) ?

## Objectifs du cours

- Trouver les **points critiques** d'une fonction, là où le gradient s'annule.
- Distinguer un **minimum**, un **maximum** et un **col** à l'aide des dérivées secondes.
- Faire la différence entre minimum **local** et minimum **global**.
- Savoir à quoi ressemblent les fonctions d'erreur des modèles d'IA, et pourquoi les cols y sont si fréquents.

## Pourquoi c'est utile en IA

Entraîner un modèle, c'est chercher le point le plus bas de sa fonction d'erreur. La descente de gradient s'arrête quand le gradient est nul : en un point critique. Mais un point critique n'est pas toujours un minimum, et un minimum n'est pas toujours le plus bas. Savoir reconnaître ces situations aide à comprendre pourquoi un entraînement stagne, et pourquoi deux entraînements du même réseau peuvent aboutir à des résultats différents.

## Avec une seule variable

Un **point critique** de $f$ est un point où $f'(a) = 0$ : la tangente y est horizontale. Trois cas se présentent.

- $f''(a) > 0$ : la courbe tourne vers le haut, c'est un **minimum local** (le fond d'un creux).
- $f''(a) < 0$ : la courbe tourne vers le bas, c'est un **maximum local** (le haut d'une bosse).
- $f''(a) = 0$ : on ne peut pas conclure. Par exemple, $x^3$ a une tangente horizontale en 0, sans être ni un creux ni une bosse.

C'est le développement de Taylor du cours 1 qui le justifie : en un point critique, le terme $f'(a)h$ disparaît, et il reste $f(a + h) \approx f(a) + \dfrac{f''(a)}{2}h^2$. Si $f''(a) > 0$, ce terme est positif de part et d'autre : la fonction remonte.

**Exemple résolu.** $f(x) = x^3 - 3x$.

1. $f'(x) = 3x^2 - 3 = 3(x - 1)(x + 1)$ : deux points critiques, $x = 1$ et $x = -1$.
2. $f''(x) = 6x$. En $x = 1$ : $f''(1) = 6 > 0$, minimum local, avec $f(1) = -2$. En $x = -1$ : $f''(-1) = -6 < 0$, maximum local, avec $f(-1) = 2$.

**Local ou global ?** Un minimum **local** est plus bas que tous ses voisins proches ; un minimum **global** est plus bas que tous les points. Ici, $f(-3) = -18 < -2$ : le minimum en $x = 1$ n'est que local. La fonction n'a même pas de minimum global, puisqu'elle descend vers $-\infty$ quand $x$ devient très négatif.

## Avec deux variables : minimum, maximum ou col

Un point critique de $f(x, y)$ est un point où le gradient est nul : $\dfrac{\partial f}{\partial x} = 0$ et $\dfrac{\partial f}{\partial y} = 0$. Le terrain y est plat dans toutes les directions. Mais il y a désormais trois formes possibles.

- Un **minimum** : on remonte dans toutes les directions, comme au fond d'un bol ($x^2 + y^2$).
- Un **maximum** : on descend dans toutes les directions, comme au sommet d'un dôme ($-x^2 - y^2$).
- Un **col** (ou point selle) : on remonte dans certaines directions et on descend dans d'autres, comme sur une selle de cheval ou un col de montagne ($x^2 - y^2$ : on remonte selon $x$, on descend selon $y$).

![Trois surfaces en relief : un bol (x² + y²) avec un minimum au centre, un dôme (−x² − y²) avec un maximum, et une selle (x² − y²) qui monte selon x et descend selon y. Dans les trois cas, le gradient est nul au centre.](images/points-critiques.svg 'Trois points critiques : au centre, le terrain est plat dans toutes les directions. Seule la courbure permet de les distinguer.')

## Le test des dérivées secondes

Une fonction de deux variables a trois dérivées secondes : $f_{xx} = \dfrac{\partial^2 f}{\partial x^2}$ (on dérive deux fois par rapport à $x$), $f_{yy}$, et la dérivée croisée $f_{xy}$ (on dérive par rapport à $x$, puis par rapport à $y$). Pour les fonctions usuelles, l'ordre ne compte pas : $f_{xy} = f_{yx}$.

En un point critique, on calcule

$$
D = f_{xx}\,f_{yy} - f_{xy}^2
$$

| Situation                 | Conclusion                |
| ------------------------- | ------------------------- |
| $D > 0$ et $f_{xx} > 0$   | minimum local             |
| $D > 0$ et $f_{xx} < 0$   | maximum local             |
| $D < 0$                   | col                       |
| $D = 0$                   | on ne peut pas conclure   |

**D'où vient ce test ?** Près d'un point critique, Taylor à l'ordre 2 remplace $f$ par une **forme quadratique** dont la matrice symétrique est

$$
H = \begin{pmatrix} f_{xx} & f_{xy} \\ f_{xy} & f_{yy} \end{pmatrix}
$$

C'est la **matrice hessienne**, que nous étudierons en semaine 8. Vous savez depuis la semaine 6 lire une forme quadratique avec les valeurs propres : deux valeurs propres positives donnent un bol, deux négatives un dôme, des signes opposés un col. Or $D = \det H$ est le produit des deux valeurs propres. Si $D < 0$, elles sont de signes opposés : col. Si $D > 0$, elles ont le même signe, celui de $f_{xx}$.

**Exemple résolu 1.** $f(x, y) = x^2 + xy + y^2 - 3x$.

1. Gradient : $\dfrac{\partial f}{\partial x} = 2x + y - 3$ et $\dfrac{\partial f}{\partial y} = x + 2y$.
2. Point critique : la seconde équation donne $x = -2y$ ; dans la première, $-4y + y - 3 = 0$, donc $y = -1$ et $x = 2$. Le seul point critique est $(2, -1)$.
3. Dérivées secondes : $f_{xx} = 2$, $f_{yy} = 2$, $f_{xy} = 1$. Donc $D = 4 - 1 = 3 > 0$ et $f_{xx} > 0$ : c'est un minimum, avec $f(2, -1) = 4 - 2 + 1 - 6 = -3$.

**Exemple résolu 2.** $f(x, y) = x^3 - 3x + y^2$.

1. Gradient : $(3x^2 - 3,\ 2y)$. Il s'annule pour $y = 0$ et $x = \pm 1$ : deux points critiques, $(1, 0)$ et $(-1, 0)$.
2. Dérivées secondes : $f_{xx} = 6x$, $f_{yy} = 2$, $f_{xy} = 0$.
3. En $(1, 0)$ : $D = 6 \times 2 - 0 = 12 > 0$ et $f_{xx} = 6 > 0$ : minimum local, $f(1, 0) = -2$.
4. En $(-1, 0)$ : $D = -6 \times 2 = -12 < 0$ : col, $f(-1, 0) = 2$. Selon $x$, on est sur la bosse de $x^3 - 3x$ ; selon $y$, au fond du creux de $y^2$.

![Les lignes de niveau de x³ − 3x + y². Autour de (1, 0), elles se referment : c'est un minimum local. En (−1, 0), deux lignes se croisent en formant un X : c'est un col.](images/col-et-minimum.svg 'Sur une carte, un minimum se reconnaît à des lignes qui se referment, un col à des lignes qui se croisent en X.')

Comme dans le cas d'une variable, le minimum en $(1, 0)$ n'est que local : $f(-3, 0) = -18$.

> **À vous (1).** Trouvez le point critique de $f(x, y) = x^2 - 4xy + y^2$ et donnez sa nature.

> **À vous (2).** Même question pour $g(x, y) = -x^2 - y^2 + 2x + 4y$. Que vaut $g$ en ce point ?

## Les paysages d'erreur en IA

**Les fonctions convexes.** Certaines fonctions d'erreur ont la forme d'un bol partout : on les dit **convexes**. Elles ont un seul minimum, qui est global, et la descente de gradient le trouve à coup sûr. C'est le cas de l'erreur quadratique de la régression linéaire (cours 2) : son unique point critique est la solution des moindres carrés.

**Les réseaux de neurones.** Leur fonction d'erreur n'est pas convexe : elle a beaucoup de points critiques. On pourrait craindre de rester bloqué dans un mauvais minimum local. En pratique, deux faits rassurent et un autre surprend.

- Dans un espace de très grande dimension, un point critique a une courbure dans chacune des directions. Pour être un minimum, il faut que **toutes** remontent. Si chaque direction avait une chance sur deux de remonter, un point critique à 10 paramètres serait un minimum avec une probabilité de $\dfrac{1}{2^{10}} \approx 0{,}001$. Les points critiques d'un grand réseau sont donc surtout des **cols**.
- Un col n'est pas un piège définitif : il existe une direction qui descend. La descente de gradient peut ralentir près d'un col, où le gradient est presque nul, mais elle finit par s'en échapper, d'autant plus avec le bruit de la descente de gradient stochastique (bloc 2).
- Les minima locaux qu'on trouve sont en général presque aussi bons que le minimum global. Ce n'est pas un théorème, mais une observation faite sur de nombreux réseaux.

## En Python

```python
import numpy as np

# f(x, y) = x³ − 3x + y² : gradient et dérivées secondes écrits à la main
f = lambda x, y: x**3 - 3 * x + y**2
gradient = lambda x, y: np.array([3 * x**2 - 3, 2 * y])
hessienne = lambda x, y: np.array([[6 * x, 0], [0, 2]])

for point in [(1, 0), (-1, 0)]:
    H = hessienne(*point)
    D = np.linalg.det(H)
    valeurs = np.linalg.eigvalsh(H)          # valeurs propres d'une matrice symétrique
    print(point, gradient(*point), round(D), valeurs)
# (1, 0) [0 0] 12 [2. 6.]     deux valeurs propres positives : minimum
# (-1, 0) [0 0] -12 [-6.  2.] signes opposés : col

# Local ou global ? On cherche la plus petite valeur sur une grille
xs = np.linspace(-3, 3, 601)
X, Y = np.meshgrid(xs, xs)
Z = f(X, Y)
i = np.unravel_index(Z.argmin(), Z.shape)
print(X[i], Y[i], Z[i])     # -3.0 0.0 -18.0 : plus bas que le minimum local f(1, 0) = −2
```

La grille trouve son point le plus bas sur son bord, en $x = -3$ : la fonction continue de descendre au-delà, ce qui confirme que $(1, 0)$ n'est qu'un minimum local.

## À retenir

- Un point critique est un point où le gradient est nul : minimum, maximum ou col.
- Une variable : $f''(a) > 0$ donne un minimum, $f''(a) < 0$ un maximum.
- Deux variables : avec $D = f_{xx}f_{yy} - f_{xy}^2$, $D > 0$ et $f_{xx} > 0$ donnent un minimum, $D > 0$ et $f_{xx} < 0$ un maximum, $D < 0$ un col. C'est la lecture des valeurs propres de la hessienne.
- Un minimum local n'est pas forcément global ; une fonction convexe n'a qu'un minimum, global.
- Dans les grands réseaux, la plupart des points critiques sont des cols, dont la descente finit par s'échapper.

## Réponses

**Questions de rappel.**

1. Il est nul : le terrain est plat dans toutes les directions.
2. $f'' > 0$ : la courbe tourne vers le haut (forme de cuvette) ; $f'' < 0$ : elle tourne vers le bas.
3. À un bol : la forme est positive partout sauf en $(0, 0)$, qui est son minimum.

**À vous (1).** Gradient : $(2x - 4y,\ -4x + 2y)$. La première équation donne $x = 2y$ ; dans la seconde, $-8y + 2y = 0$, donc $y = 0$ et $x = 0$. En $(0, 0)$ : $f_{xx} = 2$, $f_{yy} = 2$, $f_{xy} = -4$, donc $D = 4 - 16 = -12 < 0$ : c'est un col. Par exemple, $f(1, 1) = -2 < 0$ mais $f(1, 0) = 1 > 0$.

**À vous (2).** Gradient : $(-2x + 2,\ -2y + 4)$, nul en $(1, 2)$. $f_{xx} = -2$, $f_{yy} = -2$, $f_{xy} = 0$, donc $D = 4 > 0$ et $f_{xx} < 0$ : maximum. $g(1, 2) = -1 - 4 + 2 + 8 = 5$.
