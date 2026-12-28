# Les modèles pré-entraînés

Durée : 90 min

## Pour commencer : trois questions de rappel

1. Que détectent les premières couches d'un réseau convolutif, et les dernières (semaine 27) ?
2. Combien de paramètres a un ResNet-18, et sur quelle base d'images a-t-il été conçu (semaine 27) ?
3. Pourquoi plus de données améliore-t-il davantage un modèle que les régularisations (semaine 26) ?

## Objectifs du cours

- Comprendre l'idée du **transfer learning** : réutiliser ce qu'un modèle a appris sur une grande tâche pour une nouvelle tâche, avec peu de données.
- Savoir où trouver des **modèles pré-entraînés** (torchvision, Hugging Face, timm), comment les charger et quelles précautions prendre (prétraitement, licence, biais).
- Distinguer les deux façons de les réutiliser : **extraction de caractéristiques** et **fine-tuning**.
- Mesurer ce que le transfert apporte, sur une expérience faite de bout en bout.

## Pourquoi c'est utile en IA

Entraîner un ResNet sur ImageNet demande plus d'un million d'images étiquetées et des jours de calcul sur GPU. Presque personne ne le refait : on part d'un modèle déjà entraîné, et on l'adapte à sa tâche avec quelques centaines ou milliers d'exemples. C'est ainsi que se construisent la plupart des applications de vision (diagnostic sur des photos de feuilles, tri de radiographies, lecture de documents), et c'est exactement le principe des grands modèles de langage : un modèle pré-entraîné une fois, adapté ensuite à de nombreuses tâches.

## L'idée

Les premières couches d'un réseau convolutif apprennent des **bords**, des **textures**, des **taches de couleur** ; les couches intermédiaires, des **formes** et des **motifs** ; les dernières, des concepts propres à la tâche (« chat », « voiture »). Les premières sont utiles pour presque toutes les images ; les dernières, beaucoup moins.

Le transfer learning en tire parti :

1. on prend un réseau **pré-entraîné** sur une grande tâche **source** (ImageNet, par exemple) ;
2. on remplace sa dernière couche, propre aux classes de la source, par une nouvelle couche adaptée à la tâche **cible** ;
3. on entraîne sur la tâche cible, soit seulement la nouvelle tête (**extraction de caractéristiques**, cours 2), soit tout le réseau avec un petit taux d'apprentissage (**fine-tuning**, cours 3).

![Schéma en deux lignes. En haut, la tâche source : un grand jeu d'images entre dans un réseau dont le corps, fait de couches convolutives, est suivi d'une tête qui prédit les classes de la source. En bas, la tâche cible : un petit jeu d'images entre dans le même corps, recopié et gelé ou ajusté légèrement, suivi d'une nouvelle tête qui prédit les classes de la cible.](images/principe-transfert.svg 'Le transfert garde le corps d’un réseau pré-entraîné et remplace sa tête.')

## Où trouver des modèles pré-entraînés

| Source                        | Contenu                                                   | Chargement                                             |
| ----------------------------- | --------------------------------------------------------- | ------------------------------------------------------ |
| `torchvision.models`          | ResNet, EfficientNet, ViT… entraînés sur ImageNet         | `torchvision.models.resnet18(weights="IMAGENET1K_V1")` |
| Hugging Face Hub              | des centaines de milliers de modèles (images, texte, son) | bibliothèque `transformers`, ou `timm` pour la vision  |
| `timm` (PyTorch Image Models) | plus d'un millier de réseaux de vision                    | `timm.create_model("resnet50", pretrained=True)`       |

Les poids sont téléchargés une fois, puis gardés en cache sur la machine. Chaque modèle a une **fiche** (semaine 23) qui décrit les données d'entraînement, les performances et la licence : lisez-la.

```python
import torch
import torchvision

poids = torchvision.models.ResNet18_Weights.IMAGENET1K_V1
modele = torchvision.models.resnet18(weights=poids)      # téléchargement au premier appel
pretraitement = poids.transforms()                      # le prétraitement exact de l'entraînement
modele.fc = torch.nn.Linear(modele.fc.in_features, 5)   # nouvelle tête : 512 → 5 classes
```

## Trois précautions

**Le prétraitement.** Un modèle pré-entraîné attend ses entrées exactement comme pendant son entraînement. Pour les modèles ImageNet de torchvision : images en couleur, redimensionnées puis recadrées à $224 \times 224$, pixels entre 0 et 1, puis normalisés avec les moyennes $(0{,}485 ;\ 0{,}456 ;\ 0{,}406)$ et les écarts-types $(0{,}229 ;\ 0{,}224 ;\ 0{,}225)$ des trois canaux sur ImageNet. Oublier cette normalisation dégrade nettement les résultats ; `poids.transforms()` la fournit.

**La distance entre source et cible.** Le transfert marche d'autant mieux que les images cibles ressemblent aux images sources. Des photos d'objets du quotidien profitent beaucoup d'ImageNet ; des radiographies, des images satellites multispectrales ou des spectrogrammes un peu moins, et l'on gagne alors à chercher un modèle pré-entraîné sur des images du même type, s'il en existe.

**La licence et les biais.** Les poids ont une licence (certains interdisent l'usage commercial), et ImageNet comme d'autres grandes bases contiennent des biais connus (régions du monde, populations peu représentées). Un modèle pré-entraîné en hérite : évaluez-le sur **vos** données, par sous-groupes (semaine 23).

> **À vous (1).** Un camarade donne à un ResNet pré-entraîné sur ImageNet des photos en niveaux de gris de $64 \times 64$, non normalisées. Listez ce qu'il faut corriger.

## L'expérience de la semaine

Dans notre environnement de travail, on ne peut pas télécharger de poids : on construit donc l'expérience entièrement, à petite échelle, pour pouvoir tout mesurer.

- **Tâche source** : les 3 500 images d'entraînement MNIST de la semaine 27. Le CNN du cours 2 de la semaine 27 y est entraîné 15 époques ; il atteint 96,1 % sur le test MNIST. C'est notre « modèle pré-entraîné ».
- **Tâche cible** : les chiffres $8 \times 8$ de scikit-learn (semaines 20 et 24), un **autre** jeu de chiffres, scanné autrement, agrandis en $20 \times 20$ et centrés dans $28 \times 28$ pixels pour avoir la même taille que MNIST. On garde 30 % des 1 797 images pour le test (540 images) et l'on n'utilise, pour l'entraînement, que **quelques images par chiffre**.

Les classes sont les mêmes (0 à 9), mais les images sont différentes : traits plus épais, flous, d'une autre résolution. Le modèle source, appliqué **tel quel** aux chiffres de scikit-learn, n'atteint que **59,6 %** : il ne suffit pas de le réutiliser sans l'adapter.

| Images étiquetées par chiffre | Réseau entraîné de zéro | Réseau pré-entraîné, nouvelle tête |
| ----------------------------- | ----------------------- | ---------------------------------- |
| 2                             | 69,3 %                  | 75,2 %                             |
| 5                             | 80,0 %                  | 87,0 %                             |
| 10                            | 85,9 %                  | 90,0 %                             |
| 25                            | 92,7 %                  | 96,3 %                             |
| 100 (1 000 pas)               | 97,5 %                  | 98,5 %                             |

(Moyennes sur 5 tirages des images d'entraînement ; 300 pas d'optimisation, sauf la dernière ligne, où 1 000 pas laissent au réseau de zéro le temps d'apprendre.)

Avec 5 images par chiffre, le transfert fait gagner 7 points. L'écart diminue quand les images étiquetées sont plus nombreuses : avec 100 images par chiffre, il n'est plus que d'un point. Le modèle pré-entraîné apporte des filtres déjà utiles : il n'a plus qu'à apprendre à les combiner pour la nouvelle tâche.

> **À vous (2).** Pourquoi le gain du transfert est-il le plus grand quand on a peu d'images ?

## À retenir

- Le transfer learning réutilise un modèle pré-entraîné sur une grande tâche source : on garde son corps, on remplace sa tête.
- torchvision, Hugging Face et timm fournissent des milliers de modèles ; lisez leur fiche (données, performances, licence).
- Respectez le prétraitement de la source (taille, canaux, normalisation) : `weights.transforms()` le donne.
- Le transfert marche d'autant mieux que la source ressemble à la cible ; il hérite aussi des biais de la source.
- Sur notre expérience, avec 5 images par chiffre, le transfert passe de 80,0 % à 87,0 % ; avec 100, l'écart n'est plus que d'un point. Appliqué sans adaptation, le modèle source ne fait que 59,6 %.

## Réponses

**Questions de rappel.**

1. Les premières couches détectent des bords et des textures ; les dernières, des formes et des objets propres à la tâche.
2. Environ 11,7 millions de paramètres (11 689 512) ; il a été conçu pour ImageNet, plus d'un million d'images en 1 000 catégories.
3. Plus de données apporte une information nouvelle sur le problème, alors qu'une régularisation ne fait que limiter la complexité du modèle.

**À vous (1).** Convertir les images en trois canaux (en répétant le canal gris), les redimensionner à $224 \times 224$ (ou au moins à une taille raisonnable : un ResNet accepte d'autres tailles grâce au pooling global, mais il a appris ses filtres à cette échelle), passer les pixels entre 0 et 1, puis les normaliser avec les moyennes et écarts-types d'ImageNet. Le plus simple : utiliser `weights.transforms()` après la conversion en couleur.

**À vous (2).** Avec peu d'images, un réseau entraîné de zéro doit tout apprendre, y compris des filtres élémentaires, à partir de presque rien : il surapprend. Le modèle pré-entraîné apporte ces filtres, appris sur des milliers d'images ; il reste peu de paramètres à apprendre. Avec beaucoup d'images, le réseau de zéro finit par apprendre lui aussi de bons filtres, et l'écart se réduit.
