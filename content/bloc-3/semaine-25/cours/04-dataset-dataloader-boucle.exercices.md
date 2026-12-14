## Exercice 1 — Compter les lots (guidé)

Un jeu d'entraînement contient 10 000 exemples.

1. Combien de lots par époque avec `batch_size=64` ? Quelle est la taille du dernier lot ?
2. Et avec `drop_last=True` ?
3. On entraîne 20 époques avec `batch_size=64`. Combien de pas d'optimisation au total ?
4. On passe à `batch_size=256` en gardant 20 époques. Combien de pas ? Pourquoi faut-il souvent augmenter le taux d'apprentissage en même temps ?

### Correction

1. $10\,000 = 156 \times 64 + 16$ : 157 lots, le dernier de 16 exemples.
2. 156 lots ; les 16 derniers exemples (différents à chaque époque, si l'on mélange) sont ignorés.
3. $157 \times 20 = 3\,140$ pas.
4. $10\,000 = 39 \times 256 + 16$ : 40 lots par époque, $800$ pas en tout, quatre fois moins. Chaque gradient est moins bruité, mais on fait moins de pas : pour avancer autant, on augmente souvent le taux d'apprentissage (une règle empirique fréquente est de le multiplier dans la même proportion que la taille des lots, avec prudence).

## Exercice 2 — Un Dataset qui transforme (à compléter)

On veut entraîner sur les chiffres en ajoutant un léger bruit aux pixels de chaque image, différent à chaque passage (une forme simple d'augmentation de données).

```python
import torch
from torch.utils.data import Dataset, DataLoader

class ChiffresBruites(Dataset):
    def __init__(self, X, y, ecart_type=0.05):
        self.X = torch.tensor(X, dtype=torch.float32)
        self.y = torch.tensor(y)
        self.ecart_type = ecart_type

    def __len__(self):
        return ...

    def __getitem__(self, i):
        x = self.X[i] + ...                       # bruit gaussien
        return x.clamp(0, 1), self.y[i]

donnees = ChiffresBruites(X_train, y_train)
chargeur = DataLoader(donnees, batch_size=32, shuffle=True)
```

1. Complétez les deux trous.
2. Appelez deux fois `donnees[0]`. Les images sont-elles identiques ? Pourquoi est-ce voulu ?
3. Faut-il utiliser ce `Dataset` pour la validation et le test ? Pourquoi ?

### Correction

1. `return len(self.y)` ; `x = self.X[i] + self.ecart_type * torch.randn(64)` (ou `torch.randn_like(self.X[i])`).
2. Non : le bruit est tiré à chaque appel. Le modèle voit ainsi une version un peu différente de chaque image à chaque époque, ce qui l'empêche d'apprendre par cœur les pixels exacts : c'est une régularisation.
3. Non. On évalue sur les données telles qu'elles se présenteront à l'usage, sans transformation aléatoire, pour une mesure stable et comparable d'une époque à l'autre. On crée un second `Dataset` sans bruit (ou avec `ecart_type=0`).

## Exercice 3 — Trouver les erreurs (libre)

Cette boucle contient cinq erreurs. Trouvez-les et corrigez-les.

```python
modele = MLP().to("cuda")
optimiseur = torch.optim.SGD(modele.parameters(), lr=0.1)
perte_fn = nn.CrossEntropyLoss()

for epoque in range(30):
    for x, y in charge_entr:
        logits = torch.softmax(modele(x), dim=1)
        perte = perte_fn(logits, y.float())
        perte.backward()
        optimiseur.step()

    total = 0
    for x, y in charge_test:
        total += perte_fn(modele(x.to("cuda")), y.to("cuda"))
    print(epoque, total / len(charge_test))
```

### Correction

1. Les lots d'entraînement restent sur le processeur alors que le modèle est sur le GPU : ajouter `x, y = x.to("cuda"), y.to("cuda")`.
2. Pas de `optimiseur.zero_grad()` avant chaque pas : les gradients s'accumulent.
3. Une softmax avant `CrossEntropyLoss`, qui attend des logits : retirer `torch.softmax`.
4. `y.float()` : les classes doivent rester des entiers int64.
5. La boucle d'évaluation tourne sur le **test** à chaque époque, sans `modele.eval()` ni `torch.no_grad()`, et accumule des tenseurs avec leur graphe (`total += ...` sans `.item()`). Il faut évaluer sur la **validation** pendant l'entraînement, sous `eval()` et `no_grad()`, accumuler avec `.item()` pondéré par la taille des lots, et ne toucher au test qu'une fois à la fin.
