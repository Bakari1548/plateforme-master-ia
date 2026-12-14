# L’extraction de caractéristiques

Durée : 90 min

## Pour commencer : trois questions de rappel

1. Comment empêche-t-on PyTorch de mettre à jour certains paramètres d'un modèle (semaine 25) ?
2. Qu'est-ce qu'une représentation, au sens du cours 1 de la semaine 24 (le XOR) ?
3. Pourquoi une régression logistique est-elle une bonne référence (bloc 2) ?

## Objectifs du cours

- Utiliser un réseau pré-entraîné **gelé** comme extracteur de **caractéristiques** (_features_), et entraîner seulement une nouvelle tête.
- Calculer les caractéristiques une seule fois, puis entraîner n'importe quel modèle du bloc 2 dessus.
- Mesurer l'apport de l'extraction en fonction du nombre d'exemples étiquetés.
- Savoir à quel endroit couper le réseau, et pourquoi.

## Pourquoi c'est utile en IA

L'extraction de caractéristiques est la façon la plus simple et la moins coûteuse de profiter d'un grand modèle : pas besoin de GPU pour l'entraînement, peu de risques de surapprentissage, et des résultats souvent excellents avec quelques centaines d'exemples. Les mêmes idées servent pour le texte : on représente des phrases par les vecteurs d'un modèle de langage, puis on entraîne un classifieur simple dessus. C'est aussi la base de la recherche par similarité d'images ou de documents.

## Le principe

On coupe le réseau pré-entraîné en deux :

- le **corps** (les couches convolutives, jusqu'au pooling ou à l'aplatissement) transforme une image en un **vecteur de caractéristiques** ;
- la **tête** (les dernières couches denses) transforme ce vecteur en prédiction pour la tâche source.

On **gèle** le corps (ses poids ne bougent plus) et l'on remplace la tête par une nouvelle, entraînée sur la tâche cible. Le corps devient une fonction fixe : image → vecteur. Dans notre CNN, le vecteur a $32 \times 7 \times 7 = 1\,568$ valeurs ; dans un ResNet-18, 512 (après le pooling global).

```python
import torch
from torch import nn

def corps():
    return nn.Sequential(
        nn.Conv2d(1, 16, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
        nn.Conv2d(16, 32, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
        nn.Flatten())                                     # 1 568 caractéristiques

def tete():
    return nn.Sequential(nn.Linear(32 * 7 * 7, 64), nn.ReLU(), nn.Linear(64, 10))

modele = nn.Sequential(corps(), tete())
modele.load_state_dict(torch.load("cnn_mnist.pt"))         # le modèle source, entraîné sur MNIST
modele[1] = tete()                                         # nouvelle tête, aléatoire
for p in modele[0].parameters():
    p.requires_grad_(False)                                # le corps est gelé
optimiseur = torch.optim.Adam(modele[1].parameters(), lr=1e-3)   # seulement la tête
```

Deux détails :

- l'optimiseur ne reçoit que les paramètres de la tête ; geler avec `requires_grad_(False)` évite aussi de calculer des gradients inutiles pour le corps ;
- si le corps contient de la **normalisation par lots**, mettez-le en mode `eval()` pendant l'entraînement de la tête, pour qu'il garde les moyennes mobiles apprises sur la source au lieu de les recalculer sur vos petits lots.

## Calculer les caractéristiques une fois

Puisque le corps ne change plus, il est inutile de le refaire tourner à chaque époque : on calcule les caractéristiques **une seule fois** pour toutes les images, puis on travaille sur ces vecteurs. On peut alors utiliser n'importe quel modèle du bloc 2, comme une régression logistique :

```python
from sklearn.linear_model import LogisticRegression

modele[0].eval()
with torch.no_grad():
    A_entr = modele[0](X_cible_entr).numpy()              # (n, 1568)
    A_test = modele[0](X_cible_test).numpy()
clf = LogisticRegression(max_iter=3000).fit(A_entr, y_cible_entr)
print(clf.score(A_test, y_cible_test))
```

C'est rapide (une seule propagation avant par image, puis un modèle linéaire), facile à régler par validation croisée (semaine 15), et souvent très efficace.

## Les résultats

Sur l'expérience du cours 1 (source : MNIST ; cible : les chiffres de scikit-learn, quelques images par chiffre ; 540 images de test ; moyennes sur 5 tirages des images d'entraînement) :

| Images par chiffre | De zéro (300 pas)  | Corps gelé, nouvelle tête (300 pas) | Corps gelé, régression logistique |
| ------------------ | ------------------ | ----------------------------------- | --------------------------------- |
| 2                  | 69,3 %             | 75,2 %                              | **77,7 %**                        |
| 5                  | 80,0 %             | 87,0 %                              | **87,6 %**                        |
| 10                 | 85,9 %             | 90,0 %                              | **91,1 %**                        |
| 25                 | 92,7 %             | 96,3 %                              | **97,0 %**                        |
| 100                | 97,5 % (1 000 pas) | 98,5 % (1 000 pas)                  | **98,9 %**                        |

Trois constats :

- l'extraction bat nettement l'entraînement de zéro quand les exemples sont rares (de 4 à 7 points jusqu'à 10 images par chiffre) ;
- la **régression logistique** sur les caractéristiques gelées fait aussi bien ou mieux qu'une tête neuronale : avec peu d'exemples, un modèle simple sur de bonnes caractéristiques est une excellente référence ;
- avec 100 images par chiffre, le réseau entraîné de zéro se rapproche de l'extraction, à condition de l'entraîner plus longtemps : avec 1 000 pas, l'écart n'est plus que d'un point (97,5 % contre 98,5 %), contre plus de 4 points avec 10 images par chiffre ; l'avantage du transfert diminue quand les données augmentent.

![Exactitude de test en fonction du nombre d'images étiquetées par chiffre, de 2 à 100, sur une échelle logarithmique, pour trois méthodes : réseau entraîné de zéro, corps pré-entraîné gelé avec une nouvelle tête, corps gelé avec une régression logistique. Les deux méthodes à corps gelé sont au-dessus du réseau de zéro, surtout à gauche ; les courbes se rapprochent à droite.](images/extraction-courbe.svg 'L’extraction de caractéristiques gagne surtout quand les exemples étiquetés sont rares.')

> **À vous (1).** Pourquoi la régression logistique peut-elle faire mieux qu'une tête neuronale de deux couches, avec 10 images par chiffre ?

## Où couper ?

Plus on coupe **tôt** dans le réseau, plus les caractéristiques sont **générales** (bords, textures) mais nombreuses et peu informatives seules ; plus on coupe **tard**, plus elles sont **spécifiques** à la tâche source. La règle usuelle : couper juste avant la tête de classification (après le pooling global d'un ResNet). Si la cible est très différente de la source (des radiographies pour un modèle entraîné sur des photos), couper un peu plus tôt, ou passer au fine-tuning (cours 3).

Dans notre petit CNN, couper **après** la couche dense de 64 neurones, apprise pour la tâche source, donne des caractéristiques moins utiles ; on a coupé après les convolutions.

> **À vous (2).** Un ResNet-18 pré-entraîné produit 512 caractéristiques par image. Vous avez 300 images étiquetées en 3 classes. Combien de paramètres a une tête linéaire ? Pourquoi est-ce raisonnable, alors qu'entraîner tout le ResNet (11,7 millions de paramètres) sur 300 images ne le serait pas ?

## À retenir

- Extraire des caractéristiques, c'est geler le corps d'un réseau pré-entraîné et n'entraîner qu'une nouvelle tête.
- Le corps gelé est une fonction fixe : on calcule les caractéristiques une fois, puis on entraîne n'importe quel modèle dessus, même une régression logistique.
- Sur notre expérience, avec 5 images par chiffre, on passe de 80,0 % (de zéro) à 87,6 % (régression logistique sur caractéristiques gelées).
- L'avantage est le plus grand quand les exemples étiquetés sont rares, et diminue quand ils augmentent.
- On coupe en général juste avant la tête de classification ; un corps avec normalisation par lots reste en mode `eval()`.

## Réponses

**Questions de rappel.**

1. Avec `p.requires_grad_(False)` sur ses paramètres, et en ne les donnant pas à l'optimiseur.
2. Une transformation des données apprise par les couches cachées, dans laquelle le problème devient plus simple (pour le XOR, linéairement séparable).
3. Elle est simple, rapide, peu sujette au surapprentissage et facile à interpréter : un modèle plus complexe doit faire mieux qu'elle pour être justifié.

**À vous (1).** Avec 100 exemples d'entraînement, une tête de deux couches ($1\,568 \times 64 + 64 + 64 \times 10 + 10 = 101\,130$ paramètres) surapprend facilement et dépend de l'initialisation et du nombre de pas. La régression logistique ($1\,568 \times 10 + 10 = 15\,690$ paramètres, régularisée par défaut dans scikit-learn) a un problème d'optimisation convexe, sans graine ni nombre de pas à choisir.

**À vous (2).** $512 \times 3 + 3 = 1\,539$ paramètres, à estimer avec 300 exemples, soit 100 par classe : c'est raisonnable, surtout avec une régularisation. Entraîner 11,7 millions de paramètres sur 300 images mènerait à un surapprentissage massif ; les caractéristiques gelées, apprises sur plus d'un million d'images, font l'essentiel du travail.
