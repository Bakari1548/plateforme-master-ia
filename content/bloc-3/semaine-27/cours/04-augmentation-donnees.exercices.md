## Exercice 1 — Permise ou interdite ? (guidé)

Pour chaque tâche et chaque transformation, dites si l'augmentation est raisonnable, et pourquoi.

1. Chiffres manuscrits : rotation de ±15° ; rotation de ±180° ; symétrie horizontale ; décalage de ±3 pixels.
2. Photos de bétail prises par des éleveurs avec leur téléphone : symétrie horizontale ; variation de luminosité ; flou léger ; rotation de 90°.
3. Images satellites de parcelles agricoles : rotations de 90°, 180°, 270° ; symétries ; modification forte des couleurs.

### Correction

1. ±15° : oui, l'écriture est souvent un peu penchée. ±180° : non, un 6 devient un 9 et un 7 devient illisible. Symétrie : non, plusieurs chiffres changent de forme (2, 3, 4, 5, 7). ±3 pixels : oui, si le chiffre reste dans l'image (les chiffres MNIST occupent le centre, avec une marge d'environ 4 pixels).
2. Symétrie : oui, un animal vu dans l'autre sens reste le même animal. Luminosité : oui, les photos sont prises à toute heure. Flou léger : oui, les photos de téléphone sont souvent un peu floues. Rotation de 90° : non en général, les photos sont prises à l'horizontale ; une rotation crée des images qu'on ne verra jamais.
3. Rotations et symétries : oui, une vue du ciel n'a pas d'orientation privilégiée pour la plupart des tâches. Couleurs fortement modifiées : non si la tâche dépend de la couleur (l'état de la végétation se lit dans le vert et le proche infrarouge) ; une légère variation, pour simuler l'éclairage ou l'atmosphère, peut aider.

## Exercice 2 — Coder et vérifier une augmentation (à compléter)

```python
import matplotlib.pyplot as plt
from torchvision.transforms import v2

augmentation = v2.Compose([
    v2.RandomAffine(degrees=..., translate=(..., ...)),
    v2.RandomErasing(p=0.5, scale=(0.02, 0.08), value=0),
])

fig, axes = plt.subplots(4, 6, figsize=(9, 6))
for ligne in range(4):
    image = X_train_t[ligne]                  # (1, 28, 28), cours 2
    axes[ligne, 0].imshow(image[0], cmap="gray")
    for col in range(1, 6):
        axes[ligne, col].imshow(..., cmap="gray")
for ax in axes.flat:
    ax.axis("off")
plt.show()
```

1. Complétez pour une rotation de ±10° et un décalage de ±2 pixels, et affichez cinq variantes de quatre images.
2. Que fait `RandomErasing` ? Les images restent-elles reconnaissables ?
3. Augmentez la rotation jusqu'à ±45°, puis le décalage jusqu'à ±8 pixels. À partir de quand l'augmentation devient-elle nuisible ?

### Correction

1. `degrees=10`, `translate=(2 / 28, 2 / 28)` (le décalage est une fraction de la taille de l'image) ; `augmentation(image)[0]`.
2. Il remplace au hasard un petit rectangle de l'image par des zéros (_cutout_), dans la moitié des cas. Avec 2 à 8 % de la surface, les chiffres restent reconnaissables ; le modèle apprend à ne pas dépendre d'un seul trait.
3. À ±45°, certains chiffres deviennent ambigus (un 1 penché ressemble à un 7) ; à ±8 pixels, des chiffres sortent en partie de l'image. Une augmentation qui fabrique des images qu'un humain classerait autrement, ou qui n'existeront pas à l'usage, apprend au modèle de mauvaises choses : mesurez l'exactitude de validation pour plusieurs forces d'augmentation.

## Exercice 3 — L'augmentation contre les régularisations (libre)

Avec le CNN du cours 2 et les 500 images d'entraînement :

1. Comparez, sur 3 graines, quatre réglages : rien ; dropout 0,5 avant la dernière couche ; AdamW avec une pénalité de 0,01 ; l'augmentation du cours.
2. Mesurez pour chacun l'exactitude de test et l'exactitude sur le test décalé de 3 pixels.
3. Quel réglage améliore le plus la robustesse ? Pourquoi les régularisations de la semaine 26 n'ont-elles presque pas d'effet sur elle ?

### Correction

1. et 2. Attendu : le dropout et la pénalité des poids changent peu l'exactitude (de l'ordre d'un point au plus, souvent moins que l'écart entre graines) ; l'augmentation la fait passer d'environ 89 % à environ 93,5 %.
2. L'augmentation, de très loin (de 49 % à 85 % environ à 3 pixels dans le cours). Le dropout et la pénalité limitent la complexité du modèle, mais ne lui apprennent rien sur les décalages : le modèle n'a jamais vu de chiffre décalé. L'augmentation, elle, apporte une information nouvelle sur le problème : la classe ne dépend pas de la position. C'est ce qui en fait la régularisation la plus efficace en vision.
