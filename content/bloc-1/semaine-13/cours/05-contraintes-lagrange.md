# Contraintes et multiplicateurs de Lagrange

Durée : 80 min

## Pour commencer : trois questions de rappel

1. Quelle est la position du gradient d'une fonction par rapport à ses lignes de niveau (semaine 7) ?
2. Que représente la figure des contraintes L1 et L2 de la semaine 11 (cours 4) ?
3. Que vaut le gradient de $g(x, y) = x + 2y$ ?

## Objectifs du cours

- Formuler un problème d'optimisation **sous contrainte**.
- Comprendre la condition géométrique : au point optimal, le gradient de la fonction et celui de la contrainte sont **parallèles**.
- Résoudre un problème avec la méthode des **multiplicateurs de Lagrange**, et interpréter le multiplicateur.
- Connaître les contraintes d'**inégalité** et leurs applications en apprentissage automatique.

## Pourquoi c'est utile en IA

Beaucoup de problèmes ne cherchent pas le minimum « libre », mais le meilleur choix **sous une contrainte** : des probabilités qui doivent sommer à 1, un budget à ne pas dépasser, des poids dont la norme est limitée. La régularisation de la semaine 11 peut s'écrire comme une contrainte sur la taille des poids ; les machines à vecteurs de support (bloc 3) sont un problème sous contraintes ; et la loi de probabilité « la moins arbitraire » compatible avec des informations connues, qui mène au softmax, s'obtient avec des multiplicateurs de Lagrange. Ce cours clôt la semaine sur l'outil mathématique commun à toutes ces situations.

## Un problème sous contrainte

On veut le point de la droite $x + 2y = 5$ le plus proche de l'origine. Autrement dit :

$$
\text{minimiser } f(x, y) = x^2 + y^2 \quad \text{sous la contrainte } g(x, y) = x + 2y - 5 = 0
$$

Sans la contrainte, le minimum serait l'origine, $(0, 0)$, qui n'est pas sur la droite. Une première méthode consiste à **substituer** : $x = 5 - 2y$, donc $f = (5 - 2y)^2 + y^2 = 5y^2 - 20y + 25$, minimal pour $y = 2$, d'où $x = 1$. Le point cherché est $(1, 2)$, à une distance $\sqrt{5}$ de l'origine.

La substitution marche ici, mais devient vite impraticable : contrainte non linéaire, nombreuses variables. Il faut une méthode générale.

## La condition géométrique

Dessinons les lignes de niveau de $f$ (des cercles centrés en l'origine) et la droite de la contrainte. On se déplace le long de la droite en cherchant à atteindre le cercle le plus petit possible.

- Tant que la droite **coupe** une ligne de niveau, on peut encore descendre en avançant le long de la droite.
- Au point optimal, la droite est **tangente** à la ligne de niveau : on ne peut plus descendre sans quitter la contrainte.

Or le gradient est perpendiculaire aux lignes de niveau (semaine 7). Au point de tangence, $\nabla f$ est perpendiculaire à la droite, comme $\nabla g$ : les deux gradients sont **parallèles**.

$$
\nabla f(x, y) = \lambda\, \nabla g(x, y)
$$

Le nombre $\lambda$ (« lambda ») s'appelle le **multiplicateur de Lagrange**.

![Des cercles concentriques centrés en l'origine, lignes de niveau de x² + y², et la droite x + 2y = 5. La droite est tangente au cercle de rayon √5 au point (1, 2). En ce point, deux flèches : le gradient de f, qui pointe vers l'extérieur du cercle, et le gradient de la contrainte, perpendiculaire à la droite ; elles sont alignées.](images/lagrange.svg 'Au point optimal, la contrainte est tangente à une ligne de niveau : les gradients de la fonction et de la contrainte sont parallèles.')

## La méthode de Lagrange

On résout le système formé par la condition de parallélisme et la contrainte. C'est équivalent à chercher les points où toutes les dérivées partielles du **lagrangien** s'annulent :

$$
\mathcal{L}(x, y, \lambda) = f(x, y) - \lambda\, g(x, y)
$$

**Exemple résolu : la droite.** $\nabla f = (2x, 2y)$ et $\nabla g = (1, 2)$.

1. $2x = \lambda$ et $2y = 2\lambda$, donc $x = \dfrac{\lambda}{2}$ et $y = \lambda$.
2. La contrainte : $\dfrac{\lambda}{2} + 2\lambda = 5$, donc $\lambda = 2$.
3. Le point : $(1, 2)$, avec $f = 5$. On retrouve le résultat de la substitution.

**Exemple résolu : le plus grand rectangle.** Parmi les rectangles de périmètre 20, lequel a la plus grande aire ? On maximise $f(x, y) = xy$ sous $g(x, y) = 2x + 2y - 20 = 0$.

1. $\nabla f = (y, x)$ et $\nabla g = (2, 2)$ : $y = 2\lambda$ et $x = 2\lambda$, donc $x = y$.
2. La contrainte : $8\lambda = 20$, donc $\lambda = 2{,}5$ et $x = y = 5$.
3. C'est un carré de côté 5, d'aire 25.

> **À vous (1).** Trouvez le point de la droite $x + y = 4$ le plus proche de l'origine, avec la méthode de Lagrange.

## Ce que dit le multiplicateur

Le multiplicateur a une interprétation précieuse : c'est la **sensibilité** de l'optimum à la contrainte. Si l'on desserre la contrainte d'une unité, la valeur optimale change d'environ $\lambda$.

Pour le rectangle, $\lambda = 2{,}5$. Avec un périmètre de 21 au lieu de 20, le meilleur rectangle est un carré de côté 5,25, d'aire $5{,}25^2 \approx 27{,}56$ : l'aire a augmenté de 2,56, très proche de $\lambda$. En économie, on appelle $\lambda$ le « prix » de la contrainte : ce que rapporterait une unité de budget supplémentaire.

## Les contraintes d'inégalité

Souvent, la contrainte est une inégalité : un budget à ne pas **dépasser**, une norme **au plus** égale à $t$. Deux cas se présentent :

- **La contrainte n'est pas active** : le minimum libre la respecte déjà. On l'ignore, et le multiplicateur vaut 0.
- **La contrainte est active** : le minimum libre la viole. L'optimum est alors sur le bord, et l'on applique la méthode de Lagrange comme pour une égalité, avec un multiplicateur positif.

Les **conditions de Karush-Kuhn-Tucker** (KKT) formalisent ce raisonnement pour un nombre quelconque de contraintes.

**Exemple.** Minimiser $(x - 3)^2 + (y - 2)^2$ sous $x + y \leq 4$. Le minimum libre, $(3, 2)$, viole la contrainte ($3 + 2 = 5 > 4$). L'optimum est donc sur la droite $x + y = 4$ : c'est le point de la droite le plus proche de $(3, 2)$, soit $(2{,}5 \,;\, 1{,}5)$.

## En apprentissage automatique

- **La régularisation.** Minimiser la perte sous la contrainte $\|w\|^2 \leq t$ est équivalent à minimiser la perte plus $\lambda\|w\|^2$ : c'est la régression ridge, et $\lambda$ est exactement le multiplicateur de Lagrange de la contrainte. La figure L1-L2 de la semaine 11 montrait ce point de tangence entre les lignes de niveau de la perte et la boule de la contrainte.
- **Les probabilités.** Une loi $(p_1, \ldots, p_k)$ doit vérifier $\sum p_i = 1$. Maximiser l'entropie (semaine 14) sous cette seule contrainte donne la loi uniforme ; en ajoutant une contrainte sur la moyenne de scores, on obtient la forme du **softmax**.
- **Les machines à vecteurs de support** (semaine 18) cherchent la frontière qui sépare deux classes avec la plus grande marge, sous la contrainte que chaque point soit du bon côté. Les multiplicateurs de Lagrange y désignent les points qui comptent : les « vecteurs de support ».

> **À vous (2).** On maximise $-\sum p_i \ln p_i$ sous la contrainte $p_1 + p_2 + p_3 = 1$. En écrivant la condition de Lagrange pour chaque $p_i$, montrez que tous les $p_i$ sont égaux.

## En Python

```python
import numpy as np
from scipy.optimize import minimize

# Le point de la droite x + 2y = 5 le plus proche de l'origine
contrainte = {"type": "eq", "fun": lambda p: p[0] + 2 * p[1] - 5}
res = minimize(lambda p: p[0] ** 2 + p[1] ** 2, x0=[0, 0], constraints=[contrainte])
print(np.round(res.x, 4), round(res.fun, 4))              # [1. 2.] 5.0

# Le plus grand rectangle de périmètre 20 (on minimise l'opposé de l'aire)
contrainte = {"type": "eq", "fun": lambda p: 2 * p[0] + 2 * p[1] - 20}
res = minimize(lambda p: -p[0] * p[1], x0=[1, 1], constraints=[contrainte])
print(np.round(res.x, 4), round(-res.fun, 4))             # [5. 5.] 25.0

# Une contrainte d'inégalité : x + y <= 4 s'écrit 4 - x - y >= 0
contrainte = {"type": "ineq", "fun": lambda p: 4 - p[0] - p[1]}
res = minimize(lambda p: (p[0] - 3) ** 2 + (p[1] - 2) ** 2, x0=[0, 0], constraints=[contrainte])
print(np.round(res.x, 4))                                 # [2.5 1.5]
```

## À retenir

- Au point optimal sous la contrainte $g = 0$, les gradients sont parallèles : $\nabla f = \lambda\,\nabla g$.
- On résout ce système avec la contrainte, ou l'on annule les dérivées du lagrangien $\mathcal{L} = f - \lambda g$.
- Le multiplicateur $\lambda$ mesure la sensibilité de l'optimum à la contrainte : son « prix ».
- Une contrainte d'inégalité est soit inactive (on l'ignore), soit active (on la traite comme une égalité) : ce sont les conditions KKT.
- Ridge est une contrainte sur la norme des poids ; les probabilités, le softmax et les SVM relèvent aussi de cette méthode.

## Réponses

**Questions de rappel.**

1. Il leur est perpendiculaire.
2. Le minimum de la perte sous une contrainte sur la norme des poids : le point où les lignes de niveau de la perte touchent la boule L1 ou L2.
3. $(1, 2)$.

**À vous (1).** $\nabla f = (2x, 2y) = \lambda(1, 1)$, donc $x = y = \dfrac{\lambda}{2}$ ; la contrainte donne $\lambda = 4$ et le point $(2, 2)$.

**À vous (2).** La dérivée de $-\sum p_j \ln p_j$ par rapport à $p_i$ vaut $-\ln p_i - 1$ ; celle de la contrainte vaut 1. La condition donne $-\ln p_i - 1 = \lambda$ pour tout $i$, donc $\ln p_i = -1 - \lambda$ est le même pour tous : $p_1 = p_2 = p_3 = \dfrac{1}{3}$.
