## Exercice 1 — Suivre un CNN couche par couche (guidé)

Un réseau reçoit des images en couleur de $32 \times 32$ pixels, par lots de 128 :

```python
nn.Sequential(
    nn.Conv2d(3, 32, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
    nn.Conv2d(32, 64, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
    nn.Conv2d(64, 128, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
    nn.Flatten(), nn.Linear(128 * 4 * 4, 10),
)
```

1. Donnez la forme de sortie de chaque convolution et de chaque pooling.
2. Comptez les paramètres de chaque couche, puis le total.
3. Quelle part des paramètres est dans la couche dense ? Comparez au CNN du cours.

### Correction

1. $(128, 32, 32, 32) \to (128, 32, 16, 16) \to (128, 64, 16, 16) \to (128, 64, 8, 8) \to (128, 128, 8, 8) \to (128, 128, 4, 4)$, puis $(128, 2\,048)$ et $(128, 10)$.
2. $32 \times 3 \times 9 + 32 = 896$ ; $64 \times 32 \times 9 + 64 = 18\,496$ ; $128 \times 64 \times 9 + 128 = 73\,856$ ; dense : $2\,048 \times 10 + 10 = 20\,490$. Total : $113\,738$.
3. Environ 18 %. Ici, trois réductions par deux et une seule couche dense, directement vers les 10 classes, gardent la partie dense petite ; dans le CNN du cours, la couche dense de 64 neurones portait 95 % des paramètres.

## Exercice 2 — Le pooling moyen global (à compléter)

On remplace, dans le CNN du cours, `Flatten()` et la grande couche dense par un pooling moyen global.

```python
from torch import nn

cnn_global = nn.Sequential(
    nn.Conv2d(1, 16, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
    nn.Conv2d(16, 32, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
    nn.Conv2d(32, 64, 3, padding=1), nn.ReLU(),
    ...,                                   # pooling moyen global
    nn.Flatten(),
    nn.Linear(..., 10),
)
```

1. Complétez les deux trous.
2. Combien de paramètres a ce réseau ? Comparez aux 105 866 du CNN du cours.
3. Entraînez-le comme dans le cours (15 époques, 3 graines) et comparez l'exactitude de test et la robustesse à un décalage de 2 pixels.

### Correction

1. `nn.AdaptiveAvgPool2d(1)` ; `nn.Linear(64, 10)`.
2. $160 + 4\,640 + 18\,496 + 650 = 23\,946$ : plus de quatre fois moins.
3. Résultat à mesurer : avec quatre fois moins de paramètres, l'exactitude reste du même ordre (quelques dixièmes de point en plus ou en moins selon les graines), et le pooling global, qui ne dépend plus de la position, améliore souvent la tolérance aux décalages. Rapportez la moyenne et l'écart-type sur les graines avant de conclure.

## Exercice 3 — Ce que voient les filtres (libre)

1. Après avoir entraîné le CNN du cours, affichez les 16 filtres de la première couche (`cnn[0].weight`, forme $(16, 1, 3, 3)$) comme 16 petites images en niveaux de gris.
2. Appliquez la première couche à une image de test et affichez les 16 cartes de caractéristiques. Reconnaissez-vous des détecteurs de bords ?
3. Pourquoi est-il plus difficile d'interpréter les filtres de la deuxième couche ?

### Correction

1. et 2. Plusieurs filtres ressemblent à des détecteurs de bords orientés (une moitié positive, une moitié négative) ou de zones claires ; leurs cartes font ressortir les traits dans une direction donnée. D'autres sont plus difficiles à lire. Ce n'est pas une garantie : l'interprétation d'un filtre se vérifie sur plusieurs images.
2. bis. Normalisez chaque filtre (entre son minimum et son maximum) avant de l'afficher, sinon les contrastes sont illisibles.
3. Les filtres de la deuxième couche ont 16 canaux d'entrée : ils combinent les 16 cartes de la première couche, pas des pixels. On ne peut pas les afficher comme une image ; on étudie plutôt les images qui les activent le plus, ou leurs cartes de caractéristiques.
