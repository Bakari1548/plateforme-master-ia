## Exercice 1 — Remplacer la tête (guidé)

Un ResNet-18 de torchvision se termine par `fc = Linear(512, 1000)`.

1. Combien de paramètres a cette couche ? Quelle part des 11 689 512 paramètres du réseau représente-t-elle ?
2. On veut classer 7 maladies de feuilles. Écrivez la ligne qui remplace la tête. Combien de paramètres a la nouvelle tête ?
3. Pourquoi faut-il remplacer cette couche, et pas seulement la réentraîner ?

### Correction

1. $512 \times 1\,000 + 1\,000 = 513\,000$ paramètres, soit environ 4,4 % du réseau.
2. `modele.fc = torch.nn.Linear(modele.fc.in_features, 7)` : $512 \times 7 + 7 = 3\,591$ paramètres.
3. Elle a 1 000 sorties, une par classe d'ImageNet ; la tâche cible en a 7, qui n'ont rien à voir avec les classes d'ImageNet. Il faut une couche de la bonne taille, initialisée au hasard.

## Exercice 2 — Le bon prétraitement (à compléter)

Complétez le prétraitement d'une image en niveaux de gris de $64 \times 64$ pixels (valeurs de 0 à 255) pour un modèle ImageNet de torchvision, puis vérifiez la forme et la plage des valeurs.

```python
import torch
from torchvision.transforms import v2

pretraitement = v2.Compose([
    v2.ToImage(),
    v2.Grayscale(num_output_channels=...),              # trois canaux
    v2.Resize(...),                                      # côté le plus court à 256
    v2.CenterCrop(...),                                  # 224 × 224
    v2.ToDtype(torch.float32, scale=True),               # pixels entre 0 et 1
    v2.Normalize(mean=[...], std=[...]),
])
image = torch.randint(0, 256, (1, 64, 64), dtype=torch.uint8)
x = pretraitement(image)
print(x.shape, x.min(), x.max())
```

1. Complétez les trous.
2. Quelle forme obtenez-vous ? Les valeurs sont-elles entre 0 et 1 ?
3. Quel est le risque d'agrandir une image de $64 \times 64$ à $224 \times 224$ ?

### Correction

1. `num_output_channels=3` ; `v2.Resize(256)` ; `v2.CenterCrop(224)` ; `mean=[0.485, 0.456, 0.406]`, `std=[0.229, 0.224, 0.225]`.
2. `torch.Size([3, 224, 224])`. Non : après la normalisation, les valeurs sont centrées autour de 0, environ entre $-2$ et $2{,}6$, comme pendant l'entraînement d'origine.
3. L'image agrandie est floue : elle ne contient pas plus d'information, et ses textures ne ressemblent pas à celles des photos d'ImageNet. Le transfert reste souvent utile, mais il vaut mieux comparer avec un modèle adapté aux petites images, ou une source plus proche.

## Exercice 3 — Choisir un modèle pré-entraîné (libre)

Vous devez reconnaître des espèces de poissons débarqués au port de Joal à partir de photos prises au téléphone. Vous disposez de 600 photos étiquetées.

1. Où chercheriez-vous un modèle pré-entraîné ? Quels critères regarderiez-vous dans sa fiche ?
2. Comment vérifier que le transfert apporte quelque chose ?
3. Citez deux risques propres à ce projet.

### Correction

1. Dans `torchvision` ou `timm` (ResNet, EfficientNet, ViT pré-entraînés sur ImageNet), ou sur le Hub de Hugging Face, éventuellement un modèle déjà entraîné sur des images d'animaux ou de poissons. Critères : données d'entraînement (types d'images), taille du modèle (coût sur téléphone ou serveur), performance publiée, licence (usage commercial ?), prétraitement attendu.
2. Comparer, sur une même validation (et plusieurs graines), un modèle entraîné de zéro, l'extraction de caractéristiques et le fine-tuning ; mesurer le test une seule fois à la fin.
3. Par exemple : des photos prises dans des conditions très différentes de la source (lumière, poissons empilés, glace) ; des espèces rares, peu représentées ; des photos d'un même lot ou d'un même jour à la fois en entraînement et en test (fuite) ; une licence de modèle qui interdit l'usage prévu.
