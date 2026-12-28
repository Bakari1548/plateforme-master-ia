# Le fine-tuning

Durée : 120 min

## Pour commencer : trois questions de rappel

1. Dans l'extraction de caractéristiques, quels paramètres sont entraînés (cours 2) ?
2. Que se passe-t-il quand le taux d'apprentissage est trop grand (semaine 26) ?
3. Comment donne-t-on des taux d'apprentissage différents à deux groupes de paramètres dans PyTorch (semaine 25) ?

## Objectifs du cours

- Comprendre le **fine-tuning** : continuer l'entraînement de tout (ou partie d')un réseau pré-entraîné sur la tâche cible.
- Connaître les trois réglages qui comptent : un **petit taux d'apprentissage**, des **taux différents** pour le corps et la tête, et le **dégel progressif**.
- Choisir entre extraction de caractéristiques et fine-tuning selon la quantité de données et la distance entre source et cible.
- Comparer honnêtement les deux, sur plusieurs tirages.

## Pourquoi c'est utile en IA

Le fine-tuning est la manière standard d'adapter un grand modèle : un ResNet ou un ViT à des images médicales, un modèle de langage à un domaine ou à une tâche (classification, résumé, dialogue). Les grands modèles de langage eux-mêmes sont pré-entraînés, puis « affinés » plusieurs fois. Bien le régler permet d'obtenir le meilleur d'un modèle sans détruire ce qu'il a appris ; mal le régler peut donner un modèle moins bon que la simple extraction.

## Le principe

Dans l'extraction (cours 2), le corps est gelé. Dans le **fine-tuning**, on le laisse aussi apprendre, pour qu'il s'adapte aux particularités de la cible (ici, des chiffres plus flous et plus épais que ceux de MNIST). Le risque est l'**oubli** : avec un grand taux d'apprentissage et peu d'exemples, les premières mises à jour, guidées par une tête encore aléatoire, peuvent abîmer les bons filtres du corps.

Trois réglages limitent ce risque :

1. **Un petit taux d'apprentissage pour le corps**, souvent 10 fois plus petit que celui de la tête (on parle de taux **discriminants**) ;
2. **Le dégel progressif** : d'abord entraîner la tête seule (le corps gelé), puis dégeler le corps et continuer avec un petit taux ;
3. **L'arrêt précoce** sur une validation, car le modèle a beaucoup plus de paramètres libres qu'en extraction.

```python
import torch

modele = torch.nn.Sequential(corps(), tete())            # corps() et tete() : cours 2
modele.load_state_dict(torch.load("cnn_mnist.pt"))
modele[1] = tete()                                       # nouvelle tête

optimiseur = torch.optim.Adam([
    {"params": modele[0].parameters(), "lr": 1e-4},      # le corps : petit taux
    {"params": modele[1].parameters(), "lr": 1e-3},      # la tête : taux habituel
])
```

## Les résultats

Sur l'expérience des cours 1 et 2 (source : MNIST ; cible : chiffres de scikit-learn ; 540 images de test ; moyennes et écarts-types sur 5 tirages) :

| Méthode                                        | 10 images par chiffre (300 pas) | 100 images par chiffre (1 000 pas) |
| ---------------------------------------------- | ------------------------------- | ---------------------------------- |
| De zéro                                        | 85,9 % ± 0,9                    | 97,5 % ± 0,4                       |
| Extraction (corps gelé)                        | **90,0 % ± 1,5**                | 98,5 % ± 0,4                       |
| Fine-tuning, tout à $10^{-3}$                  | 89,1 % ± 1,7                    | 97,6 % ± 1,7                       |
| Fine-tuning, corps $10^{-4}$, tête $10^{-3}$   | 89,7 % ± 1,5                    | **98,6 % ± 0,4**                   |
| Dégel progressif (tête, puis tout à $10^{-4}$) | 89,3 % ± 1,6                    | 98,5 % ± 0,3                       |

Avec toutes les images d'entraînement (1 257, 1 500 pas, 3 tirages) : de zéro, 98,4 % ± 0,4 ; extraction, 99,0 % ± 0,1 ; fine-tuning à taux discriminants, 99,1 % ± 0,3.

Ce tableau se lit avec prudence :

- **avec 10 images par chiffre, l'extraction est au moins aussi bonne que le fine-tuning** : il y a trop peu d'exemples pour ajuster utilement le corps, et le risque de l'abîmer l'emporte ;
- **avec plus d'images, le fine-tuning à taux discriminants rattrape l'extraction**, et la dépasse de très peu (0,1 point, bien moins qu'un écart-type) ; sur ce problème, source et cible se ressemblent trop pour que l'adaptation du corps rapporte beaucoup ;
- **un seul taux de $10^{-3}$ pour tout le réseau est le plus instable** : avec 100 images par chiffre, son écart-type monte à 1,7 point, et il fait à peine mieux qu'un réseau entraîné de zéro. Le petit taux pour le corps compte.

![Deux graphiques, pour 10 et pour 100 images par chiffre, montrant par un point l'exactitude de test moyenne et par une barre son écart-type pour cinq méthodes : de zéro, extraction, fine-tuning à un seul taux, fine-tuning à taux discriminants, dégel progressif. Avec 10 images, l'extraction est en tête ; avec 100, les trois méthodes avec un petit taux pour le corps sont à égalité vers 98,5 %, devant le fine-tuning à un seul taux et le réseau de zéro.](images/fine-tuning-comparaison.svg 'Avec peu d’images, l’extraction suffit ; avec plus, le fine-tuning à petit taux la rattrape.')

## Extraction ou fine-tuning ?

Une règle pratique, à vérifier sur la validation :

| Données cibles | Cible proche de la source                                | Cible éloignée de la source                                                    |
| -------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Peu            | **extraction**                                           | extraction depuis des couches plus précoces ; ou chercher une meilleure source |
| Beaucoup       | fine-tuning à petit taux (ou extraction, si elle suffit) | **fine-tuning** de tout le réseau                                              |

Plus la cible s'éloigne de la source (radiographies, images satellites, spectrogrammes pour un modèle entraîné sur des photos), plus le fine-tuning gagne sur l'extraction, à condition d'avoir assez de données. Et dans tous les cas, l'extraction est une excellente **référence** : un fine-tuning qui ne la bat pas en validation ne vaut pas sa complexité.

> **À vous (1).** Vous avez 2 000 images de feuilles de manioc en 5 classes et un ResNet-50 pré-entraîné sur ImageNet. Quelle démarche proposez-vous, étape par étape ?

## Quelques précautions pratiques

- **Normalisation par lots** : avec de petits lots, les statistiques du lot sont bruitées ; il est courant de garder ces couches en mode `eval()` (moyennes mobiles de la source) pendant le fine-tuning.
- **Augmentation de données** (semaine 27) : elle compte encore plus qu'en extraction, puisque le corps peut maintenant surapprendre.
- **Mêmes graines, mêmes tirages** : comparez les méthodes sur les mêmes images d'entraînement et plusieurs graines (semaine 26) ; ici, les écarts entre méthodes à petit taux sont plus petits que les écarts entre graines.
- **Pour les grands modèles** : on ne réentraîne souvent qu'une petite partie des poids, ou de petites matrices ajoutées (méthodes comme LoRA), pour économiser mémoire et calcul ; vous les verrez avec les modèles de langage.

> **À vous (2).** Pourquoi entraîner d'abord la tête seule avant de dégeler le corps (dégel progressif) ?

## À retenir

- Le fine-tuning continue l'entraînement du corps pré-entraîné sur la cible ; le risque est d'abîmer ce qu'il a appris.
- Un petit taux pour le corps (10 fois plus petit que pour la tête) et le dégel progressif limitent ce risque ; un seul grand taux est le plus instable.
- Sur notre expérience, avec 10 images par chiffre, l'extraction (90,0 %) fait au moins aussi bien que le fine-tuning ; avec 100, le fine-tuning à taux discriminants la rattrape (98,6 % contre 98,5 %).
- Peu de données ou cible proche : extraction ; beaucoup de données et cible éloignée : fine-tuning.
- L'extraction reste la référence à battre ; comparez sur plusieurs tirages et graines.

## Réponses

**Questions de rappel.**

1. Seulement la nouvelle tête ; le corps est gelé.
2. Les pas sont trop grands : la perte oscille ou diverge, et les poids peuvent s'éloigner d'une bonne solution.
3. En donnant à l'optimiseur une liste de dictionnaires, chacun avec ses `params` et son `lr`.

**À vous (1).** Par exemple : (1) découper entraînement, validation et test, en vérifiant qu'une même plante ou un même champ ne se retrouve pas des deux côtés ; (2) appliquer le prétraitement d'ImageNet et une augmentation adaptée (symétries, recadrages, luminosité) ; (3) référence : extraction des caractéristiques du ResNet-50 et régression logistique ; (4) fine-tuning avec un taux de l'ordre de $10^{-4}$ pour le corps et $10^{-3}$ pour la tête, éventuellement après quelques époques de tête seule, avec arrêt précoce sur la validation ; (5) comparer sur plusieurs graines, puis mesurer le test une seule fois et analyser les erreurs par classe.

**À vous (2).** Au début, la nouvelle tête est aléatoire : ses gradients, rétropropagés dans le corps, sont désordonnés et peuvent abîmer de bons filtres. En entraînant d'abord la tête seule, on obtient une tête raisonnable ; quand on dégèle ensuite le corps, les gradients qui lui parviennent sont utiles, et les ajustements restent petits.
