## Exercice 1 — Une convolution à la main (guidé)

On applique le filtre $K = \begin{pmatrix} 0 & 1 & 0 \\ 1 & -4 & 1 \\ 0 & 1 & 0 \end{pmatrix}$ à l'image

$$I = \begin{pmatrix} 1 & 1 & 1 & 1 \\ 1 & 5 & 1 & 1 \\ 1 & 1 & 1 & 1 \\ 1 & 1 & 1 & 1 \end{pmatrix},$$

sans remplissage, avec un pas de 1.

1. Quelle est la taille de la sortie ?
2. Calculez les quatre valeurs de la sortie.
3. Que vaut la sortie sur une zone de l'image où tous les pixels sont égaux ? Que détecte ce filtre ?

### Correction

1. $(4 - 3)/1 + 1 = 2$ : une sortie de $2 \times 2$.
2. Position (0, 0), centrée sur le pixel 5 : $1 + 1 + 1 + 1 - 4 \times 5 = -16$. Position (0, 1), centrée sur le pixel (1, 2) de valeur 1 : ses voisins valent $1$ (haut), $5$ (gauche), $1$ (droite), $1$ (bas), d'où $8 - 4 = 4$. Position (1, 0), centrée sur (2, 1) : voisins $5, 1, 1, 1$, d'où $4$. Position (1, 1), centrée sur (2, 2) : voisins tous à 1, d'où $0$. Sortie $\begin{pmatrix} -16 & 4 \\ 4 & 0 \end{pmatrix}$.
3. $4 - 4 = 0$ : le filtre répond 0 sur les zones uniformes et fortement là où un pixel diffère de ses voisins. C'est le **laplacien** discret, qui détecte les points isolés et les contours dans toutes les directions.

## Exercice 2 — Tailles et paramètres (à compléter)

Complétez le tableau, puis vérifiez avec PyTorch.

| Couche                                  | Entrée           | Sortie | Paramètres |
| --------------------------------------- | ---------------- | ------ | ---------- |
| `Conv2d(1, 8, 3)`                       | (16, 1, 28, 28)  | …      | …          |
| `Conv2d(1, 8, 3, padding=1)`            | (16, 1, 28, 28)  | …      | …          |
| `Conv2d(8, 16, 5, stride=2, padding=2)` | (16, 8, 28, 28)  | …      | …          |
| `Conv2d(3, 64, 7, stride=2, padding=3)` | (1, 3, 224, 224) | …      | …          |

```python
import torch
from torch import nn

for couche, forme in [(nn.Conv2d(1, 8, 3), (16, 1, 28, 28)), ...]:
    sortie = couche(torch.zeros(forme))
    print(sortie.shape, sum(p.numel() for p in couche.parameters()))
```

### Correction

| Couche                                  | Entrée           | Sortie            | Paramètres |
| --------------------------------------- | ---------------- | ----------------- | ---------- |
| `Conv2d(1, 8, 3)`                       | (16, 1, 28, 28)  | (16, 8, 26, 26)   | 80         |
| `Conv2d(1, 8, 3, padding=1)`            | (16, 1, 28, 28)  | (16, 8, 28, 28)   | 80         |
| `Conv2d(8, 16, 5, stride=2, padding=2)` | (16, 8, 28, 28)  | (16, 16, 14, 14)  | 3 216      |
| `Conv2d(3, 64, 7, stride=2, padding=3)` | (1, 3, 224, 224) | (1, 64, 112, 112) | 9 472      |

Calculs : $8 \times 1 \times 9 + 8 = 80$ ; $\lfloor (28 + 4 - 5)/2 \rfloor + 1 = 14$ et $16 \times 8 \times 25 + 16 = 3\,216$ ; $\lfloor (224 + 6 - 7)/2 \rfloor + 1 = 112$ et $64 \times 3 \times 49 + 64 = 9\,472$. La dernière couche est la première d'un ResNet (cours 3) : moins de 10 000 paramètres pour traiter une image de 150 528 valeurs.

## Exercice 3 — Convolution et couche dense (libre)

1. Montrez qu'une convolution est une couche linéaire : pour une image $5 \times 5$ aplatie en vecteur de 25 valeurs et un filtre $3 \times 3$ sans remplissage, la sortie aplatie (9 valeurs) s'écrit $y = Wx$. Quelle est la taille de $W$ ? Combien de ses coefficients sont non nuls ? Combien de valeurs distinctes contient-elle ?
2. Une couche dense de même taille aurait combien de paramètres ? Quel rapport avec la convolution ?
3. Pourquoi ces contraintes (zéros, valeurs répétées) sont-elles une bonne idée pour des images, et une mauvaise idée pour des données tabulaires ?

### Correction

1. $W$ est une matrice $9 \times 25$. Chaque ligne a 9 coefficients non nuls (les poids du filtre placés sur la zone correspondante) : 81 coefficients non nuls sur 225. Elle ne contient que 9 valeurs distinctes, celles du filtre, répétées sur chaque ligne à des positions décalées.
2. Une couche dense $25 \to 9$ a $225$ poids (plus 9 biais), contre 9 poids (plus un biais) pour la convolution : 25 fois moins.
3. Pour une image, les zéros traduisent l'idée que les motifs utiles sont locaux, et la répétition qu'un motif a le même sens partout dans l'image : ces hypothèses sont vraies, et elles réduisent énormément le nombre de paramètres. Dans un tableau de données, l'ordre des colonnes est arbitraire (l'âge n'est pas « voisin » du revenu) : une convolution n'y aurait aucun sens.
