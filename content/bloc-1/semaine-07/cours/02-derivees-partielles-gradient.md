# Dérivées partielles et gradient

Durée : 80 min

## Pour commencer : trois questions de rappel

1. Écrivez l'approximation d'ordre 1 de $f(a + h)$ (cours 1).
2. Que vaut le produit scalaire $(2, -1) \cdot (3, 4)$ (semaine 5, cours 1) ?
3. Que cherche à rendre le plus petit possible la méthode des moindres carrés (semaine 5, cours 5) ?

## Objectifs du cours

- Calculer les **dérivées partielles** d'une fonction de plusieurs variables, et les lire comme des pentes.
- Rassembler ces dérivées dans le **gradient**, et s'en servir pour approcher la fonction près d'un point.
- Calculer le gradient de l'erreur quadratique moyenne d'une régression linéaire.

## Pourquoi c'est utile en IA

L'erreur d'un modèle dépend de tous ses paramètres à la fois : deux pour une droite, des milliards pour un grand modèle de langage. Le gradient dit, pour **chaque** paramètre, de combien l'erreur change quand on le pousse un peu. C'est l'information que la descente de gradient utilise à chaque étape d'entraînement. En semaine 1, vous avez vu la règle de calcul ; ce cours explique ce que le gradient représente, et le calcule sur une vraie fonction d'erreur.

## Une pente par direction

Une fonction de deux variables $f(x, y)$ dessine un paysage : $(x, y)$ est une position sur la carte, $f(x, y)$ l'altitude. Prenons la colline

$$
f(x, y) = 9 - x^2 - 2y^2
$$

Son sommet est en $(0, 0)$, à l'altitude 9. Au point $(1, 1)$, l'altitude vaut $f(1, 1) = 9 - 1 - 2 = 6$.

Quelle est la pente en ce point ? La question est incomplète : sur une colline, la pente dépend de la direction dans laquelle on marche. On commence par les deux directions les plus simples.

- **En marchant vers l'est** (on fait varier $x$, et $y$ reste égal à 1), on suit la courbe $x \mapsto f(x, 1) = 7 - x^2$. Sa pente en $x = 1$ est $-2x = -2$.
- **En marchant vers le nord** (on fait varier $y$, et $x$ reste égal à 1), on suit la courbe $y \mapsto f(1, y) = 8 - 2y^2$. Sa pente en $y = 1$ est $-4y = -4$.

Ce sont les deux **dérivées partielles** de $f$ au point $(1, 1)$. Vers le nord, on descend deux fois plus vite que vers l'est.

![Une colline en relief, coupée par deux plans qui passent par le point (1, 1) : l'un parallèle à l'axe des x, l'autre à l'axe des y. Chaque coupe dessine une courbe, avec sa tangente au point (1, 1) : pente −2 dans la direction x, pente −4 dans la direction y.](images/coupes.svg 'Chaque dérivée partielle est la pente d’une coupe de la colline : −2 en avançant selon x, −4 en avançant selon y.')

## La définition

La **dérivée partielle de $f$ par rapport à $x$** au point $(a, b)$ est la dérivée de la fonction d'une seule variable obtenue en bloquant $y$ à la valeur $b$ :

$$
\frac{\partial f}{\partial x}(a, b) = \lim_{h \to 0} \frac{f(a + h, b) - f(a, b)}{h}
$$

Le symbole $\partial$ (un « d rond ») rappelle qu'une seule variable bouge. De même pour $\dfrac{\partial f}{\partial y}$, en bloquant $x$.

**La règle pratique** (semaine 1) : pour dériver par rapport à $x$, on traite toutes les autres variables **comme des constantes**, et on applique les règles du cours 1, règle de la chaîne comprise.

**Exemple résolu.** $f(x, y) = x^3 + 2xy^2$ au point $(1, 2)$.

1. Par rapport à $x$ ($y$ est une constante) : $x^3$ donne $3x^2$, et $2xy^2 = (2y^2) \times x$ donne $2y^2$. Donc $\dfrac{\partial f}{\partial x} = 3x^2 + 2y^2$.
2. Par rapport à $y$ ($x$ est une constante) : $x^3$ donne 0, et $2xy^2 = (2x) \times y^2$ donne $4xy$. Donc $\dfrac{\partial f}{\partial y} = 4xy$.
3. Au point $(1, 2)$ : $\dfrac{\partial f}{\partial x} = 3 + 8 = 11$ et $\dfrac{\partial f}{\partial y} = 8$.

Avec $n$ variables $x_1, \ldots, x_n$, c'est pareil : il y a $n$ dérivées partielles $\dfrac{\partial f}{\partial x_i}$, chacune calculée en bloquant les $n - 1$ autres variables.

## Le gradient

Le **gradient** de $f$ rassemble toutes ses dérivées partielles dans un vecteur :

$$
\nabla f = \left( \frac{\partial f}{\partial x_1}, \frac{\partial f}{\partial x_2}, \ldots, \frac{\partial f}{\partial x_n} \right)
$$

Pour la colline, $\nabla f(x, y) = (-2x, -4y)$, et $\nabla f(1, 1) = (-2, -4)$. Pour $x^3 + 2xy^2$, $\nabla f(1, 2) = (11, 8)$.

Le gradient a autant de composantes que la fonction a de variables. Il dépend du point : c'est un vecteur différent en chaque endroit du paysage.

> **À vous (1).** Calculez le gradient de $f(x, y, z) = xy + yz + zx$ au point $(1, 2, 3)$.

## Le gradient prédit la fonction autour d'un point

Au cours 1, la dérivée donnait l'approximation $f(a + h) \approx f(a) + f'(a)\,h$. Avec plusieurs variables, on bouge d'un petit vecteur $\vec{h} = (h_1, h_2)$, et chaque direction apporte sa contribution :

$$
f(a_1 + h_1,\ a_2 + h_2) \approx f(a_1, a_2) + \frac{\partial f}{\partial x}\,h_1 + \frac{\partial f}{\partial y}\,h_2 = f(\vec{a}) + \nabla f(\vec{a}) \cdot \vec{h}
$$

C'est le **produit scalaire** de la semaine 5. Géométriquement, on remplace la surface par son **plan tangent**, comme on remplaçait une courbe par sa tangente.

**Exemple résolu.** Sur la colline, on part de $(1, 1)$ et on fait le pas $\vec{h} = (0{,}1;\ -0{,}1)$ : un peu vers l'est, un peu vers le sud.

1. $\nabla f(1, 1) \cdot \vec{h} = (-2) \times 0{,}1 + (-4) \times (-0{,}1) = -0{,}2 + 0{,}4 = 0{,}2$.
2. Prédiction : $f(1{,}1;\ 0{,}9) \approx 6 + 0{,}2 = 6{,}2$.
3. Valeur exacte : $9 - 1{,}21 - 1{,}62 = 6{,}17$.

Le pas vers l'est fait descendre, le pas vers le sud fait monter davantage : au total on monte. Le gradient permet de le prévoir sans recalculer la fonction.

> **À vous (2).** Calculez le gradient de $g(x, y) = e^{xy}$ au point $(0, 2)$. Pensez à la règle de la chaîne.

## Le gradient d'une fonction d'erreur

Reprenons les salaires de la semaine 5 : années d'expérience $x = 1, 2, 3, 4$ et salaires $y = 2, 3, 5, 6$. Une droite $y = c + m\,x$ fait une erreur quadratique moyenne

$$
L(m, c) = \frac{1}{4} \sum_{i=1}^{4} \big(c + m\,x_i - y_i\big)^2
$$

Ici, les **variables** sont les paramètres $m$ et $c$ ; les données $x_i$ et $y_i$ sont des constantes. C'est l'habitude en IA : on dérive l'erreur par rapport aux paramètres du modèle.

**Les dérivées partielles.** Chaque terme est un carré, $u^2$ avec $u = c + m\,x_i - y_i$. Par la règle de la chaîne, sa dérivée est $2u$ multiplié par la dérivée de $u$, qui vaut $x_i$ par rapport à $m$ et $1$ par rapport à $c$ :

$$
\frac{\partial L}{\partial m} = \frac{2}{4} \sum_{i} \big(c + m\,x_i - y_i\big)\,x_i
\qquad
\frac{\partial L}{\partial c} = \frac{2}{4} \sum_{i} \big(c + m\,x_i - y_i\big)
$$

**Exemple résolu.** Pour la droite $y = x$ ($m = 1$, $c = 0$) :

1. Les écarts $c + m\,x_i - y_i$ valent $-1$, $-1$, $-2$, $-2$ : la droite prédit trop bas partout.
2. L'erreur : $L = \dfrac{1 + 1 + 4 + 4}{4} = 2{,}5$.
3. $\dfrac{\partial L}{\partial m} = \dfrac{1}{2}\big((-1) \times 1 + (-1) \times 2 + (-2) \times 3 + (-2) \times 4\big) = \dfrac{-17}{2} = -8{,}5$.
4. $\dfrac{\partial L}{\partial c} = \dfrac{1}{2}(-1 - 1 - 2 - 2) = -3$.

Le gradient vaut $(-8{,}5;\ -3)$. Les deux composantes sont négatives : augmenter la pente ou l'ordonnée à l'origine fait baisser l'erreur, et la pente a le plus d'effet. Un pas de descente avec $\eta = 0{,}05$ donne $m = 1 + 0{,}05 \times 8{,}5 = 1{,}425$ et $c = 0 + 0{,}05 \times 3 = 0{,}15$ : l'erreur tombe de $2{,}5$ à environ $0{,}133$.

**Le lien avec les moindres carrés.** Au meilleur point, le gradient est nul. Les deux équations $\dfrac{\partial L}{\partial m} = 0$ et $\dfrac{\partial L}{\partial c} = 0$ sont exactement les équations normales $A^TA\vec{x} = A^T\vec{y}$ de la semaine 5. On retrouve leur solution, $m = 1{,}4$ et $c = 0{,}5$ ; on vérifie plus bas que le gradient y est nul.

## En Python

```python
import numpy as np

x = np.array([1, 2, 3, 4])
y = np.array([2, 3, 5, 6])

def erreur(m, c):
    return np.mean((c + m * x - y) ** 2)

def gradient(m, c):
    ecart = c + m * x - y
    return np.array([2 * np.mean(ecart * x), 2 * np.mean(ecart)])

print(erreur(1, 0), gradient(1, 0))       # 2.5 [-8.5 -3. ]
print(np.allclose(gradient(1.4, 0.5), 0)) # True : le gradient s'annule à l'optimum

# Un pas de descente
m, c = np.array([1, 0]) - 0.05 * gradient(1, 0)
print(m, c, erreur(m, c))                 # 1.425 0.15 0.1334...

# Version matricielle : ∇L = (2/n) Aᵀ (A θ − y), avec A = [1, x]
A = np.column_stack([np.ones(4), x])
theta = np.array([0, 1])                  # (c, m)
print(2 / 4 * A.T @ (A @ theta - y))      # [-3.  -8.5]
```

La version matricielle donne les mêmes nombres, dans l'ordre $(c, m)$. C'est elle qu'on utilise en pratique : elle reste la même avec 4 points ou 4 millions, et avec 2 paramètres ou 200.

## À retenir

- $\dfrac{\partial f}{\partial x}$ est la pente quand seule la variable $x$ bouge : on dérive en traitant les autres variables comme des constantes.
- Le gradient $\nabla f$ rassemble toutes les dérivées partielles ; il a une composante par variable.
- Près d'un point : $f(\vec{a} + \vec{h}) \approx f(\vec{a}) + \nabla f(\vec{a}) \cdot \vec{h}$ (le plan tangent).
- En IA, on dérive l'erreur par rapport aux **paramètres** ; pour l'erreur quadratique moyenne, $\nabla L = \dfrac{2}{n}A^T(A\vec{\theta} - \vec{y})$, qui s'annule à la solution des moindres carrés.

## Réponses

**Questions de rappel.**

1. $f(a + h) \approx f(a) + f'(a)\,h$.
2. $2 \times 3 + (-1) \times 4 = 2$.
3. La somme des carrés des résidus, c'est-à-dire des écarts entre valeurs observées et valeurs prédites.

**À vous (1).** $\dfrac{\partial f}{\partial x} = y + z$, $\dfrac{\partial f}{\partial y} = x + z$, $\dfrac{\partial f}{\partial z} = y + x$. En $(1, 2, 3)$ : $\nabla f = (5, 4, 3)$.

**À vous (2).** Par la règle de la chaîne, $\dfrac{\partial g}{\partial x} = y\,e^{xy}$ et $\dfrac{\partial g}{\partial y} = x\,e^{xy}$. En $(0, 2)$, $e^{0} = 1$, donc $\nabla g(0, 2) = (2, 0)$.
