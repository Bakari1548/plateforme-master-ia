# La convolution

Durée : 90 min

## Pour commencer : trois questions de rappel

1. Combien de poids compte la première couche d'un perceptron multicouche qui reçoit une image de $28 \times 28$ pixels et a 128 neurones (semaine 24) ?
2. Qu'est-ce qu'un produit scalaire entre deux vecteurs, et quand est-il grand (semaine 5) ?
3. Quelle est la forme d'un lot de 32 images en couleur de $28 \times 28$ pixels dans PyTorch (semaine 25) ?

## Objectifs du cours

- Calculer à la main une **convolution** (au sens de l'apprentissage profond) entre une image et un filtre.
- Prévoir la **taille de sortie** selon la taille du filtre, le **remplissage** (_padding_) et le **pas** (_stride_).
- Comprendre les **canaux** d'entrée et de sortie, et compter les paramètres d'une couche convolutive.
- Expliquer pourquoi la convolution convient aux images : **connexions locales** et **poids partagés**.

## Pourquoi c'est utile en IA

Les réseaux convolutifs ont fait entrer l'apprentissage profond dans la vision par ordinateur : reconnaissance d'images, détection d'objets, imagerie médicale, lecture de documents, analyse d'images satellites (pour suivre les cultures au Sahel, par exemple). Même les modèles plus récents, comme les Transformers pour la vision, gardent souvent une première couche convolutive. Et la même idée s'applique au son et aux séries temporelles, en une dimension.

## Le problème des couches denses

Une image MNIST de $28 \times 28$ pixels, aplatie, donne 784 entrées. Une couche dense de 128 neurones a déjà $784 \times 128 + 128 = 100\,480$ paramètres. Pour une photo couleur de $224 \times 224$ pixels, ce serait plus de 19 millions de poids pour 128 neurones seulement. Surtout, une couche dense ignore la **structure** de l'image :

- elle ne sait pas que deux pixels voisins sont liés ;
- un trait appris en haut à gauche doit être réappris en bas à droite : rien n'est partagé entre les positions.

La convolution répond à ces deux défauts.

## La convolution à la main

On fait glisser un petit **filtre** (ou **noyau**), par exemple de $3 \times 3$, sur l'image. À chaque position, on multiplie les valeurs du filtre par les pixels qu'il recouvre, et l'on additionne : c'est le **produit scalaire** entre le filtre et le morceau d'image. Le résultat, une nouvelle image, s'appelle une **carte de caractéristiques** (_feature map_).

Prenons une image de $5 \times 5$ contenant un carré clair, et un filtre qui compare la colonne de droite à celle de gauche :

$$\text{image} = \begin{pmatrix} 0 & 0 & 0 & 0 & 0 \\ 0 & 1 & 1 & 1 & 0 \\ 0 & 1 & 1 & 1 & 0 \\ 0 & 1 & 1 & 1 & 0 \\ 0 & 0 & 0 & 0 & 0 \end{pmatrix}, \qquad \text{filtre} = \begin{pmatrix} -1 & 0 & 1 \\ -1 & 0 & 1 \\ -1 & 0 & 1 \end{pmatrix}.$$

En haut à gauche, le filtre recouvre les lignes 1 à 3 et les colonnes 1 à 3 : la colonne de gauche vaut $(0, 0, 0)$, celle de droite $(0, 1, 1)$, d'où $-0 + 0 + 1 + 1 = 2$. En faisant glisser le filtre sur les 9 positions possibles :

$$\text{sortie} = \begin{pmatrix} 2 & 0 & -2 \\ 3 & 0 & -3 \\ 2 & 0 & -2 \end{pmatrix}.$$

La sortie est positive sur le bord gauche du carré (où l'image passe du sombre au clair), négative sur le bord droit, nulle au milieu (où l'image est uniforme). Ce filtre est un **détecteur de bords verticaux**. Dans un réseau convolutif, on ne choisit pas les filtres : ils sont **appris** par rétropropagation, comme les poids d'une couche dense.

Remarque de vocabulaire : en mathématiques, la convolution retourne le filtre avant de le faire glisser ; l'opération ci-dessus, sans retournement, s'appelle une **corrélation croisée**. Comme le filtre est appris, la différence n'a aucune importance, et l'apprentissage profond appelle « convolution » ce calcul.

> **À vous (1).** Calculez la sortie du filtre transposé (détecteur de bords horizontaux) sur la même image. Que détecte-t-il ?

![À gauche, une image de chiffre 7 de la base MNIST, en 28 sur 28 pixels, le trait en clair sur fond noir. Au milieu, la carte de caractéristiques obtenue avec un filtre de bords verticaux : les bords gauches des traits apparaissent en rouge, les bords droits en bleu. À droite, la carte obtenue avec un filtre de bords horizontaux, qui fait ressortir la barre du haut du 7.](images/convolution-filtres.svg 'Deux filtres de 3 × 3 pixels appliqués à un chiffre manuscrit : chacun fait ressortir un type de bord.')

## Taille de sortie : remplissage et pas

Pour une image de côté $n$, un filtre de côté $k$, un **remplissage** de $p$ pixels (des zéros ajoutés sur chaque bord) et un **pas** $s$ (de combien de pixels on décale le filtre) :

$$\text{côté de sortie} = \left\lfloor \frac{n + 2p - k}{s} \right\rfloor + 1.$$

| Entrée  | Filtre | Remplissage | Pas | Sortie  |
| ------- | ------ | ----------- | --- | ------- |
| 5 × 5   | 3 × 3  | 0           | 1   | 3 × 3   |
| 28 × 28 | 3 × 3  | 1           | 1   | 28 × 28 |
| 28 × 28 | 5 × 5  | 0           | 1   | 24 × 24 |
| 28 × 28 | 3 × 3  | 1           | 2   | 14 × 14 |

Un remplissage de $p = (k - 1)/2$ (1 pour un filtre $3 \times 3$) garde la taille de l'image : on parle de convolution « même taille » (`padding="same"` dans PyTorch). Un pas de 2 divise la taille par deux.

## Les canaux

Une image en couleur a **3 canaux** (rouge, vert, bleu). Un filtre a alors autant de canaux que son entrée : un filtre de $3 \times 3$ sur une image en couleur est un bloc de $3 \times 3 \times 3 = 27$ poids, dont le produit scalaire avec le morceau d'image donne **un** nombre par position.

Une couche convolutive applique **plusieurs filtres** : chacun produit une carte de caractéristiques, et les cartes s'empilent en **canaux de sortie**. Une couche `nn.Conv2d(3, 16, 3)` applique 16 filtres de $3 \times 3 \times 3$ :

- poids : $16 \times 3 \times 3 \times 3 = 432$, plus 16 biais, soit **448 paramètres** ;
- entrée $(32, 3, 28, 28)$, sortie $(32, 16, 26, 26)$ sans remplissage.

Le nombre de paramètres **ne dépend pas de la taille de l'image** : la même couche s'applique à une image de $28 \times 28$ ou de $1\,000 \times 1\,000$.

> **À vous (2).** Combien de paramètres a `nn.Conv2d(16, 32, 3)` ? Quelle forme de sortie pour une entrée $(64, 16, 14, 14)$ avec `padding=1` ?

## Pourquoi cela marche sur les images

- **Connexions locales** : chaque sortie ne dépend que d'une petite zone de l'image. C'est raisonnable : un bord, un coin, une texture sont des motifs locaux.
- **Poids partagés** : le même filtre est appliqué à toutes les positions. Un détecteur de bord appris à un endroit sert partout, et le nombre de paramètres chute.
- **Équivariance par translation** : si l'on décale l'image, la carte de caractéristiques est décalée de la même façon. Le réseau n'a pas à réapprendre un motif pour chaque position.

En empilant les couches, chaque neurone « voit » une zone de plus en plus grande de l'image d'origine (son **champ récepteur**) : deux convolutions $3 \times 3$ successives voient une zone de $5 \times 5$, trois en voient une de $7 \times 7$. Les premières couches détectent des bords, les suivantes des formes, les dernières des objets entiers.

## En Python

```python
import torch
from torch import nn
import torch.nn.functional as F

image = torch.tensor([[0, 0, 0, 0, 0],
                      [0, 1, 1, 1, 0],
                      [0, 1, 1, 1, 0],
                      [0, 1, 1, 1, 0],
                      [0, 0, 0, 0, 0]], dtype=torch.float32).reshape(1, 1, 5, 5)
filtre = torch.tensor([[-1, 0, 1],
                       [-1, 0, 1],
                       [-1, 0, 1]], dtype=torch.float32).reshape(1, 1, 3, 3)
print(F.conv2d(image, filtre))                 # (1, 1, 3, 3) : [[2, 0, -2], [3, 0, -3], [2, 0, -2]]

couche = nn.Conv2d(in_channels=3, out_channels=16, kernel_size=3, padding=1)
x = torch.randn(32, 3, 28, 28)                 # un lot d'images en couleur
print(couche(x).shape)                         # torch.Size([32, 16, 28, 28])
print(sum(p.numel() for p in couche.parameters()))   # 448
```

Les tenseurs d'images suivent la convention de PyTorch : (lot, canaux, hauteur, largeur). Les poids d'une couche convolutive ont la forme (canaux de sortie, canaux d'entrée, hauteur du filtre, largeur du filtre).

## À retenir

- Une convolution fait glisser un petit filtre sur l'image et calcule, à chaque position, un produit scalaire ; le résultat est une carte de caractéristiques.
- Les filtres sont appris ; un filtre peut détecter un bord, une texture, un motif.
- Côté de sortie : $\lfloor (n + 2p - k)/s \rfloor + 1$ ; un remplissage de 1 garde la taille pour un filtre $3 \times 3$, un pas de 2 la divise par deux.
- Une couche `Conv2d(c_entree, c_sortie, k)` a $c_{\text{sortie}} \times c_{\text{entree}} \times k^2 + c_{\text{sortie}}$ paramètres, quelle que soit la taille de l'image.
- Connexions locales, poids partagés et équivariance par translation font de la convolution l'outil naturel des images.

## Réponses

**Questions de rappel.**

1. $784 \times 128 = 100\,352$ poids, plus 128 biais : $100\,480$ paramètres.
2. $u \cdot v = \sum_i u_iv_i$ ; il est grand quand les deux vecteurs pointent dans la même direction, c'est-à-dire quand ils se « ressemblent ».
3. $(32, 3, 28, 28)$ : lot, canaux, hauteur, largeur.

**À vous (1).** Le filtre transposé, $\begin{pmatrix} -1 & -1 & -1 \\ 0 & 0 & 0 \\ 1 & 1 & 1 \end{pmatrix}$, donne $\begin{pmatrix} 2 & 3 & 2 \\ 0 & 0 & 0 \\ -2 & -3 & -2 \end{pmatrix}$ : positif sur le bord haut du carré, négatif sur le bord bas. Il détecte les bords horizontaux.

**À vous (2).** $32 \times 16 \times 3 \times 3 + 32 = 4\,640$ paramètres. Avec `padding=1`, la taille est conservée : sortie $(64, 32, 14, 14)$.
