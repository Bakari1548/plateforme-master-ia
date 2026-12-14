# Autograd

Durée : 90 min

## Pour commencer : trois questions de rappel

1. Que vaut la dérivée de $y = x^3 + 2x$ en $x = 2$ (semaine 7) ?
2. Pour $L = (w \cdot x - 2)^2$, que vaut le gradient $\nabla_w L$ (semaine 8) ?
3. Pourquoi la rétropropagation garde-t-elle en mémoire les valeurs de la propagation avant (semaine 24) ?

## Objectifs du cours

- Comprendre comment PyTorch enregistre un **graphe de calcul** et en déduit les gradients par **différentiation automatique**.
- Utiliser `requires_grad`, `backward()` et `.grad`, et vérifier qu'autograd retrouve les gradients calculés à la main en semaine 24.
- Éviter les pièges : **accumulation** des gradients, gradients sur un nombre seulement, calculs inutiles en évaluation.
- Écrire une descente de gradient « à la main » avec autograd.

## Pourquoi c'est utile en IA

En semaine 24, vous avez écrit chaque formule de gradient vous-même, et vous les avez vérifiées une par une. Avec trois couches, c'était déjà fastidieux ; avec les centaines de couches d'un modèle de langage, ce serait impossible. La différentiation automatique calcule les gradients exacts de n'importe quel programme composé d'opérations différentiables. C'est elle qui a rendu possible l'explosion des architectures depuis 2015 : on écrit seulement la propagation avant, le framework fait le reste.

## Le graphe de calcul

Quand un tenseur a l'attribut `requires_grad=True`, PyTorch enregistre chaque opération faite avec lui dans un **graphe** : les nœuds sont les tenseurs, les arêtes les opérations. Appeler `backward()` sur un résultat parcourt ce graphe à l'envers en appliquant la règle de la chaîne, exactement comme votre fonction `retropropagation`, et dépose dans l'attribut `.grad` de chaque feuille la dérivée du résultat par rapport à elle.

```python
import torch

x = torch.tensor(2.0, requires_grad=True)
y = x ** 3 + 2 * x                  # le graphe : x → x³, x → 2x, somme
y.backward()                        # dy/dx, calculée par la règle de la chaîne
print(x.grad)                       # tensor(14.)
```

On retrouve $3x^2 + 2 = 14$. Avec un vecteur :

```python
w = torch.tensor([1.0, -2.0], requires_grad=True)
x = torch.tensor([3.0, 1.0])        # pas de gradient demandé pour x
L = (w @ x - 2) ** 2
L.backward()
print(L.item(), w.grad)             # 1.0 tensor([-6., -2.])
```

Ici $w \cdot x = 1$, $L = (1 - 2)^2 = 1$ et $\nabla_w L = 2(w \cdot x - 2)\,x = -2\,x = (-6 ;\ -2)$.

Chaque tenseur issu d'une opération garde la trace de la fonction qui l'a produit, dans son attribut `grad_fn` (par exemple `PowBackward0`) : c'est le graphe. Il est **reconstruit à chaque exécution**, ce qui permet d'utiliser des boucles et des conditions Python ordinaires dans un modèle. On parle de graphe **dynamique**.

![Graphe de calcul de L = (w·x − 2)², de gauche à droite : les feuilles w et x, puis le produit scalaire, la soustraction de 2, le carré et L. En dessous, de droite à gauche, les gradients locaux multipliés par la règle de la chaîne : dL/dL = 1, puis 2(w·x − 2) = −2, puis −2 fois x, ce qui donne le gradient (−6, −2) déposé dans w.grad.](images/graphe-calcul.svg 'Autograd enregistre le graphe pendant le calcul, puis le parcourt à l’envers avec la règle de la chaîne.')

## Autograd retrouve vos gradients

Reprenons le réseau de la semaine 24, avec exactement les mêmes poids initiaux (graine 1) et les mêmes 20 exemples, sans les biais pour abréger. Les gradients de `W1` et `W2` calculés par autograd et ceux de votre fonction `retropropagation` diffèrent au plus de $6 \times 10^{-17}$ : ce sont les mêmes nombres, aux erreurs d'arrondi du float64 près. Autograd ne fait pas une approximation par différences finies : il applique la règle de la chaîne, comme vous.

```python
import numpy as np
import torch
import torch.nn.functional as F

# W1, W2 : les tableaux NumPy de la semaine 24 ; X_lot, y_lot : 20 exemples
tW1 = torch.tensor(W1, requires_grad=True)
tW2 = torch.tensor(W2, requires_grad=True)
logits = torch.relu(torch.tensor(X_lot) @ tW1) @ tW2
perte = F.cross_entropy(logits, torch.tensor(y_lot))   # softmax + entropie croisée
perte.backward()
print(np.abs(tW1.grad.numpy() - grad_W1_numpy).max())  # de l'ordre de 1e-17
```

## Trois pièges

**1. Les gradients s'accumulent.** `backward()` **ajoute** le gradient à `.grad`, il ne le remplace pas :

```python
x = torch.tensor(2.0, requires_grad=True)
for _ in range(2):
    (x ** 2).backward()
print(x.grad)                       # tensor(8.), et non 4
```

C'est voulu (cela permet d'additionner les gradients de plusieurs lots), mais il faut **remettre les gradients à zéro** avant chaque pas : `x.grad = None`, ou `optimiseur.zero_grad()` (cours 3). Oublier cette remise à zéro est l'erreur PyTorch la plus classique ; le modèle apprend alors avec des gradients qui grossissent à chaque pas.

**2. `backward()` part d'un nombre.** On appelle `backward()` sur une perte **scalaire**, en général une moyenne. Sur un tenseur à plusieurs valeurs, PyTorch demande un argument supplémentaire ; dans 99 % des cas, c'est le signe qu'on a oublié de moyenner la perte.

**3. Ne pas suivre ce qui n'a pas besoin de l'être.** En évaluation, ou pour mettre à jour les poids, on ne veut pas de graphe. Deux outils :

- le bloc `with torch.no_grad():` suspend l'enregistrement : moins de mémoire, plus de vitesse ;
- `t.detach()` renvoie un tenseur détaché du graphe, par exemple pour le convertir en NumPy (`t.detach().numpy()`), ce qui est impossible tant qu'il demande un gradient.

> **À vous (1).** Que vaut `x.grad` après trois appels de `(3 * x).backward()`, sans remise à zéro ?

## Une descente de gradient avec autograd

Avec autograd, l'entraînement de la semaine 24 se réduit à quelques lignes. Notez la mise à jour dans un bloc `no_grad` (on ne veut pas que le pas lui-même entre dans le graphe) et la remise à zéro des gradients :

```python
torch.manual_seed(0)
W1 = (torch.randn(64, 32) * (2 / 64) ** 0.5).requires_grad_()
b1 = torch.zeros(32, requires_grad=True)
W2 = (torch.randn(32, 10) * (1 / 32) ** 0.5).requires_grad_()
b2 = torch.zeros(10, requires_grad=True)
parametres = [W1, b1, W2, b2]

for epoque in range(30):
    ordre = torch.randperm(len(X_t))
    for debut in range(0, len(X_t), 32):
        lot = ordre[debut:debut + 32]
        logits = torch.relu(X_t[lot] @ W1 + b1) @ W2 + b2
        perte = F.cross_entropy(logits, y_t[lot])
        perte.backward()                       # tous les gradients d'un coup
        with torch.no_grad():
            for p in parametres:
                p -= 0.1 * p.grad              # le pas de descente
                p.grad = None                  # remise à zéro
```

Il n'y a plus aucune formule de gradient : seulement la propagation avant. Le cours 3 remplacera la liste de paramètres par un `nn.Module`, et la boucle de mise à jour par un optimiseur.

> **À vous (2).** Pourquoi `F.cross_entropy` prend-elle les **logits** et non les probabilités de la softmax ?

## Ce qu'autograd ne fait pas

- Il ne dérive que les opérations PyTorch. Un passage par NumPy au milieu du calcul coupe le graphe : PyTorch refuse de convertir un tenseur qui demande un gradient, et un tenseur recréé à partir de NumPy est une nouvelle feuille, sans lien avec le calcul précédent.
- Aux points où une fonction n'est pas dérivable (ReLU en 0, la valeur absolue en 0), il choisit une valeur par convention (0 pour ReLU).
- Il ne vous dit pas si la perte est la bonne, ni si le gradient est utile : un modèle peut converger parfaitement vers une mauvaise solution.

## À retenir

- Un tenseur avec `requires_grad=True` fait enregistrer les opérations dans un graphe ; `backward()` le parcourt à l'envers avec la règle de la chaîne et remplit les `.grad`.
- Autograd calcule les gradients exacts, les mêmes que votre rétropropagation à la main.
- Les gradients s'accumulent : remettez-les à zéro avant chaque pas.
- `backward()` part d'une perte scalaire ; `torch.no_grad()` et `detach()` évitent d'enregistrer ce qui n'a pas besoin de gradient.
- Avec autograd, on n'écrit plus que la propagation avant.

## Réponses

**Questions de rappel.**

1. $y' = 3x^2 + 2$, soit $14$ en $x = 2$.
2. $\nabla_w L = 2(w \cdot x - 2)\,x$.
3. Parce que les gradients d'une couche dépendent de ses entrées et de ses sorties (par exemple $\delta_W = H^\top\delta_Z$, et la dérivée de ReLU dépend de $Z$) : les garder évite de les recalculer.

**À vous (1).** Chaque appel ajoute $3$ : `x.grad` vaut $9$.

**À vous (2).** Pour la stabilité numérique (semaine 24, cours 2) : elle calcule directement $\log p_y = z_y - \log\sum_l e^{z_l}$ en soustrayant le maximum, sans passer par une probabilité qui pourrait être arrondie à 0 (et dont le logarithme vaudrait $-\infty$). Lui donner des probabilités serait aussi une erreur de sens : elle appliquerait une seconde softmax.
