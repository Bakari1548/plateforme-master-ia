## Exercice 1 — Écrire le dégel progressif (guidé)

Complétez le dégel progressif en deux phases : 150 pas avec la tête seule, puis 150 pas avec tout le réseau à $10^{-4}$.

```python
for p in modele[0].parameters():
    p.requires_grad_(False)
optimiseur = torch.optim.Adam(modele[1].parameters(), lr=1e-3)
entrainer(modele, optimiseur, pas=150)              # phase 1 : la tête seule

for p in modele[0].parameters():
    p.requires_grad_(...)
optimiseur = torch.optim.Adam(..., lr=1e-4)
entrainer(modele, optimiseur, pas=150)              # phase 2 : tout le réseau
```

1. Complétez les deux trous.
2. Pourquoi crée-t-on un nouvel optimiseur pour la phase 2 ?
3. Quelle est la principale différence avec le fine-tuning à taux discriminants du cours ?

### Correction

1. `True` ; `modele.parameters()`.
2. Le premier optimiseur ne connaît que les paramètres de la tête : il ne mettrait pas à jour le corps. Un nouvel optimiseur reçoit tous les paramètres, avec le nouveau taux (on pourrait aussi ajouter un groupe de paramètres à l'ancien avec `add_param_group`).
3. Les taux discriminants entraînent tout dès le début, mais avec un taux plus petit pour le corps ; le dégel progressif attend que la tête soit raisonnable avant de toucher au corps. Sur notre expérience, les deux donnent des résultats très proches (89,3 % et 89,7 % avec 10 images par chiffre ; 98,5 % et 98,6 % avec 100).

## Exercice 2 — Lire un tableau de résultats (à compléter)

Un camarade obtient, sur 3 graines, avec 50 images par classe :

| Méthode                          | Graine 0 | Graine 1 | Graine 2 |
| -------------------------------- | -------- | -------- | -------- |
| Extraction                       | 94,1 %   | 93,8 %   | 94,4 %   |
| Fine-tuning à taux discriminants | 94,9 %   | 93,2 %   | 95,0 %   |

1. Calculez les moyennes et les différences appariées (fine-tuning moins extraction).
2. Peut-on conclure que le fine-tuning est meilleur ?
3. Que proposez-vous ?

### Correction

1. Extraction : 94,1 % ; fine-tuning : 94,37 %. Différences : $+0{,}8$ ; $-0{,}6$ ; $+0{,}6$ ; moyenne $+0{,}27$ point.
2. Non : les différences changent de signe, et la moyenne est bien plus petite que leur dispersion (écart-type d'environ 0,76) ; $t \approx 0{,}27 / (0{,}76 / \sqrt{3}) \approx 0{,}6$.
3. Plus de graines (5 à 10), éventuellement plusieurs tirages des images d'entraînement ; si l'écart reste incertain, garder l'extraction, plus simple et plus stable (son écart-type est plus faible).

## Exercice 3 — Le taux qui détruit (libre)

1. Faites un fine-tuning de tout le réseau, avec 10 images par chiffre, pour des taux uniques de $10^{-5}$, $10^{-4}$, $10^{-3}$ et $10^{-2}$ (300 pas, 5 tirages).
2. Tracez l'exactitude de test moyenne en fonction du taux, avec la ligne de l'extraction (90,0 %).
3. Expliquez la forme de la courbe.

### Correction

1. et 2. À mesurer. Attendu : avec $10^{-5}$, le réseau bouge à peine en 300 pas et la tête, aléatoire, apprend lentement (en dessous de l'extraction) ; avec $10^{-4}$ ou $10^{-3}$, on se rapproche de l'extraction (89,1 % pour $10^{-3}$ dans le cours) ; avec $10^{-2}$, les grands pas abîment les filtres du corps et l'exactitude baisse nettement, avec une forte variation d'un tirage à l'autre.
2. Il faut un taux assez grand pour que la tête apprenne, mais assez petit pour ne pas détruire le corps : c'est la raison des taux discriminants (petit pour le corps, plus grand pour la tête), qui évitent ce compromis.
