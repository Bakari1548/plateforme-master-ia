# De LeNet à ResNet

Durée : 90 min

## Pour commencer : trois questions de rappel

1. Pourquoi un réseau profond mal initialisé n'apprend-il pas (semaine 26) ?
2. Que fait la normalisation par lots, et quel est son effet principal (semaine 26) ?
3. Que fait un pooling moyen global (cours 2) ?

## Objectifs du cours

- Connaître les grandes étapes de l'histoire des réseaux convolutifs : LeNet, AlexNet, VGG, GoogLeNet, ResNet, et ce que chacune a apporté.
- Comprendre le problème de la **dégradation** : pourquoi un réseau plus profond peut apprendre **moins bien**, même sur l'entraînement.
- Comprendre la **connexion résiduelle** et coder un bloc de ResNet.
- Savoir lire l'architecture d'un réseau de vision moderne.

## Pourquoi c'est utile en IA

Les réseaux convolutifs de 2012 à 2016 ont transformé l'IA : en quatre ans, l'erreur sur la grande base d'images ImageNet a été divisée par quatre. Les idées de cette période sont partout : la connexion résiduelle de ResNet est présente dans chaque Transformer, et les ResNet pré-entraînés restent parmi les modèles les plus utilisés pour le transfer learning (semaine 28). Connaître ces architectures, c'est savoir choisir et lire les modèles qu'on réutilisera.

## LeNet-5 (1998) : les fondations

Yann LeCun et ses coauteurs ont conçu LeNet-5 pour lire les chiffres manuscrits des chèques bancaires. Sa structure, transposée en PyTorch moderne :

```python
from torch import nn

lenet = nn.Sequential(
    nn.Conv2d(1, 6, 5, padding=2), nn.ReLU(), nn.MaxPool2d(2),   # 6 × 14 × 14
    nn.Conv2d(6, 16, 5), nn.ReLU(), nn.MaxPool2d(2),             # 16 × 5 × 5
    nn.Flatten(),
    nn.Linear(16 * 5 * 5, 120), nn.ReLU(),
    nn.Linear(120, 84), nn.ReLU(),
    nn.Linear(84, 10),
)
```

Avec 61 706 paramètres, elle atteint 96,2 % sur notre échantillon MNIST (moyenne de 3 graines, cours 2). La version d'origine utilisait tanh et un pooling moyen ; tout le reste (convolutions, sous-échantillonnage, couches denses finales) est déjà là.

## AlexNet, VGG, GoogLeNet : la course à ImageNet

ImageNet est une base de plus d'un million d'images réparties en 1 000 catégories. Le concours ILSVRC mesurait l'**erreur top-5** : la part d'images dont la bonne catégorie n'est pas parmi les 5 proposées par le modèle.

| Année | Réseau    | Idée principale                                                                   | Couches     | Erreur top-5 (concours) |
| ----- | --------- | --------------------------------------------------------------------------------- | ----------- | ----------------------- |
| 2012  | AlexNet   | un CNN profond entraîné sur GPU, ReLU, dropout, augmentation de données           | 8           | 15,3 %                  |
| 2014  | VGG       | uniquement des convolutions $3 \times 3$, empilées                                | 16 à 19     | 7,3 %                   |
| 2014  | GoogLeNet | modules « Inception » : plusieurs tailles de filtres en parallèle, pooling global | 22          | 6,7 %                   |
| 2015  | ResNet    | connexions résiduelles                                                            | jusqu'à 152 | 3,6 %                   |

En 2012, AlexNet a battu le deuxième du concours de plus de 10 points d'erreur : c'est souvent considéré comme le début de l'ère de l'apprentissage profond. La leçon de VGG : deux convolutions $3 \times 3$ voient la même zone qu'une $5 \times 5$, avec moins de paramètres ($2 \times 9 = 18$ poids par canal contre 25) et une non-linéarité de plus. Celle de GoogLeNet : remplacer les énormes couches denses finales par un pooling moyen global (cours 2).

## Le problème de la dégradation

Pourquoi ne pas simplement empiler 100 couches ? En 2015, He et ses coauteurs ont observé sur ImageNet un phénomène surprenant : au-delà d'une certaine profondeur, un réseau « simple » plus profond obtient une **erreur d'entraînement plus élevée** qu'un réseau moins profond. Ce n'est pas du surapprentissage (l'erreur d'entraînement elle-même augmente) : c'est un problème d'**optimisation**. Pourtant, un réseau profond pourrait en théorie faire au moins aussi bien qu'un réseau peu profond, en se contentant de recopier l'entrée dans ses couches supplémentaires ; mais la descente de gradient ne trouve pas cette solution.

On en observe une version à petite échelle sur 1 000 images MNIST (100 par chiffre), avec des blocs de deux convolutions $3 \times 3$ de 16 canaux, la normalisation par lots, Adam et 15 époques (2 graines) :

| Réseau             | Couches convolutives | Perte d'entraînement finale | Exactitude de test (moyenne) |
| ------------------ | -------------------- | --------------------------- | ---------------------------- |
| 2 blocs, simple    | 5                    | 1,05 et 1,04                | 85,4 %                       |
| 2 blocs, résiduel  | 5                    | 0,94 et 0,82                | 84,7 %                       |
| 15 blocs, simple   | 31                   | 0,81 et 0,99                | **66,6 %**                   |
| 15 blocs, résiduel | 31                   | **0,05 et 0,04**            | **92,5 %**                   |

Avec sept fois plus de paramètres, le réseau simple de 31 couches ne tire presque rien de sa profondeur : sa perte d'entraînement reste du même ordre que celle du réseau de 5 couches (0,8 à 1,0 contre 1,0), et il fait **nettement moins bien** en test (66,6 % contre 85,4 %). Sur cette petite expérience, on ne voit pas sa perte d'entraînement dépasser celle du réseau peu profond, comme dans l'article de ResNet ; on voit qu'il apprend mal. Le même réseau avec des connexions résiduelles apprend vite et bien : perte d'entraînement 20 fois plus petite, et le meilleur résultat du tableau. Avec seulement 5 couches, les deux versions se valent : la connexion résiduelle sert d'abord à rendre la **profondeur** utilisable.

![Perte d'entraînement au fil de 15 époques pour quatre réseaux convolutifs sur 1 000 images : 5 couches simple, 5 couches résiduel, 31 couches simple, 31 couches résiduel. Le réseau résiduel de 31 couches, après un départ instable, descend vers 0,05 ; les trois autres restent entre 0,8 et 1,1.](images/degradation-resnet.svg 'Sans connexions résiduelles, 31 couches n’apprennent pas mieux que 5 ; avec elles, la profondeur paie.')

## La connexion résiduelle

L'idée de ResNet tient en une ligne. Au lieu de demander à un bloc d'apprendre une transformation $H(x)$, on lui fait apprendre une **correction** $F(x)$, que l'on **ajoute** à l'entrée :

$$\text{sortie} = \text{ReLU}\big(F(x) + x\big).$$

Pourquoi cela aide :

- si la meilleure chose à faire pour un bloc est de ne rien changer, il suffit que $F(x) \approx 0$, ce qui est facile à apprendre (des poids proches de zéro) ; apprendre l'identité avec des couches ordinaires est au contraire difficile ;
- dans la rétropropagation, la dérivée de $F(x) + x$ par rapport à $x$ contient le terme $1$ venant de l'addition : le gradient traverse le bloc **par le raccourci**, sans être multiplié par les poids. Il arrive jusqu'aux premières couches même à travers des centaines de couches.

```python
import torch.nn.functional as F
from torch import nn

class BlocResiduel(nn.Module):
    def __init__(self, canaux):
        super().__init__()
        self.conv1 = nn.Conv2d(canaux, canaux, 3, padding=1, bias=False)
        self.norm1 = nn.BatchNorm2d(canaux)
        self.conv2 = nn.Conv2d(canaux, canaux, 3, padding=1, bias=False)
        self.norm2 = nn.BatchNorm2d(canaux)

    def forward(self, x):
        h = F.relu(self.norm1(self.conv1(x)))
        h = self.norm2(self.conv2(h))
        return F.relu(h + x)                       # la connexion résiduelle
```

Quand un bloc change le nombre de canaux ou la taille de l'image (pas de 2), l'entrée $x$ n'a plus la même forme que $F(x)$ : on la fait passer par une convolution $1 \times 1$ (avec le même pas) avant de l'additionner. Les biais des convolutions sont inutiles avant une normalisation par lots (semaine 26), d'où `bias=False`.

> **À vous (1).** Pour un bloc $y = F(x) + x$, que vaut $\partial y / \partial x$ ? Pourquoi le gradient ne peut-il pas s'évanouir complètement à travers un tel bloc ?

## Lire un ResNet

Un ResNet-18 (11,7 millions de paramètres) se lit ainsi : une convolution $7 \times 7$ de pas 2 et un max pooling (l'image de $224 \times 224$ devient $56 \times 56$), puis quatre étages de deux blocs résiduels avec 64, 128, 256 et 512 canaux (chaque nouvel étage divise la taille par deux), puis un pooling moyen global et une seule couche dense de 512 vers 1 000 classes. On retrouve toutes les idées de la semaine : convolutions $3 \times 3$ (VGG), normalisation par lots, réduction progressive de la taille et augmentation des canaux, pooling global (GoogLeNet), connexions résiduelles.

```python
import torchvision

resnet18 = torchvision.models.resnet18()       # architecture seule, poids aléatoires
print(sum(p.numel() for p in resnet18.parameters()))   # 11689512
```

La semaine prochaine, on chargera ses poids **pré-entraînés** sur ImageNet pour les réutiliser sur de nouvelles images : c'est le transfer learning.

> **À vous (2).** Pourquoi un ResNet-18 peut-il recevoir des images de n'importe quelle taille (au moins $32 \times 32$), alors que LeNet exige des images de $28 \times 28$ ?

## À retenir

- LeNet (1998) pose la structure convolutions, pooling, couches denses ; AlexNet (2012) la porte à grande échelle sur GPU ; VGG empile des convolutions $3 \times 3$ ; GoogLeNet introduit les modules Inception et le pooling global.
- Au-delà d'une certaine profondeur, un réseau simple apprend moins bien, même sur l'entraînement : c'est la dégradation, un problème d'optimisation.
- La connexion résiduelle ajoute l'entrée à la sortie d'un bloc : apprendre « ne rien changer » devient facile, et le gradient traverse le raccourci.
- Sur notre exemple, 31 couches simples donnent 66,6 % en test, moins que 5 couches (85,4 %) ; avec des connexions résiduelles, 92,5 %.
- Un ResNet combine convolutions $3 \times 3$, normalisation par lots, réduction progressive, pooling global et blocs résiduels.

## Réponses

**Questions de rappel.**

1. L'échelle des activations et des gradients est multipliée à chaque couche ; avec une mauvaise initialisation, elle s'effondre ou explose, et les premières couches ne reçoivent presque aucun gradient.
2. Elle normalise chaque neurone (ou canal) sur le lot, puis le remet à l'échelle avec deux paramètres appris ; son effet principal est de faciliter l'optimisation des réseaux profonds.
3. Il remplace chaque carte de caractéristiques par sa moyenne : un nombre par canal, quelle que soit la taille de l'image.

**À vous (1).** $\partial y/\partial x = \partial F/\partial x + I$, où $I$ est l'identité. Même si $\partial F/\partial x$ est très petit, le terme $I$ transmet le gradient intact : il ne peut pas s'évanouir en traversant le bloc.

**À vous (2).** Grâce au pooling moyen global : quelle que soit la taille des cartes à la fin (7 × 7 pour 224 × 224, 1 × 1 pour 32 × 32), il les réduit à un nombre par canal, et la couche dense reçoit toujours 512 valeurs. LeNet aplatit ses cartes : la couche dense attend exactement $16 \times 5 \times 5 = 400$ valeurs, ce qui fixe la taille de l'image.
