# Rappel : fonctions de plusieurs variables

Durée : 50 min

## Objectifs du cours

- Comprendre ce qu'est une fonction qui dépend de plusieurs nombres à la fois.
- Calculer une dérivée partielle et le gradient d'une fonction de deux variables.
- Savoir pourquoi le gradient est la boussole de l'apprentissage en IA.

## Pourquoi c'est utile en IA

Au cours 3, la fonction ne dépendait que d'un seul nombre $x$. Un modèle d'IA, lui, a des milliers, voire des milliards de **paramètres** : son erreur dépend de tous à la fois. Pour réduire cette erreur, il faut savoir dans quel sens bouger chaque paramètre. C'est exactement ce que donnent les dérivées partielles et le gradient.

## L'intuition : un paysage

Une fonction de deux variables associe un nombre à chaque couple $(x, y)$. Par exemple :

$$
f(x, y) = x^2 + y^2
$$

donne $f(1, 2) = 1 + 4 = 5$ et $f(0, 0) = 0$.

Imaginez une carte : $(x, y)$ est votre position, et $f(x, y)$ l'**altitude** à cet endroit. La fonction dessine un paysage, avec des collines et des vallées. Ici, c'est une cuvette dont le fond est en $(0, 0)$, à l'altitude 0.

## La dérivée partielle

Sur un paysage, la pente dépend de la direction dans laquelle on marche. La **dérivée partielle par rapport à $x$**, notée $\dfrac{\partial f}{\partial x}$, est la pente quand on avance **seulement dans la direction $x$**, sans bouger en $y$.

**La règle pratique.** Pour calculer $\dfrac{\partial f}{\partial x}$, on dérive par rapport à $x$ en traitant $y$ **comme une constante**, avec les règles du cours 3. Et inversement pour $\dfrac{\partial f}{\partial y}$.

**Exemple résolu.** Soit $f(x, y) = x^2 y + 3y$.

- Par rapport à $x$, $y$ est une constante : $x^2 y$ se dérive comme $x^2 \times (\text{constante})$, ce qui donne $2xy$ ; et $3y$ est une constante, donc sa dérivée est 0. Ainsi $\dfrac{\partial f}{\partial x} = 2xy$.
- Par rapport à $y$, $x$ est une constante : $x^2 y$ se dérive comme $(\text{constante}) \times y$, ce qui donne $x^2$ ; et $3y$ donne 3. Ainsi $\dfrac{\partial f}{\partial y} = x^2 + 3$.

## Le gradient

Le **gradient** rassemble toutes les dérivées partielles dans un vecteur, noté $\nabla f$ (on lit « nabla f ») :

$$
\nabla f(x, y) = \left( \frac{\partial f}{\partial x}, \frac{\partial f}{\partial y} \right)
$$

Pour $f(x, y) = x^2 y + 3y$ au point $(1, 2)$ : $\nabla f(1, 2) = (2 \times 1 \times 2,\ 1^2 + 3) = (4, 4)$.

Le gradient a deux propriétés essentielles :

- il pointe dans la direction où la fonction **monte le plus vite** ;
- au fond d'une vallée (ou en haut d'une colline), il vaut $(0, 0)$ : le terrain est plat dans toutes les directions.

## La descente de gradient, en miniature

Pour trouver le fond d'une vallée, on part d'un point quelconque et on fait de petits pas **dans le sens opposé au gradient**, c'est-à-dire vers le bas. C'est l'algorithme qui entraîne presque tous les modèles d'IA.

Prenons $f(x, y) = (x - 1)^2 + (y + 2)^2$, une cuvette dont le fond est en $(1, -2)$. Son gradient vaut $\nabla f = \big(2(x - 1),\ 2(y + 2)\big)$.

![Lignes de niveau circulaires autour du point (1, −2), une flèche de gradient qui pointe vers l'extérieur, et le chemin de la descente de gradient depuis (0, 0) jusqu'au centre.](images/lignes-de-niveau.svg "Vu d'en haut : chaque cercle relie les points de même altitude. Le gradient pointe vers la montée ; la descente va dans l'autre sens, jusqu'au fond.")

```python
import numpy as np

def gradient(p):
    x, y = p
    return np.array([2 * (x - 1), 2 * (y + 2)])

p = np.array([0.0, 0.0])        # point de départ
pas = 0.1                       # taille de chaque pas
for _ in range(50):
    p = p - pas * gradient(p)   # un pas vers le bas
print(p.round(4))               # [ 1. -2.] : le fond de la vallée
```

Vous coderez cet algorithme en détail au bloc 1, et vous le retrouverez dans tous les blocs suivants.

## À retenir

- Une fonction de deux variables $f(x, y)$ se voit comme un paysage : $f$ est l'altitude au point $(x, y)$.
- $\dfrac{\partial f}{\partial x}$ : on dérive par rapport à $x$ en traitant $y$ comme une constante (et inversement).
- Le gradient $\nabla f$ est le vecteur des dérivées partielles ; il pointe vers la plus forte montée et s'annule au fond d'une vallée.
- La descente de gradient fait des petits pas dans le sens opposé au gradient pour trouver un minimum.
