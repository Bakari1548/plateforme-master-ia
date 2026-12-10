# La règle de la chaîne à plusieurs variables

Durée : 85 min

## Pour commencer : trois questions de rappel

1. Dérivez $(3x + 1)^2$ avec la règle de la chaîne (semaine 7, cours 1).
2. Quelle est la taille du produit d'une matrice $2 \times 3$ par une matrice $3 \times 4$ (semaine 4, cours 2) ?
3. Que représente l'élément $J_{ij}$ d'une jacobienne (cours 1) ?

## Objectifs du cours

- Dériver une fonction qui dépend de variables qui dépendent elles-mêmes d'autres variables.
- Écrire la règle de la chaîne comme un **produit de jacobiennes**.
- Représenter un calcul par un **graphe de calcul**, et y propager les dérivées de la fin vers le début : la **rétropropagation**.
- Comprendre pourquoi les gradients peuvent s'évanouir dans un réseau profond.

## Pourquoi c'est utile en IA

Un réseau de neurones est une longue composition : chaque couche transforme la sortie de la précédente, et l'erreur vient tout au bout. Pour entraîner le réseau, il faut savoir comment l'erreur dépend des poids de la **première** couche, enfouis sous toutes les autres. La règle de la chaîne à plusieurs variables répond à cette question, et la rétropropagation est simplement la manière efficace de l'appliquer. C'est l'algorithme qui entraîne tous les réseaux de neurones actuels.

## Une variable intermédiaire, plusieurs chemins

Une fourmi marche sur une plaque chauffée. La température au point $(x, y)$ vaut $T(x, y) = x^2 y$, et la fourmi suit le chemin $x = t$, $y = t^2$, où $t$ est le temps. À quelle vitesse la température qu'elle ressent change-t-elle ?

Le temps $t$ agit sur $T$ par **deux chemins** : en faisant bouger $x$, et en faisant bouger $y$. Chaque chemin apporte sa contribution, et on les additionne :

$$
\frac{dT}{dt} = \frac{\partial T}{\partial x}\,\frac{dx}{dt} + \frac{\partial T}{\partial y}\,\frac{dy}{dt}
$$

**Exemple résolu.** À l'instant $t = 1$, la fourmi est en $(1, 1)$.

1. $\dfrac{\partial T}{\partial x} = 2xy = 2$ et $\dfrac{\partial T}{\partial y} = x^2 = 1$.
2. $\dfrac{dx}{dt} = 1$ et $\dfrac{dy}{dt} = 2t = 2$.
3. $\dfrac{dT}{dt} = 2 \times 1 + 1 \times 2 = 4$.

Vérification : le long du chemin, $T = t^2 \times t^2 = t^4$, dont la dérivée $4t^3$ vaut bien 4 en $t = 1$.

**La règle générale.** Si $z$ dépend de $u_1, \ldots, u_k$, qui dépendent tous de $x$ :

$$
\frac{\partial z}{\partial x} = \sum_{i=1}^{k} \frac{\partial z}{\partial u_i}\,\frac{\partial u_i}{\partial x}
$$

On fait la somme sur tous les chemins qui mènent de $x$ à $z$ ; le long de chaque chemin, on multiplie les dérivées.

> **À vous (1).** $z = uv$, avec $u = 2t$ et $v = t^3$. Calculez $\dfrac{dz}{dt}$ en $t = 1$ avec la règle de la chaîne, puis vérifiez en écrivant $z$ en fonction de $t$.

## La forme matricielle : un produit de jacobiennes

Rassemblons toutes ces sommes. Soit $\vec{g} : \mathbb{R}^n \to \mathbb{R}^k$ et $\vec{f} : \mathbb{R}^k \to \mathbb{R}^m$. La composée $\vec{h}(\vec{x}) = \vec{f}(\vec{g}(\vec{x}))$ a pour jacobienne :

$$
J_{\vec{h}}(\vec{x}) = J_{\vec{f}}\big(\vec{g}(\vec{x})\big) \times J_{\vec{g}}(\vec{x})
$$

L'élément $(i, j)$ de ce produit est $\sum_l \dfrac{\partial f_i}{\partial u_l}\dfrac{\partial u_l}{\partial x_j}$ : c'est exactement la somme sur les chemins. Les tailles s'accordent toutes seules : $(m \times k)$ fois $(k \times n)$ donne $(m \times n)$.

Vous l'avez vu en semaine 4 : composer deux transformations linéaires revient à multiplier leurs matrices. La règle de la chaîne dit la même chose des approximations linéaires : **l'approximation linéaire d'une composée est la composée des approximations linéaires.**

**Exemple résolu.** $\vec{g}(x, y) = (x + y,\ xy)$, puis $f(u, v) = u^2 + v$. Au point $(1, 2)$ :

1. $\vec{g}(1, 2) = (3, 2)$, donc $u = 3$ et $v = 2$.
2. $J_f = (2u,\ 1) = (6,\ 1)$, une ligne puisque $f$ renvoie un nombre.
3. $J_{\vec{g}} = \begin{pmatrix} 1 & 1 \\ y & x \end{pmatrix} = \begin{pmatrix} 1 & 1 \\ 2 & 1 \end{pmatrix}$.
4. $J_h = (6,\ 1)\begin{pmatrix} 1 & 1 \\ 2 & 1 \end{pmatrix} = (6 + 2,\ 6 + 1) = (8,\ 7)$.

Vérification directe : $h(x, y) = (x + y)^2 + xy$, donc $\dfrac{\partial h}{\partial x} = 2(x + y) + y = 8$ et $\dfrac{\partial h}{\partial y} = 2(x + y) + x = 7$.

> **À vous (2).** $\vec{g}$ va de $\mathbb{R}^5$ dans $\mathbb{R}^3$, et $\vec{f}$ de $\mathbb{R}^3$ dans $\mathbb{R}^2$. Quelles sont les tailles des jacobiennes de $\vec{f}$, de $\vec{g}$, et de $\vec{f} \circ \vec{g}$ ?

## Le graphe de calcul

Pour un calcul compliqué, on dessine un **graphe de calcul** : chaque nœud est une opération simple, et les flèches montrent quelles valeurs servent à calculer quelles autres. Prenons un réseau minuscule : une entrée $x$, un neurone caché à sigmoïde, une sortie, et l'erreur quadratique.

$$
z_1 = w_1 x, \qquad h = \sigma(z_1), \qquad \hat{y} = w_2 h, \qquad L = (\hat{y} - y)^2
$$

Avec $x = 1$, $y = 1$, $w_1 = 0{,}5$ et $w_2 = 2$.

**La passe avant.** On calcule les valeurs de gauche à droite, et on les **garde en mémoire** :

| Nœud      | Calcul              | Valeur     |
| --------- | ------------------- | ---------- |
| $z_1$     | $0{,}5 \times 1$    | $0{,}5$    |
| $h$       | $\sigma(0{,}5)$     | $0{,}6225$ |
| $\hat{y}$ | $2 \times 0{,}6225$ | $1{,}2449$ |
| $L$       | $(1{,}2449 - 1)^2$  | $0{,}0600$ |

**La passe arrière.** On veut $\dfrac{\partial L}{\partial w_1}$ et $\dfrac{\partial L}{\partial w_2}$. On part de la fin, où $\dfrac{\partial L}{\partial L} = 1$, et on remonte le graphe. À chaque nœud, on multiplie le gradient qui arrive par la **dérivée locale** du nœud, qui ne demande que les valeurs gardées en mémoire :

1. $\dfrac{\partial L}{\partial \hat{y}} = 2(\hat{y} - y) = 0{,}4898$.
2. $\hat{y} = w_2 h$ : $\dfrac{\partial L}{\partial w_2} = 0{,}4898 \times h = 0{,}3049$, et $\dfrac{\partial L}{\partial h} = 0{,}4898 \times w_2 = 0{,}9797$.
3. $h = \sigma(z_1)$, de dérivée locale $h(1 - h) = 0{,}2350$ : $\dfrac{\partial L}{\partial z_1} = 0{,}9797 \times 0{,}2350 = 0{,}2302$.
4. $z_1 = w_1 x$ : $\dfrac{\partial L}{\partial w_1} = 0{,}2302 \times x = 0{,}2302$.

![Le graphe de calcul du petit réseau, de gauche à droite : x et w₁ entrent dans un nœud « × » qui donne z₁, puis σ donne h, puis un nœud « × » avec w₂ donne ŷ, puis le carré de l'écart donne L. Au-dessus de chaque flèche, en blanc, la valeur de la passe avant ; en dessous, en orange, le gradient de la passe arrière, qui circule de droite à gauche.](images/graphe-retropropagation.svg 'Les valeurs vont de gauche à droite ; les gradients reviennent de droite à gauche. Chaque nœud multiplie le gradient qui arrive par sa dérivée locale.')

C'est la **rétropropagation** (en anglais _backpropagation_) : une passe avant pour calculer et mémoriser les valeurs, une passe arrière pour propager les gradients. Chaque nœud ne connaît que sa propre dérivée ; c'est la chaîne des multiplications qui fait tout le travail.

## Quand les gradients s'évanouissent

Dans la passe arrière, chaque sigmoïde multiplie le gradient par $\sigma'(z) = \sigma(z)(1 - \sigma(z))$, qui ne dépasse jamais $0{,}25$. Avec 10 couches de sigmoïdes à la suite, le gradient qui arrive à la première couche est multiplié par un nombre inférieur à $0{,}25^{10} \approx 10^{-6}$. Les premières couches ne reçoivent presque plus de signal et n'apprennent plus : c'est le problème de l'**évanouissement du gradient**.

C'est l'une des raisons pour lesquelles les réseaux modernes utilisent plutôt la fonction $\text{ReLU}(z) = \max(0, z)$, de dérivée 1 pour $z > 0$ : elle laisse passer le gradient sans le réduire.

## En Python

```python
import numpy as np

sigma = lambda z: 1 / (1 + np.exp(-z))
x, y = 1.0, 1.0

def passe_avant(w1, w2):
    z1 = w1 * x
    h = sigma(z1)
    y_chapeau = w2 * h
    L = (y_chapeau - y) ** 2
    return z1, h, y_chapeau, L

def passe_arriere(w1, w2):
    z1, h, y_chapeau, L = passe_avant(w1, w2)
    dL_dy = 2 * (y_chapeau - y)
    dL_dw2 = dL_dy * h
    dL_dh = dL_dy * w2
    dL_dz1 = dL_dh * h * (1 - h)
    dL_dw1 = dL_dz1 * x
    return dL_dw1, dL_dw2

print(np.round(passe_avant(0.5, 2), 4))        # [0.5    0.6225 1.2449 0.06  ]
print(np.round(passe_arriere(0.5, 2), 4))      # [0.2302 0.3049]

# Vérification par gradient numérique (semaine 7, cours 5)
eps = 1e-5
L = lambda w1, w2: passe_avant(w1, w2)[3]
print(round((L(0.5 + eps, 2) - L(0.5 - eps, 2)) / (2 * eps), 4),
      round((L(0.5, 2 + eps) - L(0.5, 2 - eps)) / (2 * eps), 4))   # 0.2302 0.3049

# La règle de la chaîne matricielle : J_h = J_f(g(x)) @ J_g(x)
J_f = np.array([[6, 1]])
J_g = np.array([[1, 1], [2, 1]])
print(J_f @ J_g)                               # [[8 7]]

# L'évanouissement : 10 sigmoïdes, dérivée au mieux 0,25 chacune
print(0.25 ** 10)                              # 9.5367431640625e-07
```

## À retenir

- Quand $x$ influence $z$ par plusieurs chemins, $\dfrac{\partial z}{\partial x}$ est la somme, sur les chemins, des produits des dérivées le long de chaque chemin.
- Forme matricielle : $J_{\vec{f} \circ \vec{g}} = J_{\vec{f}} \times J_{\vec{g}}$ ; composer revient à multiplier les jacobiennes.
- Rétropropagation : une passe avant qui calcule et mémorise les valeurs, une passe arrière qui multiplie, nœud par nœud, le gradient reçu par la dérivée locale.
- Avec des sigmoïdes, chaque couche réduit le gradient d'un facteur au moins 4 : dans un réseau profond, il s'évanouit.

## Réponses

**Questions de rappel.**

1. $2(3x + 1) \times 3 = 6(3x + 1)$.
2. Une matrice $2 \times 4$ : les 3 du milieu doivent être égaux, et disparaissent.
3. De combien la sortie $i$ change quand on pousse un peu l'entrée $j$ : $J_{ij} = \dfrac{\partial f_i}{\partial x_j}$.

**À vous (1).** $\dfrac{dz}{dt} = \dfrac{\partial z}{\partial u}\dfrac{du}{dt} + \dfrac{\partial z}{\partial v}\dfrac{dv}{dt} = v \times 2 + u \times 3t^2$. En $t = 1$ : $u = 2$, $v = 1$, donc $1 \times 2 + 2 \times 3 = 8$. Vérification : $z = 2t \times t^3 = 2t^4$, de dérivée $8t^3$, qui vaut 8 en $t = 1$.

**À vous (2).** $J_{\vec{f}}$ est $2 \times 3$, $J_{\vec{g}}$ est $3 \times 5$, et leur produit $J_{\vec{f} \circ \vec{g}}$ est $2 \times 5$ : 2 sorties, 5 entrées.
