## Exercice 1 — Calculer des échelles (guidé)

1. Une couche ReLU a 512 entrées. Quel écart-type donne l'initialisation de He ? Et l'initialisation par défaut de PyTorch (loi uniforme sur $[-1/\sqrt{d} ;\ 1/\sqrt{d}]$) ?
2. On empile 10 couches. On suppose que chaque couche multiplie l'écart-type des activations par un facteur constant $c$. Que vaut l'écart-type après 10 couches si $c = 0{,}7$ ? Si $c = 1{,}3$ ?
3. Pour une couche tanh de 300 entrées et 100 sorties, donnez l'écart-type de l'initialisation de Xavier.

### Correction

1. He : $\sqrt{2/512} = 0{,}0625$. Défaut : l'écart-type d'une loi uniforme sur $[-a ;\ a]$ vaut $a/\sqrt{3}$, avec $a = 1/\sqrt{512} \approx 0{,}0442$, soit environ $0{,}0255$ : 2,45 fois plus petit que He ($\sqrt{6} \approx 2{,}45$).
2. $0{,}7^{10} \approx 0{,}028$ : le signal est divisé par 35 environ. $1{,}3^{10} \approx 13{,}8$ : il est multiplié par 14. Un écart de 30 % par couche devient un facteur énorme en profondeur ; avec 50 couches, $0{,}7^{50} \approx 2 \times 10^{-8}$.
3. $\sqrt{2/(300 + 100)} = \sqrt{0{,}005} \approx 0{,}071$.

## Exercice 2 — Diagnostiquer avant d'entraîner (à compléter)

Complétez la fonction qui mesure, pour chaque couche linéaire, l'écart-type des activations et la norme du gradient de ses poids, sur un lot, avant tout entraînement.

```python
import torch
from torch import nn

def diagnostic(modele, X, y):
    modele.zero_grad()
    activations = []
    crochets = [
        couche.register_forward_hook(lambda m, entree, sortie: activations.append(sortie.std().item()))
        for couche in modele if isinstance(couche, nn.ReLU)
    ]
    perte = nn.functional.cross_entropy(modele(X), y)
    ...                                       # calculer les gradients
    for c in crochets:
        c.remove()
    gradients = [couche.weight.grad.norm().item() for couche in modele if ...]
    return perte.item(), activations, gradients
```

1. Complétez les deux trous.
2. Appliquez la fonction au réseau de 10 couches du cours, avec l'initialisation par défaut puis avec He, sur 256 images. Que valent la perte et le rapport entre le gradient de la première couche et celui de la dernière ?
3. Un « crochet » (_hook_) est une fonction que PyTorch appelle pendant la propagation avant. Pourquoi est-il pratique ici ?

### Correction

1. `perte.backward()` ; `isinstance(couche, nn.Linear)`.
2. La perte vaut environ $\log 10 \approx 2{,}30$ dans les deux cas. Avec l'initialisation par défaut, le gradient de la première couche ($6 \times 10^{-5}$) est environ 500 fois plus petit que celui de la couche de sortie ($0{,}03$) ; avec He, les normes restent du même ordre (de 0,4 à 0,9 environ). Le premier réseau ne pourra pas apprendre ses premières couches.
3. Il permet de lire les sorties intermédiaires sans réécrire la méthode `forward` du modèle ; le même mécanisme sert à visualiser ce qu'apprend un réseau convolutif (semaine 27).

## Exercice 3 — Profondeur et initialisation (libre)

1. Entraînez des réseaux ReLU de 2, 5, 10 et 20 couches cachées de 64 neurones, avec l'initialisation par défaut de PyTorch puis avec celle de He (SGD, $\eta = 0{,}05$, 20 époques, chiffres manuscrits). Présentez l'exactitude de test dans un tableau.
2. À partir de quelle profondeur l'initialisation par défaut échoue-t-elle ?
3. Avec 20 couches et l'initialisation de He, l'entraînement est-il stable ? Que pourriez-vous ajouter pour l'aider ?

### Correction

1. et 2. Avec la graine 0, exactitude de test après 20 époques (défaut de PyTorch ; He) : 2 couches, 91,5 % ; 95,6 %. 5 couches, 37,6 % ; 96,7 %. 10 couches, 10,2 % ; 96,9 %. 20 couches, 10,2 % ; 67,4 %. L'initialisation par défaut ralentit nettement dès 5 couches et reste au hasard à partir de 10.
2. Non : à 20 couches, même avec He, le réseau n'atteint que 67,4 % en 20 époques, et le résultat dépend fortement du taux d'apprentissage et de la graine. La normalisation par lots (cours 3) ou des connexions résiduelles (semaine 27) le stabilisent ; un taux d'apprentissage plus petit, ou un échauffement (cours 2), aident aussi.
