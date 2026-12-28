# La rétropropagation

Durée : 120 min

## Pour commencer : trois questions de rappel

1. Énoncez la règle de la chaîne pour $f(g(x))$ (semaine 7), puis pour des fonctions de plusieurs variables (semaine 8).
2. Comment se fait un pas de descente de gradient, et que se passe-t-il si le taux d'apprentissage est trop grand (semaine 13) ?
3. Qu'est-ce qu'un mini-lot, et pourquoi l'utilise-t-on plutôt que toutes les données (semaine 13) ?

## Objectifs du cours

- Comprendre la **rétropropagation** comme l'application de la règle de la chaîne, couche après couche, de la perte vers l'entrée.
- Établir les formules des gradients d'un perceptron à une couche cachée, et les calculer à la main sur un exemple.
- Vérifier un gradient par **différences finies**.
- Entraîner le réseau en NumPy par descente de gradient stochastique et lire ses **courbes d'apprentissage**.

## Pourquoi c'est utile en IA

Tout réseau de neurones moderne, du petit classifieur aux modèles de langage, s'entraîne par rétropropagation et descente de gradient. PyTorch la calcule pour vous (semaine 25), mais savoir ce qu'il fait permet de comprendre l'évanouissement du gradient, les neurones morts, les erreurs de forme et les pertes qui deviennent « NaN ». Vous l'aviez vue en semaine 8 sur un exemple ; on la code maintenant pour un vrai réseau.

## L'idée : réutiliser les calculs

Pour un pas de descente, il faut la dérivée de la perte par rapport à **chacun** des 2 410 paramètres. Les calculer un par un, en perturbant chaque poids, coûterait 2 410 propagations avant par pas. La rétropropagation obtient **tous** les gradients pour le coût d'environ une propagation avant de plus, en parcourant le réseau à l'envers et en réutilisant, pour chaque couche, le gradient déjà calculé pour la couche suivante.

On note $\delta_Z = \partial L / \partial Z$ le gradient de la perte par rapport à un tableau $Z$ ; il a la **même forme** que $Z$. La règle de la chaîne donne, pour une couche linéaire $Z = HW + b$ :

$$\frac{\partial L}{\partial W} = H^\top \delta_Z, \qquad \frac{\partial L}{\partial b} = \sum_{\text{lignes}} \delta_Z, \qquad \frac{\partial L}{\partial H} = \delta_Z\,W^\top,$$

et, pour une activation $H = f(Z)$ appliquée élément par élément :

$$\delta_Z = \delta_H \odot f'(Z),$$

où $\odot$ est le produit élément par élément. Un moyen sûr de retrouver ces formules : **les formes doivent correspondre**. $\partial L/\partial W$ a la forme de $W$, $(32, 10)$ ; le seul produit de $H$, $(n, 32)$, et de $\delta_Z$, $(n, 10)$, qui donne cette forme est $H^\top\delta_Z$.

## Les gradients du réseau

Pour notre réseau ($Z_1 = XW_1 + b_1$, $H = \text{ReLU}(Z_1)$, $Z_2 = HW_2 + b_2$, $P = \text{softmax}(Z_2)$, perte moyenne sur $n$ exemples) :

1. **Sortie** : $\delta_{Z_2} = (P - Y)/n$, où $Y$ contient les classes en « un parmi $k$ » (cours 2) ;
2. **Poids de sortie** : $\delta_{W_2} = H^\top\delta_{Z_2}$ et $\delta_{b_2} = $ somme des lignes de $\delta_{Z_2}$ ;
3. **Retour dans la couche cachée** : $\delta_H = \delta_{Z_2}W_2^\top$ ;
4. **À travers ReLU** : $\delta_{Z_1} = \delta_H \odot \mathbf{1}[Z_1 > 0]$ ;
5. **Poids cachés** : $\delta_{W_1} = X^\top\delta_{Z_1}$ et $\delta_{b_1} = $ somme des lignes de $\delta_{Z_1}$.

![Schéma du réseau parcouru dans les deux sens. En haut, de gauche à droite, la propagation avant : X, Z1, H, Z2, P, perte. En bas, de droite à gauche, la rétropropagation : le gradient P moins Y divisé par n, puis le gradient des poids de sortie, le gradient de H, le passage par ReLU, et le gradient des poids cachés. Des flèches indiquent que chaque étape arrière réutilise une valeur gardée de la propagation avant.](images/retropropagation.svg 'La rétropropagation parcourt le réseau à l’envers et réutilise les valeurs gardées pendant la propagation avant.')

## Un calcul à la main

Reprenons l'exemple du cours 3 : $x = (1 ;\ 2)$, de classe 0, avec $z_1 = (2 ;\ 0)$, $h = (2 ;\ 0)$ et $p \approx (0{,}858 ;\ 0{,}116 ;\ 0{,}026)$. Ici $n = 1$.

1. $\delta_{z_2} = p - (1 ;\ 0 ;\ 0) = (-0{,}142 ;\ 0{,}116 ;\ 0{,}026)$.
2. $\delta_{W_2} = h^\top\delta_{z_2}$ : la première ligne vaut $2 \times \delta_{z_2} = (-0{,}284 ;\ 0{,}232 ;\ 0{,}052)$, la seconde est nulle car $h_2 = 0$.
3. $\delta_h = \delta_{z_2}W_2^\top = (-0{,}142 - 0{,}026 ;\ 0{,}116 + 0{,}026) = (-0{,}168 ;\ 0{,}142)$.
4. $\delta_{z_1} = \delta_h \odot \mathbf{1}[z_1 > 0] = (-0{,}168 ;\ 0)$ : le second neurone est éteint, le gradient ne le traverse pas.
5. $\delta_{W_1} = x^\top\delta_{z_1}$ : première colonne $(-0{,}168 ;\ -0{,}336)$, seconde colonne nulle.

Un pas de descente avec un taux d'apprentissage de 0,5 fait passer la probabilité de la bonne classe de 0,858 à 0,958, et la perte de 0,153 à 0,043.

> **À vous (1).** Que deviendraient les gradients du second neurone caché si l'on remplaçait ReLU par Leaky ReLU de pente 0,01 ? Pourquoi cela aide-t-il contre les neurones morts ?

## Vérifier les gradients

Une erreur dans les formules de rétropropagation ne provoque souvent aucun message : le réseau apprend mal, c'est tout. On vérifie donc le gradient analytique avec une **différence finie centrée** :

$$\frac{\partial L}{\partial w} \approx \frac{L(w + \varepsilon) - L(w - \varepsilon)}{2\varepsilon}, \quad \varepsilon = 10^{-5},$$

puis l'on calcule l'**erreur relative** $\dfrac{|g_{\text{num}} - g_{\text{ana}}|}{|g_{\text{num}}| + |g_{\text{ana}}|}$. En double précision, une erreur relative de l'ordre de $10^{-7}$ ou moins indique un gradient correct ; $10^{-2}$ signale une erreur. Sur 20 poids tirés au hasard dans les quatre tableaux de paramètres de notre réseau, l'erreur relative maximale vaut $6{,}7 \times 10^{-9}$.

Deux précautions : vérifiez sur quelques exemples (le calcul est lent), et évitez les points où ReLU n'est pas dérivable ($z$ exactement à 0).

## Entraîner le réseau

La boucle d'entraînement par descente de gradient stochastique (semaine 13) répète, pour chaque **époque** (un passage sur toutes les données) :

1. mélanger les exemples d'entraînement ;
2. pour chaque lot de 32 exemples : propagation avant, rétropropagation, puis $\theta \leftarrow \theta - \eta\,\nabla_\theta L$ pour chaque tableau de paramètres ;
3. mesurer la perte et l'exactitude sur l'entraînement et sur le test.

Avec $\eta = 0{,}1$ et 30 époques :

| Époque | Perte (entraînement) | Exactitude (entraînement) | Perte (test) | Exactitude (test) |
| ------ | -------------------- | ------------------------- | ------------ | ----------------- |
| 1      | 1,674                | 62,4 %                    | 1,675        | 63,3 %            |
| 5      | 0,394                | 92,0 %                    | 0,413        | 91,9 %            |
| 10     | 0,200                | 95,6 %                    | 0,228        | 94,8 %            |
| 20     | 0,120                | 97,2 %                    | 0,152        | 96,9 %            |
| 30     | 0,086                | 98,6 %                    | 0,126        | 97,0 %            |

![Deux graphiques au fil des 30 époques. À gauche, la perte d'entraînement et la perte de test baissent rapidement puis lentement ; l'écart entre les deux se creuse un peu à la fin. À droite, l'exactitude de test monte de 63 % à 97 %, et rejoint la ligne horizontale de la régression logistique, à 97,0 %.](images/courbes-apprentissage.svg 'Les courbes d’apprentissage du réseau NumPy : il rejoint la régression logistique.')

Lecture des courbes :

- les deux pertes baissent ensemble au début : le réseau apprend des régularités générales ;
- à la fin, la perte d'entraînement continue de baisser plus vite que celle de test : un léger **surapprentissage** commence (semaine 15). Avec plus d'époques, l'écart grandirait ; l'arrêt précoce, la régularisation et le dropout (semaine 26) le limitent ;
- l'exactitude de test atteint 97,0 %, exactement celle de la régression logistique sur les mêmes données. Sur ce petit problème presque linéaire, le réseau n'apporte rien ; il prendra l'avantage sur des images plus grandes et plus variées (semaine 27).

> **À vous (2).** Que verriez-vous sur les courbes avec $\eta = 5$ ? Et avec $\eta = 0{,}001$ ?

## En Python

```python
import numpy as np

# initialiser, propagation_avant, perte : comme au cours 3
def retropropagation(params, P, cache, y):
    X, Z1, H = cache
    n = len(y)
    dZ2 = P.copy()
    dZ2[np.arange(n), y] -= 1                       # P - Y
    dZ2 /= n
    grads = {"W2": H.T @ dZ2, "b2": dZ2.sum(axis=0)}
    dH = dZ2 @ params["W2"].T
    dZ1 = dH * (Z1 > 0)                             # dérivée de ReLU
    grads["W1"] = X.T @ dZ1
    grads["b1"] = dZ1.sum(axis=0)
    return grads

def entrainer(params, X, y, eta=0.1, epoques=30, taille_lot=32, graine=0):
    rng = np.random.default_rng(graine)
    for epoque in range(epoques):
        ordre = rng.permutation(len(X))
        for debut in range(0, len(X), taille_lot):
            lot = ordre[debut:debut + taille_lot]
            P, cache = propagation_avant(params, X[lot])
            grads = retropropagation(params, P, cache, y[lot])
            for nom in params:
                params[nom] -= eta * grads[nom]
    return params

params = entrainer(initialiser(64, 32, 10), X_train, y_train)
P_test, _ = propagation_avant(params, X_test)
print((P_test.argmax(axis=1) == y_test).mean())     # 0.9704
```

La fonction `retropropagation` suit exactement les cinq étapes ci-dessus. Le TP ajoute la vérification par différences finies et le suivi des courbes.

## À retenir

- La rétropropagation applique la règle de la chaîne de la perte vers l'entrée, en réutilisant les valeurs de la propagation avant ; elle donne tous les gradients pour environ le coût d'une propagation avant.
- Pour une couche linéaire : $\delta_W = H^\top\delta_Z$, $\delta_b = \sum\delta_Z$, $\delta_H = \delta_ZW^\top$ ; pour une activation : $\delta_Z = \delta_H \odot f'(Z)$. Les formes doivent correspondre.
- Avec softmax et entropie croisée, le gradient de sortie vaut $(P - Y)/n$.
- Vérifiez les gradients par différences finies centrées : une erreur relative d'environ $10^{-7}$ ou moins est bon signe.
- Lisez les courbes d'apprentissage : pertes d'entraînement et de test ensemble, puis un écart qui signale le surapprentissage ; comparez toujours à une référence.

## Réponses

**Questions de rappel.**

1. $(f \circ g)'(x) = f'(g(x))\,g'(x)$. Pour plusieurs variables, la jacobienne de la composée est le produit des jacobiennes : $J_{f \circ g}(x) = J_f(g(x))\,J_g(x)$.
2. $\theta \leftarrow \theta - \eta\,\nabla L(\theta)$. Avec un taux trop grand, les pas dépassent le minimum, la perte oscille ou diverge.
3. Un petit sous-ensemble d'exemples tiré au hasard. Il donne une estimation bruitée mais peu coûteuse du gradient, ce qui permet beaucoup plus de pas pour le même temps de calcul ; le bruit aide aussi parfois à sortir de mauvaises régions.

**À vous (1).** Avec Leaky ReLU, la dérivée vaut 0,01 au lieu de 0 pour $z \leq 0$ : $\delta_{z_1} = (-0{,}168 ;\ 0{,}142 \times 0{,}01) = (-0{,}168 ;\ 0{,}00142)$, et les poids du second neurone reçoivent un petit gradient. Un neurone dont l'entrée est toujours négative peut ainsi revenir à la vie, au lieu de rester bloqué pour toujours.

**À vous (2).** Avec $\eta = 5$, les pas sont trop grands : dans notre essai, la perte reste bloquée autour de 2,4 et l'exactitude à 10 %, le hasard. Les premiers pas ont poussé presque tous les neurones ReLU dans la zone négative : ils sont morts, et le réseau n'apprend plus. Selon la graine, on peut aussi voir la perte osciller ou devenir « NaN ». Avec $\eta = 0{,}001$, la perte baisse très lentement : après 30 époques, elle vaut encore 2,11, et l'exactitude de test 37,6 %.
