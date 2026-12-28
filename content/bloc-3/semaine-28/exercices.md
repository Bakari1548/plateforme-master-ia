## Exercice 1 — Série mélangée : choisir une stratégie

Pour chaque situation, proposez une stratégie (de zéro, extraction de caractéristiques, fine-tuning) et justifiez-la en une phrase.

1. 300 photos de fruits du marché de Sandaga, 6 classes, et un ResNet pré-entraîné sur ImageNet.
2. 80 000 images satellites étiquetées (cultures, bâti, eau), et le même ResNet.
3. 500 enregistrements de chants d'oiseaux transformés en spectrogrammes, et un modèle pré-entraîné sur des photos.
4. 2 millions d'images de radiographies étiquetées, et un modèle pré-entraîné sur ImageNet.

### Correction

1. Extraction : peu de données, cible proche de la source (des photos d'objets) ; la régression logistique sur les caractéristiques est une excellente première référence.
2. Fine-tuning de tout le réseau, à petit taux : beaucoup de données et une cible assez différente (vue du ciel, autres textures).
3. Extraction depuis des couches plus précoces, ou un modèle pré-entraîné sur du son ; la cible est très éloignée des photos, mais 500 exemples ne suffisent pas pour tout réentraîner. Comparer à un petit réseau de zéro.
4. Fine-tuning complet (ou même entraînement de zéro, à comparer) : avec autant de données, l'initialisation pré-entraînée aide surtout à converger plus vite.

## Exercice 2 — Série mélangée : déboguer un transfert

Un camarade fait du fine-tuning d'un ResNet-18 sur 400 images et obtient 35 % de test, moins bien qu'un petit CNN de zéro (70 %). Voici son code :

```python
modele = torchvision.models.resnet18(weights="DEFAULT")
modele.fc = torch.nn.Linear(512, 4)
optimiseur = torch.optim.SGD(modele.parameters(), lr=0.1)
transformation = v2.Compose([v2.ToImage(), v2.ToDtype(torch.float32, scale=True)])
```

1. Trouvez au moins deux problèmes.
2. Corrigez le code.
3. Quelle référence aurait dû être calculée en premier ?

### Correction

1. (a) Le taux de 0,1 est beaucoup trop grand pour un fine-tuning : les premiers pas détruisent les filtres pré-entraînés. (b) Le prétraitement n'applique ni le redimensionnement ni la normalisation d'ImageNet : les entrées n'ont pas la distribution vue pendant le pré-entraînement. (c) Avec 400 images, la normalisation par lots est recalculée sur de petits lots bruités ; il vaut mieux garder ces couches en mode `eval()`.
2. ```python
   poids = torchvision.models.ResNet18_Weights.DEFAULT
   modele = torchvision.models.resnet18(weights=poids)
   modele.fc = torch.nn.Linear(512, 4)
   transformation = poids.transforms()
   optimiseur = torch.optim.Adam([
       {"params": [p for n, p in modele.named_parameters() if not n.startswith("fc")], "lr": 1e-4},
       {"params": modele.fc.parameters(), "lr": 1e-3},
   ])
   ```
3. L'extraction de caractéristiques (corps gelé, régression logistique) : rapide, stable, et la référence que le fine-tuning doit battre.

## Exercice 3 — Série mélangée : coût du transfert

Un ResNet-50 a environ 25,6 millions de paramètres ; sa dernière couche est `Linear(2048, 1000)`. On veut classer 12 maladies du mil.

1. Combien de paramètres a la nouvelle tête ?
2. En extraction de caractéristiques, combien de paramètres sont entraînés ? Quelle fraction du réseau ?
3. Pour 3 000 images de $224 \times 224$, combien de valeurs faut-il stocker si l'on calcule les caractéristiques une fois pour toutes (en nombres flottants de 4 octets) ? Comparez à la taille des images (trois canaux, 1 octet par valeur).

### Correction

1. $2\,048 \times 12 + 12 = 24\,588$.
2. Les 24 588 paramètres de la tête, soit environ $24\,588 / 23\,500\,000 \approx 0{,}1$ % du réseau (le corps compte environ $25{,}6 - 2{,}05 \approx 23{,}5$ millions de paramètres).
3. $3\,000 \times 2\,048 = 6\,144\,000$ valeurs, soit environ 24,6 Mo. Les images : $3\,000 \times 224 \times 224 \times 3 \approx 452$ millions d'octets, environ 452 Mo. Les caractéristiques sont près de 20 fois plus légères, et l'on n'a plus besoin de refaire tourner le corps.

## Exercice 4 — Série mélangée : lire une expérience

Sur l'expérience du cours (moyennes sur 5 tirages) :

| Images par chiffre | De zéro | Extraction | Écart |
| ------------------ | ------- | ---------- | ----- |
| 2                  | 69,3 %  | 75,2 %     |       |
| 10                 | 85,9 %  | 90,0 %     |       |
| 100                | 97,5 %  | 98,5 %     |       |

1. Complétez la colonne des écarts.
2. Exprimez chaque écart en proportion des erreurs du réseau de zéro qui sont évitées.
3. Que concluez-vous ?

### Correction

1. 5,9 ; 4,1 ; 1,0 point.
2. Erreurs de zéro : 30,7 %, 14,1 %, 2,5 %. Erreurs évitées : $5{,}9 / 30{,}7 \approx 19$ % ; $4{,}1 / 14{,}1 \approx 29$ % ; $1{,}0 / 2{,}5 = 40$ %.
3. En points, le gain diminue avec les données ; en proportion des erreurs restantes, il reste important (et augmente même ici). Les deux lectures sont vraies : quand les erreurs comptent (diagnostic, contrôle qualité), un point de plus à 98 % peut valoir beaucoup. Il faut aussi tenir compte de la variabilité entre tirages avant de conclure.
