# Rappel : dériver une fonction

Durée : 60 min

## Objectifs du cours

- Comprendre ce que mesure une dérivée : la pente d'une courbe.
- Dériver les fonctions usuelles et utiliser la règle du produit.

## L'intuition : une pente

Imaginez que vous roulez sur une route qui monte et descend. À chaque instant, la route a une **pente** : forte dans une côte, nulle sur le plat, négative dans une descente. La **dérivée** d'une fonction $f$ en un point $x$, notée $f'(x)$, est exactement cela : la pente de la courbe de $f$ en ce point.

- $f'(x) > 0$ : la fonction **monte** autour de $x$ ;
- $f'(x) < 0$ : elle **descend** ;
- $f'(x) = 0$ : elle est **plate** à cet endroit, ce qui arrive en haut d'une bosse ou au fond d'un creux.

Ce dernier point est la clé de l'IA : **entraîner un modèle**, c'est chercher le fond d'un creux, le point où l'erreur est la plus petite. Et pour trouver un creux, on suit la pente vers le bas : c'est l'algorithme de **descente de gradient**, que vous coderez au bloc 1.

![La parabole y = x² avec deux tangentes : en x = 1,5 la tangente monte avec une pente de 3 ; en x = 0 elle est horizontale, au fond du creux.](images/tangente.svg 'La dérivée est la pente de la tangente : 3 en x = 1,5, et 0 au fond du creux.')

## La définition

La pente entre deux points proches $x$ et $x + h$ de la courbe vaut $\dfrac{f(x + h) - f(x)}{h}$. La dérivée est la valeur vers laquelle tend cette pente quand $h$ devient très petit :

$$
f'(x) = \lim_{h \to 0} \frac{f(x + h) - f(x)}{h}
$$

**Exemple résolu.** Pour $f(x) = x^2$ : $\dfrac{(x + h)^2 - x^2}{h} = \dfrac{2xh + h^2}{h} = 2x + h$, qui tend vers $2x$ quand $h$ tend vers 0. Donc $f'(x) = 2x$. En $x = 3$, la pente de la parabole vaut 6.

## Les dérivées à connaître

On ne repasse pas par la définition à chaque fois : on utilise un tableau.

| Fonction $f(x)$        | Dérivée $f'(x)$ |
| ---------------------- | --------------- |
| $c$ (une constante)    | $0$             |
| $x^n$                  | $n x^{n-1}$     |
| $e^x$                  | $e^x$           |
| $\ln x$ (pour $x > 0$) | $\dfrac{1}{x}$  |
| $\sin x$               | $\cos x$        |
| $\cos x$               | $-\sin x$       |

Et deux règles de calcul : la dérivée d'une somme est la somme des dérivées, et une constante multiplicative se garde : $(3x^4 + 5x)' = 12x^3 + 5$.

## La règle du produit

Pour dériver un produit de deux fonctions $u$ et $v$ :

$$
(u \cdot v)' = u' \cdot v + u \cdot v'
$$

**Exemple résolu.** Dérivons $f(x) = x^2 \sin x$. On pose $u = x^2$ et $v = \sin x$, donc $u' = 2x$ et $v' = \cos x$ :

$$
f'(x) = 2x \sin x + x^2 \cos x
$$

En IA, cette règle et sa cousine, la dérivation des fonctions composées, sont au cœur de la **rétropropagation**, l'algorithme qui permet aux réseaux de neurones d'apprendre (bloc 3).

## Vérifier avec Python

On peut estimer une dérivée avec un $h$ très petit, et comparer avec le calcul à la main :

```python
import numpy as np

def f(x):
    return x**2 * np.sin(x)

def derivee_exacte(x):
    return 2 * x * np.sin(x) + x**2 * np.cos(x)

x, h = 1.0, 1e-6
print((f(x + h) - f(x)) / h)   # ≈ 2.2232
print(derivee_exacte(x))       # 2.2232…
```

## À retenir

- La dérivée $f'(x)$ est la pente de la courbe de $f$ en $x$ ; elle s'annule en haut d'une bosse ou au fond d'un creux.
- $(x^n)' = n x^{n-1}$, $(e^x)' = e^x$, $(\ln x)' = 1/x$, $(\sin x)' = \cos x$, $(\cos x)' = -\sin x$.
- Règle du produit : $(uv)' = u'v + uv'$.
