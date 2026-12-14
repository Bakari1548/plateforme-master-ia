## Exercice 1 — Lire un test de plage (guidé)

Un test de plage donne la perte lissée suivante :

| Taux $\eta$ | $10^{-4}$ | $10^{-3}$ | $10^{-2}$ | $3 \times 10^{-2}$ | $10^{-1}$ | $3 \times 10^{-1}$ | $1$ |
| ----------- | --------- | --------- | --------- | ------------------ | --------- | ------------------ | --- |
| Perte       | 2,30      | 2,28      | 1,40      | 0,80               | 0,95      | 3,50               | nan |

1. Où la perte est-elle minimale ? Où explose-t-elle ?
2. Quel taux de départ choisiriez-vous ? Justifiez.
3. Pourquoi ne pas choisir le taux du minimum lui-même ?

### Correction

1. Minimale vers $3 \times 10^{-2}$ ; elle explose entre $10^{-1}$ et $3 \times 10^{-1}$, et devient « nan » à 1.
2. Environ $10^{-2}$ à $2 \times 10^{-2}$ : un peu avant le minimum, et environ dix fois sous la zone d'explosion.
3. Pendant le test, le taux augmente à chaque pas : la perte mesurée à un taux reflète aussi les pas faits avant, à des taux plus petits. Le minimum se situe donc près du bord de l'instabilité ; un taux constant à cette valeur, maintenu pendant tout l'entraînement, risque d'osciller. On garde une marge.

## Exercice 2 — Écrire un échauffement suivi d'un cosinus (à compléter)

Complétez la planification : échauffement linéaire pendant 2 époques, de 1 % du taux à 100 %, puis décroissance en cosinus jusqu'à la fin des 40 époques. La planification est appelée à chaque pas.

```python
import torch

pas_par_epoque = len(chargeur)                 # 40 pour nos chiffres
pas_total = 40 * pas_par_epoque
pas_echauffement = ...

optimiseur = torch.optim.SGD(modele.parameters(), lr=0.02, momentum=0.9)
echauffement = torch.optim.lr_scheduler.LinearLR(optimiseur, start_factor=..., total_iters=pas_echauffement)
cosinus = torch.optim.lr_scheduler.CosineAnnealingLR(optimiseur, T_max=...)
planif = torch.optim.lr_scheduler.SequentialLR(optimiseur, [echauffement, cosinus], milestones=[...])

taux = []
for pas in range(pas_total):
    optimiseur.step()                          # ici sans gradient, pour tracer le taux
    planif.step()
    taux.append(optimiseur.param_groups[0]["lr"])
```

1. Complétez les quatre trous.
2. Tracez `taux`. Que valent le taux au premier pas, au pas 80 et au dernier pas ?
3. Que se passerait-il si l'on appelait `planif.step()` une fois par époque, sans changer les paramètres ?

### Correction

1. `pas_echauffement = 2 * pas_par_epoque` (80) ; `start_factor=0.01` ; `T_max=pas_total - pas_echauffement` ; `milestones=[pas_echauffement]`.
2. Environ $0{,}0002$ au début (1 % de 0,02, qui monte à chaque pas), $0{,}02$ au pas 80, puis une descente en demi-cosinus jusqu'à presque 0 au dernier pas.
3. L'échauffement durerait 80 **époques** et le cosinus serait réglé en époques alors qu'il compte des pas : sur 40 époques, le taux ne sortirait jamais de la phase d'échauffement et resterait petit. C'est l'erreur de confusion entre planification par pas et par époque.

## Exercice 3 — Faut-il planifier ? (libre)

1. Sur le réseau de 6 couches du cours, comparez le taux constant et l'échauffement suivi d'un cosinus, sur 5 graines chacun, en n'entraînant que **10 époques** au lieu de 40.
2. L'écart entre les deux est-il plus grand qu'avec 40 époques ? Pourquoi pourrait-il l'être ?
3. Proposez une expérience qui montrerait l'intérêt de l'échauffement plus nettement.

### Correction

1. et 2. Avec peu d'époques, la décroissance du cosinus intervient plus tôt et peut aider le modèle à se stabiliser avant la fin ; l'écart peut grandir un peu, mais sur ce problème facile il reste généralement de l'ordre d'un écart-type entre graines. Rapportez moyennes et écarts-types, et concluez prudemment.
2. Un taux de base **plus grand** (par exemple 0,1, au-delà de la zone stable du test de plage) : sans échauffement, les premiers pas, aux gradients grands et désordonnés, font diverger l'entraînement ; avec un échauffement, le réseau a le temps de s'organiser avant d'atteindre le grand taux. C'est exactement la situation des grands Transformers, entraînés avec de grands taux et de très grands lots.
