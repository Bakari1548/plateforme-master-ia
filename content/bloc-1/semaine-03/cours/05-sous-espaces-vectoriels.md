# Les sous-espaces vectoriels

Durée : 50 min

## Objectifs du cours

- Reconnaître un sous-espace vectoriel et justifier qu'un ensemble n'en est pas un.
- Trouver une base et la dimension d'un sous-espace défini par une équation.
- Tester en code si un vecteur appartient à un espace engendré.

## Pourquoi c'est utile en IA

Des données en grande dimension occupent souvent, en pratique, une petite partie de l'espace. Des photos de visages de 64 × 64 pixels vivent dans $\mathbb{R}^{4096}$, mais elles se concentrent près d'un sous-espace de dimension beaucoup plus petite. Trouver ce sous-espace et y projeter les données, c'est réduire la dimension sans perdre l'essentiel : le principe de l'ACP.

## La définition

Un **sous-espace vectoriel** de $\mathbb{R}^n$ est une partie $F$ de $\mathbb{R}^n$ qui vérifie trois conditions :

1. $F$ contient le vecteur nul $\vec{0}$ ;
2. la somme de deux vecteurs de $F$ est encore dans $F$ ;
3. un vecteur de $F$ multiplié par n'importe quel scalaire est encore dans $F$.

Autrement dit, les combinaisons linéaires ne font jamais sortir de $F$ : c'est un espace vectoriel à lui tout seul, logé dans $\mathbb{R}^n$.

## Exemples et contre-exemples dans le plan

| Ensemble                        | Sous-espace ? | Pourquoi                                                   |
| ------------------------------- | ------------- | ---------------------------------------------------------- |
| la droite $y = 2x$              | oui           | elle passe par l'origine, et sommes et multiples y restent |
| la droite $y = 2x + 1$          | non           | elle ne contient pas $(0, 0)$                              |
| le disque $x^2 + y^2 \le 1$     | non           | $(1, 0)$ y est, mais pas $3 \cdot (1, 0) = (3, 0)$         |
| $\{\vec{0}\}$ et le plan entier | oui           | les deux cas extrêmes                                      |

![La droite y = 2x passe par l'origine et contient les multiples de (1, 2) ; la droite parallèle y = 2x + 1 ne passe pas par l'origine.](images/sous-espaces.svg "Seule la droite qui passe par l'origine est un sous-espace.")

**Pour montrer qu'un ensemble n'est pas un sous-espace**, un seul contre-exemple suffit, et le premier réflexe est de vérifier s'il contient $\vec{0}$.

Dans $\mathbb{R}^2$, les sous-espaces sont exactement : $\{\vec{0}\}$, les droites passant par l'origine, et le plan entier. Dans $\mathbb{R}^3$, il faut ajouter les plans passant par l'origine.

## Espaces engendrés et sous-espaces : la même chose

Tout espace engendré $\mathrm{Vect}(\vec{v}_1, \dots, \vec{v}_k)$ est un sous-espace : une combinaison de combinaisons linéaires est encore une combinaison linéaire. Inversement, tout sous-espace de $\mathbb{R}^n$ a une base, et il est l'espace engendré par cette base. On peut donc toujours décrire un sous-espace de deux façons : par des équations, ou par une base.

## Exemple résolu : un plan défini par une équation

Soit $F$ l'ensemble des vecteurs $(x, y, z)$ de $\mathbb{R}^3$ tels que $x + y + z = 0$.

**C'est un sous-espace.** $(0, 0, 0)$ vérifie l'équation. Si $\vec{u}$ et $\vec{v}$ la vérifient, la somme de leurs composantes est $0 + 0 = 0$, donc $\vec{u} + \vec{v}$ aussi ; et pour $\lambda\vec{u}$, on obtient $\lambda \times 0 = 0$.

**Une base.** L'équation donne $z = -x - y$ : on peut choisir $x$ et $y$ librement, puis $z$ s'en déduit. Un vecteur de $F$ s'écrit donc :

$$
(x,\ y,\ -x - y) = x\,(1, 0, -1) + y\,(0, 1, -1)
$$

Les vecteurs $(1, 0, -1)$ et $(0, 1, -1)$ engendrent $F$ et ne sont pas colinéaires : ils forment une base de $F$, qui est donc **de dimension 2**. C'est un plan passant par l'origine.

On retient la méthode : on exprime certaines variables en fonction des autres, et chaque variable restée libre donne un vecteur de la base. Ici, une équation dans $\mathbb{R}^3$ laisse $3 - 1 = 2$ variables libres.

Plus généralement, **les solutions d'un système d'équations linéaires dont les seconds membres sont tous nuls forment toujours un sous-espace**. Vous les retrouverez la semaine prochaine sous le nom de **noyau** d'une matrice.

## En code : appartenir à un espace engendré

Un vecteur $\vec{w}$ appartient à $\mathrm{Vect}(\vec{v}_1, \dots, \vec{v}_k)$ si l'ajouter à la famille n'apporte aucune direction nouvelle, c'est-à-dire si le rang ne change pas :

```python
import numpy as np

def appartient(w, vecteurs):
    M = np.column_stack(vecteurs)
    return np.linalg.matrix_rank(np.column_stack([M, w])) == np.linalg.matrix_rank(M)

base_F = [np.array([1, 0, -1]), np.array([0, 1, -1])]
print(appartient(np.array([2, 3, -5]), base_F))   # True  : 2 + 3 - 5 = 0
print(appartient(np.array([1, 1, 1]), base_F))    # False : 1 + 1 + 1 ≠ 0
```

## À retenir

- Un sous-espace contient $\vec{0}$ et est stable par addition et par multiplication par un scalaire.
- Pour montrer qu'un ensemble n'est pas un sous-espace, un contre-exemple suffit ; commencez par tester $\vec{0}$.
- Sous-espaces de $\mathbb{R}^3$ : $\{\vec{0}\}$, les droites et les plans passant par l'origine, et $\mathbb{R}^3$.
- Pour trouver une base à partir d'équations : exprimer des variables en fonction des autres ; chaque variable libre donne un vecteur de la base.
