# Pooling et architecture d’un CNN

Durée : 90 min

## Pour commencer : trois questions de rappel

1. Quel est le côté de sortie d'une convolution $3 \times 3$ avec un remplissage de 1 et un pas de 2, sur une image de $28 \times 28$ (cours 1) ?
2. Combien de paramètres a `nn.Conv2d(16, 32, 3)` (cours 1) ?
3. Pourquoi compare-t-on toujours un modèle à une référence simple (bloc 2) ?

## Objectifs du cours

- Comprendre le **pooling** (sous-échantillonnage) et son rôle.
- Assembler un **réseau convolutif** complet : blocs convolution, activation, pooling, puis couches denses.
- Suivre les formes et compter les paramètres d'un CNN, couche par couche.
- Comparer honnêtement un CNN à un perceptron multicouche de même taille, en exactitude et en robustesse aux décalages.

## Pourquoi c'est utile en IA

L'architecture « convolutions et pooling, puis couches denses » est celle de LeNet (1998) et d'AlexNet (2012), et ses principes structurent encore les réseaux de vision actuels : réduire peu à peu la taille de l'image en augmentant le nombre de canaux, pour passer de pixels à des caractéristiques de plus en plus abstraites. Savoir lire et construire un tel réseau est la base de tout le travail sur les images, jusqu'au transfer learning de la semaine 28.

## Le pooling

Le **max pooling** découpe chaque carte de caractéristiques en petits blocs, souvent de $2 \times 2$, et garde le **maximum** de chaque bloc :

$$\begin{pmatrix} 1 & 3 & 2 & 0 \\ 4 & 2 & 1 & 1 \\ 0 & 1 & 5 & 2 \\ 2 & 2 & 3 & 4 \end{pmatrix} \xrightarrow{\text{max pooling } 2 \times 2} \begin{pmatrix} 4 & 2 \\ 2 & 5 \end{pmatrix}.$$

Il divise la hauteur et la largeur par deux, garde le nombre de canaux, et n'a **aucun paramètre**. Ses effets :

- il **réduit le calcul** des couches suivantes (quatre fois moins de positions) ;
- il **agrandit le champ récepteur** : après un pooling, une convolution $3 \times 3$ voit une zone deux fois plus large de l'image d'origine ;
- il rend le réseau un peu **tolérant aux petits décalages** : si un motif bouge d'un pixel à l'intérieur d'un bloc, le maximum ne change pas.

Le **pooling moyen** (_average pooling_) garde la moyenne au lieu du maximum. Le **pooling moyen global** (`nn.AdaptiveAvgPool2d(1)`) réduit chaque carte à un seul nombre, sa moyenne : les réseaux modernes l'utilisent à la fin, à la place des grandes couches denses. Enfin, une convolution avec un pas de 2 réduit aussi la taille, en apprenant comment.

> **À vous (1).** Appliquez un pooling moyen $2 \times 2$ à la même matrice $4 \times 4$.

## L'architecture d'un CNN

Un réseau convolutif typique enchaîne des **blocs** « convolution, activation, pooling », puis aplatit les cartes et termine par une ou deux couches denses. Notre CNN pour les chiffres MNIST :

| Couche                                | Forme de sortie (lot de 64) | Paramètres  |
| ------------------------------------- | --------------------------- | ----------- |
| Entrée                                | (64, 1, 28, 28)             | —           |
| `Conv2d(1, 16, 3, padding=1)` + ReLU  | (64, 16, 28, 28)            | 160         |
| `MaxPool2d(2)`                        | (64, 16, 14, 14)            | 0           |
| `Conv2d(16, 32, 3, padding=1)` + ReLU | (64, 32, 14, 14)            | 4 640       |
| `MaxPool2d(2)`                        | (64, 32, 7, 7)              | 0           |
| `Flatten()`                           | (64, 1 568)                 | 0           |
| `Linear(1568, 64)` + ReLU             | (64, 64)                    | 100 416     |
| `Linear(64, 10)`                      | (64, 10)                    | 650         |
| **Total**                             |                             | **105 866** |

Deux constats :

- la taille de l'image diminue ($28 \to 14 \to 7$) pendant que le nombre de canaux augmente ($1 \to 16 \to 32$) : on échange de la résolution contre des caractéristiques plus riches ;
- les convolutions ne comptent que 4 800 paramètres ; **95 %** des paramètres sont dans la première couche dense. C'est pourquoi les architectures modernes la remplacent par un pooling moyen global.

![Schéma du réseau convolutif de gauche à droite : l'image de 28 sur 28 pixels, puis 16 cartes de 28 sur 28 après la première convolution, 16 cartes de 14 sur 14 après le premier pooling, 32 cartes de 14 sur 14, 32 cartes de 7 sur 7, un vecteur de 1 568 valeurs, 64 neurones, puis 10 sorties. Les blocs rétrécissent en hauteur et s'épaississent en canaux.](images/architecture-cnn.svg 'Un CNN réduit la taille de l’image et augmente le nombre de canaux, avant les couches denses.')

## Les données de la semaine

Pour travailler sur de vraies images de $28 \times 28$ pixels, on utilise un échantillon de **5 000 images** de la base MNIST (500 par chiffre), fourni avec la bibliothèque `mlxtend` et disponible sans téléchargement supplémentaire. On garde 30 % pour le test : 3 500 images d'entraînement, 1 500 de test. (La base complète, 70 000 images, se charge avec `torchvision.datasets.MNIST` ; les écarts entre modèles y sont plus petits, car tous y dépassent 98 %.)

## CNN contre perceptron multicouche

On compare, avec le même entraînement (Adam, $\eta = 10^{-3}$, lots de 64, 15 époques, 3 graines) :

| Modèle                                      | Paramètres | Exactitude de test (moyenne de 3 graines) |
| ------------------------------------------- | ---------- | ----------------------------------------- |
| Perceptron multicouche $784 \to 128 \to 10$ | 101 770    | 93,0 %                                    |
| CNN ci-dessus                               | 105 866    | **96,6 %**                                |
| LeNet-5 (cours 3)                           | 61 706     | 96,2 %                                    |

À nombre de paramètres égal, le CNN fait **deux fois moins d'erreurs** que le perceptron multicouche (3,4 % contre 7,0 %). Il a été conçu pour les images ; le perceptron multicouche doit tout apprendre, y compris que des pixels voisins sont liés.

## La robustesse aux décalages

On décale maintenant les images de test de 1 à 4 pixels vers la droite, sans réentraîner (graine 0) :

| Décalage               | 0 pixel | 1 pixel | 2 pixels | 3 pixels | 4 pixels |
| ---------------------- | ------- | ------- | -------- | -------- | -------- |
| Perceptron multicouche | 93,6 %  | 88,8 %  | 69,3 %   | 45,9 %   | 26,7 %   |
| CNN                    | 96,1 %  | 94,9 %  | 84,7 %   | 61,1 %   | 38,2 %   |
| LeNet-5                | 96,7 %  | 94,5 %  | 89,6 %   | 72,3 %   | 52,7 %   |

Les réseaux convolutifs résistent mieux, mais **aucun n'est invariant** : à 3 ou 4 pixels de décalage, tous s'effondrent. La convolution est équivariante (cours 1), mais les couches denses de la fin, elles, dépendent de la position ; et les images d'entraînement, toutes centrées par construction de MNIST, n'ont jamais montré de chiffre décalé. Le remède le plus efficace est de **montrer** des images décalées pendant l'entraînement : c'est l'augmentation de données (cours 4).

> **À vous (2).** Pourquoi LeNet, qui a moins de paramètres, résiste-t-il mieux aux décalages que notre CNN ? Proposez une explication à vérifier.

## En Python

```python
import torch
from torch import nn
from mlxtend.data import mnist_data
from sklearn.model_selection import train_test_split

X, y = mnist_data()                                   # 5 000 images aplaties, pixels de 0 à 255
X_train, X_test, y_train, y_test = train_test_split(
    X / 255.0, y, test_size=0.3, stratify=y, random_state=0)
en_images = lambda a: torch.tensor(a, dtype=torch.float32).reshape(-1, 1, 28, 28)
X_train_t, X_test_t = en_images(X_train), en_images(X_test)

cnn = nn.Sequential(
    nn.Conv2d(1, 16, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),     # (n, 16, 14, 14)
    nn.Conv2d(16, 32, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),    # (n, 32, 7, 7)
    nn.Flatten(),                                                   # (n, 1568)
    nn.Linear(32 * 7 * 7, 64), nn.ReLU(),
    nn.Linear(64, 10),
)
print(sum(p.numel() for p in cnn.parameters()))      # 105866
print(cnn(X_train_t[:5]).shape)                      # torch.Size([5, 10])
```

L'entraînement utilise exactement la boucle de la semaine 25 : seul le modèle change.

## À retenir

- Le max pooling garde le maximum de chaque bloc : il divise la taille par deux, n'a pas de paramètre, agrandit le champ récepteur.
- Un CNN enchaîne des blocs convolution, activation, pooling, qui réduisent la taille de l'image et augmentent le nombre de canaux, puis des couches denses.
- Les convolutions ont peu de paramètres ; la première couche dense en concentre souvent l'essentiel, d'où le pooling moyen global des réseaux modernes.
- À taille égale, notre CNN fait deux fois moins d'erreurs qu'un perceptron multicouche sur MNIST.
- Un CNN tolère les petits décalages mieux qu'un perceptron multicouche, mais n'est pas invariant : il faut aussi des données variées.

## Réponses

**Questions de rappel.**

1. $\lfloor (28 + 2 - 3)/2 \rfloor + 1 = 14$.
2. $32 \times 16 \times 9 + 32 = 4\,640$.
3. Pour savoir si le modèle apporte vraiment quelque chose : un score n'a de sens que comparé à ce qu'obtient une méthode simple.

**À vous (1).** $\begin{pmatrix} 2{,}5 & 1 \\ 1{,}25 & 3{,}5 \end{pmatrix}$ : $(1 + 3 + 4 + 2)/4$, $(2 + 0 + 1 + 1)/4$, $(0 + 1 + 2 + 2)/4$, $(5 + 2 + 3 + 4)/4$.

**À vous (2).** Une piste : LeNet utilise des filtres $5 \times 5$ et sa seconde convolution n'a pas de remplissage, ce qui donne à ses neurones un champ récepteur plus large ; ses cartes finales ($5 \times 5$) résument chacune une plus grande zone de l'image, moins sensible à la position exacte. À vérifier : changer une chose à la fois (taille des filtres, remplissage), sur plusieurs graines, et mesurer la robustesse aux décalages.
