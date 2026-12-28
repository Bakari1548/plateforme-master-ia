## Exercice 1 — Compter et geler (guidé)

On reprend le modèle du cours : `corps()` (deux convolutions et deux poolings, puis aplatissement en 1 568 valeurs) et `tete()` (`Linear(1568, 64)`, ReLU, `Linear(64, 10)`).

1. Combien de paramètres a le corps ? la tête ?
2. En extraction, combien de paramètres sont entraînés ? Combien en fine-tuning ?
3. Écrivez le code qui vérifie qu'aucun paramètre du corps n'a changé après un entraînement de la tête.

### Correction

1. Corps : $16 \times 1 \times 9 + 16 + 32 \times 16 \times 9 + 32 = 160 + 4\,640 = 4\,800$. Tête : $1\,568 \times 64 + 64 + 64 \times 10 + 10 = 101\,130$.
2. Extraction : les 101 130 de la tête. Fine-tuning : les 105 930.
3. ```python
   avant = {nom: p.detach().clone() for nom, p in modele[0].named_parameters()}
   # … entraînement de la tête …
   print(all(torch.equal(avant[nom], p) for nom, p in modele[0].named_parameters()))   # True
   ```

## Exercice 2 — Caractéristiques et régression logistique (à compléter)

```python
import numpy as np
import torch
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score

modele[0].eval()
with torch.no_grad():
    A = ...                                   # caractéristiques des images d'entraînement cibles
for C in [0.01, 0.1, 1.0, 10.0]:
    score = cross_val_score(LogisticRegression(C=C, max_iter=3000), A, y_entr, cv=5).mean()
    print(C, round(score, 3))
```

1. Complétez la ligne des caractéristiques.
2. Avec 25 images par chiffre, quel $C$ la validation croisée choisit-elle ? Comparez au réglage par défaut ($C = 1$).
3. Pourquoi peut-on faire une validation croisée sur ces caractéristiques sans recalculer le corps à chaque pli ?

### Correction

1. `A = modele[0](X_entr).numpy()`.
2. À mesurer : un $C$ trop petit régularise trop (exactitude plus basse) ; les valeurs de 0,1 à 10 donnent en général des résultats proches. Rapportez la moyenne sur les plis, et ne regardez pas le test pour choisir.
3. Le corps est gelé et n'a jamais vu les images cibles : les caractéristiques ne dépendent pas des étiquettes ni du découpage. On les calcule une fois ; seul le classifieur est réentraîné à chaque pli (il n'y a pas de fuite, contrairement à une standardisation faite avant le découpage).

## Exercice 3 — Où couper ? (libre)

Comparez trois points de coupe du modèle source, avec une régression logistique et 10 images par chiffre (5 tirages) :

- après la première convolution et son pooling ($16 \times 14 \times 14 = 3\,136$ valeurs) ;
- après la seconde (1 568 valeurs, comme dans le cours) ;
- après la couche dense de 64 neurones apprise sur MNIST.

1. Écrivez les trois extracteurs (par découpage de `nn.Sequential`).
2. Mesurez l'exactitude de test de chacun. Lequel gagne ?
3. Expliquez le résultat.

### Correction

1. Avec `modele[0]` (le corps) : `modele[0][:3]` puis `nn.Flatten()` ; `modele[0]` ; `nn.Sequential(modele[0], modele_source[1][:2])` (la couche dense et sa ReLU, prises dans la tête **source**, avant qu'on la remplace).
2. et 3. À mesurer. Attendu : la coupe après la seconde convolution est en général la meilleure ou à égalité. Après une seule convolution, les caractéristiques sont trop élémentaires (des bords) et nombreuses pour 100 exemples. Après la couche dense de 64 neurones, elles sont déjà spécialisées pour séparer les chiffres de MNIST ; comme les classes sont les mêmes, elles restent utiles ici, mais elles le seraient beaucoup moins pour une cible aux classes différentes. Concluez sur plusieurs tirages.
