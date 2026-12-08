# Dérivée directionnelle et lignes de niveau

Durée : 75 min

## Pour commencer : trois questions de rappel

1. Quel est le gradient de $f(x, y) = x^2 + 3y^2$ (cours 2) ?
2. Comment le produit scalaire $\vec{u} \cdot \vec{v}$ s'exprime-t-il avec les normes et l'angle entre les deux vecteurs (semaine 5, cours 1) ?
3. Comment transforme-t-on $(3, 4)$ en un vecteur de norme 1 (semaine 5, cours 2) ?

## Objectifs du cours

- Calculer la pente d'une fonction dans **n'importe quelle direction** : la dérivée directionnelle.
- Démontrer que le gradient indique la direction de **plus forte montée**, et son opposé celle de plus forte descente.
- Lire une carte de **lignes de niveau**, et savoir que le gradient leur est perpendiculaire.
- Comprendre pourquoi la descente de gradient zigzague dans une vallée étroite.

## Pourquoi c'est utile en IA

L'objectif de la semaine est de savoir dans quelle direction une erreur diminue. Ce cours y répond complètement : parmi toutes les directions possibles, celle qui fait baisser l'erreur le plus vite est l'opposé du gradient. C'est pour cela que la descente de gradient avance dans cette direction. Les lignes de niveau, elles, sont la façon standard de visualiser une fonction d'erreur à deux paramètres, et elles expliquent pourquoi l'entraînement est parfois lent.

## La pente dans une direction quelconque

Au cours 2, on a mesuré la pente vers l'est et vers le nord. Mais on peut marcher dans n'importe quelle direction, donnée par un **vecteur unitaire** $\vec{u}$ (de norme 1, pour que seule la direction compte).

La **dérivée directionnelle** de $f$ au point $\vec{a}$ dans la direction $\vec{u}$ est la pente rencontrée en partant de $\vec{a}$ dans cette direction :

$$
D_{\vec{u}} f(\vec{a}) = \lim_{t \to 0} \frac{f(\vec{a} + t\,\vec{u}) - f(\vec{a})}{t}
$$

**Le calcul est un produit scalaire.** D'après l'approximation du cours 2, avec le pas $\vec{h} = t\,\vec{u}$ :

$$
f(\vec{a} + t\,\vec{u}) \approx f(\vec{a}) + \nabla f(\vec{a}) \cdot (t\,\vec{u}) = f(\vec{a}) + t\,\big(\nabla f(\vec{a}) \cdot \vec{u}\big)
$$

En retranchant $f(\vec{a})$ et en divisant par $t$ :

$$
D_{\vec{u}} f(\vec{a}) = \nabla f(\vec{a}) \cdot \vec{u}
$$

Les dérivées partielles sont des cas particuliers : avec $\vec{u} = (1, 0)$, on retrouve $\dfrac{\partial f}{\partial x}$ ; avec $\vec{u} = (0, 1)$, on retrouve $\dfrac{\partial f}{\partial y}$.

**Exemple résolu.** $f(x, y) = x^2 + 3y^2$ au point $(1, 1)$, où $f = 4$ et $\nabla f(1, 1) = (2, 6)$.

| Direction                                  | Vecteur unitaire $\vec{u}$      | Pente $\nabla f \cdot \vec{u}$ |
| ------------------------------------------ | ------------------------------- | ------------------------------ |
| est                                        | $(1, 0)$                        | $2$                            |
| nord                                       | $(0, 1)$                        | $6$                            |
| vers $(3, 4)$                              | $(0{,}6;\ 0{,}8)$               | $1{,}2 + 4{,}8 = 6$            |
| vers $(3, -1)$                             | $\dfrac{(3, -1)}{\sqrt{10}}$    | $\dfrac{6 - 6}{\sqrt{10}} = 0$ |

Dans la direction $(3, -1)$, la pente est nulle : on avance à altitude constante. Nous allons voir pourquoi.

## La direction de plus forte pente

Avec la formule de la semaine 5, $\vec{u} \cdot \vec{v} = \|\vec{u}\|\,\|\vec{v}\|\cos\theta$, et puisque $\|\vec{u}\| = 1$ :

$$
D_{\vec{u}} f = \|\nabla f\|\,\cos\theta
$$

où $\theta$ est l'angle entre $\vec{u}$ et le gradient. Comme $\cos\theta$ varie entre $-1$ et $1$ :

- la pente est **la plus forte** pour $\theta = 0$, c'est-à-dire dans la direction du gradient ; elle vaut alors $\|\nabla f\|$ ;
- elle est **la plus négative** pour $\theta = 180°$, dans la direction opposée au gradient ; elle vaut $-\|\nabla f\|$ ;
- elle est **nulle** pour $\theta = 90°$, perpendiculairement au gradient.

Au point $(1, 1)$ : $\|\nabla f\| = \sqrt{4 + 36} = \sqrt{40} \approx 6{,}32$. Aucune direction ne monte plus vite que $6{,}32$ ; la direction $(3, 4)$, avec une pente de 6, en est proche. Et la descente la plus rapide se fait dans la direction $-\dfrac{(2, 6)}{\sqrt{40}}$, avec une pente de $-6{,}32$.

C'est la réponse à la question de la semaine : **pour faire baisser une fonction le plus vite possible, on avance dans la direction opposée à son gradient.** La norme du gradient dit à quel point le terrain est raide.

> **À vous (1).** Pour $f(x, y) = x^2 + 3y^2$ au point $(2, -1)$, donnez la direction de plus forte descente (en vecteur unitaire) et la pente dans cette direction.

## Les lignes de niveau

Sur une carte de randonnée, les **courbes de niveau** relient les points de même altitude. Pour une fonction $f$, la **ligne de niveau** $c$ est l'ensemble des points où $f(x, y) = c$. Pour $f(x, y) = x^2 + 3y^2$, ce sont des ellipses : $x^2 + 3y^2 = 4$ passe par $(1, 1)$, $(2, 0)$ et $(0;\ 1{,}15)$.

Pour lire une carte de lignes de niveau tracées à intervalles réguliers :

- des lignes **serrées** signalent un terrain raide (la fonction change vite) ;
- des lignes **espacées**, un terrain presque plat ;
- des lignes qui se referment autour d'un point entourent un creux ou un sommet.

**Le gradient est perpendiculaire aux lignes de niveau.** Quand on suit une ligne de niveau, l'altitude ne change pas : la pente dans la direction de la ligne est nulle. Or la pente est nulle exactement dans les directions perpendiculaires au gradient. Donc la ligne de niveau est perpendiculaire au gradient en chacun de ses points. C'est ce qu'on a vu au point $(1, 1)$ : la direction $(3, -1)$, de pente nulle, est la direction de l'ellipse $x^2 + 3y^2 = 4$ en ce point.

![Les ellipses x² + 3y² = c, et en plusieurs points une flèche de gradient. Chaque flèche coupe la ligne de niveau à angle droit et pointe vers l'extérieur, là où la fonction augmente. Au point (1, 1), la flèche (2, 6) est perpendiculaire à la direction (3, −1) de l'ellipse.](images/gradient-lignes-niveau.svg 'Le gradient coupe toujours les lignes de niveau à angle droit, vers les valeurs croissantes. Là où les ellipses sont serrées, il est plus long.')

> **À vous (2).** Pour $f(x, y) = xy$ au point $(2, 3)$, calculez la pente dans la direction $\dfrac{(1, 1)}{\sqrt{2}}$.

## Pourquoi la descente zigzague

La descente de gradient fait des pas $\vec{\theta} \leftarrow \vec{\theta} - \eta\,\nabla f(\vec{\theta})$, toujours perpendiculairement à la ligne de niveau où elle se trouve. Sur des lignes de niveau circulaires, cette direction pointe droit vers le fond. Mais dans une **vallée étroite**, aux lignes de niveau très allongées, la perpendiculaire pointe surtout vers la paroi d'en face, et presque pas vers le fond de la vallée.

Prenons $f(x, y) = x^2 + 10y^2$ : la pente est dix fois plus forte selon $y$ que selon $x$. Avec un pas $\eta = 0{,}09$, chaque étape multiplie $y$ par $1 - 0{,}09 \times 20 = -0{,}8$ (on saute d'une paroi à l'autre) et $x$ par $1 - 0{,}09 \times 2 = 0{,}82$ (on avance lentement vers le fond). Il faut une vingtaine de pas pour approcher du minimum.

![Les ellipses très allongées de x² + 10y², et le chemin de la descente de gradient qui part de (−5 ; 1,5) : il rebondit d'une paroi à l'autre en avançant lentement vers le centre.](images/zigzag.svg 'Dans une vallée étroite, le gradient pointe vers la paroi d’en face plus que vers le fond : la descente zigzague.')

On ne peut pas simplement augmenter le pas : au-delà de $\eta = 0{,}1$, le facteur $1 - 20\eta$ dépasse 1 en valeur absolue et les rebonds s'amplifient. Le rapport entre la pente la plus forte et la plus faible (ici 10), que l'on relie aux valeurs propres de la semaine 6, fixe donc la vitesse de la descente. C'est ce que corrigent les variantes de la descente de gradient du bloc 3 (moment, Adam), et c'est pour cela qu'on met les données à la même échelle avant l'entraînement.

## En Python

```python
import numpy as np

f = lambda p: p[0] ** 2 + 3 * p[1] ** 2
grad = lambda p: np.array([2 * p[0], 6 * p[1]])
a = np.array([1.0, 1.0])

# Dérivée directionnelle : formule contre petite différence
u = np.array([0.6, 0.8])
t = 1e-6
print(grad(a) @ u, (f(a + t * u) - f(a)) / t)       # 6.0 6.000002...

# On essaie 360 directions : laquelle monte le plus ?
angles = np.radians(np.arange(360))
directions = np.column_stack([np.cos(angles), np.sin(angles)])
pentes = directions @ grad(a)
print(pentes.argmax(), pentes.max().round(3))        # 72 (degrés) 6.324
print(np.degrees(np.arctan2(6, 2)).round(1))         # 71.6 : la direction du gradient
print(np.linalg.norm(grad(a)).round(3))              # 6.325 : la pente maximale

# Le zigzag sur f = x² + 10 y²
p = np.array([-5.0, 1.5])
for k in range(4):
    p = p - 0.09 * np.array([2 * p[0], 20 * p[1]])
    print(p.round(3))       # y change de signe à chaque pas, x avance lentement
```

## À retenir

- La pente dans la direction unitaire $\vec{u}$ vaut $D_{\vec{u}} f = \nabla f \cdot \vec{u} = \|\nabla f\|\cos\theta$.
- Le gradient pointe vers la plus forte montée, de pente $\|\nabla f\|$ ; la plus forte descente est dans la direction $-\nabla f$.
- Les lignes de niveau relient les points où $f$ prend la même valeur ; le gradient leur est perpendiculaire.
- Dans une vallée étroite, la descente de gradient zigzague : la différence entre les pentes des directions fixe sa vitesse.

## Réponses

**Questions de rappel.**

1. $\nabla f(x, y) = (2x, 6y)$.
2. $\vec{u} \cdot \vec{v} = \|\vec{u}\|\,\|\vec{v}\|\cos\theta$.
3. On divise par sa norme, $\sqrt{9 + 16} = 5$ : on obtient $(0{,}6;\ 0{,}8)$.

**À vous (1).** $\nabla f(2, -1) = (4, -6)$ et $\|\nabla f\| = \sqrt{16 + 36} = \sqrt{52} \approx 7{,}21$. La direction de plus forte descente est $-\dfrac{(4, -6)}{\sqrt{52}} = \dfrac{(-2, 3)}{\sqrt{13}} \approx (-0{,}555;\ 0{,}832)$, avec une pente de $-7{,}21$.

**À vous (2).** $\nabla f = (y, x) = (3, 2)$ en $(2, 3)$. La pente vaut $\dfrac{3 + 2}{\sqrt{2}} = \dfrac{5}{\sqrt{2}} \approx 3{,}54$.
