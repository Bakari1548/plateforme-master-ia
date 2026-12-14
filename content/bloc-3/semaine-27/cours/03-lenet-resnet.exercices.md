## Exercice 1 — VGG et les filtres 3 × 3 (guidé)

On compare, pour 64 canaux d'entrée et 64 canaux de sortie, une convolution $5 \times 5$ et deux convolutions $3 \times 3$ successives (biais ignorés).

1. Montrez que deux convolutions $3 \times 3$ (pas de 1) ont un champ récepteur de $5 \times 5$.
2. Comptez les poids dans les deux cas.
3. Quel autre avantage ont les deux convolutions successives ?

### Correction

1. Une sortie de la seconde convolution dépend de $3 \times 3$ sorties de la première ; chacune dépend de $3 \times 3$ pixels, décalés d'un pixel : ensemble, elles couvrent $(3 + 2) \times (3 + 2) = 5 \times 5$ pixels.
2. Une $5 \times 5$ : $64 \times 64 \times 25 = 102\,400$. Deux $3 \times 3$ : $2 \times 64 \times 64 \times 9 = 73\,728$, soit 28 % de moins.
3. Une activation non linéaire de plus entre les deux : le réseau peut représenter des fonctions plus riches pour le même champ récepteur. Trois $3 \times 3$ remplacent de même une $7 \times 7$ ($27$ poids par paire de canaux au lieu de 49).

## Exercice 2 — Un bloc résiduel qui change de taille (à compléter)

Complétez le bloc résiduel qui divise la taille de l'image par deux et double le nombre de canaux.

```python
import torch
import torch.nn.functional as F
from torch import nn

class BlocDescendant(nn.Module):
    def __init__(self, c_entree, c_sortie):
        super().__init__()
        self.conv1 = nn.Conv2d(c_entree, c_sortie, 3, stride=..., padding=1, bias=False)
        self.norm1 = nn.BatchNorm2d(c_sortie)
        self.conv2 = nn.Conv2d(c_sortie, c_sortie, 3, padding=1, bias=False)
        self.norm2 = nn.BatchNorm2d(c_sortie)
        self.raccourci = nn.Sequential(
            nn.Conv2d(c_entree, c_sortie, kernel_size=..., stride=..., bias=False),
            nn.BatchNorm2d(c_sortie),
        )

    def forward(self, x):
        h = F.relu(self.norm1(self.conv1(x)))
        h = self.norm2(self.conv2(h))
        return F.relu(h + ...)

bloc = BlocDescendant(64, 128)
print(bloc(torch.zeros(8, 64, 56, 56)).shape)
```

1. Complétez les quatre trous.
2. Quelle forme de sortie obtenez-vous ?
3. Pourquoi faut-il un raccourci avec une convolution $1 \times 1$ ici, alors que le bloc du cours additionnait directement $x$ ?

### Correction

1. `stride=2` pour `conv1` ; `kernel_size=1`, `stride=2` pour le raccourci ; `return F.relu(h + self.raccourci(x))`.
2. `torch.Size([8, 128, 28, 28])`.
3. $h$ a la forme $(8, 128, 28, 28)$ et $x$ la forme $(8, 64, 56, 56)$ : on ne peut pas les additionner. La convolution $1 \times 1$ de pas 2 met $x$ à la bonne forme (128 canaux, taille divisée par deux), avec très peu de paramètres ($64 \times 128 = 8\,192$).

## Exercice 3 — Reproduire la dégradation (libre)

1. Avec le code du cours (blocs de deux convolutions, normalisation par lots, 16 canaux, 1 000 images MNIST), entraînez des réseaux de 2, 5, 10 et 15 blocs, simples puis résiduels, pendant 15 époques, sur 2 graines.
2. Tracez la perte d'entraînement finale en fonction du nombre de couches convolutives, pour les deux familles.
3. La dégradation apparaît-elle dès 10 blocs ? Que concluez-vous sur le rôle des connexions résiduelles ?

### Correction

1. et 2. Attendu : pour les réseaux simples, la perte d'entraînement finale baisse peu ou pas avec la profondeur (0,8 à 1,0 pour 15 blocs dans le cours, contre environ 1,0 pour 2 blocs), et l'exactitude de test se dégrade ; pour les réseaux résiduels, la perte baisse nettement quand la profondeur augmente (0,04 à 0,05 pour 15 blocs).
2. Le point exact où la dégradation apparaît dépend des réglages (taux, époques, graine) : mesurez-le. La conclusion générale tient : sans connexions résiduelles, ajouter des couches cesse d'aider puis nuit (dans l'article de ResNet, sur ImageNet, jusqu'à l'erreur d'entraînement) ; avec elles, la profondeur devient utilisable. Notez que, sur 1 000 images, le réseau résiduel profond finit par surapprendre : regardez aussi la perte de test.
