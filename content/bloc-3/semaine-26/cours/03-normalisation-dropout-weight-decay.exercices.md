## Exercice 1 — La normalisation par lots à la main (guidé)

Un neurone produit, sur un lot de 4 exemples, les valeurs $z = (2 ;\ 4 ;\ 6 ;\ 8)$. La couche de normalisation a $\gamma = 2$, $\beta = 1$, et $\varepsilon$ est négligeable.

1. Calculez la moyenne et la variance du lot (variance sans correction, divisée par 4).
2. Calculez les valeurs normalisées $\hat{z}$, puis la sortie $\gamma\hat{z} + \beta$.
3. En évaluation, les moyennes mobiles valent $\mu = 4$ et $\sigma^2 = 4$. Que donne la couche pour un exemple seul avec $z = 6$ ?

### Correction

1. Moyenne $5$ ; variance $\frac{9 + 1 + 1 + 9}{4} = 5$, écart-type $\sqrt{5} \approx 2{,}236$.
2. $\hat{z} \approx (-1{,}342 ;\ -0{,}447 ;\ 0{,}447 ;\ 1{,}342)$ ; sortie $\approx (-1{,}683 ;\ 0{,}106 ;\ 1{,}894 ;\ 3{,}683)$.
3. $\hat{z} = (6 - 4)/2 = 1$, sortie $= 2 \times 1 + 1 = 3$. En évaluation, le résultat ne dépend plus des autres exemples, contrairement à l'entraînement, où le même $z = 6$ donnait $1{,}894$.

## Exercice 2 — Adam ou AdamW ? (à compléter)

On compare la norme des poids d'une couche après entraînement selon la façon d'appliquer la pénalité.

```python
import torch
from torch import nn

def entrainer_avec(fabrique, graine=0, epoques=100):
    torch.manual_seed(graine)
    modele = nn.Sequential(nn.Linear(64, 256), nn.ReLU(), nn.Linear(256, 10))
    optimiseur = fabrique(modele.parameters())
    for _ in range(epoques):
        # une époque sur les 200 images du cours, lots de 32
        ...
    return modele[0].weight.norm().item()

sans = entrainer_avec(lambda p: torch.optim.Adam(p, lr=1e-3))
adam_l2 = entrainer_avec(lambda p: torch.optim.Adam(p, lr=1e-3, weight_decay=0.1))
adamw = entrainer_avec(lambda p: torch.optim.AdamW(p, lr=1e-3, weight_decay=0.1))
print(sans, adam_l2, adamw)
```

1. Complétez la boucle d'une époque.
2. Prédisez l'ordre des trois normes, puis vérifiez.
3. Pourquoi les deux façons d'appliquer la pénalité ne donnent-elles pas le même résultat ?

### Correction

1. Une boucle sur les lots : `optimiseur.zero_grad()`, perte d'entropie croisée, `backward()`, `optimiseur.step()` (comme en semaine 25).
2. Avec la graine 0, nous obtenons environ 15,6 sans pénalité, 2,7 avec `Adam(weight_decay=0.1)` et 15,1 avec `AdamW(weight_decay=0.1)`. Avec AdamW, le rétrécissement vaut $\eta\lambda = 10^{-4}$ par pas : il est faible, et il faudrait un $\lambda$ bien plus grand pour un effet net. Avec Adam, la pénalité passe par la division du gradient, et pèse beaucoup plus sur les poids dont les gradients sont petits. Les deux réglages « 0,1 » n'ont donc pas du tout le même sens.
3. Avec `Adam(weight_decay=...)`, le terme $\lambda w$ est ajouté au gradient, puis divisé, comme lui, par l'échelle propre de chaque poids : la pénalité devient plus faible pour les poids aux gradients grands, et plus forte pour les autres. AdamW applique le rétrécissement $w \leftarrow w - \eta\lambda w$ directement, avec la même force pour tous les poids : c'est le comportement de la pénalité Ridge.

## Exercice 3 — Le bon remède (libre)

Pour chaque situation, proposez la technique la plus adaptée et justifiez.

1. Un réseau de 30 couches denses n'apprend pas : la perte reste à $\log 10$.
2. Un réseau atteint 100 % en entraînement et 85 % en validation ; vous avez 500 images, et 5 000 autres pourraient être étiquetées en une semaine.
3. Un Transformer doit traiter des phrases une par une en production.
4. Un réseau dense surapprend légèrement ; vous ne pouvez pas obtenir plus de données.

### Correction

1. Un problème d'optimisation, pas de régularisation : initialisation de He, normalisation (par lots ou de couche), connexions résiduelles, puis un taux d'apprentissage vérifié par un test de plage.
2. Étiqueter les nouvelles images : plus de données est le remède le plus efficace (dans le cours, passer de 200 à 1 257 images fait gagner 5 points, contre moins d'un point pour les régularisations). En attendant, arrêt précoce et augmentation de données.
3. La normalisation de couche, qui ne dépend pas des autres exemples du lot : la normalisation par lots se comporterait différemment sur un exemple seul.
4. Dropout et pénalité des poids (AdamW), réglés sur la validation, avec arrêt précoce ; comparer sur plusieurs graines pour vérifier que le gain est réel.
