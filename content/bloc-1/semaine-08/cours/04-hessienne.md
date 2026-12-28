# La hessienne

Durée : 80 min

## Pour commencer : trois questions de rappel

1. Pour un point critique d'une fonction de deux variables, que vaut $D$ et que dit son signe (semaine 7, cours 4) ?
2. Que disent les signes des valeurs propres d'une matrice symétrique sur la forme quadratique associée (semaine 6, cours 3) ?
3. Pourquoi la descente de gradient zigzague-t-elle sur $x^2 + 10y^2$ (semaine 7, cours 3) ?

## Objectifs du cours

- Construire la **matrice hessienne** d'une fonction de $n$ variables, et l'utiliser dans le développement de Taylor d'ordre 2.
- Lire la **courbure** d'une fonction dans les valeurs propres de sa hessienne, et classer ses points critiques.
- Relier la hessienne à la vitesse de la descente de gradient et au choix du pas.
- Comprendre la **méthode de Newton**, et pourquoi on ne l'utilise pas pour les grands réseaux.

## Pourquoi c'est utile en IA

Le gradient dit dans quelle direction descendre ; la hessienne dit **comment le terrain se courbe**. C'est elle qui explique pourquoi un pas d'apprentissage trop grand fait diverger l'entraînement, pourquoi certaines fonctions d'erreur sont lentes à minimiser, et ce que cherchent à corriger des algorithmes comme Adam (bloc 3). En semaine 7, vous avez classé des points critiques à deux variables avec un petit test ; la hessienne généralise ce test à n'importe quel nombre de variables.

## La matrice des dérivées secondes

Pour une fonction $f$ de $n$ variables, la **hessienne** est la matrice $n \times n$ de toutes les dérivées secondes :

$$
H = \begin{pmatrix}
\dfrac{\partial^2 f}{\partial x_1^2} & \cdots & \dfrac{\partial^2 f}{\partial x_1 \partial x_n} \\
\vdots & & \vdots \\
\dfrac{\partial^2 f}{\partial x_n \partial x_1} & \cdots & \dfrac{\partial^2 f}{\partial x_n^2}
\end{pmatrix}
\qquad
H_{ij} = \frac{\partial^2 f}{\partial x_i\,\partial x_j}
$$

Deux remarques :

- Pour les fonctions usuelles, l'ordre des dérivations ne compte pas : $H_{ij} = H_{ji}$. La hessienne est **symétrique** ; elle a donc des valeurs propres réelles et des vecteurs propres orthogonaux (semaine 6, cours 3).
- La hessienne est la **jacobienne du gradient** : le gradient est une fonction vectorielle de $\mathbb{R}^n$ dans $\mathbb{R}^n$, et on la dérive comme au cours 1.

**Exemple résolu.** $f(x, y) = x^3 + 2xy^2$, dont le gradient vaut $(3x^2 + 2y^2,\ 4xy)$ (semaine 7).

1. On dérive la première composante du gradient : par rapport à $x$, $6x$ ; par rapport à $y$, $4y$.
2. On dérive la seconde : par rapport à $x$, $4y$ ; par rapport à $y$, $4x$.
3. $H = \begin{pmatrix} 6x & 4y \\ 4y & 4x \end{pmatrix}$, et au point $(1, 2)$ : $H = \begin{pmatrix} 6 & 8 \\ 8 & 4 \end{pmatrix}$. Elle est bien symétrique.

> **À vous (1).** Calculez la hessienne de $f(x, y) = x^2 y + y^3$ au point $(1, 1)$.

## Taylor à l'ordre 2, en plusieurs variables

Le développement de Taylor de la semaine 7 se généralise :

$$
f(\vec{a} + \vec{h}) \approx f(\vec{a}) + \nabla f(\vec{a}) \cdot \vec{h} + \frac{1}{2}\,\vec{h}^T H(\vec{a})\,\vec{h}
$$

Le terme d'ordre 1 est le plan tangent ; le terme d'ordre 2 est une **forme quadratique** en $\vec{h}$, dont la matrice est la hessienne. Avec une seule variable, on retrouve $f(a) + f'(a)h + \dfrac{f''(a)}{2}h^2$.

**Exemple résolu.** Toujours $f(x, y) = x^3 + 2xy^2$, avec $\vec{a} = (1, 2)$ et $\vec{h} = (0{,}1;\ -0{,}1)$.

1. $f(1, 2) = 1 + 8 = 9$ et $\nabla f(1, 2) = (11, 8)$, donc $\nabla f \cdot \vec{h} = 1{,}1 - 0{,}8 = 0{,}3$.
2. $\vec{h}^TH\vec{h} = 6 \times 0{,}01 + 2 \times 8 \times (0{,}1)(-0{,}1) + 4 \times 0{,}01 = 0{,}06 - 0{,}16 + 0{,}04 = -0{,}06$.
3. Ordre 1 : $9{,}3$. Ordre 2 : $9{,}3 - 0{,}03 = 9{,}27$. Valeur exacte : $f(1{,}1;\ 1{,}9) = 9{,}273$.

## Les valeurs propres mesurent la courbure

Prenons un vecteur propre unitaire $\vec{v}$ de $H$, de valeur propre $\lambda$. Alors $\vec{v}^TH\vec{v} = \lambda\,\vec{v}^T\vec{v} = \lambda$ : en avançant de $t$ dans la direction $\vec{v}$, le terme d'ordre 2 vaut $\dfrac{\lambda}{2}t^2$. **La valeur propre est la courbure de la fonction dans la direction de son vecteur propre.** Grande valeur propre : la fonction se courbe fort, comme un ravin. Petite : elle est presque plate.

**Classer un point critique.** En un point critique, le gradient est nul et il ne reste que le terme d'ordre 2. Donc :

| Valeurs propres de $H$                     | Nature du point critique |
| ------------------------------------------ | ------------------------ |
| toutes positives                           | minimum local            |
| toutes négatives                           | maximum local            |
| des positives et des négatives             | col                      |
| certaines nulles, les autres de même signe | on ne peut pas conclure  |

Avec deux variables, c'est exactement le test de la semaine 7 : $D = \det H$ est le produit des deux valeurs propres. Mais ce critère marche pour 3, 100 ou un million de variables.

**Les fonctions quadratiques.** Pour $f(\vec{x}) = \dfrac{1}{2}\vec{x}^TA\vec{x} - \vec{b}^T\vec{x}$ avec $A$ symétrique, le gradient vaut $A\vec{x} - \vec{b}$ (cours 3) et la hessienne vaut $A$, la même en tout point. L'erreur quadratique $\dfrac{1}{n}\|A\vec{\theta} - \vec{y}\|^2$ est de ce type, avec $H = \dfrac{2}{n}A^TA$. Cette matrice n'a jamais de valeur propre négative, puisque $\vec{h}^TA^TA\vec{h} = \|A\vec{h}\|^2 \geq 0$ : la fonction est un bol partout. C'est la raison pour laquelle la régression linéaire est **convexe** (semaine 7, cours 4).

## La hessienne règle la descente de gradient

Sur une fonction quadratique, un pas de descente $\vec{x} \leftarrow \vec{x} - \eta\nabla f$ agit séparément dans chaque direction propre : l'écart au minimum le long du vecteur propre de $\lambda$ est multiplié par $1 - \eta\lambda$. On en tire deux règles.

- **Le pas maximal.** Il faut $|1 - \eta\lambda| < 1$ pour toutes les valeurs propres, soit $\eta < \dfrac{2}{\lambda_{\max}}$. C'est la direction la plus courbée qui impose la limite. Pour $x^2 + 10y^2$, $H = \text{diag}(2, 20)$ et $\eta < 0{,}1$ : c'est la limite trouvée en semaine 7.
- **La vitesse.** Même avec le meilleur pas, la direction la moins courbée avance lentement. Le rapport $\kappa = \dfrac{\lambda_{\max}}{\lambda_{\min}}$, appelé **conditionnement**, mesure la difficulté : plus il est grand, plus la vallée est étroite et plus la descente zigzague.

**Exemple : l'erreur des salaires.** Pour les salaires de la semaine 5, $H = \dfrac{2}{4}A^TA = \begin{pmatrix} 2 & 5 \\ 5 & 15 \end{pmatrix}$, de valeurs propres environ $16{,}7$ et $0{,}30$. Le pas doit rester sous $\dfrac{2}{16{,}7} \approx 0{,}12$, et le conditionnement vaut environ 56 : c'est une vallée étroite. Centrer les $x$ autour de leur moyenne réduirait ce nombre, ce qui explique en partie l'effet de la standardisation vu dans le TP de la semaine 7.

## La méthode de Newton

Plutôt que de suivre la pente, on peut utiliser Taylor à l'ordre 2 en entier : on remplace $f$ par sa forme quadratique et on saute directement au minimum de cette forme. Le gradient de $f(\vec{a}) + \nabla f \cdot \vec{h} + \dfrac{1}{2}\vec{h}^TH\vec{h}$ par rapport à $\vec{h}$ vaut $\nabla f + H\vec{h}$ ; il s'annule pour $\vec{h} = -H^{-1}\nabla f$. D'où la **méthode de Newton** :

$$
\vec{x} \leftarrow \vec{x} - H^{-1}\,\nabla f(\vec{x})
$$

C'est la version à plusieurs variables du pas $-\dfrac{f'}{f''}$ de la semaine 7.

**Exemple résolu.** $f(x, y) = 3x^2 + 2xy + 3y^2 - 8x$ (série de la semaine 7), à partir de $(0, 0)$.

1. $\nabla f = (6x + 2y - 8,\ 2x + 6y)$, donc $\nabla f(0, 0) = (-8, 0)$.
2. $H = \begin{pmatrix} 6 & 2 \\ 2 & 6 \end{pmatrix}$, de déterminant 32, donc $H^{-1} = \dfrac{1}{32}\begin{pmatrix} 6 & -2 \\ -2 & 6 \end{pmatrix}$.
3. $H^{-1}\nabla f = \dfrac{1}{32}(-48,\ 16) = (-1{,}5;\ 0{,}5)$, et le nouveau point est $(1{,}5;\ -0{,}5)$ : c'est exactement le minimum, atteint en **un seul pas**.

Pour une fonction quadratique, Newton arrive au minimum en un pas, quel que soit le conditionnement : il corrige la forme de la vallée. Pour une autre fonction, il faut quelques pas, mais beaucoup moins qu'avec la descente de gradient.

![Les ellipses très allongées de x² + 10y². Depuis le point (−5 ; 1,5), la descente de gradient zigzague en une vingtaine de pas vers le centre, tandis que le pas de Newton va en ligne droite au minimum, en un seul saut.](images/newton-gradient.svg 'Sur une vallée étroite, la descente de gradient zigzague ; Newton, qui connaît la courbure, va droit au fond.')

**Pourquoi pas Newton pour les réseaux ?** Avec $n$ paramètres, la hessienne a $n^2$ coefficients. Pour un million de paramètres, c'est $10^{12}$ nombres, soit 4 téraoctets en précision simple, et il faudrait encore résoudre un système de cette taille à chaque pas. On se contente donc du gradient, avec des astuces qui imitent une partie de l'information de courbure : c'est le principe d'Adam et des méthodes dites de quasi-Newton.

> **À vous (2).** La hessienne d'une fonction quadratique a pour valeurs propres 4 et 0,5. Quel est le plus grand pas de descente possible ? Que vaut le conditionnement ?

## En Python

```python
import numpy as np

def gradient_numerique(f, a, h=1e-5):
    a = np.asarray(a, dtype=float)
    grad = np.zeros_like(a)
    for i in range(a.size):
        e = np.zeros_like(a)
        e[i] = h
        grad[i] = (f(a + e) - f(a - e)) / (2 * h)
    return grad

def hessienne_numerique(gradient, a, h=1e-5):
    """La hessienne est la jacobienne du gradient."""
    a = np.asarray(a, dtype=float)
    colonnes = []
    for j in range(a.size):
        e = np.zeros_like(a)
        e[j] = h
        colonnes.append((gradient(a + e) - gradient(a - e)) / (2 * h))
    return np.column_stack(colonnes)

f = lambda p: p[0] ** 3 + 2 * p[0] * p[1] ** 2
grad = lambda p: np.array([3 * p[0] ** 2 + 2 * p[1] ** 2, 4 * p[0] * p[1]])
a = np.array([1.0, 2.0])
H = hessienne_numerique(grad, a)
print(H.round(6))                                       # [[6. 8.] [8. 4.]]

# Taylor d'ordre 2
h = np.array([0.1, -0.1])
print(round(f(a) + grad(a) @ h + 0.5 * h @ H @ h, 4), f(a + h))   # 9.27 9.273

# Courbure et pas maximal pour l'erreur des salaires
x = np.array([1, 2, 3, 4])
A = np.column_stack([np.ones(4), x])
H_salaires = 2 / 4 * A.T @ A
valeurs = np.linalg.eigvalsh(H_salaires)
print(valeurs.round(3), (2 / valeurs.max()).round(3), (valeurs.max() / valeurs.min()).round(1))
# [ 0.299 16.701] 0.12 55.8

# Un pas de Newton sur 3x² + 2xy + 3y² − 8x
grad_q = lambda p: np.array([6 * p[0] + 2 * p[1] - 8, 2 * p[0] + 6 * p[1]])
H_q = np.array([[6.0, 2.0], [2.0, 6.0]])
p = np.zeros(2)
p = p - np.linalg.solve(H_q, grad_q(p))     # on résout H d = ∇f plutôt que d'inverser H
print(p, grad_q(p))                         # [ 1.5 -0.5] [0. 0.]
```

En pratique, on n'inverse jamais $H$ : on résout le système $H\vec{d} = \nabla f$ (semaine 4), ce qui est plus rapide et plus précis.

## À retenir

- La hessienne est la matrice symétrique des dérivées secondes $\dfrac{\partial^2 f}{\partial x_i \partial x_j}$ ; c'est la jacobienne du gradient.
- Taylor d'ordre 2 : $f(\vec{a} + \vec{h}) \approx f(\vec{a}) + \nabla f \cdot \vec{h} + \dfrac{1}{2}\vec{h}^TH\vec{h}$.
- Les valeurs propres de $H$ sont les courbures dans les directions propres. En un point critique : toutes positives, minimum ; toutes négatives, maximum ; signes mélangés, col.
- Descente de gradient : il faut $\eta < \dfrac{2}{\lambda_{\max}}$, et la vitesse dépend du conditionnement $\dfrac{\lambda_{\max}}{\lambda_{\min}}$.
- Newton : $\vec{x} \leftarrow \vec{x} - H^{-1}\nabla f$, un seul pas pour une fonction quadratique, mais beaucoup trop coûteux pour un grand réseau.

## Réponses

**Questions de rappel.**

1. $D = f_{xx}f_{yy} - f_{xy}^2$. $D > 0$ avec $f_{xx} > 0$ : minimum ; $D > 0$ avec $f_{xx} < 0$ : maximum ; $D < 0$ : col.
2. Toutes positives : un bol (minimum) ; toutes négatives : un dôme ; des signes opposés : une selle.
3. Parce que la fonction est dix fois plus raide selon $y$ que selon $x$ : le gradient pointe surtout vers la paroi d'en face.

**À vous (1).** $\nabla f = (2xy,\ x^2 + 3y^2)$, donc $H = \begin{pmatrix} 2y & 2x \\ 2x & 6y \end{pmatrix}$, et au point $(1, 1)$ : $H = \begin{pmatrix} 2 & 2 \\ 2 & 6 \end{pmatrix}$.

**À vous (2).** $\eta < \dfrac{2}{4} = 0{,}5$, et le conditionnement vaut $\dfrac{4}{0{,}5} = 8$.
