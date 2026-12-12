# Dualité et conditions KKT

Durée : 85 min

## Pour commencer : trois questions de rappel

1. Que dit la condition de Lagrange pour un minimum sous une contrainte d'égalité (cours 5) ?
2. Que représente le multiplicateur $\lambda$ (cours 5) ?
3. Qu'est-ce qu'une fonction convexe, et pourquoi tout minimum local d'une fonction convexe est-il global (cours 1) ?

## Objectifs du cours

- Écrire et utiliser les **conditions de Karush-Kuhn-Tucker** (KKT) pour des contraintes d'inégalité.
- Comprendre la **complémentarité** : une contrainte inactive a un multiplicateur nul.
- Construire la **fonction duale** et comprendre la **dualité faible** et la **dualité forte**.
- Voir pourquoi la dualité est au cœur des SVM et des méthodes à noyaux (semaine 18).

## Pourquoi c'est utile en IA

Le cours 5 a traité les contraintes d'égalité et esquissé les inégalités. Ce cours donne l'outil complet, celui qu'utilisent tous les cours d'optimisation de master. Les conditions KKT disent à quoi ressemble un optimum sous contraintes, et la dualité permet de remplacer un problème par un autre, souvent plus simple. C'est grâce à la dualité que les SVM s'écrivent uniquement avec des produits scalaires, ce qui ouvre la porte à l'astuce du noyau, et que l'on comprend pourquoi seuls quelques points, les vecteurs de support, comptent. On retrouve la même mécanique dans le Lasso, dans les problèmes de transport optimal et dans l'entraînement de modèles sous contraintes d'équité.

## Le problème et son lagrangien

On écrit un problème d'optimisation sous contraintes sous une forme standard :

$$\min_{\vec{x}} f(\vec{x}) \quad \text{sous} \quad g_i(\vec{x}) \leq 0 \ \ (i = 1, \dots, m)$$

Toute contrainte se ramène à cette forme : $x + y \leq 4$ devient $x + y - 4 \leq 0$, et $x \geq 0$ devient $-x \leq 0$. Le **lagrangien** associe un multiplicateur $\lambda_i \geq 0$ à chaque contrainte :

$$\mathcal{L}(\vec{x}, \vec{\lambda}) = f(\vec{x}) + \sum_i \lambda_i\, g_i(\vec{x})$$

(Le cours 5 écrivait $f - \lambda g$ pour une égalité, où le signe de $\lambda$ est libre ; pour une inégalité $g_i \leq 0$, la convention $+\lambda_i g_i$ avec $\lambda_i \geq 0$ est la plus courante.)

## Les conditions KKT

Si $\vec{x}^_$ est un minimum (et que les contraintes sont « raisonnables », ce qui est le cas des problèmes de ce parcours), il existe des multiplicateurs $\lambda_i^_$ tels que :

1. **Stationnarité** : $\nabla f(\vec{x}^_) + \sum_i \lambda_i^_ \nabla g_i(\vec{x}^*) = \vec{0}$.
2. **Faisabilité primale** : $g_i(\vec{x}^*) \leq 0$ pour tout $i$.
3. **Faisabilité duale** : $\lambda_i^* \geq 0$ pour tout $i$.
4. **Complémentarité** : $\lambda_i^_\, g_i(\vec{x}^_) = 0$ pour tout $i$.

La complémentarité résume le raisonnement du cours 5 : pour chaque contrainte, ou bien elle est **inactive** ($g_i < 0$, on est à l'intérieur) et son multiplicateur est nul, ou bien elle est **active** ($g_i = 0$, on est sur le bord) et son multiplicateur peut être positif. La stationnarité dit qu'au bord, le gradient de $f$ pointe vers l'extérieur de la zone permise : on ne peut plus descendre sans sortir.

Pour un problème **convexe** ($f$ et les $g_i$ convexes), les conditions KKT sont aussi **suffisantes** : un point qui les vérifie est le minimum global.

**Exemple résolu.** Minimiser $f(x, y) = (x - 3)^2 + (y - 2)^2$ sous $x + y \leq 4$, $x \geq 0$, $y \geq 0$.

1. Contraintes : $g_1 = x + y - 4$, $g_2 = -x$, $g_3 = -y$.
2. Le minimum libre $(3, 2)$ viole $g_1$. On essaie $g_1$ active, $g_2$ et $g_3$ inactives ($\lambda_2 = \lambda_3 = 0$).
3. Stationnarité : $(2(x - 3),\ 2(y - 2)) + \lambda_1(1, 1) = \vec{0}$, donc $x - 3 = y - 2$, soit $y = x - 1$. Avec $x + y = 4$ : $x = 2{,}5$, $y = 1{,}5$, et $\lambda_1 = -2(x - 3) = 1$.
4. Vérification : $\lambda_1 = 1 \geq 0$, $x, y > 0$ (contraintes 2 et 3 bien inactives). Toutes les conditions sont satisfaites, et le problème est convexe : $(2{,}5 ;\ 1{,}5)$ est le minimum, avec $f = 0{,}5$.

Le multiplicateur garde son sens de **prix** de la contrainte : avec $x + y \leq 4{,}1$, la valeur optimale passe de 0,5 à 0,405, une baisse de $0{,}095 \approx \lambda_1 \times 0{,}1$. Avec $x + y \leq 6$, le minimum libre est permis : la contrainte est inactive et $\lambda_1 = 0$.

> **À vous (1).** Vérifiez que le point $(3, 2)$ et $\lambda_1 = \lambda_2 = \lambda_3 = 0$ satisfont les conditions KKT pour la contrainte $x + y \leq 6$.

## La fonction duale

Fixons les multiplicateurs $\vec{\lambda} \geq 0$ et minimisons le lagrangien sur $\vec{x}$, **sans contrainte**. On obtient la **fonction duale** :

$$d(\vec{\lambda}) = \min_{\vec{x}} \mathcal{L}(\vec{x}, \vec{\lambda})$$

**Dualité faible.** Pour tout $\vec{\lambda} \geq 0$ et tout point $\vec{x}$ admissible, $\lambda_i g_i(\vec{x}) \leq 0$, donc $\mathcal{L}(\vec{x}, \vec{\lambda}) \leq f(\vec{x})$, et a fortiori $d(\vec{\lambda}) \leq f(\vec{x})$. **Chaque valeur de la fonction duale est une borne inférieure de l'optimum.** La meilleure borne s'obtient en résolvant le **problème dual** : maximiser $d(\vec{\lambda})$ sur $\vec{\lambda} \geq 0$. La fonction duale est toujours concave, quel que soit le problème de départ : le dual est un problème « facile ».

**Dualité forte.** Pour un problème convexe qui possède un point strictement admissible (condition de Slater), le maximum du dual est **égal** au minimum du problème de départ. Les multiplicateurs optimaux sont alors exactement ceux des conditions KKT.

**Exemple.** Minimiser $x^2 + y^2$ sous $x + y \geq 2$, soit $g = 2 - x - y \leq 0$. Le lagrangien vaut $x^2 + y^2 + \lambda(2 - x - y)$. Pour $\lambda$ fixé, il est minimal en $x = y = \lambda/2$, d'où :

$$d(\lambda) = \frac{\lambda^2}{4} + \frac{\lambda^2}{4} + \lambda(2 - \lambda) = 2\lambda - \frac{\lambda^2}{2}$$

C'est une parabole concave, maximale en $\lambda = 2$, où elle vaut 2. Le problème de départ a pour solution $(1, 1)$, de valeur $1 + 1 = 2$ : les deux valeurs coïncident, c'est la dualité forte.

![À gauche, les cercles de niveau de x² + y², la zone permise au-dessus de la droite x + y = 2, et le point optimal (1, 1), où le gradient de la fonction et celui de la contrainte sont alignés. À droite, la fonction duale d(λ) = 2λ − λ²/2, une parabole dont le sommet, en λ = 2, touche la ligne horizontale de la valeur optimale 2 ; toutes les autres valeurs de la parabole sont en dessous.](images/dualite.svg 'Chaque valeur de la fonction duale est une borne inférieure de l’optimum ; pour un problème convexe, la meilleure borne l’atteint exactement.')

> **À vous (2).** Pour $\lambda = 1$, que vaut $d(1)$ ? Quelle information donne-t-il sur le minimum, sans le calculer ?

## Pourquoi la dualité compte en IA

**Les SVM.** Le problème de la marge maximale (semaine 18) a autant de contraintes que d'exemples : $y_i(\vec{w} \cdot \vec{x}_i + b) \geq 1$. Son dual porte sur un multiplicateur $\alpha_i \geq 0$ par exemple :

$$\max_{\vec{\alpha} \geq 0} \ \sum_i \alpha_i - \frac{1}{2}\sum_{i, j}\alpha_i\alpha_j\, y_iy_j\, (\vec{x}_i \cdot \vec{x}_j) \quad \text{sous} \quad \sum_i \alpha_i y_i = 0$$

Deux conséquences fondamentales :

- les données n'y apparaissent qu'à travers les **produits scalaires** $\vec{x}_i \cdot \vec{x}_j$ : on peut les remplacer par un noyau, c'est l'astuce du noyau ;
- par complémentarité, $\alpha_i > 0$ seulement si la contrainte du point $i$ est active, c'est-à-dire s'il est sur le bord de la marge : ce sont les **vecteurs de support**. Les autres ont $\alpha_i = 0$ et disparaissent de la solution, $\vec{w} = \sum_i \alpha_i y_i \vec{x}_i$.

**Le Lasso et la régularisation.** Minimiser une perte sous $\|\vec{w}\|_1 \leq t$ ou minimiser la perte plus $\lambda\|\vec{w}\|_1$ sont deux formes du même problème, reliées par le multiplicateur (semaine 16).

**L'équité sous contraintes.** On peut entraîner un modèle en imposant, par exemple, un taux de faux positifs presque égal entre deux groupes : les multiplicateurs mesurent alors ce que chaque contrainte coûte en performance.

## En Python

```python
import numpy as np
from scipy.optimize import minimize

# Minimiser (x - 3)² + (y - 2)² sous x + y <= 4, x >= 0, y >= 0 (scipy attend des contraintes « >= 0 »)
contraintes = [{"type": "ineq", "fun": lambda p: 4 - p[0] - p[1]},
               {"type": "ineq", "fun": lambda p: p[0]},
               {"type": "ineq", "fun": lambda p: p[1]}]
res = minimize(lambda p: (p[0] - 3) ** 2 + (p[1] - 2) ** 2, x0=[0, 0], constraints=contraintes)
print(res.x.round(4), round(res.fun, 4))                  # [2.5 1.5] 0.5

# Vérifier la stationnarité avec lambda_1 = 1 : grad f + lambda_1 * grad g_1 = 0
x, y = res.x
print(np.round(np.array([2 * (x - 3), 2 * (y - 2)]) + 1 * np.array([1, 1]), 4))   # [0. 0.]

# La fonction duale de « min x² + y² sous x + y >= 2 »
lambdas = np.linspace(0, 4, 401)
d = 2 * lambdas - lambdas**2 / 2
print(lambdas[np.argmax(d)], d.max())                     # 2.0 2.0 : égale à l'optimum primal
```

## À retenir

- Forme standard : $\min f$ sous $g_i \leq 0$ ; lagrangien $f + \sum \lambda_i g_i$ avec $\lambda_i \geq 0$.
- KKT : stationnarité, faisabilité primale, faisabilité duale, complémentarité $\lambda_i g_i = 0$. Pour un problème convexe, elles caractérisent le minimum global.
- Une contrainte inactive a un multiplicateur nul ; un multiplicateur positif est le prix de la contrainte.
- Fonction duale $d(\vec{\lambda}) = \min_{\vec{x}}\mathcal{L}$ : toujours une borne inférieure (dualité faible), égale à l'optimum pour un problème convexe (dualité forte).
- Le dual des SVM ne fait intervenir que des produits scalaires, et seuls les vecteurs de support y ont un multiplicateur non nul.

## Réponses

**Questions de rappel.**

1. Au minimum, les gradients de $f$ et de $g$ sont parallèles : $\nabla f = \lambda\nabla g$, avec $g = 0$.
2. La sensibilité de la valeur optimale à la contrainte : desserrer la contrainte d'une unité change l'optimum d'environ $\lambda$.
3. Une fonction dont le graphe est toujours sous ses cordes. Tout minimum local est global parce qu'un point plus bas ailleurs permettrait, le long de la corde, de descendre aussi tout près du minimum local, ce qui est impossible.

**À vous (1).** Stationnarité : $\nabla f(3, 2) = (0, 0)$, et tous les $\lambda_i$ sont nuls ✓. Faisabilité : $3 + 2 = 5 \leq 6$, $x, y \geq 0$ ✓. Faisabilité duale : $\lambda_i = 0 \geq 0$ ✓. Complémentarité : $\lambda_i g_i = 0$ ✓.

**À vous (2).** $d(1) = 2 - 0{,}5 = 1{,}5$. On sait donc, sans résoudre le problème, que son minimum vaut au moins 1,5. (Il vaut 2.)
