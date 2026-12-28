## Exercice 1 — Un écart est-il réel ? (guidé)

Un réglage de référence donne, sur 5 graines, les exactitudes de validation 96,1 ; 96,8 ; 96,4 ; 95,9 ; 96,6. Un nouveau réglage, sur les mêmes graines : 96,4 ; 96,7 ; 96,9 ; 96,2 ; 96,8.

1. Calculez la moyenne de chaque réglage, et l'écart-type de la référence.
2. Calculez les différences appariées, leur moyenne et leur écart-type, puis la statistique $t$.
3. Concluez. Que diriez-vous si l'on n'avait mesuré que la graine 1 ?

### Correction

1. Référence : moyenne $96{,}36$, écart-type environ $0{,}36$. Nouveau : moyenne $96{,}60$.
2. Différences : $0{,}3 ;\ -0{,}1 ;\ 0{,}5 ;\ 0{,}3 ;\ 0{,}2$ ; moyenne $0{,}24$ ; écart-type environ $0{,}22$ ; $t \approx 0{,}24 / (0{,}22 / \sqrt{5}) \approx 2{,}4$, sous le seuil d'environ 2,78 (4 degrés de liberté, 5 %).
3. Le nouveau réglage semble légèrement meilleur, mais l'écart n'est pas établi avec 5 graines : il faut plus de graines, ou accepter l'incertitude. Avec la seule graine 1, on aurait conclu que le nouveau réglage est **moins bon** ($96{,}7$ contre $96{,}8$).

## Exercice 2 — Journaliser et relire (à compléter)

Complétez la boucle qui lance une petite série d'expériences et la relit avec pandas.

```python
import json
import pandas as pd

for dropout in [0.0, 0.3, 0.5]:
    for graine in range(5):
        config = {"dropout": dropout, "graine": graine, "lr": 1e-3, "epoques": 50}
        historique, resultat = lancer_experience(config)       # votre boucle de la semaine 25
        journaliser("journal.jsonl", config, historique, resultat)

journal = pd.read_json("journal.jsonl", lines=...)
journal["dropout"] = journal["config"].apply(lambda c: ...)
journal["val_exactitude"] = journal["resultat"].apply(lambda r: r["val_exactitude"])
print(journal.groupby("dropout")["val_exactitude"].agg([...]))
```

1. Complétez les trois trous.
2. Pourquoi enregistrer chaque graine séparément plutôt que la seule moyenne ?
3. Ajoutez au journal la durée de chaque expérience. À quoi cela sert-il ?

### Correction

1. `lines=True` ; `lambda c: c["dropout"]` ; `["mean", "std", "count"]`.
2. Pour pouvoir calculer des différences appariées entre réglages, repérer une graine aberrante, et ajouter plus tard d'autres graines sans tout relancer.
3. Mesurer le coût de chaque réglage (`time.perf_counter()` avant et après) : à exactitude égale, on préfère le moins coûteux, et l'on peut prévoir la durée d'une grande série.

## Exercice 3 — Surapprendre un petit lot (libre)

1. Prenez 32 images d'entraînement. Entraînez le réseau $64 \to 256 \to 256 \to 10$ sur ce seul lot, 200 pas avec Adam ($\eta = 10^{-3}$). La perte doit tendre vers 0 et l'exactitude sur ce lot vers 100 %.
2. Introduisez volontairement trois bogues, un à la fois : étiquettes mélangées au hasard par rapport aux images ; une softmax avant `CrossEntropyLoss` ; un taux d'apprentissage de $10^{-6}$. Pour chacun, le test de surapprentissage échoue-t-il ? Comment ?
3. Pourquoi ce test est-il utile avant une longue série d'expériences ?

### Correction

1. En quelques dizaines de pas, la perte devient très petite et l'exactitude sur le lot atteint 100 % : le réseau a la capacité de mémoriser 32 exemples.
2. Étiquettes mélangées : le test **réussit** quand même, un peu plus lentement (perte de 0,07 au pas 50 au lieu de 0,01) : le réseau a assez de paramètres pour mémoriser 32 associations arbitraires. Ce bogue-là se voit en validation, qui reste au hasard. Softmax en trop : la perte plafonne vers 1,46, loin de 0, même quand toutes les réponses sont justes ; on la reconnaît à une perte qui ne descend pas vers 0. Taux de $10^{-6}$ : la perte reste presque à sa valeur initiale (environ 2,5) après 200 pas, et l'exactitude sur le lot au hasard.
3. Il vérifie en une minute que la chaîne données, modèle, perte et optimiseur fonctionne. Un réseau qui ne peut pas surapprendre 32 images ne généralisera pas mieux sur 60 000 : inutile de régler la régularisation tant que ce test échoue.
