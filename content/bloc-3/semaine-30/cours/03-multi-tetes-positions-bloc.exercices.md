## Exercice 1 — Compter les paramètres (guidé)

On construit un encodeur Transformer avec $d = 128$, 8 têtes, une couche cachée de $4d$ et 6 blocs.

1. Combien de paramètres a l'attention multi-têtes d'un bloc ? Change-t-il avec le nombre de têtes ?
2. Combien de paramètres a le réseau dense d'un bloc ? Et les deux LayerNorm ?
3. Combien de paramètres ont les 6 blocs ?

### Correction

1. $4 \times 128^2 + 4 \times 128 = 66\,048$. Non : chaque tête travaille en dimension $128/8 = 16$, et les projections totales restent $128 \times 128$.
2. Réseau dense : $128 \times 512 + 512 + 512 \times 128 + 128 = 131\,712$. LayerNorm : $2 \times 2 \times 128 = 512$.
3. $6 \times (66\,048 + 131\,712 + 512) = 6 \times 198\,272 = 1\,189\,632$.

## Exercice 2 — L'encodage sinusoïdal (à compléter)

```python
import torch


def positions_sinus(T, d):
    p = torch.arange(T).unsqueeze(1)                    # (T, 1)
    i = torch.arange(0, d, 2)                           # 0, 2, 4, …
    angles = p / 10000 ** (i / d)
    pe = torch.zeros(T, d)
    pe[:, 0::2] = ...
    pe[:, 1::2] = ...
    return pe


pe = positions_sinus(50, 16)
print(pe[0], pe[1])
print(torch.cdist(pe, pe)[10, [9, 11, 20, 40]])
```

1. Complétez les deux lignes.
2. Que vaut le vecteur de la position 0 ? Pourquoi ?
3. Que montre la dernière ligne (les distances entre la position 10 et les positions 9, 11, 20, 40) ?

### Correction

1. `torch.sin(angles)` ; `torch.cos(angles)`.
2. Sinus de 0 sur les coordonnées paires (0) et cosinus de 0 sur les impaires (1) : $(0, 1, 0, 1, \dots)$.
3. Les positions 9 et 11 sont à la même distance (petite) de la position 10, et les positions plus lointaines en sont plus éloignées : les vecteurs de positions proches se ressemblent, ce qui aide le modèle à raisonner sur les distances relatives.

## Exercice 3 — L'ordre, avec ou sans positions (libre)

Reprenez l'expérience du cours (séquences de 12 chiffres, 2 blocs, 4 têtes) avec une troisième tâche : « la séquence contient-elle un 7 immédiatement suivi d'un 3 ? ».

1. Prédisez le résultat sans encodage positionnel, puis avec.
2. Mesurez-le sur 3 graines. Équilibrez d'abord les deux classes.
3. Remplacez l'encodage sinusoïdal par un encodage appris (`nn.Embedding(12, 64)`). Le résultat change-t-il ?

### Correction

1. Sans positions, le modèle sait s'il y a des 7 et des 3, mais pas s'ils sont voisins ni dans quel ordre : on attend un résultat proche de ce que donne la seule présence des deux chiffres, bien au-dessus du hasard mais loin de 100 %. Avec positions, nettement mieux.
2. À mesurer. Pour équilibrer, tirez des séquences jusqu'à avoir autant de « oui » que de « non » (la présence de « 7 3 » est rare au hasard), et comparez au modèle qui répond « oui » si la séquence contient un 7 et un 3.
3. À mesurer. Sur des séquences courtes de longueur fixe, les deux encodages donnent en général des résultats proches ; l'encodage sinusoïdal a l'avantage de se calculer pour n'importe quelle position, y compris plus loin que celles vues à l'entraînement.
