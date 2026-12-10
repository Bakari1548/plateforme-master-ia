# Extremums et convexité

Durée : 75 min

## Pour commencer : trois questions de rappel

1. Comment repère-t-on un point critique d'une fonction de deux variables (semaine 7) ?
2. Que vaut la dérivée seconde de $x^2$ ? Et celle de $-x^2$ ?
3. Qu'est-ce qu'une matrice symétrique définie positive (semaine 6) ?

## Objectifs du cours

- Distinguer **minimum local**, **minimum global** et **point col**.
- Définir une **fonction convexe**, et la reconnaître avec la dérivée seconde ou la matrice hessienne.
- Comprendre pourquoi la convexité garantit qu'un algorithme d'optimisation trouve le meilleur modèle.
- Savoir quelles pertes usuelles sont convexes, et pourquoi les réseaux de neurones ne le sont pas.

## Pourquoi c'est utile en IA

Entraîner un modèle, c'est chercher les paramètres qui **minimisent** une perte (semaine 11). Cette semaine explique comment les algorithmes s'y prennent, et pourquoi ils échouent parfois. Ce premier cours pose la question préalable : le minimum cherché existe-t-il, est-il unique, et peut-on se faire piéger par un faux minimum ? Pour la régression linéaire et la régression logistique, la réponse est rassurante, grâce à la convexité. Pour les réseaux de neurones, elle ne l'est pas, et c'est pourtant là que l'optimisation fonctionne étonnamment bien.

## Minimum local, minimum global

Considérons $f(x) = x^4 - 4x^2 + x$. Sa dérivée $f'(x) = 4x^3 - 8x + 1$ s'annule en trois points : $x \approx -1{,}47$, $x \approx 0{,}13$ et $x \approx 1{,}35$.

| Point     | $f(x)$    | $f''(x) = 12x^2 - 8$ | Nature             |
| --------- | --------- | -------------------- | ------------------ |
| $-1{,}47$ | $-5{,}44$ | $18{,}0 > 0$         | minimum **global** |
| $0{,}13$  | $0{,}06$  | $-7{,}8 < 0$         | maximum local      |
| $1{,}35$  | $-2{,}62$ | $13{,}8 > 0$         | minimum **local**  |

- Un **minimum global** est le point le plus bas de toute la fonction.
- Un **minimum local** est le point le plus bas de son voisinage, mais pas forcément de toute la fonction.

Un algorithme qui descend la pente, comme la descente de gradient (cours 2), s'arrête au fond de la vallée où il se trouve. Parti de $x = 2$, il arrive en $1{,}35$ et y reste : il ne voit pas qu'une vallée plus profonde existe de l'autre côté. Parti de $x = -2$, il trouve le minimum global. **Le résultat dépend du point de départ.**

![À gauche, la courbe de x⁴ − 4x² + x, avec deux creux : un profond en x ≈ −1,47 et un moins profond en x ≈ 1,35, séparés par une bosse. Deux flèches de descente partent de x = −2 et de x = 2 et finissent chacune dans le creux le plus proche. À droite, une parabole convexe à un seul creux, avec une corde tracée entre deux points, qui reste au-dessus de la courbe.](images/convexe-non-convexe.svg 'À gauche, une fonction non convexe : la descente finit dans le creux le plus proche. À droite, une fonction convexe : chaque corde reste au-dessus de la courbe, et il n’y a qu’un seul creux.')

## Les points cols

En plusieurs variables apparaît un troisième type de point critique, que vous avez vu à la semaine 7 : le **point col**, minimum dans une direction et maximum dans une autre, comme $f(x, y) = x^2 - y^2$ en $(0, 0)$. Le gradient y est nul, mais ce n'est pas un minimum.

La **matrice hessienne** $H$, qui regroupe les dérivées secondes, permet de trancher en un point critique :

- toutes les valeurs propres de $H$ sont positives : minimum local ;
- toutes négatives : maximum local ;
- de signes différents : point col.

Pour les réseaux de neurones, qui ont des millions de paramètres, les points cols sont bien plus nombreux que les minimums locaux : il suffit qu'une seule direction, parmi des millions, remonte. Heureusement, le bruit du gradient stochastique (cours 3) aide à s'en échapper.

## Les fonctions convexes

Une fonction est **convexe** si, pour deux points quelconques de sa courbe, le segment qui les relie (la **corde**) reste **au-dessus** de la courbe :

$$
f\big(t\,a + (1 - t)\,b\big) \leq t\,f(a) + (1 - t)\,f(b) \quad \text{pour tout } t \in [0, 1]
$$

Visuellement, une fonction convexe a la forme d'un bol. La fonction $x^4 - 4x^2 + x$ n'est pas convexe : la corde entre ses deux minimums, en $-1{,}47$ et $1{,}35$, passe **sous** la bosse du milieu (au milieu, la corde vaut environ $-4{,}03$, alors que la courbe vaut $-0{,}07$).

**Le critère pratique.** Une fonction deux fois dérivable est convexe si et seulement si :

- en une variable, $f''(x) \geq 0$ partout ;
- en plusieurs variables, la hessienne a toutes ses valeurs propres positives ou nulles, **en tout point**.

Exemples : $x^2$, $e^x$, $|x|$ (convexe, même sans dérivée en 0), $-\ln x$ sont convexes. $x^3$ et $\sin x$ ne le sont pas. La fonction $x^2 + xy + y^2$ a pour hessienne $\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$, de valeurs propres 1 et 3 : elle est convexe. La fonction $x^2 + 3xy + y^2$ a pour valeurs propres $-1$ et 5 : elle ne l'est pas.

> **À vous (1).** La fonction $f(x) = x^4$ est-elle convexe ? Et $g(x) = x^4 - x^2$ ?

## Pourquoi la convexité change tout

Pour une fonction convexe :

1. **Tout minimum local est un minimum global.** Il n'y a pas de faux creux où se faire piéger.
2. **Tout point où le gradient s'annule est un minimum global.** Il suffit donc de trouver un point plat.
3. Si la fonction est **strictement** convexe ($f'' > 0$), le minimum est **unique**.

Conséquence : la descente de gradient, bien réglée, trouve le meilleur modèle quel que soit le point de départ.

**Les pertes convexes de l'apprentissage automatique.**

- La **régression linéaire** : l'erreur quadratique $\|Xw - y\|^2$ a pour hessienne $2X^\top X$, dont les valeurs propres sont toujours positives ou nulles (semaine 6). Elle est convexe.
- La **régression logistique** : l'entropie croisée est convexe en $w$.
- Ajouter une pénalité **ridge** $\lambda\|w\|^2$ rend la perte strictement convexe : le minimum devient unique. Le lasso $\lambda\|w\|_1$ est convexe aussi.

**Les réseaux de neurones**, eux, ont une perte **non convexe** : composer des fonctions non linéaires casse la forme de bol. Il existe de nombreux minimums locaux et points cols. En pratique, pour les grands réseaux, la plupart des minimums locaux trouvés ont une perte presque aussi bonne que le minimum global ; c'est un constat empirique, encore partiellement compris.

> **À vous (2).** On entraîne deux fois la même régression logistique en partant de poids aléatoires différents. Obtient-on les mêmes poids ? Et pour un réseau de neurones ?

## En Python

```python
import numpy as np
from scipy.optimize import minimize

f = lambda x: x[0]**4 - 4 * x[0]**2 + x[0]

# Le résultat dépend du point de départ
for depart in [-2, -0.5, 0.5, 2]:
    print(depart, np.round(minimize(f, [depart]).x, 2))
# -2 [-1.47]   -0.5 [-1.47]   0.5 [1.35]   2 [1.35]

# Tester la convexité d'une fonction quadratique par les valeurs propres de sa hessienne
for H in [np.array([[2, 1], [1, 2]]), np.array([[2, 3], [3, 2]])]:
    print(np.linalg.eigvalsh(H))
# [1. 3.]  -> convexe
# [-1.  5.] -> non convexe (point col en 0)
```

## À retenir

- Un minimum local est le plus bas de son voisinage ; le minimum global, de toute la fonction.
- La hessienne classe un point critique : valeurs propres positives (minimum), négatives (maximum), mélangées (point col).
- Une fonction convexe a la forme d'un bol : ses cordes restent au-dessus de la courbe ; critère : $f'' \geq 0$, ou hessienne à valeurs propres positives ou nulles partout.
- Pour une fonction convexe, tout minimum local est global : l'optimisation ne peut pas se faire piéger.
- Régression linéaire, logistique, ridge et lasso sont convexes ; les réseaux de neurones ne le sont pas.

## Réponses

**Questions de rappel.**

1. On annule toutes les dérivées partielles : le gradient est nul.
2. $2$, et $-2$.
3. Une matrice symétrique dont toutes les valeurs propres sont strictement positives, ou de façon équivalente $x^\top A x > 0$ pour tout $x \neq 0$.

**À vous (1).** $f''(x) = 12x^2 \geq 0$ : $x^4$ est convexe. $g''(x) = 12x^2 - 2$ est négative pour $|x| < 0{,}41$ : $g$ n'est pas convexe (elle a deux creux, en $x = \pm\dfrac{1}{\sqrt{2}}$).

**À vous (2).** Pour la régression logistique, oui (à la précision près), car la perte est convexe ; si les données sont parfaitement séparables, les poids grandissent sans fin, et l'on ajoute une pénalité pour garantir un minimum unique. Pour un réseau de neurones, non : on obtient des poids différents, de performances souvent proches.
