# Optimiseurs et planification du taux d’apprentissage

Durée : 90 min

## Pour commencer : trois questions de rappel

1. Que se passe-t-il quand le taux d'apprentissage est trop grand ? Trop petit (semaine 13) ?
2. Que fait Adam de plus que la descente de gradient avec momentum (semaine 13) ?
3. Sur les chiffres, quel réglage de la semaine 25 apprenait le plus vite : SGD à 0,1, Adam à 0,001 ou Adam à 0,01 ?

## Objectifs du cours

- Trouver un bon **taux d'apprentissage** de départ avec un **test de plage** (_learning rate range test_).
- Connaître les **planifications** du taux d'apprentissage : paliers, cosinus, échauffement, et savoir les écrire en PyTorch.
- Choisir un optimiseur (SGD avec momentum, Adam, AdamW) en connaissant ses réglages par défaut.
- Mesurer honnêtement si un réglage aide vraiment, sur plusieurs graines.

## Pourquoi c'est utile en IA

Le taux d'apprentissage est l'hyperparamètre le plus important d'un réseau de neurones : un facteur 10 de trop et l'entraînement diverge, un facteur 10 de moins et il n'avance pas. Les grands modèles s'entraînent presque tous avec un échauffement suivi d'une décroissance en cosinus, et AdamW est l'optimiseur par défaut des Transformers. Savoir régler ces éléments, et savoir quand ils ne changent rien, fait gagner beaucoup de temps de calcul.

## Trouver le bon taux : le test de plage

Plutôt que d'essayer des taux au hasard, on fait un seul passage court en **augmentant le taux à chaque pas**, de façon exponentielle, de $10^{-4}$ à $10$, en notant la perte de chaque lot. Sur notre réseau de 6 couches cachées (initialisation de He, SGD avec momentum 0,9), 200 pas suffisent :

- tant que le taux est petit, la perte bouge à peine ;
- elle baisse ensuite de plus en plus vite ; la perte lissée atteint son minimum vers $\eta \approx 0{,}04$ ;
- au-delà de $\eta \approx 0{,}25$, elle explose.

![Perte d'entraînement de chaque lot pendant le test de plage, en fonction du taux d'apprentissage, sur une échelle logarithmique de 10 puissance moins 4 à 10. La perte reste vers 2,3 jusqu'à un taux de 10 puissance moins 3, baisse jusqu'à un minimum vers 0,04, puis remonte brutalement et explose au-delà de 0,25. Une bande verte marque la zone de taux recommandés, autour de 0,02.](images/test-plage-taux.svg 'Le test de plage : on choisit un taux un peu avant le minimum de la perte, loin de la zone où elle explose.')

La règle pratique : prendre un taux **un peu inférieur** à celui du minimum, environ dix fois plus petit que celui où la perte explose. Ici, $\eta = 0{,}02$. Vérification : avec ce taux constant, le réseau atteint 97,6 % ; avec $\eta = 0{,}3$, la perte devient « nan » ; avec $\eta = 0{,}001$, il n'atteint que 96,1 % en 40 époques, sa perte d'entraînement restant à 0,034.

Ce test coûte moins d'une époque. Il dépend de l'optimiseur, de la taille des lots et du modèle : refaites-le quand vous changez l'un d'eux.

## Planifier le taux d'apprentissage

Au début, un grand taux fait avancer vite ; à la fin, un petit taux permet de s'installer au fond d'un minimum au lieu d'osciller autour. D'où l'idée de **faire varier** le taux au cours de l'entraînement :

| Planification          | Principe                                                   | PyTorch (`torch.optim.lr_scheduler`)                     |
| ---------------------- | ---------------------------------------------------------- | -------------------------------------------------------- |
| Constant               | le même taux du début à la fin                             | —                                                        |
| Paliers                | diviser le taux par 10 toutes les $k$ époques              | `StepLR(opt, step_size=15, gamma=0.1)`                   |
| Cosinus                | décroître en demi-cosinus jusqu'à presque 0                | `CosineAnnealingLR(opt, T_max=...)`                      |
| Échauffement + cosinus | monter linéairement pendant quelques époques, puis cosinus | `LinearLR` puis `CosineAnnealingLR`, avec `SequentialLR` |
| Sur plateau            | diviser le taux quand la perte de validation stagne        | `ReduceLROnPlateau(opt, patience=5)`                     |

L'**échauffement** (_warmup_) commence avec un taux très petit : au tout début, les gradients sont grands et désordonnés, et les moyennes d'Adam ne sont pas encore fiables. Il est indispensable pour les Transformers.

```python
import torch

optimiseur = torch.optim.SGD(modele.parameters(), lr=0.02, momentum=0.9)
pas_total = 40 * len(chargeur)                       # 40 époques
planif = torch.optim.lr_scheduler.CosineAnnealingLR(optimiseur, T_max=pas_total)

for epoque in range(40):
    for x, y in chargeur:
        optimiseur.zero_grad()
        perte_fn(modele(x), y).backward()
        optimiseur.step()
        planif.step()                                # après optimiseur.step(), à chaque pas
```

Deux erreurs fréquentes : appeler `planif.step()` **avant** `optimiseur.step()` (PyTorch affiche un avertissement), et confondre une planification **par époque** (`StepLR` ci-dessous, appelée une fois par époque) et **par pas** (le cosinus ci-dessus, avec `T_max` en nombre de pas).

## Une comparaison honnête

On compare les quatre planifications sur le réseau de 6 couches, 40 époques, $\eta = 0{,}02$, momentum 0,9, et **5 graines** chacune :

| Planification                       | Exactitude de test (moyenne ± écart-type) | Perte de test (moyenne) |
| ----------------------------------- | ----------------------------------------- | ----------------------- |
| Constant                            | 97,6 % ± 0,2                              | 0,111                   |
| Paliers (÷10 toutes les 15 époques) | 97,5 % ± 0,5                              | 0,103                   |
| Cosinus                             | 97,6 % ± 0,6                              | 0,105                   |
| Échauffement (2 époques) + cosinus  | 97,7 % ± 0,6                              | 0,081                   |

Sur ce petit problème, **aucune planification ne change l'exactitude de façon mesurable** : les écarts entre moyennes (au plus 0,2 point) sont plus petits que la variation d'une graine à l'autre. Seule la perte de test, qui mesure aussi la confiance des prédictions, est un peu meilleure avec l'échauffement. Les planifications comptent vraiment sur des entraînements longs, de grands modèles et de grands taux ; sur nos chiffres, le réseau atteint presque 100 % sur l'entraînement quelle que soit la planification.

C'est une leçon de méthode autant que d'optimisation : sans plusieurs graines, on aurait pu conclure que l'échauffement « gagne » avec la graine 3 (98,5 %), ou que le cosinus « perd » avec la graine 2 (96,7 %).

![Exactitude de test au fil des 40 époques pour les quatre planifications, graine 0, et en dessous le taux d'apprentissage correspondant : constant à 0,02 ; en paliers, divisé par 10 aux époques 15 et 30 ; en cosinus, décroissant de 0,02 à 0 ; avec échauffement, montant de presque 0 à 0,02 en deux époques puis décroissant en cosinus. Les quatre courbes d'exactitude finissent entre 97 % et 98 %.](images/planifications.svg 'Quatre planifications du taux : des trajectoires différentes, une arrivée au même niveau sur ce problème.')

> **À vous (1).** Avec 1 257 exemples, des lots de 32 et 40 époques, combien de pas fait l'optimiseur ? Quelle valeur donner à `T_max` pour un cosinus appelé à chaque pas ?

## Quel optimiseur ?

| Optimiseur        | Réglages courants                                        | Quand l'utiliser                                                                        |
| ----------------- | -------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| SGD avec momentum | $\eta$ entre 0,01 et 0,1, momentum 0,9                   | réseaux convolutifs bien réglés ; demande un test de plage                              |
| Adam              | $\eta = 10^{-3}$, $\beta_1 = 0{,}9$, $\beta_2 = 0{,}999$ | point de départ robuste, peu sensible au réglage                                        |
| AdamW             | comme Adam, avec `weight_decay` de 0,01 à 0,1            | le défaut des Transformers ; la pénalité des poids est appliquée correctement (cours 3) |

Sur notre réseau de 6 couches, Adam atteint en moyenne 97,5 % (± 0,5) sur 5 graines avec $\eta = 10^{-3}$, au niveau de SGD avec momentum bien réglé ; avec $\eta = 10^{-2}$, il descend à 96,8 % (± 1,2), moins stable. La règle de la semaine 25 tient toujours : **réglez le taux d'apprentissage de chaque optimiseur avant de les comparer**.

> **À vous (2).** Un camarade compare SGD à $\eta = 0{,}001$ et Adam à $\eta = 0{,}001$, et conclut qu'Adam est bien meilleur. Qu'en pensez-vous ?

## À retenir

- Le taux d'apprentissage est l'hyperparamètre le plus important ; le test de plage le trouve en moins d'une époque : un peu avant le minimum de la perte, loin de l'explosion.
- Les planifications (paliers, cosinus, échauffement) font varier le taux ; en PyTorch, `planif.step()` vient après `optimiseur.step()`, par pas ou par époque selon la planification.
- Sur un petit problème, elles changent peu le résultat ; elles comptent pour les longs entraînements et les grands modèles, et l'échauffement est indispensable aux Transformers.
- Adam est un départ robuste ; AdamW est le défaut des Transformers ; SGD avec momentum reste excellent quand il est bien réglé.
- Comparez les réglages sur plusieurs graines : une seule exécution trompe.

## Réponses

**Questions de rappel.**

1. Trop grand, les pas dépassent le minimum : la perte oscille ou diverge. Trop petit, elle baisse très lentement, et l'entraînement peut s'arrêter avant d'avoir convergé.
2. Il adapte le pas de chaque paramètre en divisant par la racine d'une moyenne mobile des carrés des gradients, et corrige le biais de ses moyennes au début de l'entraînement.
3. Adam à 0,01 (94,8 % après 5 époques).

**À vous (1).** $\lceil 1\,257 / 32 \rceil = 40$ lots par époque, soit $40 \times 40 = 1\,600$ pas ; `T_max=1600`.

**À vous (2).** La comparaison est biaisée : $\eta = 0{,}001$ est un bon taux pour Adam, mais un taux beaucoup trop petit pour SGD. Il faut régler le taux de chacun (par un test de plage ou une petite recherche), puis comparer sur plusieurs graines.
