## Exercice 1 — Lire un modèle (guidé)

```python
from torch import nn

modele = nn.Sequential(
    nn.Linear(20, 64),
    nn.ReLU(),
    nn.Linear(64, 64),
    nn.ReLU(),
    nn.Linear(64, 3),
)
```

1. Combien de paramètres ce modèle a-t-il ?
2. Quelle est la forme de `modele[2].weight` ?
3. Quelle forme ont les sorties pour un lot de 16 exemples ? Que représentent-elles ?
4. Quelle perte utiliser pour un problème à 3 classes exclusives ? Faut-il ajouter une softmax à la fin du modèle ?

### Correction

1. $20 \times 64 + 64 = 1\,344$ ; $64 \times 64 + 64 = 4\,160$ ; $64 \times 3 + 3 = 195$. Total : $5\,699$.
2. $(64, 64)$ : la forme est (sorties, entrées).
3. $(16, 3)$ : les **logits** des trois classes pour chaque exemple.
4. `nn.CrossEntropyLoss()`, qui prend directement les logits. Pas de softmax dans le modèle ; on l'applique à part si l'on veut des probabilités.

## Exercice 2 — Écrire un nn.Module (à compléter)

Écrivez un module à deux couches cachées dont la largeur est un paramètre, puis un pas d'entraînement.

```python
import torch
from torch import nn

class MLP2(nn.Module):
    def __init__(self, n_entrees, largeur, n_classes):
        super().__init__()
        self.c1 = nn.Linear(n_entrees, largeur)
        self.c2 = ...
        self.sortie = ...

    def forward(self, x):
        x = torch.relu(self.c1(x))
        x = ...
        return ...

modele = MLP2(64, 32, 10)
optimiseur = torch.optim.Adam(modele.parameters(), lr=1e-3)
perte_fn = nn.CrossEntropyLoss()

# un pas sur les 32 premiers exemples (X_t, y_t : cours 1)
...
```

1. Complétez la classe.
2. Écrivez le pas d'entraînement en cinq lignes.
3. Vérifiez qu'un pas a bien modifié les poids : comparez `modele.c1.weight` avant et après (pensez à `clone()`).

### Correction

1. `self.c2 = nn.Linear(largeur, largeur)`, `self.sortie = nn.Linear(largeur, n_classes)` ; dans `forward` : `x = torch.relu(self.c2(x))` puis `return self.sortie(x)`.
2. ```python
   optimiseur.zero_grad()
   logits = modele(X_t[:32])
   perte = perte_fn(logits, y_t[:32])
   perte.backward()
   optimiseur.step()
   ```
3. `avant = modele.c1.weight.detach().clone()`, puis le pas, puis `(modele.c1.weight - avant).abs().max()`, qui doit être non nul (avec Adam, de l'ordre du taux d'apprentissage, $10^{-3}$, pour les poids qui ont reçu un gradient). Sans `clone()`, `avant` désignerait le même tenseur que le poids et la différence serait toujours nulle.

## Exercice 3 — Comparer des optimiseurs honnêtement (libre)

1. Entraînez le réseau $64 \to 32 \to 10$ pendant 30 époques avec SGD ($\eta \in \{0{,}01 ;\ 0{,}1 ;\ 0{,}5\}$) et avec Adam ($\eta \in \{10^{-4} ;\ 10^{-3} ;\ 10^{-2}\}$), pour 3 graines chacun. Mesurez l'exactitude de **validation** (prélevez 20 % de l'entraînement), pas de test.
2. Présentez un tableau des moyennes et des écarts-types. Quel optimiseur l'emporte ? Votre conclusion dépend-elle du taux d'apprentissage ?
3. Remplacez l'initialisation par défaut des couches linéaires par celle de He (`nn.init.kaiming_normal_`, biais à zéro). L'entraînement démarre-t-il plus vite ?

### Correction

1. et 2. Le résultat attendu ressemble au tableau du cours : avec le bon taux, SGD et Adam terminent tous deux autour de 96 % à 97 %, à moins d'un point l'un de l'autre, avec un écart-type entre graines de quelques dixièmes de point. Avec un mauvais taux ($\eta = 0{,}01$ pour SGD sans momentum, $10^{-4}$ pour Adam), l'apprentissage est trop lent en 30 époques. La comparaison « SGD contre Adam » n'a de sens qu'à taux d'apprentissage réglé pour chacun ; c'est une recherche d'hyperparamètres (semaine 21).
2. Oui : avec l'initialisation de He, les activations ont dès le départ une échelle adaptée à ReLU, et les premières époques progressent plus vite, comme le réseau NumPy de la semaine 24 (63,3 % après une époque, contre 58,7 % avec l'initialisation par défaut et SGD à 0,1). L'écart se resserre avec les époques.
