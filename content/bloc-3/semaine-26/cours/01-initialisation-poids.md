# L’initialisation des poids

Durée : 90 min

## Pour commencer : trois questions de rappel

1. Pourquoi ne peut-on pas initialiser tous les poids d'un réseau à zéro (semaine 24) ?
2. Quelle variance l'initialisation de He donne-t-elle aux poids d'une couche à $d$ entrées, et pourquoi le facteur 2 (semaine 24) ?
3. Comment PyTorch initialise-t-il par défaut les poids de `nn.Linear` (semaine 25) ?

## Objectifs du cours

- Mesurer, couche par couche, l'échelle des **activations** et des **gradients** d'un réseau profond.
- Comprendre pourquoi une mauvaise initialisation empêche un réseau profond d'apprendre, même quand un réseau peu profond s'en accommode.
- Choisir l'initialisation selon l'activation : **He** pour ReLU, **Xavier** pour tanh et la sigmoïde.
- Appliquer une initialisation en PyTorch et vérifier son effet avant d'entraîner.

## Pourquoi c'est utile en IA

Cette semaine, on passe de « un réseau qui marche » à « un entraînement qu'on sait diagnostiquer et réussir ». Le premier suspect, quand un réseau profond n'apprend pas, est l'initialisation : avec dix couches, une échelle de poids un peu trop petite éteint le signal, une échelle un peu trop grande le fait exploser. Les grands modèles de langage, qui empilent des dizaines de couches, soignent particulièrement ce point.

## Le banc d'essai de la semaine

On garde les chiffres manuscrits de la semaine 24 (1 257 images d'entraînement, 540 de test, pixels entre 0 et 1), mais avec un réseau **profond** : **10 couches cachées** de 64 neurones, puis 10 sorties. Il a $64 \times 64 \times 10 + 64 \times 10 + 64 \times 10 + 10 = 42\,250$ paramètres. On l'entraîne 20 époques par descente de gradient stochastique ($\eta = 0{,}05$, lots de 32), et l'on change **seulement** l'initialisation des poids (biais à zéro).

## Ce que devient le signal

Avant tout entraînement, on propage les 1 257 images et l'on mesure l'écart-type des activations après la 1<sup>re</sup>, la 5<sup>e</sup> et la 10<sup>e</sup> couche ReLU :

| Initialisation des poids     | Couche 1 | Couche 5           | Couche 10           | Exactitude de test après 20 époques |
| ---------------------------- | -------- | ------------------ | ------------------- | ----------------------------------- |
| $\mathcal{N}(0 ;\ 0{,}01^2)$ | 0,02     | $3 \times 10^{-7}$ | $8 \times 10^{-14}$ | 10,2 % (le hasard)                  |
| Défaut de PyTorch            | 0,16     | 0,046              | 0,049               | 10,2 %                              |
| He : $\mathcal{N}(0 ;\ 2/d)$ | 0,36     | 0,58               | 0,23                | **96,9 %**                          |
| $\mathcal{N}(0 ;\ 1)$        | 2        | $3 \times 10^{3}$  | $8 \times 10^{6}$   | 10 % (la perte devient « nan »)     |

![Deux graphiques. À gauche, l'écart-type des activations couche par couche, sur une échelle logarithmique, pour quatre initialisations : avec des poids d'écart-type 0,01, il s'effondre jusqu'à 10 puissance moins 13 ; avec des poids d'écart-type 1, il explose jusqu'à 10 puissance 7 ; avec He, il reste entre 0,2 et 0,6 ; avec le défaut de PyTorch, il descend vers 0,05. À droite, l'exactitude de test au fil de 20 époques : seule l'initialisation de He apprend, jusqu'à 97 % ; les trois autres restent à 10 %.](images/initialisation-profondeur.svg 'Dix couches ReLU : seule l’initialisation de He garde le signal à la bonne échelle, et seule elle permet d’apprendre.')

Trois constats :

- avec des poids trop petits, le signal est divisé à chaque couche ; après dix couches, il n'en reste rien, et la sortie ne dépend plus de l'entrée ;
- avec des poids trop grands, il est multiplié à chaque couche, jusqu'au débordement ;
- **l'initialisation par défaut de PyTorch**, qui convenait au petit réseau de la semaine 25, **échoue ici** : sa variance, $1/(3d)$, est six fois plus petite que celle de He. Le signal s'affaiblit, et le réseau reste au hasard pendant les 20 époques (et même pendant 60).

## Ce que deviennent les gradients

Le même phénomène touche la rétropropagation, qui multiplie les gradients couche après couche (semaine 24). Normes des gradients des poids, à l'initialisation, sur 256 images :

| Initialisation    | 1<sup>re</sup> couche | 6<sup>e</sup> couche | Couche de sortie |
| ----------------- | --------------------- | -------------------- | ---------------- |
| Défaut de PyTorch | $6 \times 10^{-5}$    | $3 \times 10^{-4}$   | 0,03             |
| He                | 0,53                  | 0,92                 | 0,38             |

Avec l'initialisation par défaut, la première couche reçoit un gradient près de 500 fois plus petit que la couche de sortie : elle n'apprend presque pas. Avec He, toutes les couches reçoivent des gradients du même ordre. C'est l'**évanouissement du gradient** de la semaine 24, causé cette fois non par l'activation mais par l'échelle des poids.

## La règle : conserver la variance

L'idée, due à Glorot et Bengio (2010) puis à He et ses coauteurs (2015) : choisir l'échelle des poids pour que la variance des activations, et celle des gradients, **restent constantes** d'une couche à l'autre. Pour une couche à $d$ entrées (_fan-in_) et $d'$ sorties (_fan-out_) :

| Activation        | Initialisation                       | Variance des poids                               | En PyTorch                                        |
| ----------------- | ------------------------------------ | ------------------------------------------------ | ------------------------------------------------- |
| ReLU et variantes | He (Kaiming)                         | $2/d$                                            | `nn.init.kaiming_normal_(w, nonlinearity="relu")` |
| tanh, sigmoïde    | Xavier (Glorot)                      | $2/(d + d')$, un compromis entre $1/d$ et $1/d'$ | `nn.init.xavier_normal_(w)`                       |
| couche de sortie  | souvent Xavier ou une petite échelle | —                                                | —                                                 |

Les biais commencent en général à zéro. On vérifie l'effet avec tanh : le même réseau de 10 couches, avec l'initialisation de Xavier, atteint 92,0 % après 20 époques ; avec l'initialisation par défaut de PyTorch, il reste à 10,7 %.

> **À vous (1).** Une couche a 256 entrées et 128 sorties. Donnez l'écart-type des poids avec l'initialisation de He, puis avec celle de Xavier.

## D'autres remèdes

L'initialisation n'est pas le seul moyen de garder le signal à la bonne échelle. On verra au cours 3 la **normalisation par lots**, qui recentre et remet à l'échelle les activations à chaque couche, et rend le réseau beaucoup moins sensible à l'initialisation. Les **connexions résiduelles** des ResNet (semaine 27) ajoutent l'entrée d'un bloc à sa sortie, ce qui laisse passer le signal et le gradient même à travers des centaines de couches. Les grands réseaux combinent les trois.

## En Python

```python
import torch
from torch import nn

def reseau_profond(profondeur=10, largeur=64):
    couches, d = [], 64
    for _ in range(profondeur):
        couches += [nn.Linear(d, largeur), nn.ReLU()]
        d = largeur
    couches.append(nn.Linear(d, 10))
    return nn.Sequential(*couches)

def initialiser_he(modele):
    for couche in modele.modules():
        if isinstance(couche, nn.Linear):
            nn.init.kaiming_normal_(couche.weight, nonlinearity="relu")
            nn.init.zeros_(couche.bias)

def ecarts_types(modele, X):
    """Écart-type de la sortie de chaque activation, sans calculer de gradient."""
    resultats, h = [], X
    with torch.no_grad():
        for couche in modele:
            h = couche(h)
            if isinstance(couche, nn.ReLU):
                resultats.append(round(h.std().item(), 3))
    return resultats

torch.manual_seed(0)
modele = reseau_profond()
print(ecarts_types(modele, X_t))      # défaut de PyTorch : 0.16, …, 0.049
torch.manual_seed(0)
modele = reseau_profond()
initialiser_he(modele)
print(ecarts_types(modele, X_t))      # He : 0.36, …, 0.23
```

Prenez l'habitude de mesurer ces écarts-types sur un lot **avant** d'entraîner un nouveau réseau : c'est une vérification de quelques secondes qui évite des heures d'entraînement inutile.

## À retenir

- Dans un réseau profond, l'échelle des poids est multipliée à chaque couche : trop petite, le signal et les gradients s'éteignent ; trop grande, ils explosent.
- Le but est de conserver la variance des activations et des gradients d'une couche à l'autre.
- He ($2/d$) pour ReLU, Xavier ($2/(d + d')$) pour tanh et la sigmoïde ; biais à zéro.
- L'initialisation par défaut de PyTorch suffit pour un petit réseau, pas pour un réseau de 10 couches ReLU.
- Mesurez l'écart-type des activations, et la norme des gradients, avant d'entraîner.

## Réponses

**Questions de rappel.**

1. Tous les neurones d'une couche calculeraient la même chose et recevraient le même gradient : ils resteraient identiques. Il faut des poids aléatoires pour briser la symétrie.
2. $2/d$ : la variance d'une somme de $d$ termes vaut $d\,\text{Var}(w)\,\text{Var}(x)$, et ReLU annule environ la moitié des valeurs, ce qui divise la variance par deux ; le facteur 2 compense.
3. Uniformément dans $[-1/\sqrt{d} ;\ 1/\sqrt{d}]$, soit une variance de $1/(3d)$.

**À vous (1).** He : $\sqrt{2/256} \approx 0{,}088$. Xavier : $\sqrt{2/(256 + 128)} \approx 0{,}072$.
